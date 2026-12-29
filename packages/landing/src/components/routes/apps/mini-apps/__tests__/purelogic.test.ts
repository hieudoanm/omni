import { describe, expect, it, vi } from 'vitest';
import { parseCsv } from '../Quizify/utils/quiz';

describe('quiz utils', () => {
  it('parses csv quiz data', () => {
    const rows = parseCsv('question,a,b,c,d\nQ1,1,2,3,4');
    expect(Array.isArray(rows)).toBe(true);
  });
});
