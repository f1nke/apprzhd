import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { formatPrice } from '../utils/format';

export default function TrainCard({ train, onPress }) {
  const minPrice = train.classes?.length
    ? Math.min(...train.classes.map((c) => c.price))
    : train.price;

  return (
    <TouchableOpacity activeOpacity={0.85} style={styles.card} onPress={onPress}>
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.name}>{train.name}</Text>
          <Text style={styles.subtitle}>
            № {train.number} · {train.type}
          </Text>
        </View>
        <View style={styles.priceBlock}>
          <Text style={styles.priceFrom}>от {formatPrice(minPrice)}</Text>
        </View>
      </View>

      <View style={styles.timeline}>
        <View style={styles.point}>
          <Text style={styles.time}>{train.departure}</Text>
          <Text style={styles.city}>{train.from}</Text>
        </View>

        <View style={styles.middle}>
          <View style={styles.line} />
          <Text style={styles.duration}>{train.duration}</Text>
        </View>

        <View style={[styles.point, styles.pointEnd]}>
          <Text style={styles.time}>{train.arrival}</Text>
          <Text style={styles.city}>{train.to}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.chips}>
          {(train.classes || []).map((cls) => (
            <View key={cls.id} style={styles.classChip}>
              <Text style={styles.classChipText}>{cls.name}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.seats}>Мест: {train.seats}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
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
  name: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  priceBlock: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  priceFrom: {
    color: COLORS.primary,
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
    minWidth: 72,
  },
  pointEnd: {
    alignItems: 'flex-end',
  },
  time: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.text,
  },
  city: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  middle: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 10,
  },
  line: {
    height: 2,
    borderRadius: 1,
    backgroundColor: COLORS.border,
    width: '100%',
    marginBottom: 5,
  },
  duration: {
    color: COLORS.textMuted,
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
    borderTopColor: COLORS.borderLight,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  classChip: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  classChipText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  seats: {
    color: COLORS.success,
    fontSize: 12,
    fontWeight: '700',
  },
});
