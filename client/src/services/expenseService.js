import api from './api';

// Expense-related API calls
export const expenseService = {
  // Get all expenses with optional filters
  async getExpenses(params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.search) queryParams.append('search', params.search);
    if (params.category) queryParams.append('category', params.category);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);
    if (params.minAmount) queryParams.append('minAmount', params.minAmount);
    if (params.maxAmount) queryParams.append('maxAmount', params.maxAmount);
    if (params.page) queryParams.append('page', params.page);
    if (params.limit) queryParams.append('limit', params.limit);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    const response = await api.get(`/api/expenses?${queryParams.toString()}`);
    return response.data;
  },

  // Get a single expense by ID
  async getExpenseById(id) {
    const response = await api.get(`/api/expenses/${id}`);
    return response.data;
  },

  // Create a new expense
  async createExpense(expenseData) {
    const response = await api.post('/api/expenses', expenseData);
    return response.data;
  },

  // Update an existing expense
  async updateExpense(id, expenseData) {
    const response = await api.put(`/api/expenses/${id}`, expenseData);
    return response.data;
  },

  // Delete an expense
  async deleteExpense(id) {
    const response = await api.delete(`/api/expenses/${id}`);
    return response.data;
  },

  // Get expense statistics
  async getExpenseStats(params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.period) queryParams.append('period', params.period);
    if (params.year) queryParams.append('year', params.year);
    if (params.month) queryParams.append('month', params.month);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);

    // Add cache buster to force refresh
    queryParams.append('_t', Date.now().toString());
    const response = await api.get(`/api/expenses/stats/summary?${queryParams.toString()}`);
    return response.data;
  },

  // Get expenses by category
  async getExpensesByCategory(categoryId, params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);
    if (params.page) queryParams.append('page', params.page);
    if (params.limit) queryParams.append('limit', params.limit);

    const response = await api.get(`/api/expenses/category/${categoryId}?${queryParams.toString()}`);
    return response.data;
  },

  // Get expenses by date range
  async getExpensesByDateRange(startDate, endDate, params = {}) {
    const queryParams = new URLSearchParams();
    
    queryParams.append('startDate', startDate);
    queryParams.append('endDate', endDate);
    if (params.category) queryParams.append('category', params.category);
    if (params.page) queryParams.append('page', params.page);
    if (params.limit) queryParams.append('limit', params.limit);

    const response = await api.get(`/api/expenses/date-range?${queryParams.toString()}`);
    return response.data;
  },

  // Search expenses
  async searchExpenses(query, params = {}) {
    const queryParams = new URLSearchParams();
    
    queryParams.append('q', query);
    if (params.category) queryParams.append('category', params.category);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);
    if (params.page) queryParams.append('page', params.page);
    if (params.limit) queryParams.append('limit', params.limit);

    const response = await api.get(`/api/expenses/search?${queryParams.toString()}`);
    return response.data;
  },

  // Export expenses
  async exportExpenses(format = 'csv', params = {}) {
    const queryParams = new URLSearchParams();
    
    queryParams.append('format', format);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);
    if (params.category) queryParams.append('category', params.category);

    const response = await api.get(`/api/expenses/export?${queryParams.toString()}`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

// Category-related API calls
export const categoryService = {
  // Get all categories
  async getCategories() {
    const response = await api.get('/api/categories');
    return response.data;
  },

  // Get a single category by ID
  async getCategoryById(id) {
    const response = await api.get(`/api/categories/${id}`);
    return response.data;
  },

  // Create a new category
  async createCategory(categoryData) {
    const response = await api.post('/api/categories', categoryData);
    return response.data;
  },

  // Update an existing category
  async updateCategory(id, categoryData) {
    const response = await api.put(`/api/categories/${id}`, categoryData);
    return response.data;
  },

  // Delete a category
  async deleteCategory(id) {
    const response = await api.delete(`/api/categories/${id}`);
    return response.data;
  },

  // Get category statistics
  async getCategoryStats(categoryId, params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);

    const response = await api.get(`/api/categories/${categoryId}/stats?${queryParams.toString()}`);
    return response.data;
  },

  // Get default categories
  async getDefaultCategories() {
    const response = await api.get('/api/categories/defaults');
    return response.data;
  },
};

// Tag-related API calls
export const tagService = {
  // Get all tags
  async getTags() {
    const response = await api.get('/api/tags');
    return response.data;
  },

  // Get a single tag by ID
  async getTagById(id) {
    const response = await api.get(`/api/tags/${id}`);
    return response.data;
  },

  // Create a new tag
  async createTag(tagData) {
    const response = await api.post('/api/tags', tagData);
    return response.data;
  },

  // Update an existing tag
  async updateTag(id, tagData) {
    const response = await api.put(`/api/tags/${id}`, tagData);
    return response.data;
  },

  // Delete a tag
  async deleteTag(id) {
    const response = await api.delete(`/api/tags/${id}`);
    return response.data;
  },

  // Get tag statistics
  async getTagStats(tagId, params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);

    const response = await api.get(`/api/tags/${tagId}/stats?${queryParams.toString()}`);
    return response.data;
  },

  // Search tags
  async searchTags(query) {
    const response = await api.get(`/api/tags/search?q=${encodeURIComponent(query)}`);
    return response.data;
  },
};

// Report-related API calls
export const reportService = {
  // Get spending summary
  async getSpendingSummary(params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.period) queryParams.append('period', params.period);
    if (params.year) queryParams.append('year', params.year);
    if (params.month) queryParams.append('month', params.month);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);

    const response = await api.get(`/api/reports/spending-summary?${queryParams.toString()}`);
    return response.data;
  },

  // Get category breakdown
  async getCategoryBreakdown(params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.period) queryParams.append('period', params.period);
    if (params.year) queryParams.append('year', params.year);
    if (params.month) queryParams.append('month', params.month);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);

    const response = await api.get(`/api/reports/category-breakdown?${queryParams.toString()}`);
    return response.data;
  },

  // Get monthly breakdown
  async getMonthlyBreakdown(params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.year) queryParams.append('year', params.year);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);

    const response = await api.get(`/api/reports/monthly-breakdown?${queryParams.toString()}`);
    return response.data;
  },

  // Get trend analysis
  async getTrendAnalysis(params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.period) queryParams.append('period', params.period);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);

    const response = await api.get(`/api/reports/trend-analysis?${queryParams.toString()}`);
    return response.data;
  },

  // Export report
  async exportReport(reportType, format = 'csv', params = {}) {
    const queryParams = new URLSearchParams();
    
    queryParams.append('type', reportType);
    queryParams.append('format', format);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);
    if (params.category) queryParams.append('category', params.category);

    const response = await api.get(`/api/reports/export?${queryParams.toString()}`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

export default {
  expenseService,
  categoryService,
  tagService,
  reportService,
};
