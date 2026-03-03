/**
 * Authentication Routes
 */

const express = require("express");
const { check, validationResult } = require("express-validator");
const { authenticateToken } = require("../middleware/auth");
const {
  createTokenPair,
  refreshAccessToken,
  invalidateRefreshToken,
} = require("../middleware/tokenRefresh");
const rateLimit = require("express-rate-limit");
const UserModel = require("../models/User");

const router = express.Router();

// Rate limiter for login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: "Too many login attempts" },
});

// Register
router.post(
  "/register",
  [
    check("email").isEmail().normalizeEmail(),
    check("password").isLength({ min: 6 }),
    check("firstName").trim().notEmpty(),
    check("lastName").trim().notEmpty(),
    check("role").isIn(["student", "instructor"]),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
      }

      const { email, password, firstName, lastName, role } = req.body;

      // Check if user exists
      const existing = await UserModel.findByEmail(email);
      if (existing) {
        return res.status(409).json({
          success: false,
          error: "User already exists",
        });
      }

      // Create user
      const newUser = await UserModel.create({
        email,
        password,
        firstName,
        lastName,
        role: role || "student",
      });

      // Generate tokens
      const tokens = createTokenPair({
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
      });

      res.status(201).json({
        success: true,
        message: "Registration successful",
        data: {
          user: newUser,
          tokens,
        },
      });
    } catch (err) {
      console.error("Registration error:", err);
      res.status(500).json({
        success: false,
        error: err.message || "Registration failed",
      });
    }
  },
);

// Login
router.post(
  "/login",
  loginLimiter,
  [check("email").isEmail().normalizeEmail(), check("password").exists()],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
      }

      const { email, password } = req.body;

      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          error: "Invalid credentials",
        });
      }

      const valid = await UserModel.comparePassword(
        password,
        user.password_hash,
      );
      if (!valid) {
        return res.status(401).json({
          success: false,
          error: "Invalid credentials",
        });
      }

      const tokens = createTokenPair({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      const { password_hash, ...userResponse } = user;

      res.json({
        success: true,
        message: "Login successful",
        data: {
          user: userResponse,
          tokens,
        },
      });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({
        success: false,
        error: err.message || "Login failed",
      });
    }
  },
);

// Refresh token
router.post("/refresh", async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      error: "Refresh token required",
    });
  }

  try {
    const tokens = await refreshAccessToken(refreshToken);
    res.json({
      success: true,
      data: tokens,
    });
  } catch (err) {
    res.status(401).json({
      success: false,
      error: err.message,
    });
  }
});

// Logout
router.post("/logout", (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    invalidateRefreshToken(refreshToken);
  }
  res.json({
    success: true,
    message: "Logged out successfully",
  });
});

// Get profile
router.get("/profile", authenticateToken, async (req, res) => {
  try {
    const user = await UserModel.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    const { password_hash, ...userResponse } = user;
    res.json({
      success: true,
      data: userResponse,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

module.exports = router;
