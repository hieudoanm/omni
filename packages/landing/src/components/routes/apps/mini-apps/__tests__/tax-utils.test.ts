import { describe, expect, it } from 'vitest';
import {
  bracketTax,
  deIncomeTax,
  deResults,
  money,
  num,
  ukResults,
  usResults,
  vnResults,
} from '../Tax/utils';

describe('num/money', () => {
  it('parses numbers defensively', () => {
    expect(num('12.5')).toBe(12.5);
    expect(num('abc')).toBe(0);
    expect(num('')).toBe(0);
  });
  it('formats money with currency and fallbacks', () => {
    expect(money(null, 'USD')).toBe('—');
    expect(money(Number.NaN, 'USD')).toBe('—');
    expect(money(999, 'USD')).toContain('999');
    expect(money(5000, 'USD')).toBeTruthy();
    expect(money(100, 'INVALID_CURRENCY')).toContain('INVALID_CURRENCY');
  });
});

describe('bracketTax', () => {
  const brackets = [
    { upTo: 1000, rate: 0.1 },
    { upTo: 5000, rate: 0.2 },
    { upTo: Infinity, rate: 0.3 },
  ];
  it('computes progressive tax across all bands', () => {
    const { tax, detail } = bracketTax(10000, brackets);
    expect(tax).toBeCloseTo(1000 * 0.1 + 4000 * 0.2 + 5000 * 0.3);
    expect(detail.length).toBe(3);
  });
  it('handles zero income and edge crossings', () => {
    expect(bracketTax(0, brackets).tax).toBe(0);
    expect(bracketTax(1000, brackets).detail.length).toBe(1);
    expect(bracketTax(5000, brackets).detail.length).toBe(2);
  });
});

describe('vnResults', () => {
  it('computes monthly gross results with dependents', () => {
    const boxes = vnResults({
      period: 'monthly',
      mode: 'gross',
      income: 30_000_000,
      dependents: 2,
      insurance: true,
    });
    expect(boxes.length).toBeGreaterThan(1);
  });
  it('handles annual net mode without insurance', () => {
    const boxes = vnResults({
      period: 'annual',
      mode: 'net',
      income: 360_000_000,
      dependents: 0,
      insurance: false,
    });
    expect(boxes.length).toBeGreaterThan(0);
  });
  it('handles zero income', () => {
    const boxes = vnResults({
      period: 'monthly',
      mode: 'gross',
      income: 0,
      dependents: 0,
      insurance: false,
    });
    expect(boxes).toBeTruthy();
  });
});

describe('ukResults', () => {
  it('computes across all uk bands', () => {
    for (const income of [0, 10_000, 30_000, 60_000, 130_000]) {
      expect(ukResults(income).length).toBeGreaterThan(0);
    }
  });
});

describe('usResults', () => {
  it('computes for filing statuses and incomes', () => {
    for (const status of ['single', 'mfj'] as const) {
      expect(usResults(status as never, 80_000).length).toBeGreaterThan(0);
    }
    expect(usResults('single' as never, 0).length).toBeGreaterThan(0);
    expect(usResults('single' as never, 600_000).length).toBeGreaterThan(0);
  });
});

describe('deResults/deIncomeTax', () => {
  it('computes german tax across all zones', () => {
    expect(deIncomeTax(5_000)).toBe(0);
    expect(deIncomeTax(15_000)).toBeGreaterThanOrEqual(0);
    expect(deIncomeTax(30_000)).toBeGreaterThan(0);
    expect(deIncomeTax(70_000)).toBeGreaterThan(0);
    expect(deIncomeTax(300_000)).toBeGreaterThan(0);
  });
  it('computes result boxes with and without social', () => {
    expect(deResults(50_000, true).length).toBeGreaterThan(0);
    expect(deResults(50_000, false).length).toBeGreaterThan(0);
    expect(deResults(-100, true).length).toBeGreaterThan(0);
    expect(deResults(200_000, true).length).toBeGreaterThan(0);
  });
});
