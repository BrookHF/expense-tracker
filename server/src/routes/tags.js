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
const tagValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('Tag name must be between 1 and 30 characters'),
  body('color')
    .optional()
    .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    .withMessage('Color must be a valid hex color'),
];

// Get all tags for the authenticated user
router.get('/', asyncHandler(async (req, res) => {
  const { search, sortBy = 'name', sortOrder = 'asc' } = req.query;
  const userId = req.user.id;

  let where = { userId };
  
  if (search) {
    where.name = { contains: search, mode: 'insensitive' };
  }

  const tags = await prisma.tag.findMany({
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
    data: tags
  });
}));

// Get tag by ID
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const tag = await prisma.tag.findFirst({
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

  if (!tag) {
    throw new ApiError('Tag not found', 404);
  }

  res.json({
    success: true,
    data: tag
  });
}));

// Create new tag
router.post('/', tagValidation, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError('Validation failed', 400, errors.array());
  }

  const { name, color } = req.body;
  const userId = req.user.id;

  // Check if tag name already exists for this user
  const existingTag = await prisma.tag.findFirst({
    where: { name: { equals: name, mode: 'insensitive' }, userId }
  });

  if (existingTag) {
    throw new ApiError('Tag with this name already exists', 409);
  }

  const tag = await prisma.tag.create({
    data: {
      name,
      color,
      userId
    }
  });

  res.status(201).json({
    success: true,
    data: tag,
    message: 'Tag created successfully'
  });
}));

// Update tag
router.put('/:id', tagValidation, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError('Validation failed', 400, errors.array());
  }

  const { id } = req.params;
  const { name, color } = req.body;
  const userId = req.user.id;

  // Check if tag exists and belongs to user
  const existingTag = await prisma.tag.findFirst({
    where: { id: parseInt(id), userId }
  });

  if (!existingTag) {
    throw new ApiError('Tag not found', 404);
  }

  // Check if new name conflicts with existing tag (excluding current one)
  if (name && name !== existingTag.name) {
    const nameConflict = await prisma.tag.findFirst({
      where: { 
        name: { equals: name, mode: 'insensitive' }, 
        userId,
        id: { not: parseInt(id) }
      }
    });

    if (nameConflict) {
      throw new ApiError('Tag with this name already exists', 409);
    }
  }

  const updatedTag = await prisma.tag.update({
    where: { id: parseInt(id) },
    data: { name, color }
  });

  res.json({
    success: true,
    data: updatedTag,
    message: 'Tag updated successfully'
  });
}));

// Delete tag
router.delete('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  // Check if tag exists and belongs to user
  const tag = await prisma.tag.findFirst({
    where: { id: parseInt(id), userId },
    include: { _count: { select: { expenses: true } } }
  });

  if (!tag) {
    throw new ApiError('Tag not found', 404);
  }

  // Check if tag has expenses
  if (tag._count.expenses > 0) {
    throw new ApiError('Cannot delete tag with existing expenses', 400);
  }

  await prisma.tag.delete({
    where: { id: parseInt(id) }
  });

  res.json({
    success: true,
    message: 'Tag deleted successfully'
  });
}));

// Get tag statistics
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

  const tagStats = await prisma.tag.findMany({
    where: { userId },
    include: {
      expenses: {
        where: { date: dateFilter },
        select: { amount: true }
      }
    }
  });

  const stats = tagStats.map(tag => ({
    id: tag.id,
    name: tag.name,
    color: tag.color,
    totalAmount: tag.expenses.reduce((sum, exp) => sum + exp.amount, 0),
    expenseCount: tag.expenses.length
  }));

  // Sort by total amount descending
  stats.sort((a, b) => b.totalAmount - a.totalAmount);

  res.json({
    success: true,
    data: stats
  });
}));

module.exports = router;
