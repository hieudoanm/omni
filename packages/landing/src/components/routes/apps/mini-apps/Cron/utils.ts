export interface CronField {
  minute: number[];
  hour: number[];
  dayOfMonth: number[];
  month: number[];
  dayOfWeek: number[];
}

export const FIELD_KEYS = ['minute', 'hour', 'dayOfMonth', 'month', 'dayOfWeek'] as const;
export type FieldKey = (typeof FIELD_KEYS)[number];

export const FIELD_LABELS: Record<FieldKey, string> = {
  minute: 'Min',
  hour: 'Hour',
  dayOfMonth: 'Day',
  month: 'Month',
  dayOfWeek: 'DOW',
};

export const FIELD_RANGES: Record<FieldKey, string> = {
  minute: '0-59',
  hour: '0-23',
  dayOfMonth: '1-31',
  month: '1-12',
  dayOfWeek: '0-7',
};

export const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const PRESETS = [
  { label: 'Every min', value: '* * * * *' },
  { label: 'Every 5m', value: '*/5 * * * *' },
  { label: 'Every 30m', value: '*/30 * * * *' },
  { label: 'Every hour', value: '0 * * * *' },
  { label: 'Every day', value: '0 0 * * *' },
  { label: 'Every week', value: '0 0 * * 0' },
  { label: 'Every month', value: '0 0 1 * *' },
];

const parseField = (raw: string, min: number, max: number): number[] => {
  const values: Record<number, boolean> = {};
  raw.split(',').forEach((token) => {
    const t = token.trim();
    if (!t) return;
    if (t === '*') {
      for (let k = min; k <= max; k++) values[k] = true;
      return;
    }
    const step = t.match(/^(\*|\d+(?:-\d+)?)\/(\d+)$/);
    if (step) {
      let lo = min;
      let hi = max;
      if (step[1] !== '*') {
        const parts = step[1].split('-').map(Number);
        lo = parts[0];
        hi = parts.length === 2 ? parts[1] : max;
      }
      for (let i = lo; i <= hi; i += parseInt(step[2], 10)) values[i] = true;
      return;
    }
    const range = t.match(/^(\d+)-(\d+)$/);
    if (range) {
      for (let j = parseInt(range[1], 10); j <= parseInt(range[2], 10); j++) values[j] = true;
      return;
    }
    const n = parseInt(t, 10);
    if (!isNaN(n) && n >= min && n <= max) values[n] = true;
  });
  return Object.keys(values).map(Number);
};

export const parseCron = (expression: string): CronField | null => {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) return null;
  return {
    minute: parseField(parts[0], 0, 59),
    hour: parseField(parts[1], 0, 23),
    dayOfMonth: parseField(parts[2], 1, 31),
    month: parseField(parts[3], 1, 12),
    dayOfWeek: parseField(parts[4], 0, 7),
  };
};

// True when the field covers its whole range (wildcard).
const hasAll = (field: number[], max: number): boolean => field.length >= max;

const matches = (f: CronField, d: Date): boolean => {
  if (!f.minute.includes(d.getMinutes())) return false;
  if (!f.hour.includes(d.getHours())) return false;
  const domWild = hasAll(f.dayOfMonth, 31);
  const dowWild = hasAll(f.dayOfWeek, 8);
  const dowMatch = f.dayOfWeek.includes(d.getDay()) || f.dayOfWeek.includes(7);
  if (!domWild && !dowWild) {
    if (!f.dayOfMonth.includes(d.getDate()) && !dowMatch) return false;
  } else {
    if (!domWild && !f.dayOfMonth.includes(d.getDate())) return false;
    if (!dowWild && !dowMatch) return false;
  }
  if (!f.month.includes(d.getMonth() + 1)) return false;
  return true;
};

export const nextTimes = (expression: string, count = 5): Date[] => {
  const f = parseCron(expression);
  if (!f) return [];
  const result: Date[] = [];
  const cursor = new Date();
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);
  let guard = 0;
  while (result.length < count && guard < 525600) {
    if (matches(f, cursor)) result.push(new Date(cursor));
    cursor.setMinutes(cursor.getMinutes() + 1);
    guard++;
  }
  return result;
};

