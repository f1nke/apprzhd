import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import trainsData from '../data/trains.json';
import { clearAppState, loadAppState, saveAppState } from '../storage/storage';

const AppContext = createContext(null);

export const AVAILABLE_DATES = [...new Set(trainsData.map((t) => t.date))].sort();
export const ALL_CITIES = [
  ...new Set(trainsData.flatMap((t) => [t.from, t.to])),
].sort((a, b) => a.localeCompare(b, 'ru'));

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

  const [user, setUser] = useState(null);
  const [myTickets, setMyTickets] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const saved = await loadAppState();
      if (!mounted) return;
      setUser(saved.user);
      setMyTickets(saved.myTickets);
      setFavorites(saved.favorites);
      setSearchHistory(saved.searchHistory);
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
      Alert.alert('Ошибка', 'Не удалось сохранить данные на устройстве.');
    }
  }, []);

  const runSearch = useCallback(
    (nextQuery) => {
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
      persist({ user, myTickets, favorites, searchHistory: nextHistory });
      setScreen('results');
    },
    [favorites, myTickets, persist, searchHistory, user]
  );

  const toggleFavoriteRoute = useCallback(
    (from, to) => {
      const key = `${from.trim()}—${to.trim()}`;
      const exists = favorites.some((f) => f.key === key);
      const nextFavorites = exists
        ? favorites.filter((f) => f.key !== key)
        : [{ key, from: from.trim(), to: to.trim() }, ...favorites];
      setFavorites(nextFavorites);
      persist({ user, myTickets, favorites: nextFavorites, searchHistory });
    },
    [favorites, myTickets, persist, searchHistory, user]
  );

  const openTrainDetails = useCallback((train) => {
    setSelectedTrain(train);
    setSelectedClass(train.classes?.[0] || null);
    setPassengers(1);
    setScreen('details');
  }, []);

  const signIn = useCallback(
    ({ name, email }) => {
      const nextUser = {
        name: name?.trim() || email.split('@')[0],
        email: email.trim().toLowerCase(),
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      setUser(nextUser);
      persist({ user: nextUser, myTickets, favorites, searchHistory });
      setScreen(selectedTrain ? 'confirm' : 'home');
    },
    [favorites, myTickets, persist, searchHistory, selectedTrain]
  );

  const updateUserName = useCallback(
    (nextName) => {
      if (!user) return;
      const nextUser = { ...user, name: nextName.trim() };
      setUser(nextUser);
      persist({ user: nextUser, myTickets, favorites, searchHistory });
    },
    [favorites, myTickets, persist, searchHistory, user]
  );

  const logout = useCallback(() => {
    setUser(null);
    persist({ user: null, myTickets, favorites, searchHistory });
    setScreen('home');
  }, [favorites, myTickets, persist, searchHistory]);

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
        number: selectedTrain.number,
        name: selectedTrain.name,
        type: selectedTrain.type,
        from: selectedTrain.from,
        to: selectedTrain.to,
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
      persist({ user, myTickets: nextTickets, favorites, searchHistory });
      setScreen('tickets');
      return ticket;
    },
    [favorites, myTickets, passengers, persist, searchHistory, selectedClass, selectedTrain, user]
  );

  const cancelTicket = useCallback(
    (ticketId) => {
      const nextTickets = myTickets.map((t) =>
        t.ticketId === ticketId ? { ...t, status: 'cancelled' } : t
      );
      setMyTickets(nextTickets);
      persist({ user, myTickets: nextTickets, favorites, searchHistory });
    },
    [favorites, myTickets, persist, searchHistory, user]
  );

  const resetAllData = useCallback(async () => {
    await clearAppState();
    setUser(null);
    setMyTickets([]);
    setFavorites([]);
    setSearchHistory([]);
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
      signIn,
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
    }),
    [
      loading,
      screen,
      query,
      runSearch,
      selectedTrain,
      selectedClass,
      passengers,
      openTrainDetails,
      user,
      signIn,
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
