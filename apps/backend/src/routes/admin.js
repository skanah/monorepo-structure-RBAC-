const express = require("express");
const { check, validationResult } = require("express-validator");
const { authenticateToken, requireAdmin } = require("../middleware/auth");
const CourseModel = require("../models/Course");
const EnrollmentModel = require("../models/Enrollment");
const ApplicationModel = require("../models/Application");
const InstitutionModel = require("../models/Institution");
const UserModel = require("../models/User");

const router = express.Router();

// Get admin dashboard overview
router.get("/dashboard", [authenticateToken, requireAdmin], async (req, res) => {
  try {
    // Get all statistics
    const allCourses = await CourseModel.findAll();
    const allEnrollments = await EnrollmentModel.findAll();
    const allApplications = await ApplicationModel.findAll();

    // Course stats
    const courseStats = {
      total: allCourses.length,
      byCategory: {},
      byLevel: {},
      byInstitution: {},
      byInstructor: {}
    };

    allCourses.forEach(course => {
      courseStats.byCategory[course.category] = (courseStats.byCategory[course.category] || 0) + 1;
      courseStats.byLevel[course.level] = (courseStats.byLevel[course.level] || 0) + 1;
      courseStats.byInstitution[course.institution_id] = (courseStats.byInstitution[course.institution_id] || 0) + 1;
      courseStats.byInstructor[course.instructor_id] = (courseStats.byInstructor[course.instructor_id] || 0) + 1;
    });

    // Enrollment stats
    const enrollmentStats = {
      total: allEnrollments.length,
      byStatus: {},
      byCourse: {},
      byStudent: {}
    };

    allEnrollments.forEach(enrollment => {
      enrollmentStats.byStatus[enrollment.completion_status] = (enrollmentStats.byStatus[enrollment.completion_status] || 0) + 1;
      enrollmentStats.byCourse[enrollment.course_id] = (enrollmentStats.byCourse[enrollment.course_id] || 0) + 1;
      enrollmentStats.byStudent[enrollment.student_id] = (enrollmentStats.byStudent[enrollment.student_id] || 0) + 1;
    });

    // Application stats
    const applicationStats = {
      total: allApplications.length,
      byStatus: {}
    };

    allApplications.forEach(app => {
      applicationStats.byStatus[app.status] = (applicationStats.byStatus[app.status] || 0) + 1;
    });

    // Get recent activities
    const recentEnrollments = allEnrollments.slice(0, 10);
    const recentApplications = allApplications.slice(0, 10);

    res.json({
      success: true,
      data: {
        overview: {
          totalCourses: courseStats.total,
          totalEnrollments: enrollmentStats.total,
          totalApplications: applicationStats.total,
          activeCourses: allCourses.filter(c => c.status === 'active').length,
          completedEnrollments: enrollmentStats.byStatus.completed || 0,
          pendingApplications: applicationStats.byStatus.pending || 0,
        },
        charts: {
          coursesByCategory: courseStats.byCategory,
          enrollmentsByStatus: enrollmentStats.byStatus,
          applicationsByStatus: applicationStats.byStatus,
          coursesByLevel: courseStats.byLevel,
        },
        recentActivity: {
          enrollments: recentEnrollments,
          applications: recentApplications,
        },
        metrics: {
          averageRating: 4.5, // Placeholder - would need to calculate from actual ratings
          completionRate: allEnrollments.length > 0 
            ? Math.round(((enrollmentStats.byStatus.completed || 0) / allEnrollments.length) * 100) 
            : 0,
          averageProgress: allEnrollments.length > 0 
            ? Math.round(allEnrollments.reduce((sum, e) => sum + e.progress_percentage, 0) / allEnrollments.length) 
            : 0,
          totalRevenue: 0, // Would need to get from payments
        },
      },
    });
  } catch (error) {
    console.error("Get admin dashboard error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

// Get all users (Admin only)
router.get("/users", [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;

    // Prepare filters
    const filters = {};
    if (role) filters.role = role;
    
    // Calculate offset for pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    // Get users with filters
    const allUsers = await UserModel.findAll();
    let filteredUsers = allUsers;

    if (role) {
      filteredUsers = filteredUsers.filter(u => u.role === role);
    }

    // Apply pagination
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const endIndex = startIndex + parseInt(limit);
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        users: paginatedUsers,
        total: filteredUsers.length,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(filteredUsers.length / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
    });
  }
});

// Update user status (Admin only)
router.patch(
  "/users/:id/status",
  [
    authenticateToken,
    requireAdmin,
    check("status").isIn(["active", "inactive", "suspended"]),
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

      const user = await UserModel.findById(req.params.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: "User not found",
        });
      }

      // Update user status
      const updatedUser = await UserModel.update(req.params.id, { status: req.body.status });

      res.json({
        success: true,
        message: "User status updated successfully",
        data: {
          userId: req.params.id,
          status: req.body.status,
        },
      });
    } catch (error) {
      console.error("Update user status error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
);

// Get system analytics (Admin only)
router.get("/analytics", [authenticateToken, requireAdmin], (req, res) => {
  try {
    const { period = "30d" } = req.query;

    // Mock analytics data
    const analytics = {
      period,
      userGrowth: {
        total: 1250,
        growth: 15.5,
        newUsers: 187,
        activeUsers: 892,
      },
      courseMetrics: {
        totalCourses: 45,
        publishedCourses: 38,
        draftCourses: 7,
        averageRating: 4.6,
        totalEnrollments: 3250,
        completionRate: 68.5,
      },
      revenueMetrics: {
        totalRevenue: 16250000, // ₦16.25M
        monthlyRevenue: 1354167, // ₦1.35M
        averageOrderValue: 50000, // ₦50K
        conversionRate: 12.5,
      },
      engagementMetrics: {
        averageSessionDuration: "24m 35s",
        pageViews: 45680,
        uniqueVisitors: 12890,
        bounceRate: 32.5,
      },
      topCourses: [
        { id: 1, title: "Introduction to Computer Science", enrollments: 450 },
        { id: 2, title: "Advanced Web Development", enrollments: 380 },
        { id: 3, title: "Data Structures and Algorithms", enrollments: 320 },
      ],
      topInstitutions: [
        { id: 1, name: "University of Lagos", enrollments: 1250 },
        { id: 2, name: "Obafemi Awolowo University", enrollments: 980 },
        { id: 3, name: "University of Ibadan", enrollments: 890 },
      ],
    };

    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    console.error("Get analytics error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
});

// Get system settings (Admin only)
router.get("/settings", [authenticateToken, requireAdmin], (req, res) => {
  try {
    // Mock system settings
    const settings = {
      general: {
        siteName: "Pwadriel Platform",
        siteDescription:
          "Educational platform for Nigerian tertiary institutions",
        contactEmail: "admin@pwadriel.com",
        supportPhone: "+234-123-456-7890",
      },
      features: {
        courseCreation: true,
        applicationSystem: true,
        paymentProcessing: false,
        liveClasses: false,
        discussionForums: true,
      },
      limits: {
        maxCoursesPerInstructor: 20,
        maxStudentsPerCourse: 100,
        maxFileSize: "5MB",
        maxApplicationsPerStudent: 5,
      },
      notifications: {
        emailNotifications: true,
        smsNotifications: false,
        pushNotifications: true,
        weeklyReports: true,
      },
    };

    res.json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error("Get settings error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
});

// Update system settings (Admin only)
router.patch("/settings", [authenticateToken, requireAdmin], (req, res) => {
  try {
    // In a real app, this would update settings in the database
    console.log("Updating system settings:", req.body);

    res.json({
      success: true,
      message: "Settings updated successfully",
      data: req.body,
    });
  } catch (error) {
    console.error("Update settings error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
});

// Get system logs (Admin only)
router.get("/logs", [authenticateToken, requireAdmin], (req, res) => {
  try {
    const { type = "all", page = 1, limit = 50 } = req.query;

    // Mock system logs
    const mockLogs = [
      {
        id: 1,
        timestamp: new Date("2024-09-15T10:30:00"),
        type: "user",
        action: "login",
        userId: 1,
        details: "User John Doe logged in",
        ip: "192.168.1.100",
      },
      {
        id: 2,
        timestamp: new Date("2024-09-15T10:25:00"),
        type: "course",
        action: "enroll",
        userId: 4,
        details: "Student Alice Brown enrolled in course ID 2",
        ip: "192.168.1.101",
      },
      {
        id: 3,
        timestamp: new Date("2024-09-15T10:20:00"),
        type: "application",
        action: "submit",
        userId: 1,
        details: "Student John Doe submitted application for course ID 3",
        ip: "192.168.1.100",
      },
      {
        id: 4,
        timestamp: new Date("2024-09-15T10:15:00"),
        type: "system",
        action: "backup",
        userId: null,
        details: "Automated system backup completed",
        ip: "127.0.0.1",
      },
    ];

    let filteredLogs = mockLogs;

    if (type !== "all") {
      filteredLogs = filteredLogs.filter((log) => log.type === type);
    }

    // Apply pagination
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const endIndex = startIndex + parseInt(limit);
    const paginatedLogs = filteredLogs.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        logs: paginatedLogs,
        total: filteredLogs.length,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(filteredLogs.length / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get logs error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
});

module.exports = router;
