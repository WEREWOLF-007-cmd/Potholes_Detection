import AsyncStorage from '@react-native-async-storage/async-storage';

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
    await this.setItem(KEYS.AUTH_TOKEN, token);
  },

  async getToken(): Promise<string | null> {
    return await this.getItem(KEYS.AUTH_TOKEN);
  },

  async removeToken(): Promise<void> {
    await this.removeItem(KEYS.AUTH_TOKEN);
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
      await AsyncStorage.multiRemove([KEYS.AUTH_TOKEN, KEYS.USER_DATA]);
    } catch (error) {
      console.error('StorageService: Error clearing auth session', error);
    }
  },
};
