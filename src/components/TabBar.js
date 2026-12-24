import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useApp } from '../context/AppContext';

export default function TabBar({ currentScreen, onNavigate, activeTicketsCount, isLoggedIn }) {
  const { colors } = useApp();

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
    <View style={[styles.bar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      {tabs.map((tab) => {
        const active =
          currentScreen === tab.id ||
          (tab.id === 'profile' && currentScreen === 'auth') ||
          (tab.id === 'home' && currentScreen === 'results');

        const tint = active ? colors.primary : colors.textMuted;

        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.tab}
            activeOpacity={0.7}
            onPress={() => onNavigate(tab.target)}
          >
            <View style={styles.iconWrap}>
              <Text style={[styles.icon, { color: tint }]}>{tab.icon}</Text>
              {tab.badge > 0 ? (
                <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                  <Text style={[styles.badgeText, { color: colors.white }]}>
                    {tab.badge > 9 ? '9+' : tab.badge}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text style={[styles.label, { color: tint }]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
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
    marginBottom: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -12,
    borderRadius: RADIUS.pill,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
});
