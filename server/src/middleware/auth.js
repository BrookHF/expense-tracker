const jwt = require('jsonwebtoken');
const { prisma } = require('../config/database');
const { ApiError } = require('./errorMiddleware');

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      throw new ApiError('Access token required', 401);
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user still exists and is active
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        isActive: true,
        createdAt: true
      }
    });

    if (!user) {
      throw new ApiError('User not found', 401);
    }

    if (!user.isActive) {
      throw new ApiError('User account is deactivated', 401);
    }

    // Add user info to request object
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      next(new ApiError('Invalid token', 401));
    } else if (error.name === 'TokenExpiredError') {
      next(new ApiError('Token expired', 401));
    } else {
      next(error);
    }
  }
};

// Optional authentication middleware (doesn't throw error if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          isActive: true
        }
      });

      if (user && user.isActive) {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication if token is invalid
    next();
  }
};

// Role-based access control (for future use)
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError('Authentication required', 401));
    }

    // For now, all authenticated users have the same role
    // This can be extended later with actual role system
    if (roles.includes('user')) {
      next();
    } else {
      next(new ApiError('Insufficient permissions', 403));
    }
  };
};

// Check if user owns the resource
const checkOwnership = (modelName) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return next(new ApiError('Authentication required', 401));
      }

      const resourceId = req.params.id;
      const resource = await prisma[modelName].findUnique({
        where: { id: resourceId },
        select: { userId: true }
      });

      if (!resource) {
        return next(new ApiError('Resource not found', 404));
      }

      if (resource.userId !== req.user.id) {
        return next(new ApiError('Access denied', 403));
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Generate refresh token
const generateRefreshToken = (userId) => {
  return jwt.sign(
    { userId, type: 'refresh' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
  );
};

module.exports = {
  authenticateToken,
  optionalAuth,
  requireRole,
  checkOwnership,
  generateToken,
  generateRefreshToken
};