const sortedNums = (list: number[]): number[] => list.slice().sort((a, b) => a - b);

const isStep = (list: number[]): number | null => {
  if (list.length < 3) return null;
  const d = list[1] - list[0];
  if (d <= 1) return null;
  for (let i = 1; i < list.length; i++) {
    if (list[i] - list[i - 1] !== d) return null;
  }
  return d;
};

export const cronToDescription = (expression: string): string => {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) return 'Invalid expression';
  if (parts.every((p) => p === '*')) return 'Every minute';
  if (parts[0].startsWith('*/') && parts.slice(1).every((p) => p === '*'))
    return 'Every ' + parts[0].slice(2) + ' minutes';
  if (parts[0] === '0' && parts.slice(2).every((p) => p === '*')) return 'Every hour';
  if (
    parts[0] === '0' &&
    parts[1] === '0' &&
    parts[2] === '*' &&
    parts[3] === '*' &&
    parts[4] === '*'
  )
    return 'At midnight';
  if (
    parts[0] === '0' &&
    parts[1] === '0' &&
    parts[2] === '*' &&
    parts[3] === '*' &&
    parts[4] !== '*'
  ) {
    const dow = parts[4];
    if (dow === '0' || dow === '7') return 'At midnight, only on Sunday';
    if (/^[0-6]$/.test(dow)) return 'At midnight, only on ' + DAY_NAMES[Number(dow)];
    if (dow.includes(',')) {
      return (
        'At midnight, only on ' +
        dow
          .split(',')
          .map(Number)
          .sort((a, b) => a - b)
          .map((d) => DAY_NAMES[d])
          .join(', ')
      );
    }
    return 'At midnight, on day ' + dow;
  }
  const fields = parseCron(expression);
  if (!fields) return expression;
  const out: string[] = [];

  const minutes = sortedNums(fields.minute);
  if (minutes.length > 0 && minutes.length < 60) {
    if (fields.hour.length > 0 && fields.hour.length < 24) {
      out.push('At ' + minutes.map((m) => ':' + String(m).padStart(2, '0')).join(','));
    } else if (minutes.length === 1) {
      out.push('At minute ' + minutes[0]);
    } else {
      const md = isStep(minutes);
      out.push(md ? 'Every ' + md + ' minutes' : 'At minutes ' + minutes.join(','));
    }
  }

  const hours = sortedNums(fields.hour);
  if (hours.length > 0 && hours.length < 24) {
    if (hours.length === 1) {
      out.push('past hour ' + hours[0]);
    } else {
      const hd = isStep(hours);
      out.push(hd ? 'every ' + hd + ' hours' : 'past hours ' + hours.join(','));
    }
  }

  const dom = sortedNums(fields.dayOfMonth);
  if (dom.length > 0 && dom.length < 31) {
    out.push(dom.length === 1 ? 'on day ' + dom[0] : 'on days ' + dom.join(','));
  }

  const months = sortedNums(fields.month);
  if (months.length > 0 && months.length < 12) {
    out.push(
      months.length === 1
        ? 'in ' + MONTH_NAMES[months[0] - 1]
        : 'in ' + months.map((m) => MONTH_NAMES[m - 1]).join(','),
    );
  }

  const dowSet: Record<number, boolean> = {};
  fields.dayOfWeek.forEach((d) => {
    dowSet[d === 7 ? 0 : d] = true;
  });
  const dows = Object.keys(dowSet)
    .map(Number)
    .sort((a, b) => a - b);
  if (dows.length > 0 && dows.length < 7) {
    out.push(
      dows.length === 1
        ? 'on ' + DAY_NAMES[dows[0]]
        : 'on ' + dows.map((d) => DAY_NAMES[d]).join(','),
    );
  }

  return out.length ? out.join(' ') : expression;
};

const pad = (n: number): string => String(n).padStart(2, '0');

export const formatNext = (d: Date): string =>
  DAY_NAMES[d.getDay()] +
  ', ' +
  MONTH_NAMES[d.getMonth()] +
  ' ' +
  d.getDate() +
  ' ' +
  pad(d.getHours()) +
  ':' +
  pad(d.getMinutes());

export const fieldValues = (expr: string): string[] => expr.trim().split(/\s+/);
