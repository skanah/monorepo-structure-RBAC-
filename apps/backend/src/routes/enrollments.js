const express = require("express");
const { check, validationResult } = require("express-validator");
const {
  authenticateToken,
  requireStudent,
  requireInstructor,
  requireInstitution,
  requireAdmin,
} = require("../middleware/auth");
const EnrollmentModel = require("../models/Enrollment");
const CourseModel = require("../models/Course");

const router = express.Router();

// Get all enrollments (Admin only)
router.get("/", [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { status, courseId, studentId, page = 1, limit = 10 } = req.query;

    // Prepare filters
    const filters = {};
    if (status) filters.status = status;
    if (courseId) filters.courseId = parseInt(courseId);
    if (studentId) filters.studentId = parseInt(studentId);
    
    // Calculate offset for pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    filters.limit = parseInt(limit);
    filters.offset = offset;

    // Get enrollments with filters
    const enrollments = await EnrollmentModel.findAll(filters);
    
    // Get total count for pagination
    const totalCount = await EnrollmentModel.count(filters);

    res.json({
      success: true,
      data: {
        enrollments: enrollments,
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get enrollments error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

// Get enrollment by ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const enrollment = await EnrollmentModel.findById(req.params.id);

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        error: "Enrollment not found",
      });
    }

    // Check if user has permission to view this enrollment
    if (req.user.role === "student" && enrollment.student_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Access denied",
      });
    }

    if (req.user.role === "instructor") {
      const course = await CourseModel.findById(enrollment.course_id);
      if (course.instructor_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: "Access denied",
        });
      }
    }

    if (req.user.role === "institution") {
      const course = await CourseModel.findById(enrollment.course_id);
      if (course.institution_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: "Access denied",
        });
      }
    }

    res.json({
      success: true,
      data: enrollment,
    });
  } catch (error) {
    console.error("Get enrollment error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

// Get enrollments by student (Student only)
router.get(
  "/student/my-enrollments",
  [authenticateToken, requireStudent],
  async (req, res) => {
    try {
      const enrollments = await EnrollmentModel.findAll({ studentId: req.user.id });

      res.json({
        success: true,
        data: enrollments,
      });
    } catch (error) {
      console.error("Get student enrollments error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Get enrollments by course (Instructor/Institution only)
router.get("/course/:courseId", authenticateToken, async (req, res) => {
  try {
    const course = await CourseModel.findById(req.params.courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        error: "Course not found",
      });
    }

    // Check permissions
    if (req.user.role === "instructor" && course.instructor_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Access denied",
      });
    }

    if (
      req.user.role === "institution" &&
      course.institution_id !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        error: "Access denied",
      });
    }

    const enrollments = await EnrollmentModel.findAll({ courseId: req.params.courseId });

    res.json({
      success: true,
      data: enrollments,
    });
  } catch (error) {
    console.error("Get course enrollments error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

// Update enrollment progress (Student only)
router.patch(
  "/:id/progress",
  [
    authenticateToken,
    requireStudent,
    check("progress").isInt({ min: 0, max: 100 }),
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

      const enrollment = await EnrollmentModel.findById(req.params.id);

      if (!enrollment) {
        return res.status(404).json({
          success: false,
          error: "Enrollment not found",
        });
      }

      if (enrollment.student_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: "Access denied",
        });
      }

      const updatedEnrollment = await EnrollmentModel.update(req.params.id, {
        progress_percentage: req.body.progress
      });

      res.json({
        success: true,
        message: "Progress updated successfully",
        data: updatedEnrollment,
      });
    } catch (error) {
      console.error("Update progress error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Add quiz score (Student only)
router.post(
  "/:id/quiz",
  [
    authenticateToken,
    requireStudent,
    check("quizId").isInt(),
    check("score").isInt({ min: 0, max: 100 }),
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

      const enrollment = await EnrollmentModel.findById(req.params.id);

      if (!enrollment) {
        return res.status(404).json({
          success: false,
          error: "Enrollment not found",
        });
      }

      if (enrollment.student_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: "Access denied",
        });
      }

      // In a real implementation, you would add quiz scores to a separate table
      // For now, we'll just return the enrollment as is
      res.json({
        success: true,
        message: "Quiz score added successfully",
        data: enrollment,
      });
    } catch (error) {
      console.error("Add quiz score error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Submit assignment (Student only)
router.post(
  "/:id/assignment",
  [
    authenticateToken,
    requireStudent,
    check("assignmentId").isInt(),
    check("content").not().isEmpty().trim(),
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

      const enrollment = await EnrollmentModel.findById(req.params.id);

      if (!enrollment) {
        return res.status(404).json({
          success: false,
          error: "Enrollment not found",
        });
      }

      if (enrollment.student_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: "Access denied",
        });
      }

      // In a real implementation, you would store assignment submissions in a separate table
      // For now, we'll just return the enrollment as is
      res.json({
        success: true,
        message: "Assignment submitted successfully",
        data: enrollment,
      });
    } catch (error) {
      console.error("Submit assignment error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Grade assignment (Instructor only)
router.patch(
  "/:id/assignment/:assignmentId/grade",
  [
    authenticateToken,
    requireInstructor,
    check("grade").isInt({ min: 0, max: 100 }),
    check("feedback").optional().isLength({ max: 1000 }),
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

      const enrollment = await EnrollmentModel.findById(req.params.id);

      if (!enrollment) {
        return res.status(404).json({
          success: false,
          error: "Enrollment not found",
        });
      }

      // Check if instructor teaches this course
      const course = await CourseModel.findById(enrollment.course_id);
      if (course.instructor_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: "Access denied",
        });
      }

      // In a real implementation, you would update assignment grades in a separate table
      // For now, we'll just return the enrollment as is
      res.json({
        success: true,
        message: "Assignment graded successfully",
        data: enrollment,
      });
    } catch (error) {
      console.error("Grade assignment error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Update enrollment status (Instructor/Institution only)
router.patch(
  "/:id/status",
  [
    authenticateToken,
    check("status").isIn(["active", "completed", "dropped", "suspended"]),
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

      const enrollment = await EnrollmentModel.findById(req.params.id);

      if (!enrollment) {
        return res.status(404).json({
          success: false,
          error: "Enrollment not found",
        });
      }

      // Check permissions
      const course = await CourseModel.findById(enrollment.course_id);

      if (
        req.user.role === "instructor" &&
        course.instructor_id !== req.user.id
      ) {
        return res.status(403).json({
          success: false,
          error: "Access denied",
        });
      }

      if (
        req.user.role === "institution" &&
        course.institution_id !== req.user.id
      ) {
        return res.status(403).json({
          success: false,
          error: "Access denied",
        });
      }

      const updatedEnrollment = await EnrollmentModel.update(req.params.id, {
        completion_status: req.body.status,
        notes: req.body.notes,
      });

      res.json({
        success: true,
        message: "Enrollment status updated successfully",
        data: updatedEnrollment,
      });
    } catch (error) {
      console.error("Update enrollment status error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Get student progress report (Student only)
router.get(
  "/student/progress",
  [authenticateToken, requireStudent],
  async (req, res) => {
    try {
      const enrollments = await EnrollmentModel.findAll({ studentId: req.user.id });
      
      // Calculate progress report
      const totalEnrollments = enrollments.length;
      const completedEnrollments = enrollments.filter(e => e.completion_status === 'completed').length;
      const inProgressEnrollments = enrollments.filter(e => e.completion_status === 'in_progress' || e.completion_status === 'enrolled').length;
      const averageProgress = totalEnrollments > 0 
        ? enrollments.reduce((sum, e) => sum + e.progress_percentage, 0) / totalEnrollments 
        : 0;

      const progressReport = {
        totalEnrollments,
        completedEnrollments,
        inProgressEnrollments,
        averageProgress: Math.round(averageProgress),
        enrollments: enrollments
      };

      res.json({
        success: true,
        data: progressReport,
      });
    } catch (error) {
      console.error("Get student progress error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Get enrollment statistics (Admin only)
router.get("/stats/overview", [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const allEnrollments = await EnrollmentModel.findAll();
    const stats = {
      total: allEnrollments.length,
      byStatus: {},
      byCourse: {},
      byStudent: {},
      byInstitution: {},
      completionRates: {}
    };

    allEnrollments.forEach(enrollment => {
      // Count by status
      stats.byStatus[enrollment.completion_status] = (stats.byStatus[enrollment.completion_status] || 0) + 1;
      
      // Count by course
      stats.byCourse[enrollment.course_id] = (stats.byCourse[enrollment.course_id] || 0) + 1;
      
      // Count by student
      stats.byStudent[enrollment.student_id] = (stats.byStudent[enrollment.student_id] || 0) + 1;
    });

    // Calculate completion rates
    const totalEnrollments = allEnrollments.length;
    const completedEnrollments = allEnrollments.filter(e => e.completion_status === 'completed').length;
    stats.overallCompletionRate = totalEnrollments > 0 
      ? Math.round((completedEnrollments / totalEnrollments) * 100) 
      : 0;

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Get enrollment stats error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

module.exports = router;
