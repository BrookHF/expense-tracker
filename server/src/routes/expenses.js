const express = require('express');
const { body, param, query } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const { validate, commonValidations } = require('../middleware/validation');
const {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getExpenseStats
} = require('../controllers/expenseController');

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// @route   POST /api/expenses
// @desc    Create a new expense
// @access  Private
router.post('/', [
  body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be a positive number greater than 0'),
  body('description')
    .isLength({ min: 1, max: 255 })
    .withMessage('Description must be between 1 and 255 characters')
    .trim(),
  body('date')
    .isISO8601()
    .withMessage('Date must be a valid ISO 8601 date'),
  body('categoryId')
    .notEmpty()
    .withMessage('Category ID is required'),
  body('location')
    .optional()
    .isLength({ max: 255 })
    .withMessage('Location must be less than 255 characters')
    .trim(),
  body('receiptUrl')
    .optional()
    .isURL()
    .withMessage('Receipt URL must be a valid URL'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes must be less than 1000 characters')
    .trim(),
  body('isRecurring')
    .optional()
    .isBoolean()
    .withMessage('isRecurring must be a boolean value'),
  body('recurringId')
    .optional()
    .isString()
    .withMessage('Recurring ID must be a string'),
  body('tagIds')
    .optional()
    .isArray()
    .withMessage('Tag IDs must be an array')
], validate, createExpense);

// @route   GET /api/expenses
// @desc    Get all expenses for the authenticated user
// @access  Private
router.get('/', [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('categoryId')
    .optional()
    .isString()
    .withMessage('Category ID must be a string'),
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid ISO 8601 date'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid ISO 8601 date'),
  query('minAmount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Minimum amount must be a non-negative number'),
  query('maxAmount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Maximum amount must be a non-negative number'),
  query('search')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search term must be between 1 and 100 characters'),
  query('sortBy')
    .optional()
    .isIn(['amount', 'date', 'description', 'createdAt'])
    .withMessage('Sort by must be one of: amount, date, description, createdAt'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be either asc or desc')
], validate, getExpenses);

// @route   GET /api/expenses/stats/summary
// @desc    Get expense statistics
// @access  Private
router.get('/stats/summary', [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid ISO 8601 date'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid ISO 8601 date'),
  query('categoryId')
    .optional()
    .isString()
    .withMessage('Category ID must be a string')
], validate, getExpenseStats);

// @route   GET /api/expenses/:id
// @desc    Get a single expense by ID
// @access  Private
router.get('/:id', [
  param('id')
    .notEmpty()
    .withMessage('Expense ID is required')
], validate, getExpenseById);

// @route   PUT /api/expenses/:id
// @desc    Update an expense
// @access  Private
router.put('/:id', [
  param('id')
    .notEmpty()
    .withMessage('Expense ID is required'),
  body('amount')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be a positive number greater than 0'),
  body('description')
    .optional()
    .isLength({ min: 1, max: 255 })
    .withMessage('Description must be between 1 and 255 characters')
    .trim(),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Date must be a valid ISO 8601 date'),
  body('categoryId')
    .optional()
    .isString()
    .withMessage('Category ID must be a string'),
  body('location')
    .optional()
    .isLength({ max: 255 })
    .withMessage('Location must be less than 255 characters')
    .trim(),
  body('receiptUrl')
    .optional()
    .isURL()
    .withMessage('Receipt URL must be a valid URL'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes must be less than 1000 characters')
    .trim(),
  body('isRecurring')
    .optional()
    .isBoolean()
    .withMessage('isRecurring must be a boolean value'),
  body('recurringId')
    .optional()
    .isString()
    .withMessage('Recurring ID must be a string'),
  body('tagIds')
    .optional()
    .isArray()
    .withMessage('Tag IDs must be an array')
], validate, updateExpense);

// @route   DELETE /api/expenses/:id
// @desc    Delete an expense
// @access  Private
router.delete('/:id', [
  param('id')
    .notEmpty()
    .withMessage('Expense ID is required')
], validate, deleteExpense);

module.exports = router;

