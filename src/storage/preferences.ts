import * as FileSystem from 'expo-file-system/legacy';

import { OccupationId } from '../types';

const PREFERENCES_FILE = `${FileSystem.documentDirectory}preferences.json`;

export type UserPreferences = {
  interestCategories: OccupationId[];
  onboardingComplete: boolean;
  lastSpotlightDate: string | null;
};

const DEFAULT_PREFERENCES: UserPreferences = {
  interestCategories: [],
  onboardingComplete: false,
  lastSpotlightDate: null,
};

async function readJson<T>(uri: string, fallback: T): Promise<T> {
  try {
    if (!FileSystem.documentDirectory) return fallback;
    const info = await FileSystem.getInfoAsync(uri);
    if (!info.exists) return fallback;
    const raw = await FileSystem.readAsStringAsync(uri);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (e) {
    console.warn('preferences readJson failed', e);
    return fallback;
  }
}

async function writeJson<T>(uri: string, value: T): Promise<void> {
  if (!FileSystem.documentDirectory) {
    throw new Error('documentDirectory is unavailable');
  }
  await FileSystem.writeAsStringAsync(uri, JSON.stringify(value));
}

export function localDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function loadPreferences(): Promise<UserPreferences> {
  const loaded = await readJson(PREFERENCES_FILE, DEFAULT_PREFERENCES);
  return { ...DEFAULT_PREFERENCES, ...loaded };
}

export async function savePreferences(prefs: UserPreferences): Promise<void> {
  await writeJson(PREFERENCES_FILE, prefs);
}