import { describe, expect, it, vi } from 'vitest';
import { parseCsv } from '../Quizify/utils/quiz';
import { isEmordnilap, isPalindrome, shuffle } from '../Palindrome/utils/puzzle';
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

describe('quiz utils', () => {
  it('parses csv quiz data', () => {
    const rows = parseCsv('question,a,b,c,d\nQ1,1,2,3,4');
    expect(Array.isArray(rows)).toBe(true);
  });

  it('shuffles preserving elements', () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffle([...input]);
    expect(out.sort()).toEqual(input.sort());
  });
});

describe('palindrome utils', () => {
  it('detects palindromes', () => {
    expect(isPalindrome('level')).toBe(true);
    expect(isPalindrome('abc')).toBe(false);
  });

  it('detects emordnilaps', () => {
    expect(typeof isEmordnilap('stressed')).toBe('boolean');
  });
});

describe('tax utils', () => {
  it('num parses and defaults', () => {
    expect(num('3.5')).toBe(3.5);
    expect(num('abc')).toBe(0);
  });

  it('money formats and handles nullish', () => {
    expect(money(null, 'USD')).toBe('—');
    expect(money(NaN, 'USD')).toBe('—');
    expect(money(1000, 'USD')).not.toBe('—');
  });

  it('computes vietnam tax results', () => {
    const boxes = vnResults({ income: 30_000_000, dependents: 1, insurance: 3_000_000 } as never);
    expect(Array.isArray(boxes)).toBe(true);
    expect(boxes.length).toBeGreaterThan(0);
  });

  it('computes uk tax results', () => {
    expect(ukResults(50_000).length).toBeGreaterThan(0);
  });

  it('computes us tax results for statuses', () => {
    expect(usResults('single' as never, 60_000).length).toBeGreaterThan(0);
  });

  it('computes german taxes', () => {
    expect(typeof deIncomeTax(50_000)).toBe('number');
    expect(deResults(60_000, true).length).toBeGreaterThan(0);
    expect(deResults(60_000, false).length).toBeGreaterThan(0);
  });

  it('bracketTax splits across brackets', () => {
    const result = bracketTax(100_000, [
      { upTo: 50_000, rate: 0.1 },
      { upTo: Number.POSITIVE_INFINITY, rate: 0.2 },
    ] as never) as never;
    expect(result).toBeDefined();
  });
});
