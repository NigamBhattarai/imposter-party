import AsyncStorage from '@react-native-async-storage/async-storage';
import { SavedGameSettings, SavedGroup } from './types';

const GROUPS_KEY = 'imposter-party.saved-groups.v1';
const SETTINGS_KEY = 'imposter-party.settings.v1';

export async function loadSavedGroups() {
  const raw = await AsyncStorage.getItem(GROUPS_KEY);
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as SavedGroup[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveGroups(groups: SavedGroup[]) {
  await AsyncStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
}

export async function loadSavedSettings() {
  const raw = await AsyncStorage.getItem(SETTINGS_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as SavedGameSettings;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveSettings(settings: SavedGameSettings) {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
