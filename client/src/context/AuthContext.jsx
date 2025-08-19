import React, { createContext, useContext, useReducer, useEffect } from 'react';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';

// Action types
const AUTH_ACTIONS = {
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  REGISTER_START: 'REGISTER_START',
  REGISTER_SUCCESS: 'REGISTER_SUCCESS',
  REGISTER_FAILURE: 'REGISTER_FAILURE',
  UPDATE_PROFILE: 'UPDATE_PROFILE',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_LOADING: 'SET_LOADING',
};

// Initial state
const getInitialState = () => {
  const token = localStorage.getItem('token');
  const refreshToken = localStorage.getItem('refreshToken');
  
  return {
    user: null,
    token,
    refreshToken,
    isAuthenticated: false, // Always start as false - only true after validation
    isLoading: !!(token && refreshToken), // Show loading while validating existing tokens
    error: null,
  };
};

const initialState = getInitialState();

// Reducer function
function authReducer(state, action) {
  switch (action.type) {
    case AUTH_ACTIONS.LOGIN_START:
    case AUTH_ACTIONS.REGISTER_START:
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    
    case AUTH_ACTIONS.LOGIN_SUCCESS:
    case AUTH_ACTIONS.REGISTER_SUCCESS:
      console.log('🔄 LOGIN_SUCCESS reducer called with payload:', action.payload);
      console.log('🔄 Extracted fields:', {
        hasUser: !!action.payload?.user,
        hasToken: !!action.payload?.token,
        hasRefreshToken: !!action.payload?.refreshToken,
        tokenPreview: action.payload?.token ? action.payload.token.substring(0, 20) + '...' : 'none'
      });
      
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        refreshToken: action.payload.refreshToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    
    case AUTH_ACTIONS.LOGIN_FAILURE:
    case AUTH_ACTIONS.REGISTER_FAILURE:
      return {
        ...state,
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };
    
    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    
    case AUTH_ACTIONS.UPDATE_PROFILE:
      return {
        ...state,
        user: action.payload,
      };
    
    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
    
    case AUTH_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };
    
    default:
      return state;
  }
}

