/**
 * @swagger
 * tags:
 *   name: Courses
 *   description: Course management endpoints
 */

const express = require("express");
const { check, validationResult } = require("express-validator");
const {
  authenticateToken,
  requireStudent,
  requireInstructor,
  requireInstitution,
  requireAdmin,
} = require("../middleware/auth");
const CourseModel = require("../models/Course");
const EnrollmentModel = require("../models/Enrollment");
const {
  successResponse,
  errorResponse,
  notFoundResponse,
  asyncHandler,
  paginatedResponse,
} = require("../middleware/responseFormatter");
const {
  validatePagination,
  sanitizeRequest,
  validate,
} = require("../middleware/inputSanitizer");

const router = express.Router();

/**
 * @swagger
 * /courses:
 *   get:
 *     summary: Get all courses
 *     tags: [Courses]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: level
 *         schema:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 12
 *     responses:
 *       200:
 *         description: List of courses
 */

// Get all courses (public)
router.get(
  "/",
  sanitizeRequest,
  validatePagination(),
  asyncHandler(async (req, res) => {
    const {
      search,
      category,
      level,
      instructorId,
      institutionId,
      priceRange,
      rating,
      page = 1,
      limit = 12,
    } = req.query;

    // Prepare filters
    const filters = {};
    if (search) filters.search = search;
    if (category) filters.category = category;
    if (level) filters.level = level;
    if (instructorId) filters.instructorId = instructorId;
    if (institutionId) filters.institutionId = institutionId;

    // Calculate offset for pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    filters.limit = parseInt(limit);
    filters.offset = offset;

    // Get courses with filters
    const courses = await CourseModel.findAll(filters);

    // Get total count for pagination
    const totalCount = await CourseModel.count(filters);

    return paginatedResponse(res, courses, page, limit, totalCount);
  }),
);

/**
 * @swagger
 * /courses/{id}:
 *   get:
 *     summary: Get course by ID
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Course details
 *       404:
 *         description: Course not found
 */

// Get course by ID (public)
router.get(
  "/:id",
  sanitizeRequest,
  asyncHandler(async (req, res) => {
    const course = await CourseModel.findById(req.params.id);

    if (!course) {
      return notFoundResponse(res, "Course");
    }

    // Add enrollment status for authenticated users
    let enrollmentStatus = null;
    if (req.user) {
      const enrollment = await EnrollmentModel.findByStudentAndCourse(
        req.user.id,
        req.params.id,
      );
      if (enrollment) {
        enrollmentStatus = {
          status: enrollment.completion_status,
          progress: enrollment.progress_percentage,
          enrollmentDate: enrollment.enrollment_date,
        };
      }
    }

    return successResponse(res, {
      course,
      enrollmentStatus,
    });
  }),
);

/**
 * @swagger
 * /courses/instructor/my-courses:
 *   get:
 *     summary: Get instructor's courses
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of instructor's courses
 */

// Get courses by instructor (Instructor only)
router.get(
  "/instructor/my-courses",
  sanitizeRequest,
  authenticateToken,
  requireInstructor,
  asyncHandler(async (req, res) => {
    const courses = await CourseModel.findAll({ instructorId: req.user.id });

    return successResponse(res, courses);
  }),
);

/**
 * @swagger
 * /courses/student/my-courses:
 *   get:
 *     summary: Get student's enrolled courses
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of enrolled courses
 */

// Get enrolled courses (Student only)
router.get(
  "/student/my-courses",
  sanitizeRequest,
  authenticateToken,
  requireStudent,
  asyncHandler(async (req, res) => {
    const enrollments = await EnrollmentModel.findAll({
      studentId: req.user.id,
    });
    const enrolledCourses = await Promise.all(
      enrollments.map(async (enrollment) => {
        const course = await CourseModel.findById(enrollment.course_id);
        return {
          ...course,
          enrollment: {
            id: enrollment.id,
            status: enrollment.completion_status,
            progress: enrollment.progress_percentage,
            enrollmentDate: enrollment.enrollment_date,
            rating: enrollment.rating,
            review: enrollment.review,
          },
        };
      }),
    );

    return successResponse(res, enrolledCourses);
  }),
);

/**
 * @swagger
 * /courses:
 *   post:
 *     summary: Create new course (Instructor only)
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - category
 *               - level
 *               - duration
 *               - price
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               level:
 *                 type: string
 *                 enum: [beginner, intermediate, advanced]
 *               duration:
 *                 type: string
 *               price:
 *                 type: number
 *     responses:
 *       201:
 *         description: Course created successfully
 */

// Create new course (Instructor only)
router.post(
  "/",
  sanitizeRequest,
  authenticateToken,
  requireInstructor,
  [
    check("title").not().isEmpty().trim(),
    check("description").not().isEmpty().trim(),
    check("category").not().isEmpty().trim(),
    check("level").isIn(["beginner", "intermediate", "advanced"]),
    check("duration").not().isEmpty().trim(),
    check("price").isFloat({ min: 0 }),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const courseData = {
      ...req.body,
      instructor_id: req.user.id,
    };

    const newCourse = await CourseModel.create(courseData);

    return successResponse(res, newCourse, "Course created successfully", 201);
  }),
);

/**
 * @swagger
 * /courses/{id}:
 *   patch:
 *     summary: Update course (Instructor only)
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Course updated successfully
 *       403:
 *         description: Access denied
 *       404:
 *         description: Course not found
 */

