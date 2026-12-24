export function formatPrice(value) {
  const num = Number(value) || 0;
  return `${num.toLocaleString('ru-RU')} ₽`;
}

export function pluralize(count, one, few, many) {
  const mod10 = Math.abs(count) % 10;
  const mod100 = Math.abs(count) % 100;
  if (mod100 >= 11 && mod100 <= 19) return many;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}

export function formatPassengers(count) {
  const n = Number(count) || 1;
  return `${n} ${pluralize(n, 'пассажир', 'пассажира', 'пассажиров')}`;
}

export function formatTrainsCount(count) {
  return `${count} ${pluralize(count, 'поезд', 'поезда', 'поездов')}`;
}

const SHORT_MONTHS = [
  'янв', 'фев', 'мар', 'апр', 'мая', 'июн',
  'июл', 'авг', 'сен', 'окт', 'ноя', 'дек',
];

export function formatDateRu(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || '';
  const [, month, day] = isoDate.split('-');
  const mIdx = Number(month) - 1;
  if (mIdx < 0 || mIdx > 11) return isoDate;
  return `${Number(day)} ${SHORT_MONTHS[mIdx]}`;
}

export function getTicketCode(ticketId) {
  const raw = String(ticketId || '000000').slice(-6);
  return `РЖД-${raw}`;
}
