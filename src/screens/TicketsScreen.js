import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { RADIUS, SHADOW, SPACING } from '../constants/theme';
import { formatDateRu, formatPassengers, formatPrice, getTicketCode } from '../utils/format';

export default function TicketsScreen() {
  const { myTickets, cancelTicket, setScreen, colors } = useApp();
  const [filter, setFilter] = useState('active');
  const [ticketToCancel, setTicketToCancel] = useState(null);
  const [notice, setNotice] = useState('');

  const activeTickets = useMemo(
    () => myTickets.filter((t) => t.status !== 'cancelled'),
    [myTickets]
  );
  const cancelledTickets = useMemo(
    () => myTickets.filter((t) => t.status === 'cancelled'),
    [myTickets]
  );

  const visibleTickets = filter === 'active' ? activeTickets : cancelledTickets;

  function handleConfirmCancel() {
    if (!ticketToCancel) return;
    cancelTicket(ticketToCancel.ticketId);
    setNotice(
      `Возврат билета ${ticketToCancel.from} — ${ticketToCancel.to} (№ ${ticketToCancel.number}) выполнен.`
    );
    setTicketToCancel(null);
    setFilter('cancelled');
  }

  return (
    <View style={styles.flex}>
      <Header title="Мои билеты" onBack={() => setScreen('home')} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.segmented, { backgroundColor: colors.segmentedBg }]}>
          <TouchableOpacity
            style={[
              styles.segBtn,
              filter === 'active' && { backgroundColor: colors.surface },
            ]}
            onPress={() => {
              setFilter('active');
              setNotice('');
            }}
          >
            <Text
              style={[
                styles.segText,
                { color: filter === 'active' ? colors.text : colors.textSecondary },
              ]}
            >
              Активные ({activeTickets.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.segBtn,
              filter === 'cancelled' && { backgroundColor: colors.surface },
            ]}
            onPress={() => setFilter('cancelled')}
          >
            <Text
              style={[
                styles.segText,
                { color: filter === 'cancelled' ? colors.text : colors.textSecondary },
              ]}
            >
              Возвраты ({cancelledTickets.length})
            </Text>
          </TouchableOpacity>
        </View>

        {notice ? (
          <View style={[styles.notice, { backgroundColor: colors.successBg }]}>
            <Text style={[styles.noticeText, { color: colors.success }]}>{notice}</Text>
          </View>
        ) : null}

        {visibleTickets.length > 0 ? (
          visibleTickets.map((ticket) => {
            const isCancelled = ticket.status === 'cancelled';
            return (
              <View
                key={ticket.ticketId}
                style={[
                  styles.ticket,
                  { backgroundColor: colors.surface, borderColor: colors.borderLight },
                  isCancelled && styles.ticketMuted,
                ]}
              >
                <View style={styles.ticketHeader}>
                  <Text style={[styles.ticketBrand, { color: colors.primary }]}>
                    РЖД · ЭЛЕКТРОННЫЙ БИЛЕТ
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: isCancelled ? colors.dangerBg : colors.successBg,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: isCancelled ? colors.danger : colors.success },
                      ]}
                    >
                      {isCancelled ? 'Возвращён' : 'Активен'}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.route, { color: colors.text }]}>
                  {ticket.from} — {ticket.to}
                </Text>
                <Text style={[styles.sub, { color: colors.textMuted }]}>
                  {formatDateRu(ticket.date)} · поезд № {ticket.number} · {ticket.carriageClass || 'Стандарт'}
                </Text>

                <View
                  style={[
                    styles.timeRow,
                    { borderTopColor: colors.borderLight, borderBottomColor: colors.borderLight },
                  ]}
                >
                  <View>
                    <Text style={[styles.time, { color: colors.text }]}>{ticket.departure}</Text>
                    <Text style={[styles.muted, { color: colors.textMuted }]}>Отправление</Text>
                  </View>
                  <Text style={[styles.arrow, { color: colors.primary }]}>→</Text>
                  <View style={styles.alignEnd}>
                    <Text style={[styles.time, { color: colors.text }]}>
                      {ticket.arrival || '—'}
                    </Text>
                    <Text style={[styles.muted, { color: colors.textMuted }]}>Прибытие</Text>
                  </View>
                </View>

                <View style={styles.infoLine}>
                  <Text style={[styles.muted, { color: colors.textMuted }]}>Пассажир</Text>
                  <Text style={[styles.infoVal, { color: colors.text }]}>
                    {ticket.passengerName || ticket.owner || '—'}
                  </Text>
                </View>
                <View style={styles.infoLine}>
                  <Text style={[styles.muted, { color: colors.textMuted }]}>Места</Text>
                  <Text style={[styles.infoVal, { color: colors.text }]}>
                    {formatPassengers(ticket.passengers)} · {ticket.seatPreference || 'Любое'}
                  </Text>
                </View>
                <View style={styles.infoLine}>
                  <Text style={[styles.muted, { color: colors.textMuted }]}>Стоимость</Text>
                  <Text style={[styles.price, { color: colors.primary }]}>
                    {formatPrice(ticket.total)}
                  </Text>
                </View>

                <View style={[styles.qrRow, { borderTopColor: colors.border }]}>
                  <View
                    style={[
                      styles.qrMock,
                      { borderColor: colors.border, backgroundColor: colors.white },
                    ]}
                  >
                    <View style={styles.qrGrid}>
                      {Array.from({ length: 9 }).map((_, idx) => (
                        <View
                          key={idx}
                          style={[
                            styles.qrCell,
                            (idx + Number(ticket.ticketId.slice(-1))) % 2 === 0 && {
                              backgroundColor: colors.qrCell,
                            },
                          ]}
                        />
                      ))}
                    </View>
                  </View>
                  <View style={styles.qrMeta}>
                    <Text style={[styles.ticketCode, { color: colors.text }]}>
                      {getTicketCode(ticket.ticketId)}
                    </Text>
                    <Text style={[styles.demoStamp, { color: colors.textMuted }]}>
                      ДЕМОНСТРАЦИОННЫЙ БИЛЕТ
                    </Text>
                  </View>
                </View>

                {!isCancelled ? (
                  <Button
                    title="Оформить возврат"
                    variant="danger"
                    onPress={() => setTicketToCancel(ticket)}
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

      <ConfirmModal
        visible={Boolean(ticketToCancel)}
        title="Возврат билета"
        message={
          ticketToCancel
            ? `Оформить демонстрационный возврат билета ${ticketToCancel.from} — ${ticketToCancel.to} (поезд № ${ticketToCancel.number})?`
            : ''
        }
        confirmTitle="Вернуть билет"
        cancelTitle="Отмена"
        confirmVariant="danger"
        onConfirm={handleConfirmCancel}
        onCancel={() => setTicketToCancel(null)}
      />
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
  segText: {
    fontSize: 13,
    fontWeight: '700',
  },
  notice: {
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  noticeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  ticket: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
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
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  route: {
    fontSize: 18,
    fontWeight: '900',
  },
  sub: {
    fontSize: 12,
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
  },
  time: {
    fontSize: 20,
    fontWeight: '900',
  },
  arrow: {
    fontSize: 20,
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
  },
  infoVal: {
    fontSize: 13,
    fontWeight: '700',
    maxWidth: '65%',
    textAlign: 'right',
  },
  price: {
    fontSize: 16,
    fontWeight: '900',
  },
  qrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderStyle: 'dashed',
  },
  qrMock: {
    width: 48,
    height: 48,
    borderRadius: 6,
    borderWidth: 1,
    padding: 5,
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
  qrMeta: {
    marginLeft: SPACING.md,
  },
  ticketCode: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1,
  },
  demoStamp: {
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
