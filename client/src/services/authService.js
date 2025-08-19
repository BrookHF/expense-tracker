import api from './api';

export const authService = {
  // Register a new user
  async register(userData) {
    const response = await api.post('/api/auth/register', userData);
    return response;
  },

  // Login user
  async login(credentials) {
    const response = await api.post('/api/auth/login', credentials);
    return response;
  },

  // Get current user profile
  async getProfile() {
    const response = await api.get('/api/auth/profile');
    return response.data.data.user;
  },

  // Update user profile
  async updateProfile(profileData) {
    const response = await api.put('/api/auth/profile', profileData);
    return response;
  },

  // Change password
  async changePassword(passwordData) {
    const response = await api.put('/api/auth/change-password', passwordData);
    return response;
  },

  // Refresh access token
  async refreshToken(refreshData) {
    const response = await api.post('/api/auth/refresh', refreshData);
    return response;
  },

  // Logout user
  async logout() {
    const response = await api.post('/api/auth/logout');
    return response;
  },
};

