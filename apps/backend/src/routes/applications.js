const express = require("express");
const multer = require("multer");
const { check, validationResult } = require("express-validator");
const {
  authenticateToken,
  requireStudent,
  requireInstitution,
  requireAdmin,
} = require("../middleware/auth");
const ApplicationModel = require("../models/Application");

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + "." + file.mimetype.split("/")[1]
    );
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Invalid file type. Only JPEG, PNG, and PDF files are allowed."
        )
      );
    }
  },
});

// Get all applications (Admin only)
router.get("/", [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { status, institutionId, page = 1, limit = 10 } = req.query;

    // Prepare filters
    const filters = {};
    if (status) filters.status = status;
    if (institutionId) filters.institutionId = parseInt(institutionId);
    
    // Calculate offset for pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    filters.limit = parseInt(limit);
    filters.offset = offset;

    // Get applications with filters
    const applications = await ApplicationModel.findAll(filters);
    
    // Get total count for pagination
    const totalCount = await ApplicationModel.count(filters);

    res.json({
      success: true,
      data: {
        applications: applications,
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get applications error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

// Get student's applications
router.get(
  "/my-applications",
  [authenticateToken, requireStudent],
  async (req, res) => {
    try {
      const applications = await ApplicationModel.findByStudentId(req.user.id);

      res.json({
        success: true,
        data: applications,
      });
    } catch (error) {
      console.error("Get my applications error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Get applications for institution (Institution admin only)
router.get(
  "/institution",
  [authenticateToken, requireInstitution],
  async (req, res) => {
    try {
      const applications = await ApplicationModel.findByInstitutionId(req.user.id);

      res.json({
        success: true,
        data: applications,
      });
    } catch (error) {
      console.error("Get institution applications error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Get application by ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const application = await ApplicationModel.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        error: "Application not found",
      });
    }

    // Check if user has permission to view this application
    if (req.user.role === "student" && application.student_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Access denied",
      });
    }

    if (
      req.user.role === "institution" &&
      application.institution_id !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        error: "Access denied",
      });
    }

    res.json({
      success: true,
      data: application,
    });
  } catch (error) {
    console.error("Get application error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

// Create new application
router.post(
  "/",
  [
    authenticateToken,
    requireStudent,
    check("institutionId").isInt(),
    check("program").not().isEmpty().trim(),
    check("personalInfo.firstName").not().isEmpty().trim(),
    check("personalInfo.lastName").not().isEmpty().trim(),
    check("personalInfo.email").isEmail(),
    check("personalInfo.phone").not().isEmpty(),
    check("personalInfo.dateOfBirth").isISO8601(),
    check("personalInfo.address").not().isEmpty(),
    check("academicInfo.previousSchool").not().isEmpty().trim(),
    check("academicInfo.graduationYear").isInt({
      min: 2000,
      max: new Date().getFullYear(),
    }),
    check("academicInfo.gpa").optional().isFloat({ min: 0, max: 5 }),
    check("academicInfo.jambScore").optional().isInt({ min: 0, max: 400 }),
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

      // Generate a unique application number
      const applicationNumber = `APP-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

      const applicationData = {
        student_id: req.user.id,
        institution_id: req.body.institutionId,
        course_id: req.body.courseId || null, // Optional course ID
        application_number: applicationNumber,
        status: 'submitted', // Default status
        application_data: req.body,
        documents: [] // Initially empty, documents will be added separately
      };

      const newApplication = await ApplicationModel.create(applicationData);

      res.status(201).json({
        success: true,
        message: "Application submitted successfully",
        data: newApplication,
      });
    } catch (error) {
      console.error("Create application error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Update application status (Institution admin only)
router.patch(
  "/:id/status",
  [
    authenticateToken,
    requireInstitution,
    check("status").isIn([
      "submitted",
      "pending",
      "under_review",
      "approved",
      "rejected",
      "admitted",
    ]),
    check("notes").optional().isLength({ max: 1000 }),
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

      const application = await ApplicationModel.findById(req.params.id);

      if (!application) {
        return res.status(404).json({
          success: false,
          error: "Application not found",
        });
      }

      if (application.institution_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: "Access denied",
        });
      }

      const updatedApplication = await ApplicationModel.update(req.params.id, {
        status: req.body.status,
        notes: req.body.notes,
      });

      res.json({
        success: true,
        message: "Application status updated successfully",
        data: updatedApplication,
      });
    } catch (error) {
      console.error("Update application status error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Upload document
router.post(
  "/:id/documents",
  [authenticateToken, upload.single("document")],
  async (req, res) => {
    try {
      const application = await ApplicationModel.findById(req.params.id);

      if (!application) {
        return res.status(404).json({
          success: false,
          error: "Application not found",
        });
      }

      // Check if user has permission to upload to this application
      if (
        req.user.role === "student" &&
        application.student_id !== req.user.id
      ) {
        return res.status(403).json({
          success: false,
          error: "Access denied",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: "No file uploaded",
        });
      }

      const newDocument = {
        type: req.body.documentType,
        name: req.body.documentName,
        url: `/uploads/${req.file.filename}`,
        uploadedAt: new Date(),
        status: 'pending' // Default status for new documents
      };

      // Add the new document to the existing documents array
      const updatedDocuments = [...application.documents, newDocument];
      
      const updatedApplication = await ApplicationModel.update(req.params.id, {
        documents: updatedDocuments
      });

      res.json({
        success: true,
        message: "Document uploaded successfully",
        data: updatedApplication,
      });
    } catch (error) {
      console.error("Upload document error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Update document status (Institution admin only)
router.patch(
  "/:id/documents/:documentType/status",
  [
    authenticateToken,
    requireInstitution,
    check("status").isIn(["pending", "verified", "rejected"]),
  ],
  async (req, res) => {
    try {
      const application = await ApplicationModel.findById(req.params.id);

      if (!application) {
        return res.status(404).json({
          success: false,
          error: "Application not found",
        });
      }

      if (application.institution_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: "Access denied",
        });
      }

      // Find the document to update
      const documentIndex = application.documents.findIndex(doc => doc.type === req.params.documentType);
      if (documentIndex === -1) {
        return res.status(404).json({
          success: false,
          error: "Document not found",
        });
      }

      // Update the document status
      const updatedDocuments = [...application.documents];
      updatedDocuments[documentIndex] = {
        ...updatedDocuments[documentIndex],
        status: req.body.status
      };

      const updatedApplication = await ApplicationModel.update(req.params.id, {
        documents: updatedDocuments
      });

      res.json({
        success: true,
        message: "Document status updated successfully",
        data: updatedApplication,
      });
    } catch (error) {
      console.error("Update document status error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Add review to application (Institution admin only)
router.post(
  "/:id/reviews",
  [
    authenticateToken,
    requireInstitution,
    check("rating").isInt({ min: 1, max: 5 }),
    check("comments").isLength({ min: 10, max: 1000 }),
    check("recommendation").isIn(["approve", "reject", "review"]),
  ],
  async (req, res) => {
    try {
      const application = await ApplicationModel.findById(req.params.id);

      if (!application) {
        return res.status(404).json({
          success: false,
          error: "Application not found",
        });
      }

      if (application.institution_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: "Access denied",
        });
      }

      const review = {
        reviewerId: req.user.id,
        rating: req.body.rating,
        comments: req.body.comments,
        recommendation: req.body.recommendation,
        createdAt: new Date(),
      };

      // In a real implementation, reviews would typically be stored in a separate table
      // For now, we'll add it to the application data
      const updatedApplication = await ApplicationModel.update(req.params.id, {
        application_data: {
          ...application.application_data,
          reviews: [
            ...(application.application_data.reviews || []),
            review
          ]
        }
      });

      res.json({
        success: true,
        message: "Review added successfully",
        data: updatedApplication,
      });
    } catch (error) {
      console.error("Add review error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Get application statistics
router.get("/stats/overview", authenticateToken, async (req, res) => {
  try {
    let stats;

    if (req.user.role === "admin") {
      const allApplications = await ApplicationModel.findAll();
      stats = {
        total: allApplications.length,
        byStatus: {
          submitted: allApplications.filter((app) => app.status === "submitted").length,
          pending: allApplications.filter((app) => app.status === "pending").length,
          under_review: allApplications.filter((app) => app.status === "under_review").length,
          approved: allApplications.filter((app) => app.status === "approved").length,
          rejected: allApplications.filter((app) => app.status === "rejected").length,
          admitted: allApplications.filter((app) => app.status === "admitted").length,
        },
        recent: allApplications.slice(0, 5),
      };
    } else if (req.user.role === "institution") {
      const applications = await ApplicationModel.findByInstitutionId(req.user.id);
      stats = {
        total: applications.length,
        byStatus: {
          submitted: applications.filter((app) => app.status === "submitted").length,
          pending: applications.filter((app) => app.status === "pending").length,
          under_review: applications.filter((app) => app.status === "under_review").length,
          approved: applications.filter((app) => app.status === "approved").length,
          rejected: applications.filter((app) => app.status === "rejected").length,
          admitted: applications.filter((app) => app.status === "admitted").length,
        },
        recent: applications.slice(0, 5),
      };
    } else if (req.user.role === "student") {
      const applications = await ApplicationModel.findByStudentId(req.user.id);
      stats = {
        total: applications.length,
        byStatus: {
          submitted: applications.filter((app) => app.status === "submitted").length,
          pending: applications.filter((app) => app.status === "pending").length,
          under_review: applications.filter((app) => app.status === "under_review").length,
          approved: applications.filter((app) => app.status === "approved").length,
          rejected: applications.filter((app) => app.status === "rejected").length,
          admitted: applications.filter((app) => app.status === "admitted").length,
        },
        recent: applications.slice(0, 5),
      };
    } else {
      return res.status(403).json({
        success: false,
        error: "Access denied",
      });
    }

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Get application stats error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

// Debug endpoint to test validation
router.post("/test-validation", (req, res) => {
  try {
    console.log("Test validation request received");
    console.log("Request body:", JSON.stringify(req.body, null, 2));

    // Test the same validation as the main endpoint
    const { check, validationResult } = require("express-validator");
    const mockReq = { body: req.body };

    // Run the same validation checks
    const validations = [
      check("institutionId").isInt(),
      check("program").not().isEmpty().trim(),
      check("personalInfo.firstName").not().isEmpty().trim(),
      check("personalInfo.lastName").not().isEmpty().trim(),
      check("personalInfo.email").isEmail(),
      check("personalInfo.phone").not().isEmpty(),
      check("personalInfo.dateOfBirth").isISO8601(),
      check("personalInfo.address").not().isEmpty(),
      check("academicInfo.previousSchool").not().isEmpty().trim(),
      check("academicInfo.graduationYear").isInt({
        min: 2000,
        max: new Date().getFullYear(),
      }),
    ];

    // Run validations manually
    const errors = [];
    validations.forEach((validation) => {
      const result = validation.run(mockReq);
      if (result.errors && result.errors.length > 0) {
        errors.push(...result.errors);
      }
    });

    console.log("Validation errors:", errors);

    res.json({
      success: errors.length === 0,
      errors: errors,
      receivedData: req.body,
    });
  } catch (error) {
    console.error("Test validation error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

module.exports = router;
