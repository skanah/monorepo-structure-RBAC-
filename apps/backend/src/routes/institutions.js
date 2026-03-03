/**
 * @swagger
 * tags:
 *   name: Institutions
 *   description: Educational institution endpoints
 */

const express = require("express");
const { check, validationResult } = require("express-validator");
const { authenticateToken, requireAdmin } = require("../middleware/auth");
const InstitutionModel = require("../models/Institution");
const {
  successResponse,
  errorResponse,
  validationErrorResponse,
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
 * /institutions:
 *   get:
 *     summary: Get all institutions
 *     tags: [Institutions]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [university, polytechnic, college]
 *       - in: query
 *         name: state
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of institutions
 */

// Get all institutions
router.get(
  "/",
  sanitizeRequest,
  validatePagination(),
  asyncHandler(async (req, res) => {
    const {
      search,
      type,
      state,
      accreditation,
      program,
      page = 1,
      limit = 10,
    } = req.query;

    // Prepare filters
    const filters = {};
    if (search) filters.search = search;
    if (type) filters.type = type;
    if (state) filters.state = state;
    if (accreditation) filters.accreditation = accreditation;
    if (program) filters.program = program;

    // Calculate offset for pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    filters.limit = parseInt(limit);
    filters.offset = offset;

    // Get institutions with filters
    const institutions = await InstitutionModel.findAll(filters);

    // Get total count for pagination
    const totalCount = await InstitutionModel.count({
      search,
      type,
      state,
      accreditation,
    });

    return paginatedResponse(res, institutions, page, limit, totalCount);
  }),
);

/**
 * @swagger
 * /institutions/{id}:
 *   get:
 *     summary: Get institution by ID
 *     tags: [Institutions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Institution details
 *       404:
 *         description: Institution not found
 */

// Get institution by ID
router.get(
  "/:id",
  sanitizeRequest,
  asyncHandler(async (req, res) => {
    const institution = await InstitutionModel.findById(req.params.id);

    if (!institution) {
      return notFoundResponse(res, "Institution");
    }

    return successResponse(res, institution);
  }),
);

/**
 * @swagger
 * /institutions:
 *   post:
 *     summary: Create new institution (Admin only)
 *     tags: [Institutions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - type
 *               - state
 *               - accreditation
 *               - address
 *               - programs
 *             properties:
 *               name:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [university, polytechnic, college]
 *               state:
 *                 type: string
 *               accreditation:
 *                 type: string
 *               address:
 *                 type: string
 *               programs:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Institution created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin access required
 */

// Create new institution (Admin only)
router.post(
  "/",
  sanitizeRequest,
  authenticateToken,
  requireAdmin,
  [
    check("name").not().isEmpty().trim(),
    check("type").isIn(["university", "polytechnic", "college"]),
    check("state").not().isEmpty().trim(),
    check("accreditation").not().isEmpty().trim(),
    check("address").not().isEmpty().trim(),
    check("programs").isArray({ min: 1 }),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const institutionData = req.body;
    const newInstitution = await InstitutionModel.create(institutionData);

    return successResponse(
      res,
      newInstitution,
      "Institution created successfully",
      201,
    );
  }),
);

/**
 * @swagger
 * /institutions/{id}:
 *   put:
 *     summary: Update institution (Admin only)
 *     tags: [Institutions]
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
 *             properties:
 *               name:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [university, polytechnic, college]
 *               state:
 *                 type: string
 *               accreditation:
 *                 type: string
 *               address:
 *                 type: string
 *               programs:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Institution updated successfully
 *       404:
 *         description: Institution not found
 */

// Update institution (Admin only)
router.put(
  "/:id",
  sanitizeRequest,
  authenticateToken,
  requireAdmin,
  [
    check("name").optional().not().isEmpty().trim(),
    check("type").optional().isIn(["university", "polytechnic", "college"]),
    check("state").optional().not().isEmpty().trim(),
    check("accreditation").optional().not().isEmpty().trim(),
    check("address").optional().not().isEmpty().trim(),
    check("programs").optional().isArray({ min: 1 }),
  ],
  validate,
  asyncHandler(async (req, res) => {
    const institution = await InstitutionModel.update(req.params.id, req.body);

    if (!institution) {
      return notFoundResponse(res, "Institution");
    }

    return successResponse(
      res,
      institution,
      "Institution updated successfully",
    );
  }),
);

/**
 * @swagger
 * /institutions/{id}:
 *   delete:
 *     summary: Delete institution (Admin only)
 *     tags: [Institutions]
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
 *         description: Institution deleted successfully
 *       404:
 *         description: Institution not found
 */

// Delete institution (Admin only)
router.delete(
  "/:id",
  sanitizeRequest,
  authenticateToken,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const institution = await InstitutionModel.delete(req.params.id);

    if (!institution) {
      return notFoundResponse(res, "Institution");
    }

    return successResponse(
      res,
      institution,
      "Institution deleted successfully",
    );
  }),
);

/**
 * @swagger
 * /institutions/stats/overview:
 *   get:
 *     summary: Get institution statistics
 *     tags: [Institutions]
 *     responses:
 *       200:
 *         description: Institution statistics
 */

// Get institution statistics
router.get(
  "/stats/overview",
  sanitizeRequest,
  asyncHandler(async (req, res) => {
    const institutions = await InstitutionModel.findAll();

    const stats = {
      total: institutions.length,
      byType: {
        university: institutions.filter((inst) => inst.type === "university")
          .length,
        polytechnic: institutions.filter((inst) => inst.type === "polytechnic")
          .length,
        college: institutions.filter((inst) => inst.type === "college").length,
      },
      byState: {},
      byAccreditation: {},
    };

    // Count by state
    institutions.forEach((inst) => {
      stats.byState[inst.state] = (stats.byState[inst.state] || 0) + 1;
    });

    // Count by accreditation
    institutions.forEach((inst) => {
      stats.byAccreditation[inst.accreditation] =
        (stats.byAccreditation[inst.accreditation] || 0) + 1;
    });

    return successResponse(res, stats);
  }),
);

module.exports = router;
