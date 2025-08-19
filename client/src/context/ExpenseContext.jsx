import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { expenseService, categoryService, tagService } from '../services/expenseService';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

// Action types
const EXPENSE_ACTIONS = {
  SET_EXPENSES: 'SET_EXPENSES',
  ADD_EXPENSE: 'ADD_EXPENSE',
  UPDATE_EXPENSE: 'UPDATE_EXPENSE',
  DELETE_EXPENSE: 'DELETE_EXPENSE',
  SET_CATEGORIES: 'SET_CATEGORIES',
  ADD_CATEGORY: 'ADD_CATEGORY',
  UPDATE_CATEGORY: 'UPDATE_CATEGORY',
  DELETE_CATEGORY: 'DELETE_CATEGORY',
  SET_TAGS: 'SET_TAGS',
  ADD_TAG: 'ADD_TAG',
  UPDATE_TAG: 'UPDATE_TAG',
  DELETE_TAG: 'DELETE_TAG',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

// Initial state
const initialState = {
  expenses: [],
  categories: [],
  tags: [],
  isLoading: false,
  error: null,
  filters: {
    categoryId: '',
    startDate: '',
    endDate: '',
    minAmount: '',
    maxAmount: '',
    search: '',
    sortBy: 'date',
    sortOrder: 'desc',
  },
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

// Reducer function
function expenseReducer(state, action) {
  switch (action.type) {
    case EXPENSE_ACTIONS.SET_EXPENSES:
      return {
        ...state,
        expenses: action.payload.expenses,
        pagination: action.payload.pagination,
        isLoading: false,
      };
    
    case EXPENSE_ACTIONS.ADD_EXPENSE:
      return {
        ...state,
        expenses: [action.payload, ...state.expenses],
        pagination: {
          ...state.pagination,
          total: state.pagination.total + 1,
        },
      };
    
    case EXPENSE_ACTIONS.UPDATE_EXPENSE:
      return {
        ...state,
        expenses: state.expenses.map(expense =>
          expense.id === action.payload.id ? action.payload : expense
        ),
      };
    
    case EXPENSE_ACTIONS.DELETE_EXPENSE:
      return {
        ...state,
        expenses: state.expenses.filter(expense => expense.id !== action.payload),
        pagination: {
          ...state.pagination,
          total: state.pagination.total - 1,
        },
      };
    
    case EXPENSE_ACTIONS.SET_CATEGORIES:
      console.log('🔍 Reducer SET_CATEGORIES:', { payload: action.payload, payloadLength: action.payload?.length || 'none' });
      return {
        ...state,
        categories: action.payload,
      };
    
    case EXPENSE_ACTIONS.ADD_CATEGORY:
      return {
        ...state,
        categories: [...state.categories, action.payload],
      };
    
    case EXPENSE_ACTIONS.UPDATE_CATEGORY:
      return {
        ...state,
        categories: state.categories.map(category =>
          category.id === action.payload.id ? action.payload : category
        ),
      };
    
    case EXPENSE_ACTIONS.DELETE_CATEGORY:
      return {
        ...state,
        categories: state.categories.filter(category => category.id !== action.payload),
      };
    
    case EXPENSE_ACTIONS.SET_TAGS:
      console.log('🔍 Reducer SET_TAGS:', { payload: action.payload, payloadLength: action.payload?.length || 'none' });
      return {
        ...state,
        tags: action.payload,
      };
    
    case EXPENSE_ACTIONS.ADD_TAG:
      return {
        ...state,
        tags: [...state.tags, action.payload],
      };
    
    case EXPENSE_ACTIONS.UPDATE_TAG:
      return {
        ...state,
        tags: state.tags.map(tag =>
          tag.id === action.payload.id ? action.payload : tag
        ),
      };
    
    case EXPENSE_ACTIONS.DELETE_TAG:
      return {
        ...state,
        tags: state.tags.filter(tag => tag.id !== action.payload),
      };
    
    case EXPENSE_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };
    
    case EXPENSE_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };
    
    case EXPENSE_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
    
    default:
      return state;
  }
}

