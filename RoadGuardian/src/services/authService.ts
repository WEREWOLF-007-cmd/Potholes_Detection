import apiService from './apiService';
import { ENDPOINTS } from '../constants/api';
import { AuthResponse } from '../types/auth';

export const authService = {
  /**
   * Register a new user
   */
  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    try {
      console.log('authService: Attempting register for', email);
      const response = await apiService.post(ENDPOINTS.auth.register, {
        name,
        email,
        password,
      });
      console.log('authService: Register response status', response.status, 'data', response.data);
      return response.data;
    } catch (error: any) {
      console.error('authService: Register error', error);
      throw error;
    }
  },

  /**
   * Log in user
   */
  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      console.log('authService: Attempting login for', email);
      const response = await apiService.post(ENDPOINTS.auth.login, {
        email,
        password,
      });
      console.log('authService: Login response status', response.status, 'data', response.data);
      return response.data;
    } catch (error: any) {
      console.error('authService: Login error', error);
      throw error;
    }
  },

  /**
   * Get user profile details
   */
  async getProfile(): Promise<AuthResponse> {
    try {
      const response = await apiService.get(ENDPOINTS.auth.profile);
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  /**
   * Change user password
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<AuthResponse> {
    try {
      const response = await apiService.put(ENDPOINTS.auth.changePassword, {
        currentPassword,
        newPassword,
      });
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },
};