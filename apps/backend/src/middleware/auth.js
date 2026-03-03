const jwt = require("jsonwebtoken");

// User roles constants
const UserRole = {
  STUDENT: "student",
  INSTRUCTOR: "instructor",
  ADMIN: "admin",
  INSTITUTION: "institution",
};

// JWT verification middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      error: "Access token required",
    });
  }

  jwt.verify(
    token,
    process.env.JWT_SECRET || "your-secret-key",
    (err, user) => {
      if (err) {
        console.error("JWT Verification Error:", err);
        return res.status(403).json({
          success: false,
          error: "Invalid or expired token",
        });
      }

      req.user = user;
      next();
    }
  );
};

// Role-based authorization middleware
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: "Authentication required",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: "Insufficient permissions",
      });
    }

    next();
  };
};

// Specific role middlewares
const requireStudent = authorizeRoles(UserRole.STUDENT);
const requireInstructor = authorizeRoles(UserRole.INSTRUCTOR);
const requireAdmin = authorizeRoles(UserRole.ADMIN);
const requireInstitution = authorizeRoles(UserRole.INSTITUTION);

module.exports = {
  authenticateToken,
  authorizeRoles,
  requireStudent,
  requireInstructor,
  requireAdmin,
  requireInstitution,
};
