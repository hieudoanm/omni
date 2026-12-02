export const API_URL = 'https://open.er-api.com/v6/latest/VND';

// Fiat currencies offered in the picker (codes present in both the live
// API and the offline snapshot).
export const FIAT = [
  'AUD',
  'BRL',
  'CAD',
  'CHF',
  'CNY',
  'CZK',
  'DKK',
  'EUR',
  'GBP',
  'HKD',
  'HUF',
  'IDR',
  'ILS',
  'INR',
  'ISK',
  'JPY',
  'KRW',
  'MXN',
  'MYR',
  'NOK',
  'NZD',
  'PHP',
  'PLN',
  'RON',
  'SEK',
  'SGD',
  'THB',
  'TRY',
  'USD',
  'VND',
  'ZAR',
];

export const NAMES: Record<string, string> = {
  AUD: 'Australian Dollar',
  BRL: 'Brazilian Real',
  CAD: 'Canadian Dollar',
  CHF: 'Swiss Franc',
  CNY: 'Chinese Yuan',
  CZK: 'Czech Koruna',
  DKK: 'Danish Krone',
  EUR: 'Euro',
  GBP: 'British Pound',
  HKD: 'Hong Kong Dollar',
  HUF: 'Hungarian Forint',
  IDR: 'Indonesian Rupiah',
  ILS: 'Israeli Shekel',
  INR: 'Indian Rupee',
  ISK: 'Icelandic Króna',
  JPY: 'Japanese Yen',
  KRW: 'South Korean Won',
  MXN: 'Mexican Peso',
  MYR: 'Malaysian Ringgit',
  NOK: 'Norwegian Krone',
  NZD: 'New Zealand Dollar',
  PHP: 'Philippine Peso',
  PLN: 'Polish Złoty',
  RON: 'Romanian Leu',
  SEK: 'Swedish Krona',
  SGD: 'Singapore Dollar',
  THB: 'Thai Baht',
  TRY: 'Turkish Lira',
  USD: 'US Dollar',
  VND: 'Vietnamese Dong',
  ZAR: 'South African Rand',
};

export const QUICK = [
  'USD',
  'EUR',
  'GBP',
  'JPY',
  'SGD',
  'CNY',
  'AUD',
  'CAD',
  'CHF',
  'INR',
  'KRW',
  'HKD',
  'VND',
];

// Offline fallback: fiat rates per 1 EUR (ECB snapshot 2026-03-27),
// VND approximated at ~28,450 per EUR.
export const FALLBACK_EUR: Record<string, number> = {
  EUR: 1,
  AUD: 1.6731,
  BRL: 6.0535,
  CAD: 1.5974,
  CHF: 0.9178,
  CNY: 7.9626,
  CZK: 24.542,
  DKK: 7.4721,
  GBP: 0.8672,
  HKD: 9.0223,
  HUF: 389.73,
  IDR: 19559.03,
  ILS: 3.6329,
  INR: 109.1945,
  ISK: 143.6,
  JPY: 184.16,
  KRW: 1740.79,
  MXN: 20.7971,
  MYR: 4.6218,
  NOK: 11.1885,
  NZD: 2.0019,
  PHP: 69.752,
  PLN: 4.2875,
  RON: 5.0989,
  SEK: 10.878,
  SGD: 1.4831,
  THB: 37.949,
  TRY: 51.2001,
  USD: 1.1517,
  ZAR: 19.7984,
  VND: 28450,
};

export type Rates = Record<string, number>;

// Convert the EUR-based snapshot into units-per-VND.
export const fallbackRates = (): Rates => {
  const out: Rates = {};
  const vndPerEur = FALLBACK_EUR.VND;
  Object.keys(FALLBACK_EUR).forEach((code) => {
    out[code] = FALLBACK_EUR[code] / vndPerEur;
  });
  out.VND = 1;
  return out;
};

export const convert = (amount: number, from: string, to: string, rates: Rates): number | null => {
  if (!rates[from] || !rates[to]) return null;
  return (amount * rates[to]) / rates[from];
};

export const fmt = (value: number, minFrac: number, maxFrac: number): string =>
  value.toLocaleString(undefined, {
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac,
  });

// Locale-aware money formatting: "$39.00", "¥6,201", "₫25,800,000".
// Falls back to a plain number + code for tiny values that would round
// to zero under the currency's fraction digits.
export const money = (value: number | null, code: string): string => {
  if (value == null || isNaN(value)) return '—';
  if (Math.abs(value) < 0.01) return fmt(value, 4, 8) + ' ' + code;
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: code,
    }).format(value);
  } catch {
    return fmt(value, 2, 4) + ' ' + code;
  }
};

export interface RatesPayload {
  rates: Rates;
  updated: string;
}

export const fetchLiveRates = async (): Promise<RatesPayload> => {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const data = await res.json();
  if (!data || data.result !== 'success' || !data.rates) throw new Error('bad payload');
  const out: Rates = {};
  Object.keys(data.rates).forEach((code) => {
    if (typeof data.rates[code] === 'number') out[code] = data.rates[code];
  });
  if (!out.VND) out.VND = 1;
  return { rates: out, updated: data.time_last_update_utc || 'now' };
};
