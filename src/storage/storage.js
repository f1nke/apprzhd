import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'rzhd_app_state_v2';

const DEFAULT_STATE = {
  user: null,
  myTickets: [],
  favorites: [],
  searchHistory: [],
};

export async function loadAppState() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      user: parsed.user || null,
      myTickets: Array.isArray(parsed.myTickets) ? parsed.myTickets : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      searchHistory: Array.isArray(parsed.searchHistory) ? parsed.searchHistory : [],
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export async function saveAppState(state) {
  const payload = {
    user: state.user || null,
    myTickets: Array.isArray(state.myTickets) ? state.myTickets : [],
    favorites: Array.isArray(state.favorites) ? state.favorites : [],
    searchHistory: Array.isArray(state.searchHistory) ? state.searchHistory : [],
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export async function clearAppState() {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
