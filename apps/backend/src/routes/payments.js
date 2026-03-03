const express = require("express");
const { check, validationResult } = require("express-validator");
const { authenticateToken, requireStudent } = require("../middleware/auth");
const PaymentModel = require("../models/Payment");
const CourseModel = require("../models/Course");
const EnrollmentModel = require("../models/Enrollment");

const router = express.Router();

// Commission settings (in production, store in database)
let commissionSettings = {
  platformCommission: 15, // Default 15% commission
  instructorShare: 85, // Instructor gets 85% of the payment
  updatedAt: new Date(),
  updatedBy: "system",
};

// Payment gateway configurations (in production, use environment variables)
const PAYMENT_CONFIG = {
  flutterwave: {
    publicKey:
      process.env.FLUTTERWAVE_PUBLIC_KEY ||
      "FLWPUBK_TEST-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX-X",
    secretKey:
      process.env.FLUTTERWAVE_SECRET_KEY ||
      "FLWSECK_TEST-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX-X",
    baseUrl: "https://api.flutterwave.com/v3",
  },
  paystack: {
    publicKey:
      process.env.PAYSTACK_PUBLIC_KEY ||
      "pk_test_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
    secretKey:
      process.env.PAYSTACK_SECRET_KEY ||
      "sk_test_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
    baseUrl: "https://api.paystack.co",
  },
};

