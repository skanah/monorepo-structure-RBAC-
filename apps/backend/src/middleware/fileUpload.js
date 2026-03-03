/**
 * File Upload Security Configuration
 * Secure file handling with multer
 */

const multer = require("multer");
const path = require("path");
const crypto = require("crypto");

// Allowed file types configuration
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];
const ALLOWED_DOCUMENT_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
];

// Maximum file sizes
const MAX_FILE_SIZES = {
  image: 5 * 1024 * 1024, // 5MB
  document: 10 * 1024 * 1024, // 10MB
  video: 50 * 1024 * 1024, // 50MB
  audio: 20 * 1024 * 1024, // 20MB
};

// Custom storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = "uploads/";

    // Organize files by type
    if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      uploadPath += "images/";
    } else if (ALLOWED_DOCUMENT_TYPES.includes(file.mimetype)) {
      uploadPath += "documents/";
    } else {
      uploadPath += "others/";
    }

    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with original extension
    const uniqueSuffix = crypto.randomBytes(16).toString("hex");
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

// File filter for security
const fileFilter = (allowedTypes) => {
  return (req, file, cb) => {
    // Check file type against allowed types
    if (allowedTypes.includes(file.mimetype)) {
      // Additional check for file extension to prevent type spoofing
      const ext = path.extname(file.originalname).toLowerCase();
      const allowedExtensions = {
        "image/jpeg": [".jpg", ".jpeg"],
        "image/png": [".png"],
        "image/gif": [".gif"],
        "image/webp": [".webp"],
        "application/pdf": [".pdf"],
        "application/msword": [".doc"],
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
          [".docx"],
        "application/vnd.ms-excel": [".xls"],
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
          ".xlsx",
        ],
        "text/plain": [".txt"],
      };

      if (allowedExtensions[file.mimetype]?.includes(ext)) {
        cb(null, true);
      } else {
        cb(new Error("File extension mismatch detected"), false);
      }
    } else {
      cb(new Error(`File type ${file.mimetype} is not allowed`), false);
    }
  };
};

// Create multer upload instances for different use cases

// Image upload (profile pictures, course thumbnails, etc.)
const uploadImage = multer({
  storage,
  fileFilter: fileFilter(ALLOWED_IMAGE_TYPES),
  limits: {
    fileSize: MAX_FILE_SIZES.image,
    files: 5, // Maximum 5 files at once
  },
});

// Document upload (resumes, certificates, etc.)
const uploadDocument = multer({
  storage,
  fileFilter: fileFilter(ALLOWED_DOCUMENT_TYPES),
  limits: {
    fileSize: MAX_FILE_SIZES.document,
    files: 5,
  },
});

// General file upload with stricter limits
const uploadGeneral = multer({
  storage,
  fileFilter: fileFilter([...ALLOWED_IMAGE_TYPES, ...ALLOWED_DOCUMENT_TYPES]),
  limits: {
    fileSize: MAX_FILE_SIZES.document, // Default to document size limit
    files: 3,
  },
});

// Video upload (for course content - requires authentication)
const uploadVideo = multer({
  storage: multer.diskStorage({
    destination: "uploads/videos/",
    filename: (req, file, cb) => {
      const uniqueSuffix = crypto.randomBytes(16).toString("hex");
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${uniqueSuffix}${ext}`);
    },
  }),
  fileFilter: fileFilter([
    "video/mp4",
    "video/webm",
    "video/quicktime",
    "video/x-msvideo",
  ]),
  limits: {
    fileSize: MAX_FILE_SIZES.video,
    files: 1,
  },
});

// Error handling middleware for multer
const handleUploadErrors = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    let message = "File upload error";
    let statusCode = 400;

    switch (err.code) {
      case "LIMIT_FILE_SIZE":
        message = `File size exceeds maximum allowed size (${err.field === "video" ? "50MB" : "10MB"})`;
        break;
      case "LIMIT_FILE_COUNT":
        message = `Too many files. Maximum allowed: ${err.field === "video" ? 1 : 5}`;
        break;
      case "LIMIT_UNEXPECTED_FILE":
        message = "Unexpected file field";
        statusCode = 422;
        break;
      default:
        message = err.message;
    }

    return res.status(statusCode).json({
      success: false,
      error: message,
      timestamp: new Date().toISOString(),
    });
  }

  if (err) {
    return res.status(400).json({
      success: false,
      error: err.message,
      timestamp: new Date().toISOString(),
    });
  }

  next();
};

// Helper to validate file before processing
const validateFile = (file, allowedTypes, maxSize) => {
  if (!file) {
    return { valid: false, error: "No file uploaded" };
  }

  if (!allowedTypes.includes(file.mimetype)) {
    return { valid: false, error: "File type not allowed" };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File size exceeds maximum of ${maxSize / (1024 * 1024)}MB`,
    };
  }

  return { valid: true };
};

module.exports = {
  uploadImage,
  uploadDocument,
  uploadGeneral,
  uploadVideo,
  handleUploadErrors,
  validateFile,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_DOCUMENT_TYPES,
  MAX_FILE_SIZES,
};
