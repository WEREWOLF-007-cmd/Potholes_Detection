import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEYS = {
  AUTH_TOKEN: '@roadguardian_token',
  USER_DATA: '@roadguardian_user',
  THEME_MODE: '@roadguardian_theme',
};

export const storageService = {
  /**
   * Save string value to storage
   */
  async setItem(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      console.error(`StorageService: Error setting item [${key}]`, error);
      throw error;
    }
  },

  /**
   * Get string value from storage
   */
  async getItem(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.error(`StorageService: Error getting item [${key}]`, error);
      return null;
    }
  },

  /**
   * Remove item from storage
   */
  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`StorageService: Error removing item [${key}]`, error);
      throw error;
    }
  },

  /**
   * Set complex object to storage (serialized as JSON)
   */
  async setObject<T>(key: string, value: T): Promise<void> {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
    } catch (error) {
      console.error(`StorageService: Error setting object [${key}]`, error);
      throw error;
    }
  },

  /**
   * Get complex object from storage
   */
  async getObject<T>(key: string): Promise<T | null> {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) as T : null;
    } catch (error) {
      console.error(`StorageService: Error getting object [${key}]`, error);
      return null;
    }
  },

  /**
   * Auth Token Helpers
   */
  async saveToken(token: string): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        await AsyncStorage.setItem(KEYS.AUTH_TOKEN, token);
      } else {
        await SecureStore.setItemAsync(KEYS.AUTH_TOKEN, token);
      }
    } catch (error) {
      console.error('StorageService: Error saving auth token', error);
      throw error;
    }
  },

  async getToken(): Promise<string | null> {
    try {
      if (Platform.OS === 'web') {
        return await AsyncStorage.getItem(KEYS.AUTH_TOKEN);
      }

      const token = await SecureStore.getItemAsync(KEYS.AUTH_TOKEN);
      if (token) return token;

      // Migrate sessions saved by older app versions from AsyncStorage.
      const legacyToken = await AsyncStorage.getItem(KEYS.AUTH_TOKEN);
      if (!legacyToken) return null;
      await SecureStore.setItemAsync(KEYS.AUTH_TOKEN, legacyToken);
      await AsyncStorage.removeItem(KEYS.AUTH_TOKEN);
      return legacyToken;
    } catch (error) {
      console.error('StorageService: Error reading auth token', error);
      throw error;
    }
  },

  async removeToken(): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        await AsyncStorage.removeItem(KEYS.AUTH_TOKEN);
      } else {
        await Promise.all([
          SecureStore.deleteItemAsync(KEYS.AUTH_TOKEN),
          AsyncStorage.removeItem(KEYS.AUTH_TOKEN),
        ]);
      }
    } catch (error) {
      console.error('StorageService: Error removing auth token', error);
      throw error;
    }
  },

  /**
   * User Data Helpers
   */
  async saveUserData<T>(userData: T): Promise<void> {
    await this.setObject(KEYS.USER_DATA, userData);
  },

  async getUserData<T>(): Promise<T | null> {
    return await this.getObject<T>(KEYS.USER_DATA);
  },

  async removeUserData(): Promise<void> {
    await this.removeItem(KEYS.USER_DATA);
  },

  /**
   * Clear all auth storage
   */
  async clearAuthSession(): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        await AsyncStorage.multiRemove([KEYS.AUTH_TOKEN, KEYS.USER_DATA]);
      } else {
        await Promise.all([
          SecureStore.deleteItemAsync(KEYS.AUTH_TOKEN),
          AsyncStorage.multiRemove([KEYS.AUTH_TOKEN, KEYS.USER_DATA]),
        ]);
      }
    } catch (error) {
      console.error('StorageService: Error clearing auth session', error);
      throw error;
    }
  },
};
