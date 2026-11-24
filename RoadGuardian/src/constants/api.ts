import { Platform } from 'react-native';

// API Configuration
// Set EXPO_PUBLIC_API_URL in .env.local for production HTTPS endpoint
// Example: EXPO_PUBLIC_API_URL=https://api.yourdomain.com/api
const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL;

// Development URLs (only used if no EXPO_PUBLIC_API_URL is set)
const DEV_API_URL = Platform.select({
  android: 'http://10.0.2.2:5000/api',
  ios: 'http://localhost:5000/api',
  default: 'http://localhost:5000/api',
});

export const API_BASE_URL = configuredApiUrl || DEV_API_URL;

// Validate HTTPS in production
if (process.env.NODE_ENV === 'production' && API_BASE_URL.startsWith('http:')) {
  console.warn('SECURITY WARNING: Using HTTP in production! Set EXPO_PUBLIC_API_URL to an HTTPS endpoint.');
}

export const ENDPOINTS = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    profile: '/auth/profile',
    changePassword: '/auth/change-password',
  },
  ride: {
    base: '/rides',
  },
  pothole: {
    base: '/potholes',
    verify: '/verify',
  },
  notification: {
    base: '/notifications',
  },
};