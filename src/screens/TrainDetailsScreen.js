import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { formatDateRu, formatPassengers, formatPrice } from '../utils/format';

export default function TrainDetailsScreen() {
  const {
    selectedTrain,
    selectedClass,
    setSelectedClass,
    passengers,
    setPassengers,
    user,
    setScreen,
  } = useApp();

  if (!selectedTrain) {
    return (
      <View style={styles.flex}>
        <Header title="Информация о поезде" onBack={() => setScreen('results')} />
      </View>
    );
  }

  const classes = selectedTrain.classes?.length
    ? selectedTrain.classes
    : [{ id: 'standard', name: 'Стандарт', price: selectedTrain.price, seats: selectedTrain.seats }];

  const currentClass = selectedClass || classes[0];
  const maxPassengers = Math.min(6, currentClass.seats || 1);
  const total = currentClass.price * passengers;

  function changePassengers(delta) {
    const next = Math.max(1, Math.min(maxPassengers, passengers + delta));
    setPassengers(next);
  }

  return (
    <View style={styles.flex}>
      <Header title="О поезде" onBack={() => setScreen('results')} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.topRow}>
            <View>
              <Text style={styles.trainName}>{selectedTrain.name}</Text>
              <Text style={styles.muted}>
                Поезд № {selectedTrain.number} · {selectedTrain.type}
              </Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{formatDateRu(selectedTrain.date)}</Text>
            </View>
          </View>

          <View style={styles.timesRow}>
            <View>
              <Text style={styles.bigTime}>{selectedTrain.departure}</Text>
              <Text style={styles.city}>{selectedTrain.from}</Text>
            </View>
            <View style={styles.durationWrap}>
              <View style={styles.line} />
              <Text style={styles.durationText}>{selectedTrain.duration}</Text>
            </View>
            <View style={styles.rightAlign}>
              <Text style={styles.bigTime}>{selectedTrain.arrival}</Text>
              <Text style={styles.city}>{selectedTrain.to}</Text>
            </View>
          </View>

          {selectedTrain.amenities?.length ? (
            <View style={styles.amenities}>
              {selectedTrain.amenities.map((item) => (
                <View key={item} style={styles.amenityChip}>
                  <Text style={styles.amenityText}>{item}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <Text style={styles.sectionTitle}>Выберите класс вагона</Text>
        <View style={styles.classList}>
          {classes.map((cls) => {
            const active = currentClass.id === cls.id;
            return (
              <TouchableOpacity
                key={cls.id}
                style={[styles.classCard, active && styles.classCardActive]}
                onPress={() => {
                  setSelectedClass(cls);
                  if (passengers > cls.seats) {
                    setPassengers(Math.max(1, cls.seats));
                  }
                }}
              >
                <View>
                  <Text style={[styles.className, active && styles.classNameActive]}>
                    {cls.name}
                  </Text>
                  <Text style={styles.muted}>Свободно мест: {cls.seats}</Text>
                </View>
                <Text style={[styles.classPrice, active && styles.classNameActive]}>
                  {formatPrice(cls.price)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.stepperCard}>
          <View>
            <Text style={styles.stepperTitle}>Количество пассажиров</Text>
            <Text style={styles.muted}>Максимум {maxPassengers} за заказ</Text>
          </View>
          <View style={styles.stepper}>
            <TouchableOpacity
              style={[styles.stepBtn, passengers <= 1 && styles.stepBtnDisabled]}
              onPress={() => changePassengers(-1)}
              disabled={passengers <= 1}
            >
              <Text style={styles.stepBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.stepValue}>{passengers}</Text>
            <TouchableOpacity
              style={[styles.stepBtn, passengers >= maxPassengers && styles.stepBtnDisabled]}
              onPress={() => changePassengers(1)}
              disabled={passengers >= maxPassengers}
            >
              <Text style={styles.stepBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {selectedTrain.stops?.length ? (
          <View style={styles.card}>
            <Text style={styles.stopsTitle}>Маршрут следования</Text>
            {selectedTrain.stops.map((stop, idx) => {
              const isLast = idx === selectedTrain.stops.length - 1;
              return (
                <View key={stop} style={styles.stopRow}>
                  <View style={styles.stopRail}>
                    <View style={[styles.stopDot, (idx === 0 || isLast) && styles.stopDotEdge]} />
                    {!isLast ? <View style={styles.stopLine} /> : null}
                  </View>
                  <Text style={[styles.stopName, (idx === 0 || isLast) && styles.stopNameBold]}>
                    {stop}
                  </Text>
                </View>
              );
            })}
          </View>
        ) : null}

        <View style={styles.totalBar}>
          <View>
            <Text style={styles.muted}>
              {currentClass.name} · {formatPassengers(passengers)}
            </Text>
            <Text style={styles.totalPrice}>{formatPrice(total)}</Text>
          </View>
          <Button
            title={user ? 'Оформить' : 'Войти и оформить'}
            onPress={() => setScreen(user ? 'confirm' : 'auth')}
            style={styles.continueBtn}
          />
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
    paddingBottom: 36,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOW.card,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  trainName: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },
  muted: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  badge: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  timesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: SPACING.xl,
  },
  bigTime: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.text,
  },
  city: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  rightAlign: {
    alignItems: 'flex-end',
  },
  durationWrap: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 12,
  },
  line: {
    height: 2,
    backgroundColor: COLORS.border,
    width: '100%',
    marginBottom: 5,
  },
  durationText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '700',
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  amenityChip: {
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  amenityText: {
    color: COLORS.success,
    fontSize: 11,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  classList: {
    gap: 10,
    marginBottom: SPACING.lg,
  },
  classCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  classCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  className: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  classNameActive: {
    color: COLORS.primary,
  },
  classPrice: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.text,
  },
  stepperCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...SHADOW.card,
  },
  stepperTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDisabled: {
    opacity: 0.4,
  },
  stepBtnText: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 22,
  },
  stepValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    minWidth: 20,
    textAlign: 'center',
  },
  stopsTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  stopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    minHeight: 30,
  },
  stopRail: {
    alignItems: 'center',
    width: 18,
    marginRight: 10,
    marginTop: 4,
  },
  stopDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  stopDotEdge: {
    backgroundColor: COLORS.primary,
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  stopLine: {
    width: 2,
    height: 20,
    backgroundColor: COLORS.border,
    marginTop: 2,
  },
  stopName: {
    fontSize: 13,
    color: COLORS.textSecondary,
    paddingBottom: 10,
  },
  stopNameBold: {
    color: COLORS.text,
    fontWeight: '700',
  },
  totalBar: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...SHADOW.raised,
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.primary,
    marginTop: 2,
  },
  continueBtn: {
    minWidth: 150,
  },
});
