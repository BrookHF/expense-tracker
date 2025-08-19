const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const { ApiError } = require('../middleware/errorMiddleware');
const { asyncHandler } = require('../middleware/asyncHandler');
const { prisma } = require('../config/database');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Validation rules
const categoryValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Category name must be between 1 and 50 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description must be less than 200 characters'),
  body('color')
    .optional()
    .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    .withMessage('Color must be a valid hex color'),
  body('icon')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Icon must be less than 50 characters'),
];

// Get all categories for the authenticated user
router.get('/', asyncHandler(async (req, res) => {
  const { search, sortBy = 'name', sortOrder = 'asc' } = req.query;
  const userId = req.user.id;

  let where = { userId };
  
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  const categories = await prisma.category.findMany({
    where,
    orderBy: { [sortBy]: sortOrder },
    include: {
      _count: {
        select: { expenses: true }
      }
    }
  });

  res.json({
    success: true,
    data: categories
  });
}));

// Get category by ID
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const category = await prisma.category.findFirst({
    where: { id: parseInt(id), userId },
    include: {
      expenses: {
        select: {
          id: true,
          amount: true,
          description: true,
          date: true
        },
        orderBy: { date: 'desc' },
        take: 10
      }
    }
  });

  if (!category) {
    throw new ApiError('Category not found', 404);
  }

  res.json({
    success: true,
    data: category
  });
}));

// Create new category
router.post('/', categoryValidation, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError('Validation failed', 400, errors.array());
  }

  const { name, description, color, icon } = req.body;
  const userId = req.user.id;

  // Check if category name already exists for this user
  const existingCategory = await prisma.category.findFirst({
    where: { name: { equals: name, mode: 'insensitive' }, userId }
  });

  if (existingCategory) {
    throw new ApiError('Category with this name already exists', 409);
  }

  const category = await prisma.category.create({
    data: {
      name,
      description,
      color,
      icon,
      userId
    }
  });

  res.status(201).json({
    success: true,
    data: category,
    message: 'Category created successfully'
  });
}));

// Update category
router.put('/:id', categoryValidation, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError('Validation failed', 400, errors.array());
  }

  const { id } = req.params;
  const { name, description, color, icon } = req.body;
  const userId = req.user.id;

  // Check if category exists and belongs to user
  const existingCategory = await prisma.category.findFirst({
    where: { id: parseInt(id), userId }
  });

  if (!existingCategory) {
    throw new ApiError('Category not found', 404);
  }

  // Check if new name conflicts with existing category (excluding current one)
  if (name && name !== existingCategory.name) {
    const nameConflict = await prisma.category.findFirst({
      where: { 
        name: { equals: name, mode: 'insensitive' }, 
        userId,
        id: { not: parseInt(id) }
      }
    });

    if (nameConflict) {
      throw new ApiError('Category with this name already exists', 409);
    }
  }

  const updatedCategory = await prisma.category.update({
    where: { id: parseInt(id) },
    data: { name, description, color, icon }
  });

  res.json({
    success: true,
    data: updatedCategory,
    message: 'Category updated successfully'
  });
}));

// Delete category
router.delete('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  // Check if category exists and belongs to user
  const category = await prisma.category.findFirst({
    where: { id: parseInt(id), userId },
    include: { _count: { select: { expenses: true } } }
  });

  if (!category) {
    throw new ApiError('Category not found', 404);
  }

  // Check if category has expenses
  if (category._count.expenses > 0) {
    throw new ApiError('Cannot delete category with existing expenses', 400);
  }

  await prisma.category.delete({
    where: { id: parseInt(id) }
  });

  res.json({
    success: true,
    message: 'Category deleted successfully'
  });
}));

// Get category statistics
router.get('/stats/overview', asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { period = 'month' } = req.query;

  let dateFilter = {};
  const now = new Date();

  if (period === 'month') {
    dateFilter = {
      gte: new Date(now.getFullYear(), now.getMonth(), 1)
    };
  } else if (period === 'year') {
    dateFilter = {
      gte: new Date(now.getFullYear(), 0, 1)
    };
  }

  const categoryStats = await prisma.category.findMany({
    where: { userId },
    include: {
      expenses: {
        where: { date: dateFilter },
        select: { amount: true }
      }
    }
  });

  const stats = categoryStats.map(category => ({
    id: category.id,
    name: category.name,
    color: category.color,
    icon: category.icon,
    totalAmount: category.expenses.reduce((sum, exp) => sum + exp.amount, 0),
    expenseCount: category.expenses.length
  }));

  // Sort by total amount descending
  stats.sort((a, b) => b.totalAmount - a.totalAmount);

  res.json({
    success: true,
    data: stats
  });
}));

module.exports = router;
