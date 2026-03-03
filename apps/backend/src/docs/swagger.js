/**
 * Swagger API Documentation Configuration
 */

const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "NVU Backend API",
      version: "1.0.0",
      description: "API documentation for NVU Backend - Educational Platform",
      contact: {
        name: "API Support",
        email: "support@nvu.com",
      },
      license: {
        name: "MIT",
        url: "https://opensource.org/licenses/MIT",
      },
    },
    servers: [
      {
        url: "http://localhost:3001",
        description: "Development server",
      },
      {
        url: process.env.API_URL || "https://api.nvu.com",
        description: "Production server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter JWT token in the format: Bearer <token>",
        },
      },
      schemas: {
        // Common response schemas
        Error: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            error: {
              type: "string",
              example: "An error occurred",
            },
            timestamp: {
              type: "string",
              format: "date-time",
              example: "2024-01-01T00:00:00.000Z",
            },
          },
        },
        ValidationError: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            message: {
              type: "string",
              example: "Validation failed",
            },
            errors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  field: {
                    type: "string",
                    example: "email",
                  },
                  message: {
                    type: "string",
                    example: "Please provide a valid email address",
                  },
                },
              },
            },
            timestamp: {
              type: "string",
              format: "date-time",
            },
          },
        },
        // User schemas
        User: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
              example: "123e4567-e89b-12d3-a456-426614174000",
            },
            email: {
              type: "string",
              format: "email",
              example: "user@example.com",
            },
            firstName: {
              type: "string",
              example: "John",
            },
            lastName: {
              type: "string",
              example: "Doe",
            },
            role: {
              type: "string",
              enum: ["student", "instructor", "admin", "institution"],
              example: "student",
            },
            createdAt: {
              type: "string",
              format: "date-time",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        AuthTokens: {
          type: "object",
          properties: {
            accessToken: {
              type: "string",
              example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            },
            refreshToken: {
              type: "string",
              example: "abc123def456...",
            },
            expiresIn: {
              type: "string",
              example: "15m",
            },
          },
        },
        // Pagination schemas
        PaginationMeta: {
          type: "object",
          properties: {
            page: {
              type: "integer",
              example: 1,
            },
            limit: {
              type: "integer",
              example: 10,
            },
            total: {
              type: "integer",
              example: 100,
            },
            totalPages: {
              type: "integer",
              example: 10,
            },
            hasNextPage: {
              type: "boolean",
              example: true,
            },
            hasPrevPage: {
              type: "boolean",
              example: false,
            },
          },
        },
        // Institution schemas
        Institution: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
            },
            name: {
              type: "string",
              example: "Example University",
            },
            type: {
              type: "string",
              enum: ["university", "polytechnic", "college"],
              example: "university",
            },
            state: {
              type: "string",
              example: "California",
            },
            accreditation: {
              type: "string",
              example: "Accredited",
            },
            address: {
              type: "string",
              example: "123 University Ave",
            },
            programs: {
              type: "array",
              items: {
                type: "string",
              },
              example: ["Computer Science", "Business Administration"],
            },
          },
        },
        // Course schemas
        Course: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
            },
            title: {
              type: "string",
              example: "Introduction to Programming",
            },
            description: {
              type: "string",
              example: "Learn the basics of programming",
            },
            category: {
              type: "string",
              example: "Technology",
            },
            level: {
              type: "string",
              enum: ["beginner", "intermediate", "advanced"],
              example: "beginner",
            },
            duration: {
              type: "string",
              example: "8 weeks",
            },
            price: {
              type: "number",
              example: 99.99,
            },
            instructor_id: {
              type: "string",
              format: "uuid",
            },
            institution_id: {
              type: "string",
              format: "uuid",
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
    tags: [
      {
        name: "Authentication",
        description: "User authentication endpoints",
      },
      {
        name: "Institutions",
        description: "Educational institution endpoints",
      },
      {
        name: "Courses",
        description: "Course management endpoints",
      },
      {
        name: "Enrollments",
        description: "Course enrollment endpoints",
      },
      {
        name: "Applications",
        description: "Application submission endpoints",
      },
      {
        name: "Payments",
        description: "Payment processing endpoints",
      },
      {
        name: "Admin",
        description: "Administrative endpoints",
      },
    ],
  },
  apis: ["./src/routes/*.js"], // Path to the API routes
};

module.exports = swaggerJsdoc(options);
