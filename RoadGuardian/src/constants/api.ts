import { Platform } from 'react-native';

// Set EXPO_PUBLIC_API_URL in .env.local when using Expo Go on a physical device.
// `localhost` on a phone means the phone itself, not this computer.
const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL;

// Android emulator uses 10.0.2.2, while iOS simulator uses localhost.
const DEV_API_URL = Platform.select({
  android: 'http://10.0.2.2:5000/api',
  ios: 'http://localhost:5000/api',
  default: 'http://localhost:5000/api',
});

export const API_BASE_URL = configuredApiUrl || DEV_API_URL;

export const ENDPOINTS = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    profile: '/auth/profile',
  },
  ride: {
    base: '/ride',
  },
  pothole: {
    base: '/pothole',
    list: '/potholes',
    verify: '/verify',
  },
};
