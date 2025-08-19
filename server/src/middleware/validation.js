const { validationResult } = require('express-validator');

// Middleware to check for validation errors
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => ({
      field: error.path || error.param,
      message: error.msg,
      value: error.value
    }));

    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation failed',
        details: errorMessages
      }
    });
  }
  
  next();
};

// Common validation rules
const commonValidations = {
  // ID validation
  validateId: {
    in: ['params'],
    isMongoId: {
      errorMessage: 'Invalid ID format'
    }
  },

  // Pagination validation
  validatePagination: {
    page: {
      in: ['query'],
      optional: true,
      isInt: {
        options: { min: 1 },
        errorMessage: 'Page must be a positive integer'
      },
      toInt: true
    },
    limit: {
      in: ['query'],
      optional: true,
      isInt: {
        options: { min: 1, max: 100 },
        errorMessage: 'Limit must be between 1 and 100'
      },
      toInt: true
    }
  },

  // Date validation
  validateDate: {
    in: ['body'],
    isISO8601: {
      errorMessage: 'Date must be a valid ISO 8601 date'
    }
  },

  // Amount validation
  validateAmount: {
    in: ['body'],
    isFloat: {
      options: { min: 0.01 },
      errorMessage: 'Amount must be a positive number greater than 0'
    },
    toFloat: true
  },

  // Email validation
  validateEmail: {
    in: ['body'],
    isEmail: {
      errorMessage: 'Please provide a valid email address'
    },
    normalizeEmail: true
  },

  // Password validation
  validatePassword: {
    in: ['body'],
    isLength: {
      options: { min: 6 },
      errorMessage: 'Password must be at least 6 characters long'
    },
    matches: {
      options: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      errorMessage: 'Password must contain at least one lowercase letter, one uppercase letter, and one number'
    }
  },

  // Username validation
  validateUsername: {
    in: ['body'],
    isLength: {
      options: { min: 3, max: 30 },
      errorMessage: 'Username must be between 3 and 30 characters'
    },
    matches: {
      options: /^[a-zA-Z0-9_]+$/,
      errorMessage: 'Username can only contain letters, numbers, and underscores'
    }
  }
};

// Sanitization helpers
const sanitize = {
  // Remove HTML tags and trim whitespace
  cleanString: (value) => {
    if (typeof value === 'string') {
      return value.replace(/<[^>]*>/g, '').trim();
    }
    return value;
  },

  // Convert to lowercase for emails and usernames
  toLowerCase: (value) => {
    if (typeof value === 'string') {
      return value.toLowerCase();
    }
    return value;
  },

  // Remove extra spaces
  normalizeSpaces: (value) => {
    if (typeof value === 'string') {
      return value.replace(/\s+/g, ' ');
    }
    return value;
  }
};

module.exports = {
  validate,
  commonValidations,
  sanitize
};