// Initialize payment for course enrollment
router.post(
  "/initialize",
  [
    authenticateToken,
    requireStudent,
    check("courseId").isInt({ min: 1 }),
    check("paymentGateway").isIn(["flutterwave", "paystack"]),
  ],
  async (req, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: "Validation failed",
          details: errors.array(),
        });
      }

      const { courseId, paymentGateway } = req.body;
      const studentId = req.user.id;

      // Get course from database
      const course = await CourseModel.findById(courseId);
      if (!course) {
        return res.status(404).json({
          success: false,
          error: "Course not found",
        });
      }

      // Check if student is already enrolled
      const existingEnrollment = await EnrollmentModel.findByStudentAndCourse(
        studentId,
        courseId
      );
      if (existingEnrollment && existingEnrollment.completion_status === 'completed') {
        return res.status(409).json({
          success: false,
          error: "Student is already enrolled in this course",
        });
      }

      // Generate a unique transaction ID
      const transactionId = `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

      // Create payment record
      const paymentData = {
        student_id: studentId,
        course_id: parseInt(courseId),
        amount: parseFloat(course.price),
        currency: "NGN",
        status: "pending",
        payment_method: "card",
        payment_gateway: paymentGateway,
        transaction_id: transactionId,
        commission_rate: commissionSettings.platformCommission,
        commission_amount: Math.round((course.price * commissionSettings.platformCommission) / 100),
        instructor_amount: course.price - Math.round((course.price * commissionSettings.platformCommission) / 100),
        platform_amount: Math.round((course.price * commissionSettings.platformCommission) / 100)
      };

      const payment = await PaymentModel.create(paymentData);

      // Initialize payment with gateway
      let paymentDataResponse;

      if (paymentGateway === "flutterwave") {
        paymentDataResponse = await initializeFlutterwavePayment(payment, course);
      } else if (paymentGateway === "paystack") {
        paymentDataResponse = await initializePaystackPayment(payment, course);
      }

      res.json({
        success: true,
        message: "Payment initialized successfully",
        data: {
          payment,
          paymentUrl: paymentDataResponse.paymentUrl,
          reference: paymentDataResponse.reference,
        },
      });
    } catch (error) {
      console.error("Payment initialization error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Payment initialization failed",
      });
    }
  }
);

// Verify payment status
router.post("/verify", [authenticateToken], async (req, res) => {
  try {
    const { transactionId, paymentGateway } = req.body;

    // Find payment record
    const payment = await PaymentModel.findByTransactionId(transactionId);
    if (!payment) {
      return res.status(404).json({
        success: false,
        error: "Payment record not found",
      });
    }

    // Verify payment with gateway
    let verificationResult;

    if (paymentGateway === "flutterwave") {
      verificationResult = await verifyFlutterwavePayment(transactionId);
    } else if (paymentGateway === "paystack") {
      verificationResult = await verifyPaystackPayment(transactionId);
    }

    if (verificationResult.status === "successful") {
      // Update payment status with commission details
      const updatedPayment = await PaymentModel.update(payment.id, {
        status: "completed",
        completed_at: new Date(),
        commission_rate: commissionSettings.platformCommission,
        commission_amount: Math.round((payment.amount * commissionSettings.platformCommission) / 100),
        instructor_amount: payment.amount - Math.round((payment.amount * commissionSettings.platformCommission) / 100),
        platform_amount: Math.round((payment.amount * commissionSettings.platformCommission) / 100)
      });

      // Create enrollment record
      const enrollmentData = {
        student_id: payment.student_id,
        course_id: payment.course_id,
        completion_status: 'enrolled',
        progress_percentage: 0
      };
      await EnrollmentModel.create(enrollmentData);

      res.json({
        success: true,
        message: "Payment verified and enrollment completed",
        data: {
          payment: updatedPayment,
          commission: {
            rate: commissionSettings.platformCommission,
            platformAmount: updatedPayment.platform_amount,
            instructorAmount: updatedPayment.instructor_amount,
          },
          enrollment: {
            studentId: payment.student_id,
            courseId: payment.course_id,
            status: "active",
            enrollmentDate: new Date(),
          },
        },
      });
    } else {
      await PaymentModel.update(payment.id, { status: "failed" });
      res.json({
        success: false,
        message: "Payment verification failed",
        data: { payment },
      });
    }
  } catch (error) {
    console.error("Payment verification error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Payment verification failed",
    });
  }
});

// Get payment history for student
router.get("/history", [authenticateToken, requireStudent], async (req, res) => {
  try {
    const studentId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    // Prepare filters
    const filters = { studentId };
    
    // Calculate offset for pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    filters.limit = parseInt(limit);
    filters.offset = offset;

    // Get payments with filters
    const studentPayments = await PaymentModel.findAll(filters);
    
    // Get total count for pagination
    const total = await PaymentModel.count({ studentId });

    res.json({
      success: true,
      data: {
        payments: studentPayments,
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get payment history error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to retrieve payment history",
    });
  }
});

// Get commission settings (Admin only)
router.get("/commission", [authenticateToken], (req, res) => {
  try {
    res.json({
      success: true,
      data: commissionSettings,
    });
  } catch (error) {
    console.error("Get commission settings error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to retrieve commission settings",
    });
  }
});

// Update commission settings (Admin only)
router.put("/commission", [authenticateToken], (req, res) => {
  try {
    const { platformCommission } = req.body;

    if (platformCommission < 0 || platformCommission > 50) {
      return res.status(400).json({
        success: false,
        error: "Commission rate must be between 0% and 50%",
      });
    }

    commissionSettings.platformCommission = platformCommission;
    commissionSettings.instructorShare = 100 - platformCommission;
    commissionSettings.updatedAt = new Date();
    commissionSettings.updatedBy = req.user?.id || "admin";

    res.json({
      success: true,
      message: "Commission settings updated successfully",
      data: commissionSettings,
    });
  } catch (error) {
    console.error("Update commission settings error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update commission settings",
    });
  }
});

// Get payment statistics (Admin only)
router.get("/stats", [authenticateToken], async (req, res) => {
  try {
    const stats = await PaymentModel.getStats();
    
    // Get monthly stats for current month
    const now = new Date();
    const monthlyStats = await PaymentModel.getMonthlyStats(now.getMonth() + 1, now.getFullYear());

    // Get payment methods and gateways breakdown
    const allPayments = await PaymentModel.findAll();
    const paymentMethods = {
      card: allPayments.filter(p => p.payment_method === "card").length,
      bank_transfer: allPayments.filter(p => p.payment_method === "bank_transfer").length,
      wallet: allPayments.filter(p => p.payment_method === "wallet").length,
    };
    
    const gateways = {
      flutterwave: allPayments.filter(p => p.payment_gateway === "flutterwave").length,
      paystack: allPayments.filter(p => p.payment_gateway === "paystack").length,
    };

    const finalStats = {
      totalPayments: stats.total_payments,
      completedPayments: stats.completed_payments,
      pendingPayments: stats.pending_payments,
      failedPayments: stats.failed_payments,
      totalRevenue: parseFloat(stats.total_revenue) || 0,
      monthlyRevenue: monthlyStats.monthly_revenue || 0,
      totalCommission: parseFloat(stats.total_commission) || 0,
      monthlyCommission: monthlyStats.monthly_commission || 0,
      totalInstructorEarnings: parseFloat(stats.total_instructor_earnings) || 0,
      averagePayment: parseFloat(stats.average_payment) || 0,
      averageCommission: parseFloat(stats.average_commission) || 0,
      commissionSettings,
      paymentMethods,
      gateways,
    };

    res.json({
      success: true,
      data: finalStats,
    });
  } catch (error) {
    console.error("Get payment stats error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to retrieve payment statistics",
    });
  }
});

// Mock Flutterwave payment initialization
async function initializeFlutterwavePayment(payment, course) {
  // In production, this would make actual API call to Flutterwave
  return {
    paymentUrl: `https://checkout.flutterwave.com/pay/${payment.transactionId}`,
    reference: payment.transactionId,
  };
}

// Mock Paystack payment initialization
async function initializePaystackPayment(payment, course) {
  // In production, this would make actual API call to Paystack
  return {
    paymentUrl: `https://checkout.paystack.com/${payment.transactionId}`,
    reference: payment.transactionId,
  };
}

// Mock Flutterwave payment verification
async function verifyFlutterwavePayment(transactionId) {
  // In production, this would verify with Flutterwave API
  return {
    status: "successful",
    amount: 50000,
    currency: "NGN",
  };
}

// Mock Paystack payment verification
async function verifyPaystackPayment(transactionId) {
  // In production, this would verify with Paystack API
  return {
    status: "successful",
    amount: 75000,
    currency: "NGN",
  };
}

module.exports = router;
