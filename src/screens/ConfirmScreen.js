import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';
import Field from '../components/Field';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { RADIUS, SHADOW, SPACING } from '../constants/theme';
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
    colors,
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

    bookTicket({
      passengerName,
      documentNumber,
      seatPreference,
    });
  }

  return (
    <View style={styles.flex}>
      <Header title="Оформление билета" onBack={() => setScreen('details')} />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.route, { color: colors.text }]}>
            {selectedTrain.from} — {selectedTrain.to}
          </Text>
          <Text style={[styles.muted, { color: colors.textMuted }]}>
            {formatDateRu(selectedTrain.date)} · {selectedTrain.departure} — {selectedTrain.arrival} · № {selectedTrain.number}
          </Text>

          <View style={[styles.infoRow, { borderTopColor: colors.borderLight }]}>
            <Text style={[styles.muted, { color: colors.textMuted }]}>Класс вагона</Text>
            <Text style={[styles.value, { color: colors.text }]}>{className}</Text>
          </View>
          <View style={[styles.infoRow, { borderTopColor: colors.borderLight }]}>
            <Text style={[styles.muted, { color: colors.textMuted }]}>Количество</Text>
            <Text style={[styles.value, { color: colors.text }]}>
              {formatPassengers(passengers)}
            </Text>
          </View>
          <View style={[styles.infoRow, { borderTopColor: colors.borderLight }]}>
            <Text style={[styles.muted, { color: colors.textMuted }]}>Цена за место</Text>
            <Text style={[styles.value, { color: colors.text }]}>{formatPrice(unitPrice)}</Text>
          </View>
          <View style={[styles.infoRow, { borderTopColor: colors.borderLight }]}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Итого к оплате</Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>{formatPrice(total)}</Text>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Данные пассажира</Text>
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

          <Text style={[styles.prefLabel, { color: colors.textSecondary }]}>
            Предпочтение по месту
          </Text>
          <View style={styles.chips}>
            {SEAT_PREFERENCES.map((pref) => {
              const active = seatPreference === pref;
              return (
                <TouchableOpacity
                  key={pref}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : colors.background,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setSeatPreference(pref)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? colors.white : colors.textSecondary },
                    ]}
                  >
                    {pref}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Text style={[styles.note, { color: colors.textMuted }]}>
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
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOW.card,
  },
  route: {
    fontSize: 19,
    fontWeight: '800',
  },
  muted: {
    fontSize: 12,
    marginTop: 3,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderTopWidth: 1,
    marginTop: 8,
  },
  value: {
    fontSize: 13,
    fontWeight: '700',
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '800',
  },
  totalValue: {
    fontSize: 19,
    fontWeight: '900',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: SPACING.md,
  },
  prefLabel: {
    fontSize: 12,
    fontWeight: '700',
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
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  note: {
    fontSize: 11,
    lineHeight: 16,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
});
