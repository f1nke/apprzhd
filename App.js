import React from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import TabBar from './src/components/TabBar';
import { AppProvider, useApp } from './src/context/AppContext';
import AuthScreen from './src/screens/AuthScreen';
import ConfirmScreen from './src/screens/ConfirmScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ResultsScreen from './src/screens/ResultsScreen';
import TicketsScreen from './src/screens/TicketsScreen';
import TrainDetailsScreen from './src/screens/TrainDetailsScreen';

const TABS_SCREENS = new Set(['home', 'results', 'tickets', 'profile']);

function AppShell() {
  const { loading, screen, setScreen, activeTicketsCount, user, colors, isDark } = useApp();

  if (loading) {
    return (
      <SafeAreaView style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Загрузка данных…</Text>
      </SafeAreaView>
    );
  }

  let content = null;
  switch (screen) {
    case 'results':
      content = <ResultsScreen />;
      break;
    case 'details':
      content = <TrainDetailsScreen />;
      break;
    case 'confirm':
      content = <ConfirmScreen />;
      break;
    case 'tickets':
      content = <TicketsScreen />;
      break;
    case 'auth':
      content = <AuthScreen />;
      break;
    case 'profile':
      content = <ProfileScreen />;
      break;
    case 'home':
    default:
      content = <HomeScreen />;
      break;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.screenArea}>{content}</View>
      {TABS_SCREENS.has(screen) ? (
        <TabBar
          currentScreen={screen}
          onNavigate={setScreen}
          activeTicketsCount={activeTicketsCount}
          isLoggedIn={Boolean(user)}
        />
      ) : null}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  screenArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '600',
  },
});
