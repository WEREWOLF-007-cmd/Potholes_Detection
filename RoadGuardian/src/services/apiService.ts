import axios from 'axios';
import { API_BASE_URL } from '../constants/api';
import { storageService } from './storageService';

// Create custom Axios instance
const apiService = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Request Interceptor: Attach JWT token to every outgoing request if available
apiService.interceptors.request.use(
  async (config) => {
    const token = await storageService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Catch authorization and network errors
apiService.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Handle 401 Unauthorized errors (expired or invalid token)
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      console.warn('API Service: Unauthorized request. Clearing local session.');
      
      // Clear token to force re-authentication
      await storageService.clearAuthSession();
      
      // We can hook this into our state management to trigger redirect to Login
      // by bubbling the error up
    }
    
    // Process error message from server
    let friendlyMessage = 'Something went wrong. Please try again.';
    if (error.response && error.response.data && error.response.data.message) {
      friendlyMessage = error.response.data.message;
    } else if (error.message === 'Network Error' || error.code === 'ERR_NETWORK') {
      friendlyMessage = 'Unable to connect to server. Please check your network connection.';
    }

    // Attach custom property to the rejected error to read it cleanly in UI
    const customError = new Error(friendlyMessage);
    (customError as any).status = error.response ? error.response.status : null;
    (customError as any).originalError = error;

    return Promise.reject(customError);
  }
);

export default apiService;
