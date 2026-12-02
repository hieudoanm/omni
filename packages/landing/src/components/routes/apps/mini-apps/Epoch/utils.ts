export const DAY_MS = 86400000;

export type EpochMode = 'toDate' | 'toEpoch';

// "YYYY-MM-DD HH:mm:ss" in UTC, matching the original output format.
export const toUtcString = (ms: number): string | null => {
  const d = new Date(ms);
  if (isNaN(d.getTime())) return null;
  return d.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
};

// datetime-local -> epoch ms (interpreted in local time).
export const toEpoch = (localStr: string): number | null => {
  const d = new Date(localStr);
  return isNaN(d.getTime()) ? null : d.getTime();
};
