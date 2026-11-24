import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthState } from '../types/auth';
import { authService } from '../services/authService';
import { storageService } from '../services/storageService';

export interface AuthContextData extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextData | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Attempt to restore persistent session on app mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = await storageService.getToken();
        const savedUser = await storageService.getUserData<User>();

        if (token) {
          // Temporarily authenticate using saved storage details to accelerate display
          setState({
            user: savedUser,
            token,
            isAuthenticated: true,
            isLoading: true, // Remain in loading state while verifying with backend
          });

          try {
            // Verify and refresh credentials with the backend
            const response = await authService.getProfile();
            if (response.success && response.user) {
              await storageService.saveUserData(response.user);
              setState({
                user: response.user,
                token,
                isAuthenticated: true,
                isLoading: false,
              });
              return;
            }
          } catch (apiError) {
            // If offline, rely on cached user data, else clear invalid tokens
            console.warn('AuthContext: Profile verification failed, using cached session:', apiError);

            // If the failure is not network related (e.g. 401 Unauthorized), we clear it
            const status = (apiError as any).status;
            if (status === 401) {
              await storageService.clearAuthSession();
              setState({
                user: null,
                token: null,
                isAuthenticated: false,
                isLoading: false,
              });
              return;
            }
          }
        }
      } catch (error) {
        console.error('AuthContext: Initialization error', error);
      } finally {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setState((prev) => ({ ...prev, isLoading: true }));
    try {
      console.log('AuthContext: Calling authService.login');
      const response = await authService.login(email, password);
      console.log('AuthContext: Login response', response);

      if (response.success && response.token && response.user) {
        console.log('AuthContext: Saving token and user data');
        await storageService.saveToken(response.token);
        await storageService.saveUserData(response.user);

        setState({
          user: response.user,
          token: response.token,
          isAuthenticated: true,
          isLoading: false,
        });
        console.log('AuthContext: State updated, isAuthenticated=true');
      } else {
        console.error('AuthContext: Invalid response format', response);
        throw new Error(response.message || 'Login failed');
      }
    } catch (error: any) {
      console.error('AuthContext: Login error', error);
      setState((prev) => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setState((prev) => ({ ...prev, isLoading: true }));
    try {
      const response = await authService.register(name, email, password);

      if (response.success && response.token && response.user) {
        await storageService.saveToken(response.token);
        await storageService.saveUserData(response.user);

        setState({
          user: response.user,
          token: response.token,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error) {
      setState((prev) => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  const logout = async () => {
    setState((prev) => ({ ...prev, isLoading: true }));
    try {
      await storageService.clearAuthSession();
      setState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error) {
      setState((prev) => ({ ...prev, isLoading: false }));
      console.error('AuthContext: Logout error', error);
      throw error;
    }
  };

  const refreshProfile = async () => {
    if (!state.token) return;
    try {
      const response = await authService.getProfile();
      if (response.success && response.user) {
        await storageService.saveUserData(response.user);
        setState((prev) => ({
          ...prev,
          user: response.user || prev.user,
        }));
      }
    } catch (error) {
      console.error('AuthContext: Refresh profile error', error);
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!state.token) {
      throw new Error('Not authenticated');
    }
    try {
      const response = await authService.changePassword(currentPassword, newPassword);
      if (!response.success) {
        throw new Error(response.message || 'Failed to change password');
      }
      // Optionally refresh profile after password change
      await refreshProfile();
    } catch (error) {
      console.error('AuthContext: Change password error', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        refreshProfile,
        changePassword,
      }}>
      {children}
    </AuthContext.Provider>
  );
};