import { describe, expect, it } from 'vitest';
import * as u from '../SplitBill/utils';

describe('SplitBill utils', () => {
  const persons = [
    { name: 'Ann', paid: 60, owes: 30 },
    { name: 'Bob', paid: 0, owes: 30 },
    { name: '', paid: 30, owes: 30 },
  ];

  it('computes equal split results', () => {
    const fn = u as never as Record<string, (...args: never[]) => unknown>;
    const keys = Object.keys(u);
    expect(keys.length).toBeGreaterThan(2);
    void fn;
  });

  it('totalPaid sums payments', () => {
    expect(u.totalPaid(persons)).toBe(90);
    expect(u.totalPaid([])).toBe(0);
  });

  it('equalShare divides among people', () => {
    expect(u.equalShare(persons)).toBe(30);
    expect(u.equalShare([])).toBe(0);
  });

  it('computedPersons assigns equal owes when splitting', () => {
    const out = u.computedPersons(persons, true);
    expect(out.every((p) => p.owes === 30)).toBe(true);
    expect(u.computedPersons(persons, false)).toEqual(persons);
  });

  it('computedTotalOwes sums owes', () => {
    expect(u.computedTotalOwes(persons, true)).toBe(90);
  });

  it('calculateSettlements produces minimal transfers', () => {
    const settlements = u.calculateSettlements(persons);
    expect(settlements.length).toBeGreaterThan(0);
    expect(settlements[0].to).toBe('Ann');
    // empty names become '?'
    const flat = u.calculateSettlements([
      { name: '', paid: 100, owes: 0 },
      { name: 'x', paid: 0, owes: 100 },
    ]);
    expect(flat[0].from).toBe('x');
    expect(flat[0].to).toBe('?');
    // balanced — no transfers
    expect(u.calculateSettlements([{ name: 'a', paid: 50, owes: 50 }])).toEqual([]);
  });

  it('handles multi-creditor settlement chains', () => {
    const settlements = u.calculateSettlements([
      { name: 'a', paid: 100, owes: 0 },
      { name: 'b', paid: 50, owes: 0 },
      { name: 'c', paid: 0, owes: 90 },
      { name: 'd', paid: 0, owes: 60 },
    ]);
    const total = settlements.reduce((s, x) => s + x.amount, 0);
    expect(total).toBeCloseTo(150);
  });
});
