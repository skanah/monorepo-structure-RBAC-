const express = require("express");
const cors = require("cors");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
require("dotenv").config();
const db = require("../db/connection");
const authRoutes = require("./routes/auth");
const institutionRoutes = require("./routes/institutions");
const applicationRoutes = require("./routes/applications");
const courseRoutes = require("./routes/courses");
const enrollmentRoutes = require("./routes/enrollments");
const adminRoutes = require("./routes/admin");
const paymentRoutes = require("./routes/payments");
const { authenticateToken } = require("./middleware/auth");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./docs/swagger");
const { sanitizeRequest } = require("./middleware/inputSanitizer");
const { handleUploadErrors } = require("./middleware/fileUpload");

const app = express();
const port = process.env.PORT || 3001;

// Security middleware
app.use(helmet()); // Sets security headers

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: "Too many requests from this IP, please try again later.",
  },
});
app.use(limiter);

// Allow requests from frontend origin
const corsOptions = {
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Input sanitization middleware
app.use(sanitizeRequest);

// File upload error handling
app.use(handleUploadErrors);

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Swagger API documentation
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customCss: `
      .topbar-wrapper { background-color: #1a1a2e; }
      .swagger-ui .info { margin: 20px 0; }
      .swagger-ui .scheme-container { background-color: #1a1a2e; }
    `,
    customSiteTitle: "NVU Backend API Documentation",
  }),
);

// Basic route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to NVU Backend API",
    documentation: "/api-docs",
    health: "/health",
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    success: true,
    status: "OK",
    timestamp: new Date().toISOString(),
  });
});

// Auth routes
app.use("/auth", authRoutes);

// Institution routes
app.use("/institutions", institutionRoutes);

// Application routes
app.use("/applications", applicationRoutes);

// Course routes (LMS)
app.use("/courses", courseRoutes);

// Enrollment routes (LMS)
app.use("/enrollments", enrollmentRoutes);

// Admin routes
app.use("/admin", adminRoutes);

// Payment routes
app.use("/payments", paymentRoutes);

// Protected route example
app.get("/protected", authenticateToken, (req, res) => {
  res.json({
    success: true,
    message: "This is a protected route",
    user: req.user,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Endpoint not found",
    timestamp: new Date().toISOString(),
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    error:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
    timestamp: new Date().toISOString(),
  });
});

// Start server
app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
  console.log(`API Documentation: http://localhost:${port}/api-docs`);
});

module.exports = app;
