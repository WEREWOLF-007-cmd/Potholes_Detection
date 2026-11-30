import { Platform } from 'react-native';

// Expo inlines EXPO_PUBLIC_* values into the app bundle at build time.
// Configure EXPO_PUBLIC_API_URL in the EAS environment used for production builds.
const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL;

// Development URLs (only used if no EXPO_PUBLIC_API_URL is set)
const DEV_API_URL = Platform.select({
  android: 'http://10.0.2.2:5000/api',
  ios: 'http://localhost:5000/api',
  default: 'http://localhost:5000/api',
});

const productionApiUrl = configuredApiUrl?.trim().replace(/\/+$/, '');

export const API_CONFIGURATION_ERROR = !__DEV__ && !productionApiUrl
  ? 'Production API is not configured. Set EXPO_PUBLIC_API_URL in the EAS environment and rebuild the app.'
  : !__DEV__ && productionApiUrl && !productionApiUrl.startsWith('https://')
    ? 'Production EXPO_PUBLIC_API_URL must use HTTPS. Update the EAS environment and rebuild the app.'
    : null;

// Keep the app usable enough to display this setup error instead of crashing on launch.
export const API_BASE_URL = API_CONFIGURATION_ERROR ? '' : productionApiUrl || DEV_API_URL;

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
