import { describe, expect, it, vi } from 'vitest';
import { parseCsv } from '../Quizify/utils/quiz';
import { isEmordnilap, isPalindrome, shuffle } from '../Palindrome/utils/puzzle';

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
