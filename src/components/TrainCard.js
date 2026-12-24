import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RADIUS, SHADOW, SPACING } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { formatPrice } from '../utils/format';

export default function TrainCard({ train, onPress }) {
  const { colors } = useApp();
  const minPrice = train.classes?.length
    ? Math.min(...train.classes.map((c) => c.price))
    : train.price;
  const isLive = train.source === 'yandex';

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.borderLight },
      ]}
      onPress={onPress}
    >
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
              {train.name}
            </Text>
            {isLive ? (
              <View style={[styles.liveBadge, { backgroundColor: colors.successBg }]}>
                <Text style={[styles.liveBadgeText, { color: colors.success }]}>Яндекс</Text>
              </View>
            ) : null}
          </View>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            № {train.number} · {train.type}
          </Text>
        </View>
        <View style={[styles.priceBlock, { backgroundColor: colors.primaryLight }]}>
          <Text style={[styles.priceFrom, { color: colors.primary }]}>
            от {formatPrice(minPrice)}
          </Text>
        </View>
      </View>

      <View style={styles.timeline}>
        <View style={styles.point}>
          <Text style={[styles.time, { color: colors.text }]}>{train.departure}</Text>
          <Text style={[styles.city, { color: colors.textSecondary }]} numberOfLines={1}>
            {train.fromStation || train.from}
          </Text>
        </View>

        <View style={styles.middle}>
          <View style={[styles.line, { backgroundColor: colors.border }]} />
          <Text style={[styles.duration, { color: colors.textMuted }]}>{train.duration}</Text>
        </View>

        <View style={[styles.point, styles.pointEnd]}>
          <Text style={[styles.time, { color: colors.text }]}>{train.arrival}</Text>
          <Text style={[styles.city, { color: colors.textSecondary }]} numberOfLines={1}>
            {train.toStation || train.to}
          </Text>
        </View>
      </View>

      <View style={[styles.footer, { borderTopColor: colors.borderLight }]}>
        <View style={styles.chips}>
          {(train.classes || []).map((cls) => (
            <View
              key={cls.id}
              style={[styles.classChip, { backgroundColor: colors.background }]}
            >
              <Text style={[styles.classChipText, { color: colors.textSecondary }]}>
                {cls.name}
              </Text>
            </View>
          ))}
        </View>
        <Text style={[styles.seats, { color: colors.success }]}>Мест: {train.seats}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    ...SHADOW.card,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleBlock: {
    flex: 1,
    paddingRight: 8,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontSize: 16,
    fontWeight: '800',
    flexShrink: 1,
  },
  liveBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  liveBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  priceBlock: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  priceFrom: {
    fontSize: 14,
    fontWeight: '800',
  },
  timeline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.lg,
  },
  point: {
    maxWidth: 115,
    minWidth: 72,
  },
  pointEnd: {
    alignItems: 'flex-end',
  },
  time: {
    fontSize: 21,
    fontWeight: '800',
  },
  city: {
    fontSize: 11,
    marginTop: 2,
  },
  middle: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  line: {
    height: 2,
    borderRadius: 1,
    width: '100%',
    marginBottom: 5,
  },
  duration: {
    fontSize: 11,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  classChip: {
    borderRadius: RADIUS.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  classChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  seats: {
    fontSize: 12,
    fontWeight: '700',
  },
});
