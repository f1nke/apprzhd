import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'rzhd_app_state_v3';

const DEFAULT_STATE = {
  user: null,
  users: [],
  myTickets: [],
  favorites: [],
  searchHistory: [],
  theme: 'light',
};

export async function loadAppState() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      user: parsed.user || null,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      myTickets: Array.isArray(parsed.myTickets) ? parsed.myTickets : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      searchHistory: Array.isArray(parsed.searchHistory) ? parsed.searchHistory : [],
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export async function saveAppState(state) {
  const payload = {
    user: state.user || null,
    users: Array.isArray(state.users) ? state.users : [],
    myTickets: Array.isArray(state.myTickets) ? state.myTickets : [],
    favorites: Array.isArray(state.favorites) ? state.favorites : [],
    searchHistory: Array.isArray(state.searchHistory) ? state.searchHistory : [],
    theme: state.theme === 'dark' ? 'dark' : 'light',
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export async function clearAppState() {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
