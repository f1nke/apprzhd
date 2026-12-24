import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import EmptyState from '../components/EmptyState';
import Header from '../components/Header';
import TrainCard from '../components/TrainCard';
import { AVAILABLE_DATES, useApp } from '../context/AppContext';
import { RADIUS, SPACING } from '../constants/theme';
import { formatDateRu, formatTrainsCount } from '../utils/format';

const SORT_OPTIONS = [
  { id: 'time', label: 'По времени' },
  { id: 'price', label: 'Дешевле' },
  { id: 'duration', label: 'Быстрее' },
];

const TYPE_FILTERS = ['Все', 'Скоростной', 'Фирменный', 'Скорый'];

export default function ResultsScreen() {
  const {
    trains,
    query,
    runSearch,
    setScreen,
    openTrainDetails,
    favorites,
    toggleFavoriteRoute,
    colors,
  } = useApp();

  const [sortBy, setSortBy] = useState('time');
  const [typeFilter, setTypeFilter] = useState('Все');

  const routeKey = `${query.from}—${query.to}`;
  const isFavorite = favorites.some((f) => f.key === routeKey);

  const results = useMemo(() => {
    let list = trains.filter(
      (t) =>
        t.from.toLowerCase().includes(query.from.toLowerCase()) &&
        t.to.toLowerCase().includes(query.to.toLowerCase()) &&
        t.date === query.date
    );

    if (typeFilter !== 'Все') {
      list = list.filter((t) => t.type === typeFilter);
    }

    const sorted = [...list];
    if (sortBy === 'price') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'duration') {
      sorted.sort((a, b) => (a.durationMinutes || 0) - (b.durationMinutes || 0));
    } else {
      sorted.sort((a, b) => a.departure.localeCompare(b.departure));
    }
    return sorted;
  }, [trains, query, sortBy, typeFilter]);

  return (
    <View style={styles.flex}>
      <Header
        title="Результаты поиска"
        onBack={() => setScreen('home')}
        rightElement={
          <TouchableOpacity
            hitSlop={8}
            onPress={() => toggleFavoriteRoute(query.from, query.to)}
          >
            <Text style={[styles.star, { color: isFavorite ? '#E0A100' : colors.textMuted }]}>
              {isFavorite ? '★' : '☆'}
            </Text>
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.routeTitle, { color: colors.text }]}>
          {query.from} — {query.to}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {formatDateRu(query.date)} · найдено {formatTrainsCount(results.length)}
        </Text>

        <View style={styles.dateRow}>
          {AVAILABLE_DATES.map((d) => {
            const active = query.date === d;
            return (
              <TouchableOpacity
                key={d}
                style={[
                  styles.dateChip,
                  {
                    backgroundColor: active ? colors.primaryLight : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => runSearch({ ...query, date: d })}
              >
                <Text
                  style={[
                    styles.dateChipText,
                    { color: active ? colors.primary : colors.textSecondary },
                  ]}
                >
                  {formatDateRu(d)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.filterLabel, { color: colors.textMuted }]}>Сортировка</Text>
        <View style={styles.chipsRow}>
          {SORT_OPTIONS.map((opt) => {
            const active = sortBy === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                onPress={() => setSortBy(opt.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.white : colors.textSecondary },
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.filterLabel, { color: colors.textMuted }]}>Тип поезда</Text>
        <View style={styles.chipsRow}>
          {TYPE_FILTERS.map((type) => {
            const active = typeFilter === type;
            return (
              <TouchableOpacity
                key={type}
                onPress={() => setTypeFilter(type)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.dark : colors.surface,
                    borderColor: active ? colors.dark : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.white : colors.textSecondary },
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.list}>
          {results.length > 0 ? (
            results.map((train) => (
              <TrainCard
                key={train.id}
                train={train}
                onPress={() => openTrainDetails(train)}
              />
            ))
          ) : (
            <EmptyState
              icon="🔎"
              title="Поезда не найдены"
              message="Попробуйте выбрать другую дату, сбросить фильтр типа поезда или изменить маршрут."
              actionTitle={typeFilter !== 'Все' ? 'Сбросить фильтр' : 'Изменить поиск'}
              onAction={() => {
                if (typeFilter !== 'Все') {
                  setTypeFilter('Все');
                } else {
                  setScreen('home');
                }
              }}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: SPACING.xl,
    paddingBottom: 32,
  },
  star: {
    fontSize: 22,
  },
  routeTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
    marginBottom: SPACING.md,
  },
  dateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.lg,
  },
  dateChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  dateChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  filterLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.md,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  list: {
    marginTop: SPACING.sm,
  },
});
