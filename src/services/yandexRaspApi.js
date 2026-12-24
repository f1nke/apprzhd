const API_BASE = 'https://api.rasp.yandex.net/v3.0/search/';

// Коды популярных городов РФ в системе Яндекс Расписаний (settlement codes)
export const CITY_CODES = {
  москва: 'c213',
  мск: 'c213',
  'санкт-петербург': 'c2',
  петербург: 'c2',
  питер: 'c2',
  спб: 'c2',
  казань: 'c43',
  'нижний новгород': 'c47',
  нн: 'c47',
  сочи: 'c239',
  екатеринбург: 'c54',
  екб: 'c54',
  новосибирск: 'c65',
  краснодар: 'c35',
  самара: 'c51',
  'ростов-на-дону': 'c39',
  ростов: 'c39',
  воронеж: 'c193',
  волгоград: 'c38',
  ярославль: 'c16',
  тверь: 'c14',
  владимир: 'c192',
  уфа: 'c172',
  пермь: 'c50',
  челябинск: 'c56',
  омск: 'c66',
  красноярск: 'c62',
  саратов: 'c194',
  тюмень: 'c55',
  тула: 'c15',
  рязань: 'c11',
  калуга: 'c6',
  смоленск: 'c12',
  мурманск: 'c23',
  архангельск: 'c20',
  калининград: 'c22',
  владивосток: 'c75',
  иркутск: 'c63',
};

export function resolveCityCode(cityName) {
  const key = String(cityName || '').trim().toLowerCase();
  if (!key) return null;
  if (CITY_CODES[key]) return CITY_CODES[key];
  // Поддержка прямого ввода кода станции/города (например, c213 или s2006004)
  if (/^[cs]\d+$/.test(key)) return key;
  return null;
}

function formatTime(isoString) {
  if (!isoString) return '--:--';
  const match = String(isoString).match(/T(\d{2}:\d{2})/);
  return match ? match[1] : String(isoString).slice(11, 16) || '--:--';
}

function formatDuration(seconds) {
  const totalMinutes = Math.max(1, Math.round((Number(seconds) || 0) / 60));
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins} мин`;
  if (mins === 0) return `${hours} ч`;
  return `${hours} ч ${mins} мин`;
}

function detectTrainType(title = '', vehicle = '') {
  const text = `${title} ${vehicle}`.toLowerCase();
  if (text.includes('сапсан') || text.includes('ласточка') || text.includes('стриж')) {
    return 'Скоростной';
  }
  if (text.includes('двухэтажный') || text.includes('фирменн') || text.includes('премиум')) {
    return 'Фирменный';
  }
  return 'Скорый';
}

function estimateDemoClasses(durationMinutes, type) {
  const hours = Math.max(1, durationMinutes / 60);
  const base =
    type === 'Скоростной'
      ? Math.round((1600 + hours * 520) / 10) * 10
      : Math.round((1400 + hours * 260) / 10) * 10;

  if (type === 'Скоростной') {
    return [
      { id: 'econom', name: 'Эконом', price: base, seats: 24 },
      { id: 'business', name: 'Бизнес', price: Math.round((base * 1.65) / 10) * 10, seats: 8 },
    ];
  }

  return [
    { id: 'platz', name: 'Плацкарт', price: base, seats: 20 },
    { id: 'kupe', name: 'Купе', price: Math.round((base * 1.55) / 10) * 10, seats: 12 },
    { id: 'sv', name: 'СВ', price: Math.round((base * 2.45) / 10) * 10, seats: 4 },
  ];
}

function extractClassesFromYandex(segment, durationMinutes, type) {
  const places = segment?.tickets_info?.places;
  if (Array.isArray(places) && places.length > 0) {
    const mapped = places
      .map((place, index) => {
        const whole = Number(place?.price?.whole) || 0;
        if (whole <= 0) return null;
        return {
          id: `yr-${index}`,
          name: place.name || 'Стандарт',
          price: whole,
          seats: 12 + ((index * 7) % 19),
        };
      })
      .filter(Boolean);

    if (mapped.length > 0) {
      return { classes: mapped, isDemoPrices: false };
    }
  }

  return {
    classes: estimateDemoClasses(durationMinutes, type),
    isDemoPrices: true,
  };
}

function mapSegmentToTrain(segment, index, date, fallbackFrom, fallbackTo) {
  const thread = segment.thread || {};
  const durationMinutes = Math.max(1, Math.round((Number(segment.duration) || 0) / 60));
  const type = detectTrainType(thread.title, thread.vehicle);
  const { classes, isDemoPrices } = extractClassesFromYandex(segment, durationMinutes, type);
  const minPrice = Math.min(...classes.map((c) => c.price));
  const totalSeats = classes.reduce((sum, c) => sum + (c.seats || 0), 0);

  const fromStation = segment.from?.title || fallbackFrom;
  const toStation = segment.to?.title || fallbackTo;

  return {
    id: `yandex-${thread.uid || index}-${date}`,
    source: 'yandex',
    from: fallbackFrom,
    to: fallbackTo,
    fromStation,
    toStation,
    date,
    number: thread.number || '—',
    name: thread.short_title || thread.title || 'Поезд РЖД',
    carrier: thread.carrier?.title || 'РЖД',
    departure: formatTime(segment.departure),
    arrival: formatTime(segment.arrival),
    duration: formatDuration(segment.duration),
    durationMinutes,
    price: minPrice,
    seats: totalSeats,
    type,
    isDemoPrices,
    amenities:
      type === 'Скоростной'
        ? ['Wi-Fi', 'Розетки', 'Кондиционер', 'Бистро']
        : ['Розетки', 'Кондиционер', 'Бельё'],
    stops: [fromStation, toStation],
    classes,
  };
}

export async function fetchYandexTrains({ apiKey, from, to, date }) {
  const cleanKey = String(apiKey || '').trim();
  if (!cleanKey) {
    return { ok: false, reason: 'missing_key', message: 'API-ключ Яндекса не указан.' };
  }

  const fromCode = resolveCityCode(from);
  const toCode = resolveCityCode(to);
  if (!fromCode || !toCode) {
    return {
      ok: false,
      reason: 'unknown_city',
      message: 'Город не найден в локальном словаре кодов. Показаны демо-рейсы.',
    };
  }

  const params = new URLSearchParams({
    apikey: cleanKey,
    format: 'json',
    lang: 'ru_RU',
    from: fromCode,
    to: toCode,
    date,
    transport_types: 'train',
    limit: '30',
  });

  try {
    const response = await fetch(`${API_BASE}?${params.toString()}`);
    if (!response.ok) {
      let msg = `Ошибка API Яндекса (${response.status}).`;
      if (response.status === 401 || response.status === 403) {
        msg = 'Неверный или заблокированный API-ключ Яндекса.';
      }
      return { ok: false, reason: 'http_error', message: msg };
    }

    const data = await response.json();
    const segments = Array.isArray(data.segments) ? data.segments : [];
    const trains = segments.map((seg, i) => mapSegmentToTrain(seg, i, date, from, to));
    return { ok: true, trains };
  } catch {
    return {
      ok: false,
      reason: 'network_error',
      message:
        'Не удалось подключиться к API Яндекса (в браузере возможна блокировка CORS — на телефоне в Expo Go работает напрямую). Показаны демо-рейсы.',
    };
  }
}
