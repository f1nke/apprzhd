import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, RADIUS } from '../constants/theme';

export default function TabBar({ currentScreen, onNavigate, activeTicketsCount, isLoggedIn }) {
  const tabs = [
    { id: 'home', icon: '⌂', label: 'Главная', target: 'home' },
    {
      id: 'tickets',
      icon: '▤',
      label: 'Билеты',
      target: 'tickets',
      badge: activeTicketsCount,
    },
    {
      id: 'profile',
      icon: '○',
      label: isLoggedIn ? 'Профиль' : 'Войти',
      target: isLoggedIn ? 'profile' : 'auth',
    },
  ];

  return (
    <View style={styles.bar}>
      {tabs.map((tab) => {
        const active =
          currentScreen === tab.id ||
          (tab.id === 'profile' && currentScreen === 'auth') ||
          (tab.id === 'home' && currentScreen === 'results');

        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.tab}
            activeOpacity={0.7}
            onPress={() => onNavigate(tab.target)}
          >
            <View style={styles.iconWrap}>
              <Text style={[styles.icon, active && styles.activeText]}>{tab.icon}</Text>
              {tab.badge > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{tab.badge > 9 ? '9+' : tab.badge}</Text>
                </View>
              ) : null}
            </View>
            <Text style={[styles.label, active && styles.activeText]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    paddingBottom: 12,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    position: 'relative',
  },
  icon: {
    fontSize: 18,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  activeText: {
    color: COLORS.primary,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -12,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },
});