// Create context
const AuthContext = createContext();

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Provider component
export const AuthProvider = ({ children }) => {
  console.log('🚀 AuthContext provider loaded!');
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check if user is authenticated on mount
  useEffect(() => {
    console.log('🔍 AuthContext - Mounting, checking auth...');
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      const refreshToken = localStorage.getItem('refreshToken');
      console.log('🔍 AuthContext - Initial tokens:', { 
        hasToken: !!token, 
        hasRefreshToken: !!refreshToken 
      });
      
      console.log('🔍 Checking authentication...', { 
        hasToken: !!token, 
        hasRefreshToken: !!refreshToken,
        tokenPreview: token ? token.substring(0, 20) + '...' : 'none'
      });
      
      if (token && refreshToken) {
        try {
          console.log('✅ Validating existing token...');
          // Try to get user profile to validate token
          const user = await authService.getProfile();
          console.log('✅ Token valid, user:', user.username);
          dispatch({
            type: AUTH_ACTIONS.LOGIN_SUCCESS,
            payload: {
              user,
              token,
              refreshToken,
            },
          });
        } catch (error) {
          console.log('⚠️ Token validation failed, trying refresh...', error.message);
          // If token validation fails, try to refresh it
          try {
            const refreshResponse = await authService.refreshToken({ refreshToken });
            const { token: newToken, refreshToken: newRefreshToken } = refreshResponse.data.data;
            
            console.log('🔄 Token refreshed successfully');
            // Get user profile with new token
            const user = await authService.getProfile();
            
            dispatch({
              type: AUTH_ACTIONS.LOGIN_SUCCESS,
              payload: {
                user,
                token: newToken,
                refreshToken: newRefreshToken,
              },
            });
          } catch (refreshError) {
            console.log('❌ Token refresh failed, logging out...', refreshError.message);
            // Both token and refresh failed, clear everything
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            dispatch({ type: AUTH_ACTIONS.LOGOUT });
          }
        }
      } else {
        console.log('❌ No tokens found, user not authenticated');
        // Make sure we set loading to false if no tokens exist
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      }
    };

    checkAuth();
  }, []);

  // Save tokens to localStorage when they change
  useEffect(() => {
    console.log('💾 localStorage sync triggered:', {
      hasToken: !!state.token,
      hasRefreshToken: !!state.refreshToken,
      tokenPreview: state.token ? state.token.substring(0, 20) + '...' : 'none',
      isAuthenticated: state.isAuthenticated
    });
    
    if (state.token) {
      localStorage.setItem('token', state.token);
      console.log('✅ Token stored in localStorage');
    } else {
      localStorage.removeItem('token');
      console.log('❌ Token removed from localStorage');
    }
    
    if (state.refreshToken) {
      localStorage.setItem('refreshToken', state.refreshToken);
      console.log('✅ Refresh token stored in localStorage');
    } else {
      localStorage.removeItem('refreshToken');
      console.log('❌ Refresh token removed from localStorage');
    }
    
    // Verify what's actually in localStorage
    const storedToken = localStorage.getItem('token');
    const storedRefreshToken = localStorage.getItem('refreshToken');
    console.log('🔍 localStorage verification:', {
      storedToken: storedToken ? storedToken.substring(0, 20) + '...' : 'none',
      storedRefreshToken: storedRefreshToken ? storedRefreshToken.substring(0, 20) + '...' : 'none'
    });
  }, [state.token, state.refreshToken]);

  // Login function
  const login = async (credentials) => {
    try {
      console.log('🔐 Starting login process...');
      dispatch({ type: AUTH_ACTIONS.LOGIN_START });
      
      const response = await authService.login(credentials);
      console.log('📦 Full login response:', response);
      console.log('📦 Response data:', response.data);
      
      if (!response.data || !response.data.data) {
        console.error('❌ Invalid response structure:', response);
        throw new Error('Invalid login response structure');
      }
      
      const { token, refreshToken, user } = response.data.data;
      console.log('🔍 Extracted from response:', {
        hasToken: !!token,
        hasRefreshToken: !!refreshToken,
        hasUser: !!user,
        tokenPreview: token ? token.substring(0, 20) + '...' : 'none',
        refreshTokenPreview: refreshToken ? refreshToken.substring(0, 20) + '...' : 'none'
      });
      
      if (!token || !refreshToken || !user) {
        console.error('❌ Missing required fields in response:', { token: !!token, refreshToken: !!refreshToken, user: !!user });
        throw new Error('Login response missing required fields');
      }
      
      // Dispatch success - the useEffect will handle localStorage storage
      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: response.data.data, // Make sure we pass the correct data structure
      });
      
      console.log('✅ Login dispatch completed');
      toast.success('Login successful!');
      
      return response;
    } catch (error) {
      console.error('❌ Login error:', error);
      const errorMessage = error.response?.data?.error?.message || error.message || 'Login failed';
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: errorMessage,
      });
      
      toast.error(errorMessage);
      throw error;
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.REGISTER_START });
      
      const response = await authService.register(userData);
      
      // Dispatch success - the useEffect will handle localStorage storage
      dispatch({
        type: AUTH_ACTIONS.REGISTER_SUCCESS,
        payload: response.data,
      });
      
      toast.success('Registration successful! Welcome to Expense Tracker!');
      
      return response;
    } catch (error) {
      const errorMessage = error.response?.data?.error?.message || 'Registration failed';
      dispatch({
        type: AUTH_ACTIONS.REGISTER_FAILURE,
        payload: errorMessage,
      });
      
      toast.error(errorMessage);
      throw error;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      toast.success('Logged out successfully');
    }
  };

  // Update profile function
  const updateProfile = async (profileData) => {
    try {
      const response = await authService.updateProfile(profileData);
      
      dispatch({
        type: AUTH_ACTIONS.UPDATE_PROFILE,
        payload: response.data.user,
      });
      
      toast.success('Profile updated successfully!');
      return response;
    } catch (error) {
      const errorMessage = error.response?.data?.error?.message || 'Profile update failed';
      toast.error(errorMessage);
      throw error;
    }
  };

  // Change password function
  const changePassword = async (passwordData) => {
    try {
      const response = await authService.changePassword(passwordData);
      toast.success('Password changed successfully!');
      return response;
    } catch (error) {
      const errorMessage = error.response?.data?.error?.message || 'Password change failed';
      toast.error(errorMessage);
      throw error;
    }
  };

  // Refresh token function
  const refreshToken = async () => {
    try {
      const response = await authService.refreshToken({
        refreshToken: state.refreshToken,
      });
      
      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: {
          user: state.user,
          token: response.data.token,
          refreshToken: response.data.refreshToken,
        },
      });
      
      return response;
    } catch (error) {
      // Refresh token failed, logout user
      logout();
      throw error;
    }
  };

  // Clear error function
  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  // Test function to manually check localStorage
  const testLocalStorage = () => {
    console.log('🧪 Testing localStorage operations...');
    
    // Test 1: Basic storage
    localStorage.setItem('test_token', 'test123');
    const retrieved = localStorage.getItem('test_token');
    console.log('Test 1 - Basic storage:', { stored: 'test123', retrieved });
    
    // Test 2: Current state
    console.log('Test 2 - Current auth state:', {
      token: state.token ? state.token.substring(0, 20) + '...' : 'none',
      refreshToken: state.refreshToken ? state.refreshToken.substring(0, 20) + '...' : 'none',
      isAuthenticated: state.isAuthenticated
    });
    
    // Test 3: Current localStorage
    const currentToken = localStorage.getItem('token');
    const currentRefreshToken = localStorage.getItem('refreshToken');
    console.log('Test 3 - Current localStorage:', {
      token: currentToken ? currentToken.substring(0, 20) + '...' : 'none',
      refreshToken: currentRefreshToken ? currentRefreshToken.substring(0, 20) + '...' : 'none'
    });
    
    // Test 4: Manual token injection
    const testToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWVpNzg4cXUwMDAwdXU2bDA3MGp2a2t5IiwiaWF0IjoxNzU1NTg4MjY3LCJleHAiOjE3NTYxOTMwNjd9.DXEakwKdHVA7Jnql5zDBnGcnbj_6lWgVdpRJBC0ZkDc';
    const testRefreshToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWVpNzg4cXUwMDAwdXU2bDA3MGp2a2t5IiwidHlwZSI6InJlZnJlc2giLCJpYXQiOjE3NTU1ODgyNjcsImV4cCI6MTc1ODE4MDI2N30.B1ZkyrO7rfAlhWRvMjuYWEh_C1v9p0nLfANFELHKcVM';
    
    console.log('Test 4 - Manually injecting tokens...');
    localStorage.setItem('token', testToken);
    localStorage.setItem('refreshToken', testRefreshToken);
    
    // Verify injection
    const injectedToken = localStorage.getItem('token');
    const injectedRefreshToken = localStorage.getItem('refreshToken');
    console.log('Test 4 - Verification after injection:', {
      token: injectedToken ? injectedToken.substring(0, 20) + '...' : 'none',
      refreshToken: injectedRefreshToken ? injectedRefreshToken.substring(0, 20) + '...' : 'none'
    });
    
    // Test API call with injected token
    console.log('Test 4 - Testing API call with injected token...');
    fetch('/api/auth/profile', {
      headers: {
        'Authorization': `Bearer ${testToken}`,
        'Content-Type': 'application/json'
      }
    })
    .then(response => {
      console.log('Test 4 - API call response status:', response.status);
      return response.json();
    })
    .then(data => {
      console.log('Test 4 - API call response data:', data);
    })
    .catch(error => {
      console.error('Test 4 - API call error:', error);
    });
    
    // Clean up test
    localStorage.removeItem('test_token');
  };

  // Context value
  const value = {
    ...state,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    refreshToken,
    clearError,
    testLocalStorage, // Add test function
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

