import api from './api';

const categoryService = {
  // Get all categories
  async getCategories(params = {}) {
    console.log('🔍 CategoryService.getCategories called');
    const response = await api.get('/api/categories', { params });
    console.log('🔍 CategoryService.getCategories response:', response.data);
    return response.data;
  },

  // Get category by ID
  async getCategoryById(id) {
    const response = await api.get(`/api/categories/${id}`);
    return response.data;
  },

  // Create new category
  async createCategory(categoryData) {
    const response = await api.post('/api/categories', categoryData);
    return response.data;
  },

  // Update category
  async updateCategory(id, categoryData) {
    const response = await api.put(`/api/categories/${id}`, categoryData);
    return response.data;
  },

  // Delete category
  async deleteCategory(id) {
    const response = await api.delete(`/api/categories/${id}`);
    return response.data;
  },

  // Get category statistics
  async getCategoryStats(params = {}) {
    const response = await api.get('/api/categories/stats', { params });
    return response.data;
  },
};

export default categoryService;