// Create context
const ExpenseContext = createContext();

// Custom hook to use expense context
export const useExpense = () => {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpense must be used within an ExpenseProvider');
  }
  return context;
};

// Provider component
export const ExpenseProvider = ({ children }) => {
  console.log('🚀 EXPENSECONTEXT PROVIDER LOADED! - Updated at', new Date().toISOString());
  const [state, dispatch] = useReducer(expenseReducer, initialState);
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading } = useAuth();
  


  // Fetch expenses with React Query
  const {
    data: expensesData,
    isLoading: expensesLoading,
    error: expensesError,
    refetch: refetchExpenses,
  } = useQuery(
    ['expenses', state.filters, state.pagination.page, state.pagination.limit],
    () => expenseService.getExpenses({
      ...state.filters,
      page: state.pagination.page,
      limit: state.pagination.limit,
    }),
    {
      keepPreviousData: true,
      staleTime: 5 * 60 * 1000, // 5 minutes
      enabled: isAuthenticated && !isLoading, // Only fetch when authenticated and not loading
    }
  );

  // Fetch categories with React Query
  const {
    data: categoriesData,
    isLoading: categoriesLoading,
    error: categoriesError,
    refetch: refetchCategories,
  } = useQuery(
    ['categories'],
    categoryService.getCategories,
    {
      staleTime: 10 * 60 * 1000, // 10 minutes
      enabled: isAuthenticated && !isLoading, // Only fetch when authenticated and not loading
      retryDelay: 1000, // Wait 1 second before retrying if failed
    }
  );

  // Fetch tags with React Query
  const {
    data: tagsData,
    isLoading: tagsLoading,
    error: tagsError,
    refetch: refetchTags,
  } = useQuery(
    ['tags'],
    tagService.getTags,
    {
      staleTime: 10 * 60 * 1000, // 10 minutes
      enabled: isAuthenticated && !isLoading, // Only fetch when authenticated and not loading
      retryDelay: 1000, // Wait 1 second before retrying if failed
    }
  );

  // Update state when data changes
  useEffect(() => {
    if (expensesData) {
      dispatch({
        type: EXPENSE_ACTIONS.SET_EXPENSES,
        payload: expensesData.data,
      });
    }
  }, [expensesData]);

  useEffect(() => {
    console.log('🔍 Categories useEffect triggered:', { 
      categoriesData,
      hasData: !!categoriesData,
      dataKeys: categoriesData ? Object.keys(categoriesData) : 'none',
      dataContent: categoriesData?.data ? 'has data array' : 'no data array',
      dataLength: categoriesData?.data?.length || 'none'
    });
    if (categoriesData) {
      console.log('🔍 Dispatching categories:', categoriesData.data?.length || 'none');
      dispatch({
        type: EXPENSE_ACTIONS.SET_CATEGORIES,
        payload: categoriesData.data, // Fixed: data is the array directly
      });
    }
  }, [categoriesData]);

  useEffect(() => {
    console.log('🔍 Tags useEffect triggered:', { 
      tagsData,
      hasData: !!tagsData,
      dataKeys: tagsData ? Object.keys(tagsData) : 'none',
      dataContent: tagsData?.data ? 'has data array' : 'no data array',
      dataLength: tagsData?.data?.length || 'none'
    });
    if (tagsData) {
      console.log('🔍 Dispatching tags:', tagsData.data?.length || 'none');
      dispatch({
        type: EXPENSE_ACTIONS.SET_TAGS,
        payload: tagsData.data, // Fixed: data is the array directly
      });
    }
  }, [tagsData]);

  // Update loading state
  useEffect(() => {
    dispatch({
      type: EXPENSE_ACTIONS.SET_LOADING,
      payload: expensesLoading || categoriesLoading || tagsLoading,
    });
  }, [expensesLoading, categoriesLoading, tagsLoading]);

  // Update error state
  useEffect(() => {
    const error = expensesError || categoriesError || tagsError;
    if (error) {
      dispatch({
        type: EXPENSE_ACTIONS.SET_ERROR,
        payload: error.message || 'An error occurred',
      });
    }
  }, [expensesError, categoriesError, tagsError]);

  // Create expense mutation
  const createExpenseMutation = useMutation(
    expenseService.createExpense,
    {
      onSuccess: (data) => {
        dispatch({
          type: EXPENSE_ACTIONS.ADD_EXPENSE,
          payload: data.data.expense,
        });
        toast.success('Expense created successfully!');
        queryClient.invalidateQueries(['expenses']);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.error?.message || 'Failed to create expense';
        toast.error(errorMessage);
        throw error;
      },
    }
  );

  // Update expense mutation
  const updateExpenseMutation = useMutation(
    ({ id, data }) => expenseService.updateExpense(id, data),
    {
      onSuccess: (data) => {
        dispatch({
          type: EXPENSE_ACTIONS.UPDATE_EXPENSE,
          payload: data.data.expense,
        });
        toast.success('Expense updated successfully!');
        queryClient.invalidateQueries(['expenses']);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.error?.message || 'Failed to update expense';
        toast.error(errorMessage);
        throw error;
      },
    }
  );

  // Delete expense mutation
  const deleteExpenseMutation = useMutation(
    expenseService.deleteExpense,
    {
      onSuccess: (data, variables) => {
        dispatch({
          type: EXPENSE_ACTIONS.DELETE_EXPENSE,
          payload: variables,
        });
        toast.success('Expense deleted successfully!');
        queryClient.invalidateQueries(['expenses']);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.error?.message || 'Failed to delete expense';
        toast.error(errorMessage);
        throw error;
      },
    }
  );

  // Create category mutation
  const createCategoryMutation = useMutation(
    categoryService.createCategory,
    {
      onSuccess: (data) => {
        dispatch({
          type: EXPENSE_ACTIONS.ADD_CATEGORY,
          payload: data.data.category,
        });
        toast.success('Category created successfully!');
        queryClient.invalidateQueries(['categories']);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.error?.message || 'Failed to create category';
        toast.error(errorMessage);
        throw error;
      },
    }
  );

  // Update category mutation
  const updateCategoryMutation = useMutation(
    ({ id, data }) => categoryService.updateCategory(id, data),
    {
      onSuccess: (data) => {
        dispatch({
          type: EXPENSE_ACTIONS.UPDATE_CATEGORY,
          payload: data.data.category,
        });
        toast.success('Category updated successfully!');
        queryClient.invalidateQueries(['categories']);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.error?.message || 'Failed to update category';
        toast.error(errorMessage);
        throw error;
      },
    }
  );

  // Delete category mutation
  const deleteCategoryMutation = useMutation(
    categoryService.deleteCategory,
    {
      onSuccess: (data, variables) => {
        dispatch({
          type: EXPENSE_ACTIONS.DELETE_CATEGORY,
          payload: variables,
        });
        toast.success('Category deleted successfully!');
        queryClient.invalidateQueries(['categories']);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.error?.message || 'Failed to delete category';
        toast.error(errorMessage);
        throw error;
      },
    }
  );

  // Create tag mutation
  const createTagMutation = useMutation(
    tagService.createTag,
    {
      onSuccess: (data) => {
        dispatch({
          type: EXPENSE_ACTIONS.ADD_TAG,
          payload: data.data.tag,
        });
        toast.success('Tag created successfully!');
        queryClient.invalidateQueries(['tags']);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.error?.message || 'Failed to create tag';
        toast.error(errorMessage);
        throw error;
      },
    }
  );

  // Update tag mutation
  const updateTagMutation = useMutation(
    ({ id, data }) => tagService.updateTag(id, data),
    {
      onSuccess: (data) => {
        dispatch({
          type: EXPENSE_ACTIONS.UPDATE_TAG,
          payload: data.data.tag,
        });
        toast.success('Tag updated successfully!');
        queryClient.invalidateQueries(['tags']);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.error?.message || 'Failed to update tag';
        toast.error(errorMessage);
        throw error;
      },
    }
  );

  // Delete tag mutation
  const deleteTagMutation = useMutation(
    tagService.deleteTag,
    {
      onSuccess: (data, variables) => {
        dispatch({
          type: EXPENSE_ACTIONS.DELETE_TAG,
          payload: variables,
        });
        toast.success('Tag deleted successfully!');
        queryClient.invalidateQueries(['tags']);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.error?.message || 'Failed to delete tag';
        toast.error(errorMessage);
        throw error;
      },
    }
  );

  // Update filters
  const updateFilters = (newFilters) => {
    dispatch({
      type: EXPENSE_ACTIONS.SET_EXPENSES,
      payload: {
        expenses: [],
        pagination: { ...state.pagination, page: 1 },
      },
    });
    // This will trigger a refetch with new filters
  };

  // Update pagination
  const updatePagination = (newPagination) => {
    dispatch({
      type: EXPENSE_ACTIONS.SET_EXPENSES,
      payload: {
        expenses: state.expenses,
        pagination: { ...state.pagination, ...newPagination },
      },
    });
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: EXPENSE_ACTIONS.CLEAR_ERROR });
  };

  // Get expense by ID
  const getExpenseById = useCallback(async (id) => {
    if (!isAuthenticated) {
      console.log('⚠️ Skipping getExpenseById - user not authenticated');
      throw new Error('User not authenticated');
    }
    
    try {
      const response = await expenseService.getExpenseById(id);
      return response.data.expense;
    } catch (error) {
      console.error('❌ Error fetching expense by ID:', error.message);
      throw new Error(error.response?.data?.message || 'Failed to fetch expense');
    }
  }, [isAuthenticated]);

  // Get expense stats
  const getExpenseStats = useCallback(async (params = {}) => {
    if (!isAuthenticated) {
      console.log('⚠️ Skipping getExpenseStats - user not authenticated');
      return {
        totalExpenses: 0,
        monthlyTotal: 0,
        monthlyChange: 0,
        topCategory: null,
        recentExpenses: [],
      };
    }
    
    try {
      const response = await expenseService.getExpenseStats(params);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching expense stats:', error.message);
      throw new Error(error.response?.data?.message || 'Failed to fetch expense stats');
    }
  }, [isAuthenticated]);

  // Context value
  // Debug context value
  console.log('🔍 ExpenseContext providing:', {
    stateCategories: state.categories?.length || 'none',
    stateTags: state.tags?.length || 'none',
    reactQueryCategories: categoriesData?.data?.length || 'none',
    reactQueryTags: tagsData?.data?.length || 'none'
  });

  const value = {
    ...state,
    // Mutations
    createExpense: createExpenseMutation.mutate,
    updateExpense: updateExpenseMutation.mutate,
    deleteExpense: deleteExpenseMutation.mutate,
    createCategory: createCategoryMutation.mutate,
    updateCategory: updateCategoryMutation.mutate,
    deleteCategory: deleteCategoryMutation.mutate,
    createTag: createTagMutation.mutate,
    updateTag: updateTagMutation.mutate,
    deleteTag: deleteTagMutation.mutate,
    // Functions
    updateFilters,
    updatePagination,
    setFilters: updateFilters,
    setPagination: updatePagination,
    clearError,
    getExpenseById,
    getExpenseStats,
    refetchExpenses,
    refetchCategories,
    refetchTags,
    // Loading states
    isCreatingExpense: createExpenseMutation.isLoading,
    isUpdatingExpense: updateExpenseMutation.isLoading,
    isDeletingExpense: deleteExpenseMutation.isLoading,
    isCreatingCategory: createCategoryMutation.isLoading,
    isUpdatingCategory: updateCategoryMutation.isLoading,
    isDeletingCategory: deleteCategoryMutation.isLoading,
    isCreatingTag: createTagMutation.isLoading,
    isUpdatingTag: updateTagMutation.isLoading,
    isDeletingTag: deleteTagMutation.isLoading,
  };

  return (
    <ExpenseContext.Provider value={value}>
      {children}
    </ExpenseContext.Provider>
  );
};

