import { describe, expect, it } from 'vitest';
import { calendar, weekOfYear, LunarCalendar } from '../date/calendar';

describe('calendar grid', () => {
  it('builds a 6x7 grid with previous/current/next markers', () => {
    const weeks = calendar(2024, 0); // January 2024
    expect(weeks.length).toBeGreaterThanOrEqual(5);
    expect(weeks[0].length).toBe(7);
    const kinds = new Set(weeks.flat().map((d) => d.currentMonth));
    expect(kinds.has('current')).toBe(true);
    expect(kinds.has('previous') || kinds.has('next')).toBe(true);
  });

  it('handles months starting on sunday', () => {
    for (const month of [0, 3, 6, 11]) {
      const weeks = calendar(2024, month);
      expect(weeks.length).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('weekOfYear', () => {
  it('computes week numbers', () => {
    expect(weekOfYear(new Date(2024, 0, 4))).toBe(1);
    expect(weekOfYear(new Date(2024, 11, 20))).toBeGreaterThanOrEqual(50);
    expect(weekOfYear(new Date(2024, 5, 15))).toBeGreaterThan(20);
  });
});

describe('LunarCalendar', () => {
  const lunar = new LunarCalendar();

  it('converts solar dates to lunar', () => {
    const result = lunar.solar2lunar(2024, 2, 10) as unknown as {
      leapMonth: number;
      lYear: number;
    };
    expect(result).not.toBe(-1);
    expect(result.lYear).toBeGreaterThan(1900);
  });

  it('rejects out-of-range years', () => {
    expect(lunar.solar2lunar(1899, 1, 1)).toBe(-1);
    expect(lunar.solar2lunar(2101, 1, 1)).toBe(-1);
    expect(lunar.solar2lunar(1900, 1, 30)).toBe(-1);
  });

  it('computes leap months and days', () => {
    expect(lunar.leapMonth(2023)).toBe(2); // 2023 had leap month 2
    expect([0, 29, 30]).toContain(lunar.leapDays(2023));
    expect(lunar.lYearDays(2024)).toBeGreaterThan(340);
  });

  it('computes month days', () => {
    expect(lunar.monthDays(2024, 1)).toBeGreaterThan(28);
    expect(lunar.monthDays(2024, 13)).toBe(-1);
    expect(lunar.monthDays(2024, 0)).toBe(-1);
  });

  it('converts dates across leap-month years', () => {
    for (const [y, m, d] of [
      [2023, 3, 22],
      [2023, 5, 1],
      [2024, 1, 10],
      [2025, 6, 15],
      [1990, 6, 1],
      [2050, 12, 25],
    ] as const) {
      const result = lunar.solar2lunar(y, m, d);
      expect(result).not.toBe(-1);
    }
  });

  it('handles today and edge-of-epoch dates', () => {
    const now = new Date();
    const result = lunar.solar2lunar(now.getFullYear(), now.getMonth() + 1, now.getDate());
    expect((result as { isToday: boolean }).isToday).toBe(true);
    expect(lunar.solar2lunar(1900, 1, 31)).not.toBe(-1);
  });
});