// Update course (Instructor only)
router.patch(
  "/:id",
  sanitizeRequest,
  authenticateToken,
  requireInstructor,
  [
    check("title").optional().not().isEmpty().trim(),
    check("description").optional().not().isEmpty().trim(),
    check("category").optional().not().isEmpty().trim(),
    check("level").optional().isIn(["beginner", "intermediate", "advanced"]),
    check("duration").optional().not().isEmpty().trim(),
    check("price").optional().isFloat({ min: 0 }),
    check("status").optional().isIn(["active", "inactive", "draft"]),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const course = await CourseModel.findById(req.params.id);

    if (!course) {
      return notFoundResponse(res, "Course");
    }

    if (course.instructor_id !== req.user.id) {
      return errorResponse(res, "Access denied", 403);
    }

    const updatedCourse = await CourseModel.update(req.params.id, req.body);

    return successResponse(res, updatedCourse, "Course updated successfully");
  }),
);

/**
 * @swagger
 * /courses/{id}:
 *   delete:
 *     summary: Delete course (Instructor only)
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Course deleted successfully
 *       400:
 *         description: Cannot delete course with enrolled students
 *       403:
 *         description: Access denied
 *       404:
 *         description: Course not found
 */

// Delete course (Instructor only)
router.delete(
  "/:id",
  sanitizeRequest,
  authenticateToken,
  requireInstructor,
  asyncHandler(async (req, res) => {
    const course = await CourseModel.findById(req.params.id);

    if (!course) {
      return notFoundResponse(res, "Course");
    }

    if (course.instructor_id !== req.user.id) {
      return errorResponse(res, "Access denied", 403);
    }

    // Check if course has enrolled students
    const enrollments = await EnrollmentModel.findAll({
      courseId: req.params.id,
    });
    if (enrollments.length > 0) {
      return errorResponse(
        res,
        "Cannot delete course with enrolled students",
        400,
      );
    }

    const deletedCourse = await CourseModel.delete(req.params.id);

    return successResponse(res, deletedCourse, "Course deleted successfully");
  }),
);

/**
 * @swagger
 * /courses/{id}/enroll:
 *   post:
 *     summary: Enroll in course (Student only)
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       201:
 *         description: Successfully enrolled in course
 *       400:
 *         description: Already enrolled or course not available
 *       404:
 *         description: Course not found
 */

// Enroll in course (Student only)
router.post(
  "/:id/enroll",
  sanitizeRequest,
  authenticateToken,
  requireStudent,
  asyncHandler(async (req, res) => {
    const course = await CourseModel.findById(req.params.id);

    if (!course) {
      return notFoundResponse(res, "Course");
    }

    if (course.status !== "active") {
      return errorResponse(res, "Course is not available for enrollment", 400);
    }

    // Check if already enrolled
    const existingEnrollment = await EnrollmentModel.findByStudentAndCourse(
      req.user.id,
      req.params.id,
    );
    if (existingEnrollment) {
      return errorResponse(res, "Already enrolled in this course", 400);
    }

    // Create enrollment
    const enrollmentData = {
      student_id: req.user.id,
      course_id: parseInt(req.params.id),
      completion_status: "enrolled",
      progress_percentage: 0,
    };

    const newEnrollment = await EnrollmentModel.create(enrollmentData);

    return successResponse(
      res,
      {
        enrollment: newEnrollment,
        course: await CourseModel.findById(req.params.id),
      },
      "Successfully enrolled in course",
      201,
    );
  }),
);

/**
 * @swagger
 * /courses/{id}/rating:
 *   post:
 *     summary: Add rating to course (Student only)
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - rating
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               review:
 *                 type: string
 *     responses:
 *       200:
 *         description: Rating added successfully
 *       400:
 *         description: Validation error
 *       403:
 *         description: Must be enrolled to rate course
 *       404:
 *         description: Course not found
 */

// Add rating to course (Student only)
router.post(
  "/:id/rating",
  sanitizeRequest,
  authenticateToken,
  requireStudent,
  [
    check("rating").isInt({ min: 1, max: 5 }),
    check("review").optional().isLength({ max: 500 }),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const course = await CourseModel.findById(req.params.id);

    if (!course) {
      return notFoundResponse(res, "Course");
    }

    // Check if student is enrolled
    const enrollment = await EnrollmentModel.findByStudentAndCourse(
      req.user.id,
      req.params.id,
    );
    if (!enrollment) {
      return errorResponse(res, "Must be enrolled to rate course", 403);
    }

    // Update enrollment with rating and review
    await EnrollmentModel.update(enrollment.id, {
      rating: req.body.rating,
      review: req.body.review,
    });

    return successResponse(
      res,
      await CourseModel.findById(req.params.id),
      "Rating added successfully",
    );
  }),
);

/**
 * @swagger
 * /courses/meta/categories:
 *   get:
 *     summary: Get course categories
 *     tags: [Courses]
 *     responses:
 *       200:
 *         description: List of categories
 */

// Get course categories (public)
router.get(
  "/meta/categories",
  sanitizeRequest,
  asyncHandler(async (req, res) => {
    const courses = await CourseModel.findAll();
    const categories = [...new Set(courses.map((course) => course.category))];

    return successResponse(res, categories);
  }),
);

module.exports = router;
