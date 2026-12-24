import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { COLORS, RADIUS, SHADOW, SPACING } from '../constants/theme';
import { formatDateRu, formatPassengers, formatPrice, getTicketCode } from '../utils/format';

export default function TicketsScreen() {
  const { myTickets, cancelTicket, setScreen } = useApp();
  const [filter, setFilter] = useState('active');

  const activeTickets = useMemo(
    () => myTickets.filter((t) => t.status !== 'cancelled'),
    [myTickets]
  );
  const cancelledTickets = useMemo(
    () => myTickets.filter((t) => t.status === 'cancelled'),
    [myTickets]
  );

  const visibleTickets = filter === 'active' ? activeTickets : cancelledTickets;

  function confirmCancel(ticket) {
    Alert.alert(
      'Возврат билета',
      `Оформить демонстрационный возврат билета ${ticket.from} — ${ticket.to} (№ ${ticket.number})?`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Вернуть билет',
          style: 'destructive',
          onPress: () => cancelTicket(ticket.ticketId),
        },
      ]
    );
  }

  return (
    <View style={styles.flex}>
      <Header title="Мои билеты" onBack={() => setScreen('home')} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.segmented}>
          <TouchableOpacity
            style={[styles.segBtn, filter === 'active' && styles.segBtnActive]}
            onPress={() => setFilter('active')}
          >
            <Text style={[styles.segText, filter === 'active' && styles.segTextActive]}>
              Активные ({activeTickets.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segBtn, filter === 'cancelled' && styles.segBtnActive]}
            onPress={() => setFilter('cancelled')}
          >
            <Text style={[styles.segText, filter === 'cancelled' && styles.segTextActive]}>
              Возвраты ({cancelledTickets.length})
            </Text>
          </TouchableOpacity>
        </View>

        {visibleTickets.length > 0 ? (
          visibleTickets.map((ticket) => {
            const isCancelled = ticket.status === 'cancelled';
            return (
              <View key={ticket.ticketId} style={[styles.ticket, isCancelled && styles.ticketMuted]}>
                <View style={styles.ticketHeader}>
                  <Text style={styles.ticketBrand}>РЖД · ЭЛЕКТРОННЫЙ БИЛЕТ</Text>
                  <View style={[styles.statusBadge, isCancelled ? styles.badgeCancelled : styles.badgeActive]}>
                    <Text style={[styles.statusText, isCancelled ? styles.textCancelled : styles.textActive]}>
                      {isCancelled ? 'Возвращён' : 'Активен'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.route}>
                  {ticket.from} — {ticket.to}
                </Text>
                <Text style={styles.sub}>
                  {formatDateRu(ticket.date)} · поезд № {ticket.number} · {ticket.carriageClass || 'Стандарт'}
                </Text>

                <View style={styles.timeRow}>
                  <View>
                    <Text style={styles.time}>{ticket.departure}</Text>
                    <Text style={styles.muted}>Отправление</Text>
                  </View>
                  <Text style={styles.arrow}>→</Text>
                  <View style={styles.alignEnd}>
                    <Text style={styles.time}>{ticket.arrival || '—'}</Text>
                    <Text style={styles.muted}>Прибытие</Text>
                  </View>
                </View>

                <View style={styles.infoLine}>
                  <Text style={styles.muted}>Пассажир</Text>
                  <Text style={styles.infoVal}>{ticket.passengerName || ticket.owner || '—'}</Text>
                </View>
                <View style={styles.infoLine}>
                  <Text style={styles.muted}>Места</Text>
                  <Text style={styles.infoVal}>
                    {formatPassengers(ticket.passengers)} · {ticket.seatPreference || 'Любое'}
                  </Text>
                </View>
                <View style={styles.infoLine}>
                  <Text style={styles.muted}>Стоимость</Text>
                  <Text style={styles.price}>{formatPrice(ticket.total)}</Text>
                </View>

                <View style={styles.qrRow}>
                  <View style={styles.qrMock}>
                    <View style={styles.qrGrid}>
                      {Array.from({ length: 9 }).map((_, idx) => (
                        <View
                          key={idx}
                          style={[
                            styles.qrCell,
                            (idx + Number(ticket.ticketId.slice(-1))) % 2 === 0 && styles.qrCellDark,
                          ]}
                        />
                      ))}
                    </View>
                  </View>
                  <View style={styles.qrMeta}>
                    <Text style={styles.ticketCode}>{getTicketCode(ticket.ticketId)}</Text>
                    <Text style={styles.demoStamp}>ДЕМОНСТРАЦИОННЫЙ БИЛЕТ</Text>
                  </View>
                </View>

                {!isCancelled ? (
                  <Button
                    title="Оформить возврат"
                    variant="danger"
                    onPress={() => confirmCancel(ticket)}
                    style={styles.cancelBtn}
                  />
                ) : null}
              </View>
            );
          })
        ) : (
          <EmptyState
            icon={filter === 'active' ? '🎫' : '↩️'}
            title={filter === 'active' ? 'Пока нет активных билетов' : 'Нет возвращённых билетов'}
            message={
              filter === 'active'
                ? 'Найдите удобный поезд и оформите демонстрационный заказ.'
                : 'Здесь отобразятся билеты, по которым вы оформили возврат.'
            }
            actionTitle={filter === 'active' ? 'Найти поезд' : undefined}
            onAction={filter === 'active' ? () => setScreen('home') : undefined}
          />
        )}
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
  segmented: {
    flexDirection: 'row',
    backgroundColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: SPACING.lg,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: RADIUS.sm,
  },
  segBtnActive: {
    backgroundColor: COLORS.white,
  },
  segText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  segTextActive: {
    color: COLORS.text,
  },
  ticket: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOW.card,
  },
  ticketMuted: {
    opacity: 0.78,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  ticketBrand: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  badgeActive: {
    backgroundColor: COLORS.successBg,
  },
  badgeCancelled: {
    backgroundColor: COLORS.dangerBg,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  textActive: {
    color: COLORS.success,
  },
  textCancelled: {
    color: COLORS.danger,
  },
  route: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.text,
  },
  sub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: SPACING.md,
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.borderLight,
  },
  time: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.text,
  },
  arrow: {
    fontSize: 20,
    color: COLORS.primary,
    fontWeight: '700',
  },
  alignEnd: {
    alignItems: 'flex-end',
  },
  infoLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
  },
  muted: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  infoVal: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    maxWidth: '65%',
    textAlign: 'right',
  },
  price: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.primary,
  },
  qrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderTopColor: COLORS.border,
  },
  qrMock: {
    width: 48,
    height: 48,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 5,
    backgroundColor: COLORS.white,
  },
  qrGrid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  qrCell: {
    width: '33.33%',
    height: '33.33%',
    backgroundColor: 'transparent',
  },
  qrCellDark: {
    backgroundColor: COLORS.dark,
  },
  qrMeta: {
    marginLeft: SPACING.md,
  },
  ticketCode: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: 1,
  },
  demoStamp: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 3,
  },
  cancelBtn: {
    marginTop: SPACING.md,
    paddingVertical: 11,
  },
});
