import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { RADIUS, SHADOW, SPACING } from '../constants/theme';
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
    colors,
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
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={styles.topRow}>
            <View style={styles.titleWrap}>
              <Text style={[styles.trainName, { color: colors.text }]}>{selectedTrain.name}</Text>
              <Text style={[styles.muted, { color: colors.textMuted }]}>
                Поезд № {selectedTrain.number} · {selectedTrain.type}
              </Text>
              {selectedTrain.carrier ? (
                <Text style={[styles.muted, { color: colors.textMuted }]}>
                  Перевозчик: {selectedTrain.carrier}
                </Text>
              ) : null}
            </View>
            <View style={[styles.badge, { backgroundColor: colors.background }]}>
              <Text style={[styles.badgeText, { color: colors.textSecondary }]}>
                {formatDateRu(selectedTrain.date)}
              </Text>
            </View>
          </View>

          <View style={styles.timesRow}>
            <View style={styles.timeCol}>
              <Text style={[styles.bigTime, { color: colors.text }]}>{selectedTrain.departure}</Text>
              <Text style={[styles.city, { color: colors.textSecondary }]}>
                {selectedTrain.fromStation || selectedTrain.from}
              </Text>
            </View>
            <View style={styles.durationWrap}>
              <View style={[styles.line, { backgroundColor: colors.border }]} />
              <Text style={[styles.durationText, { color: colors.textMuted }]}>
                {selectedTrain.duration}
              </Text>
            </View>
            <View style={[styles.timeCol, styles.rightAlign]}>
              <Text style={[styles.bigTime, { color: colors.text }]}>{selectedTrain.arrival}</Text>
              <Text style={[styles.city, { color: colors.textSecondary }]}>
                {selectedTrain.toStation || selectedTrain.to}
              </Text>
            </View>
          </View>

          {selectedTrain.amenities?.length ? (
            <View style={[styles.amenities, { borderTopColor: colors.borderLight }]}>
              {selectedTrain.amenities.map((item) => (
                <View key={item} style={[styles.amenityChip, { backgroundColor: colors.successBg }]}>
                  <Text style={[styles.amenityText, { color: colors.success }]}>{item}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        {selectedTrain.source === 'yandex' ? (
          <View style={[styles.infoBanner, { backgroundColor: colors.successBg }]}>
            <Text style={[styles.infoBannerText, { color: colors.success }]}>
              Расписание получено из Яндекс Расписаний.
              {selectedTrain.isDemoPrices
                ? ' Цены и места рассчитаны для демонстрационной покупки учебного билета.'
                : ' Покупка внутри приложения демонстрационная (билет не настоящий).'}
            </Text>
          </View>
        ) : null}

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Выберите класс вагона</Text>
        <View style={styles.classList}>
          {classes.map((cls) => {
            const active = currentClass.id === cls.id;
            return (
              <TouchableOpacity
                key={cls.id}
                style={[
                  styles.classCard,
                  {
                    backgroundColor: active ? colors.primaryLight : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => {
                  setSelectedClass(cls);
                  if (passengers > cls.seats) {
                    setPassengers(Math.max(1, cls.seats));
                  }
                }}
              >
                <View>
                  <Text
                    style={[
                      styles.className,
                      { color: active ? colors.primary : colors.text },
                    ]}
                  >
                    {cls.name}
                  </Text>
                  <Text style={[styles.muted, { color: colors.textMuted }]}>
                    Свободно мест: {cls.seats}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.classPrice,
                    { color: active ? colors.primary : colors.text },
                  ]}
                >
                  {formatPrice(cls.price)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={[styles.stepperCard, { backgroundColor: colors.surface }]}>
          <View>
            <Text style={[styles.stepperTitle, { color: colors.text }]}>Количество пассажиров</Text>
            <Text style={[styles.muted, { color: colors.textMuted }]}>
              Максимум {maxPassengers} за заказ
            </Text>
          </View>
          <View style={styles.stepper}>
            <TouchableOpacity
              style={[
                styles.stepBtn,
                { backgroundColor: colors.primaryLight },
                passengers <= 1 && styles.stepBtnDisabled,
              ]}
              onPress={() => changePassengers(-1)}
              disabled={passengers <= 1}
            >
              <Text style={[styles.stepBtnText, { color: colors.primary }]}>−</Text>
            </TouchableOpacity>
            <Text style={[styles.stepValue, { color: colors.text }]}>{passengers}</Text>
            <TouchableOpacity
              style={[
                styles.stepBtn,
                { backgroundColor: colors.primaryLight },
                passengers >= maxPassengers && styles.stepBtnDisabled,
              ]}
              onPress={() => changePassengers(1)}
              disabled={passengers >= maxPassengers}
            >
              <Text style={[styles.stepBtnText, { color: colors.primary }]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {selectedTrain.stops?.length ? (
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <Text style={[styles.stopsTitle, { color: colors.text }]}>Маршрут следования</Text>
            {selectedTrain.stops.map((stop, idx) => {
              const isLast = idx === selectedTrain.stops.length - 1;
              return (
                <View key={`${stop}-${idx}`} style={styles.stopRow}>
                  <View style={styles.stopRail}>
                    <View
                      style={[
                        styles.stopDot,
                        { backgroundColor: idx === 0 || isLast ? colors.primary : colors.border },
                        (idx === 0 || isLast) && styles.stopDotEdge,
                      ]}
                    />
                    {!isLast ? (
                      <View style={[styles.stopLine, { backgroundColor: colors.border }]} />
                    ) : null}
                  </View>
                  <Text
                    style={[
                      styles.stopName,
                      { color: idx === 0 || isLast ? colors.text : colors.textSecondary },
                      (idx === 0 || isLast) && styles.stopNameBold,
                    ]}
                  >
                    {stop}
                  </Text>
                </View>
              );
            })}
          </View>
        ) : null}

        <View style={[styles.totalBar, { backgroundColor: colors.surface }]}>
          <View>
            <Text style={[styles.muted, { color: colors.textMuted }]}>
              {currentClass.name} · {formatPassengers(passengers)}
            </Text>
            <Text style={[styles.totalPrice, { color: colors.primary }]}>{formatPrice(total)}</Text>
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
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOW.card,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  titleWrap: {
    flex: 1,
  },
  trainName: {
    fontSize: 19,
    fontWeight: '800',
  },
  muted: {
    fontSize: 12,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  timesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: SPACING.xl,
  },
  timeCol: {
    maxWidth: 120,
  },
  bigTime: {
    fontSize: 28,
    fontWeight: '900',
  },
  city: {
    fontSize: 12,
    marginTop: 2,
  },
  rightAlign: {
    alignItems: 'flex-end',
  },
  durationWrap: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 10,
  },
  line: {
    height: 2,
    width: '100%',
    marginBottom: 5,
  },
  durationText: {
    fontSize: 11,
    fontWeight: '700',
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
  },
  amenityChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  amenityText: {
    fontSize: 11,
    fontWeight: '700',
  },
  infoBanner: {
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  infoBannerText: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: SPACING.sm,
  },
  classList: {
    gap: 10,
    marginBottom: SPACING.lg,
  },
  classCard: {
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    borderWidth: 1.5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  className: {
    fontSize: 15,
    fontWeight: '800',
  },
  classPrice: {
    fontSize: 16,
    fontWeight: '900',
  },
  stepperCard: {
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDisabled: {
    opacity: 0.4,
  },
  stepBtnText: {
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 22,
  },
  stepValue: {
    fontSize: 18,
    fontWeight: '800',
    minWidth: 20,
    textAlign: 'center',
  },
  stopsTitle: {
    fontSize: 15,
    fontWeight: '800',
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
  },
  stopDotEdge: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  stopLine: {
    width: 2,
    height: 20,
    marginTop: 2,
  },
  stopName: {
    fontSize: 13,
    paddingBottom: 10,
  },
  stopNameBold: {
    fontWeight: '700',
  },
  totalBar: {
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
    marginTop: 2,
  },
  continueBtn: {
    minWidth: 150,
  },
});
