import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';
import Field from '../components/Field';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { formatDateRu, formatPassengers, formatPrice } from '../utils/format';
import { validateBooking } from '../utils/validation';

const SEAT_PREFERENCES = ['Любое', 'У окна', 'Нижнее', 'Верхнее'];

export default function ConfirmScreen() {
  const {
    selectedTrain,
    selectedClass,
    passengers,
    user,
    bookTicket,
    setScreen,
  } = useApp();

  const [passengerName, setPassengerName] = useState(user?.name || '');
  const [documentNumber, setDocumentNumber] = useState('');
  const [seatPreference, setSeatPreference] = useState('Любое');
  const [errors, setErrors] = useState({});

  if (!selectedTrain) {
    return (
      <View style={styles.flex}>
        <Header title="Оформление билета" onBack={() => setScreen('home')} />
      </View>
    );
  }

  const unitPrice = selectedClass?.price ?? selectedTrain.price;
  const className = selectedClass?.name ?? 'Стандарт';
  const total = unitPrice * passengers;

  function handleConfirm() {
    const nextErrors = validateBooking({ passengerName, documentNumber });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const ticket = bookTicket({
      passengerName,
      documentNumber,
      seatPreference,
    });
    if (ticket) {
      Alert.alert(
        'Билет оформлен',
        `Демонстрационный билет на поезд № ${ticket.number} добавлен в раздел «Билеты».`
      );
    }
  }

  return (
    <View style={styles.flex}>
      <Header title="Оформление билета" onBack={() => setScreen('details')} />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.route}>
            {selectedTrain.from} — {selectedTrain.to}
          </Text>
          <Text style={styles.muted}>
            {formatDateRu(selectedTrain.date)} · {selectedTrain.departure} — {selectedTrain.arrival} · № {selectedTrain.number}
          </Text>

          <View style={styles.infoRow}>
            <Text style={styles.muted}>Класс вагона</Text>
            <Text style={styles.value}>{className}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.muted}>Количество</Text>
            <Text style={styles.value}>{formatPassengers(passengers)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.muted}>Цена за место</Text>
            <Text style={styles.value}>{formatPrice(unitPrice)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.totalLabel}>Итого к оплате</Text>
            <Text style={styles.totalValue}>{formatPrice(total)}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Данные пассажира</Text>
          <Field
            label="ФИО пассажира"
            value={passengerName}
            onChangeText={(text) => {
              setPassengerName(text);
              if (errors.passengerName) setErrors((p) => ({ ...p, passengerName: undefined }));
            }}
            placeholder="Иванов Иван Иванович"
            error={errors.passengerName}
          />
          <Field
            label="Номер документа (необязательно)"
            value={documentNumber}
            onChangeText={(text) => {
              setDocumentNumber(text);
              if (errors.documentNumber) setErrors((p) => ({ ...p, documentNumber: undefined }));
            }}
            placeholder="Демо: 1234 567890"
            hint="Не вводите реальные паспортные данные в учебной версии"
            error={errors.documentNumber}
          />

          <Text style={styles.prefLabel}>Предпочтение по месту</Text>
          <View style={styles.chips}>
            {SEAT_PREFERENCES.map((pref) => {
              const active = seatPreference === pref;
              return (
                <TouchableOpacity
                  key={pref}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setSeatPreference(pref)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{pref}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Text style={styles.note}>
          Нажимая кнопку, вы создаёте учебный электронный билет. Реальная оплата и бронирование не выполняются.
        </Text>

        <Button title={`Подтвердить заказ · ${formatPrice(total)}`} onPress={handleConfirm} />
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
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOW.card,
  },
  route: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },
  muted: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 3,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    marginTop: 8,
  },
  value: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 19,
    fontWeight: '900',
    color: COLORS.primary,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  prefLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  note: {
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
});
