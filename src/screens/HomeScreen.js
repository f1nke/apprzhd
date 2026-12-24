import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';
import Field from '../components/Field';
import { AVAILABLE_DATES, useApp } from '../context/AppContext';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { formatDateRu } from '../utils/format';
import { validateSearch } from '../utils/validation';

const POPULAR_ROUTES = [
  { from: 'Москва', to: 'Санкт-Петербург', emoji: '🏙️', price: 'от 3 790 ₽' },
  { from: 'Москва', to: 'Казань', emoji: '🌆', price: 'от 2 450 ₽' },
  { from: 'Москва', to: 'Нижний Новгород', emoji: '🌉', price: 'от 1 750 ₽' },
  { from: 'Москва', to: 'Сочи', emoji: '🌊', price: 'от 5 400 ₽' },
];

export default function HomeScreen() {
  const {
    query,
    runSearch,
    user,
    setScreen,
    favorites,
    searchHistory,
  } = useApp();

  const [from, setFrom] = useState(query.from);
  const [to, setTo] = useState(query.to);
  const [date, setDate] = useState(query.date);
  const [errors, setErrors] = useState({});

  function handleSearch() {
    const nextErrors = validateSearch({ from, to, date });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    runSearch({ from, to, date });
  }

  function swapCities() {
    setFrom(to);
    setTo(from);
    setErrors((prev) => ({ ...prev, from: undefined, to: undefined }));
  }

  function quickOpen(routeFrom, routeTo, routeDate = date) {
    setFrom(routeFrom);
    setTo(routeTo);
    setDate(routeDate);
    setErrors({});
    runSearch({ from: routeFrom, to: routeTo, date: routeDate });
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.brandRow}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>Р</Text>
        </View>
        <View>
          <Text style={styles.brand}>РЖД Билеты</Text>
          <Text style={styles.brandSub}>Путешествие начинается здесь</Text>
        </View>
        <View style={styles.flex} />
        <TouchableOpacity
          style={styles.accountPill}
          onPress={() => setScreen(user ? 'profile' : 'auth')}
        >
          <Text style={styles.accountText}>{user ? user.name : 'Войти'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroEyebrow}>БИЛЕТЫ НА ПОЕЗД</Text>
        <Text style={styles.heroTitle}>Куда отправимся?</Text>
        <Text style={styles.heroText}>
          Найдите удобный поезд, выберите класс вагона и оформите учебный билет.
        </Text>
      </View>

      <View style={styles.searchBox}>
        <View style={styles.routeInputs}>
          <View style={styles.inputsCol}>
            <Field
              label="Откуда"
              value={from}
              onChangeText={(text) => {
                setFrom(text);
                if (errors.from) setErrors((p) => ({ ...p, from: undefined }));
              }}
              placeholder="Город отправления"
              error={errors.from}
            />
            <Field
              label="Куда"
              value={to}
              onChangeText={(text) => {
                setTo(text);
                if (errors.to) setErrors((p) => ({ ...p, to: undefined }));
              }}
              placeholder="Город прибытия"
              error={errors.to}
            />
          </View>

          <TouchableOpacity style={styles.swapButton} onPress={swapCities} activeOpacity={0.75}>
            <Text style={styles.swapIcon}>⇅</Text>
          </TouchableOpacity>
        </View>

        <Field
          label="Дата отправления"
          value={date}
          onChangeText={(text) => {
            setDate(text);
            if (errors.date) setErrors((p) => ({ ...p, date: undefined }));
          }}
          placeholder="ГГГГ-ММ-ДД"
          error={errors.date}
        />

        <View style={styles.dateChips}>
          {AVAILABLE_DATES.map((d) => {
            const active = date === d;
            return (
              <TouchableOpacity
                key={d}
                style={[styles.dateChip, active && styles.dateChipActive]}
                onPress={() => {
                  setDate(d);
                  if (errors.date) setErrors((p) => ({ ...p, date: undefined }));
                }}
              >
                <Text style={[styles.dateChipText, active && styles.dateChipTextActive]}>
                  {formatDateRu(d)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Button title="Найти поезд" onPress={handleSearch} style={styles.searchBtn} />
      </View>

      {favorites.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Избранные маршруты</Text>
          <View style={styles.chipsWrap}>
            {favorites.map((fav) => (
              <TouchableOpacity
                key={fav.key}
                style={styles.savedChip}
                onPress={() => quickOpen(fav.from, fav.to)}
              >
                <Text style={styles.savedChipText}>
                  ★ {fav.from} — {fav.to}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : null}

      {searchHistory.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Недавние поиски</Text>
          <View style={styles.chipsWrap}>
            {searchHistory.map((item) => (
              <TouchableOpacity
                key={item.key}
                style={styles.historyChip}
                onPress={() => quickOpen(item.from, item.to, item.date)}
              >
                <Text style={styles.historyChipText}>
                  {item.from} — {item.to} · {formatDateRu(item.date)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Популярные направления</Text>
        <View style={styles.grid}>
          {POPULAR_ROUTES.map((item) => (
            <TouchableOpacity
              key={`${item.from}-${item.to}`}
              style={styles.popularCard}
              onPress={() => quickOpen(item.from, item.to)}
              activeOpacity={0.85}
            >
              <Text style={styles.popularEmoji}>{item.emoji}</Text>
              <Text style={styles.popularTitle} numberOfLines={2}>
                {item.from} — {item.to}
              </Text>
              <Text style={styles.popularPrice}>{item.price}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <Text style={styles.note}>
        Учебный проект: расписание, цены и оформление билетов носят демонстрационный характер.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: SPACING.xl,
    paddingBottom: 32,
  },
  flex: {
    flex: 1,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  logoText: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '900',
  },
  brand: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  brandSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  accountPill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    maxWidth: 130,
  },
  accountText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 12,
  },
  hero: {
    backgroundColor: COLORS.dark,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  heroEyebrow: {
    color: '#F3B9C3',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  heroTitle: {
    color: COLORS.white,
    fontSize: 26,
    fontWeight: '800',
    marginTop: 6,
  },
  heroText: {
    color: '#D5D8DE',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  searchBox: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.xxl,
    ...SHADOW.card,
  },
  routeInputs: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputsCol: {
    flex: 1,
  },
  swapButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
    marginTop: 4,
  },
  swapIcon: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: '900',
  },
  dateChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.md,
  },
  dateChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  dateChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dateChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  dateChipTextActive: {
    color: COLORS.white,
  },
  searchBtn: {
    marginTop: 4,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  savedChip: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  savedChipText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  historyChip: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  historyChipText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  popularCard: {
    width: '48.3%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOW.card,
  },
  popularEmoji: {
    fontSize: 22,
    marginBottom: 8,
  },
  popularTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
    minHeight: 34,
  },
  popularPrice: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  note: {
    color: COLORS.textMuted,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
});
