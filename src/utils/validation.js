export function isValidEmail(email) {
  const value = String(email || '').trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function isValidDate(isoDate) {
  const value = String(isoDate || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return (
    dt.getFullYear() === y &&
    dt.getMonth() === m - 1 &&
    dt.getDate() === d
  );
}

export function validateSearch({ from, to, date }) {
  const errors = {};
  if (!from.trim()) errors.from = 'Укажите город отправления';
  if (!to.trim()) errors.to = 'Укажите город прибытия';
  if (
    from.trim() &&
    to.trim() &&
    from.trim().toLowerCase() === to.trim().toLowerCase()
  ) {
    errors.to = 'Город прибытия должен отличаться от отправления';
  }
  if (!isValidDate(date)) {
    errors.date = 'Используйте формат ГГГГ-ММ-ДД';
  }
  return errors;
}

export function validateAuth({ mode, name, email, password }) {
  const errors = {};
  if (mode === 'register' && name.trim().length < 2) {
    errors.name = 'Введите имя (минимум 2 символа)';
  }
  if (!isValidEmail(email)) {
    errors.email = 'Введите корректный email';
  }
  if (String(password || '').trim().length < 4) {
    errors.password = 'Минимум 4 символа';
  }
  return errors;
}

export function validateBooking({ passengerName, documentNumber }) {
  const errors = {};
  if (String(passengerName || '').trim().length < 3) {
    errors.passengerName = 'Введите ФИО пассажира';
  }
  const cleanDoc = String(documentNumber || '').replace(/\s+/g, '');
  if (cleanDoc.length > 0 && cleanDoc.length < 6) {
    errors.documentNumber = 'Минимум 6 символов (или оставьте поле пустым)';
  }
  return errors;
}
