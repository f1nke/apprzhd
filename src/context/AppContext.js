import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import trainsData from '../data/trains.json';
import { getColors } from '../constants/theme';
import { fetchYandexTrains } from '../services/yandexRaspApi';
import { clearAppState, loadAppState, saveAppState } from '../storage/storage';

const AppContext = createContext(null);

export const AVAILABLE_DATES = [...new Set(trainsData.map((t) => t.date))].sort();
export const ALL_CITIES = [
  ...new Set(trainsData.flatMap((t) => [t.from, t.to])),
].sort((a, b) => a.localeCompare(b, 'ru'));

function filterLocalTrains(from, to, date) {
  return trainsData.filter(
    (t) =>
      t.from.toLowerCase().includes(from.toLowerCase()) &&
      t.to.toLowerCase().includes(to.toLowerCase()) &&
      t.date === date
  );
}

export function AppProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [screen, setScreen] = useState('home');
  const [query, setQuery] = useState({
    from: 'Москва',
    to: 'Санкт-Петербург',
    date: '2026-12-24',
  });
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [passengers, setPassengers] = useState(1);

  const [results, setResults] = useState(() =>
    filterLocalTrains('Москва', 'Санкт-Петербург', '2026-12-24')
  );
  const [resultsLoading, setResultsLoading] = useState(false);
  const [resultsSource, setResultsSource] = useState('demo');
  const [resultsNotice, setResultsNotice] = useState('');

  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [myTickets, setMyTickets] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [theme, setTheme] = useState('light');
  const [yandexApiKey, setYandexApiKey] = useState('');
  const [useLiveApi, setUseLiveApi] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const saved = await loadAppState();
      if (!mounted) return;
      setUser(saved.user);
      setUsers(saved.users);
      setMyTickets(saved.myTickets);
      setFavorites(saved.favorites);
      setSearchHistory(saved.searchHistory);
      setTheme(saved.theme);
      setYandexApiKey(saved.yandexApiKey);
      setUseLiveApi(saved.useLiveApi);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback(async (patch) => {
    try {
      await saveAppState(patch);
    } catch {
      // Игнорируем сбой записи в демо-режиме
    }
  }, []);

  const colors = useMemo(() => getColors(theme), [theme]);
  const isDark = theme === 'dark';

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    persist({
      user,
      users,
      myTickets,
      favorites,
      searchHistory,
      theme: nextTheme,
      yandexApiKey,
      useLiveApi,
    });
  }, [favorites, myTickets, persist, searchHistory, theme, useLiveApi, user, users, yandexApiKey]);

  const saveYandexSettings = useCallback(
    ({ apiKey, enabled }) => {
      const nextKey = String(apiKey ?? '').trim();
      const nextEnabled = Boolean(enabled);
      setYandexApiKey(nextKey);
      setUseLiveApi(nextEnabled);
      persist({
        user,
        users,
        myTickets,
        favorites,
        searchHistory,
        theme,
        yandexApiKey: nextKey,
        useLiveApi: nextEnabled,
      });
    },
    [favorites, myTickets, persist, searchHistory, theme, user, users]
  );

  const runSearch = useCallback(
    async (nextQuery) => {
      const normalized = {
        from: nextQuery.from.trim(),
        to: nextQuery.to.trim(),
        date: nextQuery.date.trim(),
      };
      setQuery(normalized);

      const routeKey = `${normalized.from}—${normalized.to}`;
      const nextHistory = [
        { ...normalized, key: routeKey, searchedAt: Date.now() },
        ...searchHistory.filter((item) => item.key !== routeKey),
      ].slice(0, 5);

      setSearchHistory(nextHistory);
      persist({
        user,
        users,
        myTickets,
        favorites,
        searchHistory: nextHistory,
        theme,
        yandexApiKey,
        useLiveApi,
      });
      setScreen('results');

      if (useLiveApi && yandexApiKey.trim()) {
        setResultsLoading(true);
        setResultsNotice('');
        const live = await fetchYandexTrains({
          apiKey: yandexApiKey,
          from: normalized.from,
          to: normalized.to,
          date: normalized.date,
        });
        setResultsLoading(false);

        if (live.ok) {
          setResults(live.trains);
          setResultsSource('yandex');
          setResultsNotice(
            live.trains.length === 0
              ? 'Яндекс Расписания не вернули поездов на эту дату.'
              : ''
          );
          return;
        }

        // Fallback на локальную демо-базу при ошибке/CORS
        setResults(filterLocalTrains(normalized.from, normalized.to, normalized.date));
        setResultsSource('demo');
        setResultsNotice(live.message || 'Не удалось получить живое расписание.');
        return;
      }

      setResultsLoading(false);
      setResults(filterLocalTrains(normalized.from, normalized.to, normalized.date));
      setResultsSource('demo');
      setResultsNotice('');
    },
    [favorites, myTickets, persist, searchHistory, theme, useLiveApi, user, users, yandexApiKey]
  );

  const toggleFavoriteRoute = useCallback(
    (from, to) => {
      const key = `${from.trim()}—${to.trim()}`;
      const exists = favorites.some((f) => f.key === key);
      const nextFavorites = exists
        ? favorites.filter((f) => f.key !== key)
        : [{ key, from: from.trim(), to: to.trim() }, ...favorites];
      setFavorites(nextFavorites);
      persist({
        user,
        users,
        myTickets,
        favorites: nextFavorites,
        searchHistory,
        theme,
        yandexApiKey,
        useLiveApi,
      });
    },
    [favorites, myTickets, persist, searchHistory, theme, useLiveApi, user, users, yandexApiKey]
  );

  const openTrainDetails = useCallback((train) => {
    setSelectedTrain(train);
    setSelectedClass(train.classes?.[0] || null);
    setPassengers(1);
    setScreen('details');
  }, []);

  const registerUser = useCallback(
    ({ name, email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const exists = users.some((u) => u.email === normalizedEmail);
      if (exists) {
        return { ok: false, field: 'email', error: 'Пользователь с такой почтой уже зарегистрирован.' };
      }

      const newUserRecord = {
        name: name.trim(),
        email: normalizedEmail,
        password: String(password),
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      const sessionUser = {
        name: newUserRecord.name,
        email: newUserRecord.email,
        joinedAt: newUserRecord.joinedAt,
      };
      const nextUsers = [...users, newUserRecord];

      setUsers(nextUsers);
      setUser(sessionUser);
      persist({
        user: sessionUser,
        users: nextUsers,
        myTickets,
        favorites,
        searchHistory,
        theme,
        yandexApiKey,
        useLiveApi,
      });
      setScreen(selectedTrain ? 'confirm' : 'home');
      return { ok: true };
    },
    [favorites, myTickets, persist, searchHistory, selectedTrain, theme, useLiveApi, users, yandexApiKey]
  );

  const loginUser = useCallback(
    ({ email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const found = users.find((u) => u.email === normalizedEmail);
      if (!found) {
        return {
          ok: false,
          field: 'email',
          error: 'Аккаунт с такой почтой не найден. Сначала зарегистрируйтесь.',
        };
      }
      if (found.password !== String(password)) {
        return {
          ok: false,
          field: 'password',
          error: 'Неверный пароль. Попробуйте ещё раз.',
        };
      }

      const sessionUser = {
        name: found.name,
        email: found.email,
        joinedAt: found.joinedAt,
      };
      setUser(sessionUser);
      persist({
        user: sessionUser,
        users,
        myTickets,
        favorites,
        searchHistory,
        theme,
        yandexApiKey,
        useLiveApi,
      });
      setScreen(selectedTrain ? 'confirm' : 'home');
      return { ok: true };
    },
    [favorites, myTickets, persist, searchHistory, selectedTrain, theme, useLiveApi, users, yandexApiKey]
  );

  const updateUserName = useCallback(
    (nextName) => {
      if (!user) return;
      const trimmed = nextName.trim();
      const nextUser = { ...user, name: trimmed };
      const nextUsers = users.map((u) =>
        u.email === user.email ? { ...u, name: trimmed } : u
      );
      setUser(nextUser);
      setUsers(nextUsers);
      persist({
        user: nextUser,
        users: nextUsers,
        myTickets,
        favorites,
        searchHistory,
        theme,
        yandexApiKey,
        useLiveApi,
      });
    },
    [favorites, myTickets, persist, searchHistory, theme, useLiveApi, user, users, yandexApiKey]
  );

  const logout = useCallback(() => {
    setUser(null);
    persist({
      user: null,
      users,
      myTickets,
      favorites,
      searchHistory,
      theme,
      yandexApiKey,
      useLiveApi,
    });
    setScreen('home');
  }, [favorites, myTickets, persist, searchHistory, theme, useLiveApi, users, yandexApiKey]);

  const bookTicket = useCallback(
    ({ passengerName, documentNumber, seatPreference }) => {
      if (!user || !selectedTrain) return null;
      const chosenClass = selectedClass || {
        id: 'standard',
        name: 'Стандарт',
        price: selectedTrain.price,
        seats: selectedTrain.seats,
      };
      const count = Math.max(1, Math.min(6, Number(passengers) || 1));
      const now = Date.now();
      const ticket = {
        ticketId: String(now),
        createdAt: new Date(now).toISOString().slice(0, 10),
        status: 'active',
        trainId: selectedTrain.id,
        source: selectedTrain.source || 'demo',
        number: selectedTrain.number,
        name: selectedTrain.name,
        type: selectedTrain.type,
        from: selectedTrain.from,
        to: selectedTrain.to,
        fromStation: selectedTrain.fromStation || selectedTrain.from,
        toStation: selectedTrain.toStation || selectedTrain.to,
        date: selectedTrain.date,
        departure: selectedTrain.departure,
        arrival: selectedTrain.arrival,
        duration: selectedTrain.duration,
        carriageClass: chosenClass.name,
        unitPrice: chosenClass.price,
        passengers: count,
        total: chosenClass.price * count,
        seatPreference: seatPreference || 'Любое',
        passengerName: passengerName.trim(),
        documentNumber: documentNumber.trim() || 'Не указан (демо)',
        ownerEmail: user.email,
      };
      const nextTickets = [ticket, ...myTickets];
      setMyTickets(nextTickets);
      persist({
        user,
        users,
        myTickets: nextTickets,
        favorites,
        searchHistory,
        theme,
        yandexApiKey,
        useLiveApi,
      });
      setScreen('tickets');
      return ticket;
    },
    [
      favorites,
      myTickets,
      passengers,
      persist,
      searchHistory,
      selectedClass,
      selectedTrain,
      theme,
      useLiveApi,
      user,
      users,
      yandexApiKey,
    ]
  );

  const cancelTicket = useCallback(
    (ticketId) => {
      const nextTickets = myTickets.map((t) =>
        t.ticketId === ticketId ? { ...t, status: 'cancelled' } : t
      );
      setMyTickets(nextTickets);
      persist({
        user,
        users,
        myTickets: nextTickets,
        favorites,
        searchHistory,
        theme,
        yandexApiKey,
        useLiveApi,
      });
    },
    [favorites, myTickets, persist, searchHistory, theme, useLiveApi, user, users, yandexApiKey]
  );

  const resetAllData = useCallback(async () => {
    await clearAppState();
    setUser(null);
    setUsers([]);
    setMyTickets([]);
    setFavorites([]);
    setSearchHistory([]);
    setYandexApiKey('');
    setUseLiveApi(true);
    setScreen('home');
  }, []);

  const activeTicketsCount = useMemo(
    () => myTickets.filter((t) => t.status !== 'cancelled').length,
    [myTickets]
  );

  const value = useMemo(
    () => ({
      loading,
      trains: trainsData,
      results,
      resultsLoading,
      resultsSource,
      resultsNotice,
      screen,
      setScreen,
      query,
      setQuery,
      runSearch,
      selectedTrain,
      selectedClass,
      setSelectedClass,
      passengers,
      setPassengers,
      openTrainDetails,
      user,
      users,
      registerUser,
      loginUser,
      updateUserName,
      logout,
      myTickets,
      activeTicketsCount,
      bookTicket,
      cancelTicket,
      favorites,
      toggleFavoriteRoute,
      searchHistory,
      resetAllData,
      theme,
      isDark,
      colors,
      toggleTheme,
      yandexApiKey,
      useLiveApi,
      saveYandexSettings,
    }),
    [
      loading,
      results,
      resultsLoading,
      resultsSource,
      resultsNotice,
      screen,
      query,
      runSearch,
      selectedTrain,
      selectedClass,
      passengers,
      openTrainDetails,
      user,
      users,
      registerUser,
      loginUser,
      updateUserName,
      logout,
      myTickets,
      activeTicketsCount,
      bookTicket,
      cancelTicket,
      favorites,
      toggleFavoriteRoute,
      searchHistory,
      resetAllData,
      theme,
      isDark,
      colors,
      toggleTheme,
      yandexApiKey,
      useLiveApi,
      saveYandexSettings,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp должен использоваться внутри AppProvider');
  }
  return ctx;
}
