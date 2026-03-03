/**
 * Token Refresh Mechanism
 * Implements secure JWT token refresh with rotation
 */

const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// Token configuration
const TOKEN_CONFIG = {
  accessTokenExpiry: "15m", // Short-lived access token (15 minutes)
  refreshTokenExpiry: "7d", // Longer-lived refresh token (7 days)
  refreshTokenRotation: true, // Rotate refresh tokens on use
};

// Refresh token storage (in production, use Redis or database)
const refreshTokenStore = new Map();

// Generate secure random token
const generateSecureToken = (length = 64) => {
  return crypto.randomBytes(length).toString("hex");
};

// Create new token pair
const createTokenPair = (payload) => {
  const accessToken = jwt.sign(
    payload,
    process.env.JWT_SECRET || "your-secret-key",
    {
      expiresIn: TOKEN_CONFIG.accessTokenExpiry,
    },
  );

  const refreshToken = generateSecureToken();

  // Store refresh token with metadata
  refreshTokenStore.set(refreshToken, {
    userId: payload.id,
    role: payload.role,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    tokenFamily: generateSecureToken(32), // Used for token family tracking
  });

  return {
    accessToken,
    refreshToken,
    expiresIn: TOKEN_CONFIG.accessTokenExpiry,
  };
};

// Verify and refresh token
const refreshAccessToken = async (refreshToken) => {
  try {
    // Check if refresh token exists
    const tokenData = refreshTokenStore.get(refreshToken);

    if (!tokenData) {
      throw new Error("Invalid refresh token");
    }

    // Check if token has expired
    if (new Date() > tokenData.expiresAt) {
      refreshTokenStore.delete(refreshToken);
      throw new Error("Refresh token expired");
    }

    // If token rotation is enabled, invalidate old and create new
    if (TOKEN_CONFIG.refreshTokenRotation) {
      refreshTokenStore.delete(refreshToken);
    }

    // Generate new token pair
    const newTokens = createTokenPair({
      id: tokenData.userId,
      email: "", // Will be populated from database in real implementation
      role: tokenData.role,
    });

    return {
      ...newTokens,
      requiresReauth: false, // Could be set true for sensitive changes
    };
  } catch (error) {
    throw error;
  }
};

// Verify access token
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET || "your-secret-key");
  } catch (error) {
    return null;
  }
};

// Invalidate refresh token (logout)
const invalidateRefreshToken = (refreshToken) => {
  refreshTokenStore.delete(refreshToken);
  return true;
};

// Invalidate all tokens for a user (logout all devices)
const invalidateAllUserTokens = (userId) => {
  for (const [token, data] of refreshTokenStore.entries()) {
    if (data.userId === userId) {
      refreshTokenStore.delete(token);
    }
  }
  return true;
};

module.exports = {
  TOKEN_CONFIG,
  createTokenPair,
  refreshAccessToken,
  verifyAccessToken,
  invalidateRefreshToken,
  invalidateAllUserTokens,
  generateSecureToken,
};
