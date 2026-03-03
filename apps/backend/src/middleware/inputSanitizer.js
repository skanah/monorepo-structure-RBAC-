/**
 * Input Validation and Sanitization Middleware
 * Uses express-validator for comprehensive input handling
 */

const { body, param, query, validationResult } = require("express-validator");

// Sanitize string inputs to prevent XSS
const sanitizeString = (value) => {
  if (typeof value !== "string") return value;
  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<[^>]*>/g, "")
    .trim();
};

// Common validation rules
const validateEmail = (field = "email") => [
  body(field)
    .trim()
    .normalizeEmail()
    .isEmail()
    .withMessage("Please provide a valid email address")
    .bail()
    .customSanitizer(sanitizeString),
];

const validatePassword = (field = "password") => [
  body(field)
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be between 8 and 128 characters")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage(
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
    )
    .bail()
    .customSanitizer(sanitizeString),
];

const validateName = (field = "firstName", minLength = 2, maxLength = 50) => [
  body(field)
    .trim()
    .isLength({ min: minLength, max: maxLength })
    .withMessage(
      `${field} must be between ${minLength} and ${maxLength} characters`,
    )
    .matches(/^[a-zA-Z\s\-']+$/)
    .withMessage(
      `${field} can only contain letters, spaces, hyphens, and apostrophes`,
    )
    .bail()
    .customSanitizer(sanitizeString),
];

const validateRole = (field = "role") => [
  body(field)
    .trim()
    .isIn(["student", "instructor", "admin", "institution"])
    .withMessage("Invalid role specified")
    .bail()
    .customSanitizer(sanitizeString),
];

const validateUUID = (field = "id") => [
  param(field)
    .isUUID()
    .withMessage("Invalid ID format")
    .bail()
    .customSanitizer(sanitizeString),
];

const validatePagination = () => [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer")
    .toInt(),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
    .toInt(),
];

// Middleware to check validation results
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
      value: err.value,
    }));

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: formattedErrors,
      timestamp: new Date().toISOString(),
    });
  }
  next();
};

// Additional sanitization middleware
const sanitizeRequest = (req, res, next) => {
  const sanitizeObject = (obj) => {
    if (typeof obj !== "object" || obj === null) return obj;

    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === "string") {
        sanitized[key] = sanitizeString(value);
      } else if (Array.isArray(value)) {
        sanitized[key] = value.map((item) =>
          typeof item === "string" ? sanitizeString(item) : item,
        );
      } else if (typeof value === "object") {
        sanitized[key] = sanitizeObject(value);
      } else {
        sanitized[key] = value;
      }
    }
    return sanitized;
  };

  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }

  next();
};

// Rate limiting per user (stricter than global)
const userRateLimiter = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // Limit each user to 50 requests per windowMs
  message: {
    success: false,
    error: "Too many requests from this user, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
};

// Stricter limits for sensitive endpoints
const sensitiveEndpointLimiter = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each user to 10 requests per windowMs
  message: {
    success: false,
    error: "Too many attempts, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
};

module.exports = {
  validate,
  sanitizeRequest,
  validateEmail,
  validatePassword,
  validateName,
  validateRole,
  validateUUID,
  validatePagination,
  sanitizeString,
  userRateLimiter,
  sensitiveEndpointLimiter,
};
