import apiService from './apiService';
import { ENDPOINTS } from '../constants/api';
import { AuthResponse } from '../types/auth';

export const authService = {
  /**
   * Register a new user
   */
  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await apiService.post(ENDPOINTS.auth.register, {
        name,
        email,
        password,
      });
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  /**
   * Log in user
   */
  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await apiService.post(ENDPOINTS.auth.login, {
        email,
        password,
      });
      return response.data;
    } catch (error: any) {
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
};
