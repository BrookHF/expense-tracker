const { prisma } = require('../config/database');
const { ApiError } = require('../middleware/errorMiddleware');
const { asyncHandler } = require('../middleware/errorMiddleware');

// @desc    Create a new expense
// @route   POST /api/expenses
// @access  Private
const createExpense = asyncHandler(async (req, res) => {
  const {
    amount,
    description,
    date,
    categoryId,
    location,
    receiptUrl,
    notes,
    isRecurring,
    recurringId,
    tagIds
  } = req.body;

  // Verify category exists and belongs to user
  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      userId: req.user.id
    }
  });

  if (!category) {
    throw new ApiError('Category not found or access denied', 404);
  }

  // Create expense
  const expense = await prisma.expense.create({
    data: {
      amount: parseFloat(amount),
      description: description.trim(),
      date: new Date(date),
      location: location?.trim(),
      receiptUrl,
      notes: notes?.trim(),
      isRecurring: Boolean(isRecurring),
      recurringId,
      userId: req.user.id,
      categoryId
    },
    include: {
      category: {
        select: {
          id: true,
          name: true,
          color: true,
          icon: true
        }
      },
      tags: {
        select: {
          id: true,
          name: true,
          color: true
        }
      }
    }
  });

  // Add tags if provided
  if (tagIds && tagIds.length > 0) {
    const tags = await prisma.tag.findMany({
      where: {
        id: { in: tagIds },
        userId: req.user.id
      }
    });

    if (tags.length > 0) {
      await prisma.expense.update({
        where: { id: expense.id },
        data: {
          tags: {
            connect: tags.map(tag => ({ id: tag.id }))
          }
        }
      });

      // Fetch updated expense with tags
      const updatedExpense = await prisma.expense.findUnique({
        where: { id: expense.id },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              color: true,
              icon: true
            }
          },
          tags: {
            select: {
              id: true,
              name: true,
              color: true
            }
          }
        }
      });

      return res.status(201).json({
        success: true,
        message: 'Expense created successfully',
        data: { expense: updatedExpense }
      });
    }
  }

  res.status(201).json({
    success: true,
    message: 'Expense created successfully',
    data: { expense }
  });
});

// @desc    Get all expenses for the authenticated user
// @route   GET /api/expenses
// @access  Private
const getExpenses = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    categoryId,
    startDate,
    endDate,
    minAmount,
    maxAmount,
    search,
    sortBy = 'date',
    sortOrder = 'desc'
  } = req.query;

  // Build where clause
  const where = {
    userId: req.user.id
  };

  if (categoryId) {
    where.categoryId = categoryId;
  }

  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date.gte = new Date(startDate);
    if (endDate) where.date.lte = new Date(endDate);
  }

  if (minAmount || maxAmount) {
    where.amount = {};
    if (minAmount) where.amount.gte = parseFloat(minAmount);
    if (maxAmount) where.amount.lte = parseFloat(maxAmount);
  }

  if (search) {
    where.OR = [
      { description: { contains: search, mode: 'insensitive' } },
      { location: { contains: search, mode: 'insensitive' } },
      { notes: { contains: search, mode: 'insensitive' } }
    ];
  }

  // Build order by clause
  const orderBy = {};
  if (['amount', 'date', 'description', 'createdAt'].includes(sortBy)) {
    orderBy[sortBy] = ['asc', 'desc'].includes(sortOrder) ? sortOrder : 'desc';
  } else {
    orderBy.date = 'desc';
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  // Get expenses with pagination
  const [expenses, total] = await Promise.all([
    prisma.expense.findMany({
      where,
      orderBy,
      skip,
      take,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            color: true,
            icon: true
          }
        },
        tags: {
          select: {
            id: true,
            name: true,
            color: true
          }
        }
      }
    }),
    prisma.expense.count({ where })
  ]);

  // Calculate pagination info
  const totalPages = Math.ceil(total / take);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  res.json({
    success: true,
    data: {
      expenses,
      pagination: {
        page: parseInt(page),
        limit: take,
        total,
        totalPages,
        hasNextPage,
        hasPrevPage
      }
    }
  });
});

// @desc    Get a single expense by ID
// @route   GET /api/expenses/:id
// @access  Private
const getExpenseById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const expense = await prisma.expense.findFirst({
    where: {
      id,
      userId: req.user.id
    },
    include: {
      category: {
        select: {
          id: true,
          name: true,
          color: true,
          icon: true
        }
      },
      tags: {
        select: {
          id: true,
          name: true,
          color: true
        }
      }
    }
  });

  if (!expense) {
    throw new ApiError('Expense not found', 404);
  }

  res.json({
    success: true,
    data: { expense }
  });
});

