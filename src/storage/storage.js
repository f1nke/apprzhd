import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'rzhd_app_state_v4';

// Ключ по умолчанию подхватывается из файла .env (EXPO_PUBLIC_YANDEX_RASP_KEY).
// Файл .env уже добавлен в .gitignore, поэтому ключ не попадёт на GitHub.
export const DEFAULT_YANDEX_API_KEY = process.env.EXPO_PUBLIC_YANDEX_RASP_KEY || '';

const DEFAULT_STATE = {
  user: null,
  users: [],
  myTickets: [],
  favorites: [],
  searchHistory: [],
  theme: 'light',
  yandexApiKey: DEFAULT_YANDEX_API_KEY,
  useLiveApi: true,
};

export async function loadAppState() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    const savedKey = typeof parsed.yandexApiKey === 'string' ? parsed.yandexApiKey.trim() : '';
    return {
      user: parsed.user || null,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      myTickets: Array.isArray(parsed.myTickets) ? parsed.myTickets : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      searchHistory: Array.isArray(parsed.searchHistory) ? parsed.searchHistory : [],
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      yandexApiKey: savedKey || DEFAULT_YANDEX_API_KEY,
      useLiveApi: parsed.useLiveApi !== false,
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
    yandexApiKey: typeof state.yandexApiKey === 'string' ? state.yandexApiKey : '',
    useLiveApi: state.useLiveApi !== false,
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export async function clearAppState() {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
