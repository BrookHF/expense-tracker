import api from './api';

const tagService = {
  // Get all tags
  async getTags(params = {}) {
    console.log('🔍 TagService.getTags called');
    const response = await api.get('/api/tags', { params });
    console.log('🔍 TagService.getTags response:', response.data);
    return response.data;
  },

  // Get tag by ID
  async getTagById(id) {
    const response = await api.get(`/api/tags/${id}`);
    return response.data;
  },

  // Create new tag
  async createTag(tagData) {
    const response = await api.post('/api/tags', tagData);
    return response.data;
  },

  // Update tag
  async updateTag(id, tagData) {
    const response = await api.put(`/api/tags/${id}`, tagData);
    return response.data;
  },

  // Delete tag
  async deleteTag(id) {
    const response = await api.delete(`/api/tags/${id}`);
    return response.data;
  },

  // Get tag statistics
  async getTagStats(params = {}) {
    const response = await api.get('/api/tags/stats', { params });
    return response.data;
  },
};

export default tagService;
