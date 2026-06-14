import * as SecureStore from 'expo-secure-store';

/** Wrapper around SecureStore with JSON support and error handling */
export const secureStorage = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const val = await SecureStore.getItemAsync(key);
      return val ? JSON.parse(val) : null;
    } catch { return null; }
  },

  async set<T>(key: string, value: T): Promise<void> {
    await SecureStore.setItemAsync(
      key,
      JSON.stringify(value),
      // requireAuthentication: true — optional biometric lock
    );
  },

  async delete(key: string): Promise<void> {
    await SecureStore.deleteItemAsync(key);
  },
};