// @desc    Update an expense
// @route   PUT /api/expenses/:id
// @access  Private
const updateExpense = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    amount,
    description,
    date,
    categoryId,
    location,
    receiptUrl,
    notes,
    isRecurring,
    recurringId,
    tagIds
  } = req.body;

  // Check if expense exists and belongs to user
  const existingExpense = await prisma.expense.findFirst({
    where: {
      id,
      userId: req.user.id
    }
  });

  if (!existingExpense) {
    throw new ApiError('Expense not found', 404);
  }

  // Verify category exists and belongs to user if changing
  if (categoryId && categoryId !== existingExpense.categoryId) {
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        userId: req.user.id
      }
    });

    if (!category) {
      throw new ApiError('Category not found or access denied', 404);
    }
  }

  // Update expense
  const updatedExpense = await prisma.expense.update({
    where: { id },
    data: {
      amount: amount ? parseFloat(amount) : undefined,
      description: description ? description.trim() : undefined,
      date: date ? new Date(date) : undefined,
      location: location !== undefined ? location?.trim() : undefined,
      receiptUrl,
      notes: notes !== undefined ? notes?.trim() : undefined,
      isRecurring: isRecurring !== undefined ? Boolean(isRecurring) : undefined,
      recurringId,
      categoryId: categoryId || undefined
    },
    include: {
      category: {
        select: {
          id: true,
          name: true,
          color: true,
          icon: true
        }
      },
      tags: {
        select: {
          id: true,
          name: true,
          color: true
        }
      }
    }
  });

  // Update tags if provided
  if (tagIds !== undefined) {
    // Remove all existing tags
    await prisma.expense.update({
      where: { id },
      data: {
        tags: {
          set: []
        }
      }
    });

    // Add new tags if provided
    if (tagIds && tagIds.length > 0) {
      const tags = await prisma.tag.findMany({
        where: {
          id: { in: tagIds },
          userId: req.user.id
        }
      });

      if (tags.length > 0) {
        await prisma.expense.update({
          where: { id },
          data: {
            tags: {
              connect: tags.map(tag => ({ id: tag.id }))
            }
          }
        });
      }
    }

    // Fetch final updated expense with tags
    const finalExpense = await prisma.expense.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            color: true,
            icon: true
          }
        },
        tags: {
          select: {
            id: true,
            name: true,
            color: true
          }
        }
      }
    });

    return res.json({
      success: true,
      message: 'Expense updated successfully',
      data: { expense: finalExpense }
    });
  }

  res.json({
    success: true,
    message: 'Expense updated successfully',
    data: { expense: updatedExpense }
  });
});

// @desc    Delete an expense
// @route   DELETE /api/expenses/:id
// @access  Private
const deleteExpense = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Check if expense exists and belongs to user
  const expense = await prisma.expense.findFirst({
    where: {
      id,
      userId: req.user.id
    }
  });

  if (!expense) {
    throw new ApiError('Expense not found', 404);
  }

  // Delete expense (tags will be automatically disconnected due to schema)
  await prisma.expense.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: 'Expense deleted successfully'
  });
});

// @desc    Get expense statistics
// @route   GET /api/expenses/stats/summary
// @access  Private
const getExpenseStats = asyncHandler(async (req, res) => {
  const { startDate, endDate, categoryId } = req.query;

  // Build where clause
  const where = {
    userId: req.user.id
  };

  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date.gte = new Date(startDate);
    if (endDate) where.date.lte = new Date(endDate);
  }

  if (categoryId) {
    where.categoryId = categoryId;
  }

  // Get basic stats
  const [totalExpenses, totalAmount, avgAmount] = await Promise.all([
    prisma.expense.count({ where }),
    prisma.expense.aggregate({
      where,
      _sum: { amount: true }
    }),
    prisma.expense.aggregate({
      where,
      _avg: { amount: true }
    })
  ]);

  // Get expenses by category
  const expensesByCategory = await prisma.expense.groupBy({
    by: ['categoryId'],
    where,
    _sum: { amount: true },
    _count: true,
    orderBy: {
      _sum: {
        amount: 'desc'
      }
    }
  });

  // Get category details for the grouped results
  const categoryStats = await Promise.all(
    expensesByCategory.map(async (stat) => {
      const category = await prisma.category.findUnique({
        where: { id: stat.categoryId },
        select: { name: true, color: true, icon: true }
      });

      return {
        categoryId: stat.categoryId,
        categoryName: category?.name || 'Unknown',
        categoryColor: category?.color || '#6B7280',
        categoryIcon: category?.icon || '📁',
        totalAmount: stat._sum.amount,
        count: stat._count
      };
    })
  );

  // Get monthly breakdown
  const monthlyStats = await prisma.expense.groupBy({
    by: ['date'],
    where,
    _sum: { amount: true },
    _count: true
  });

  const monthlyBreakdown = monthlyStats.reduce((acc, stat) => {
    const month = stat.date.toISOString().slice(0, 7); // YYYY-MM format
    if (!acc[month]) {
      acc[month] = { total: 0, count: 0 };
    }
    acc[month].total += stat._sum.amount;
    acc[month].count += stat._count;
    return acc;
  }, {});

  res.json({
    success: true,
    data: {
      summary: {
        totalExpenses,
        totalAmount: totalAmount._sum.amount || 0,
        averageAmount: avgAmount._avg.amount || 0
      },
      byCategory: categoryStats,
      monthlyBreakdown: Object.entries(monthlyBreakdown).map(([month, data]) => ({
        month,
        total: data.total,
        count: data.count
      }))
    }
  });
});

module.exports = {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getExpenseStats
};

