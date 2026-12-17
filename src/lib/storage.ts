import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Only the login session (JWT token + basic user details) is kept on the device.
 * All catalogue, provider and booking data comes from the Spruce API.
 */
export const STORAGE_KEYS = {
  auth: 'spruce.auth.v3',
} as const;

export async function readJSON<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    throw new Error('Saved data could not be loaded.');
  }
}

export async function writeJSON(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error('Changes could not be saved.');
  }
}

export async function removeKey(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // Logging out should still clear the in-memory session.
  }
}
