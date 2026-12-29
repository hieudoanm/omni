import { describe, expect, it } from 'vitest';
import { parseCsv } from '../Quizify/utils/quiz';
import { computeDiff } from '../TextDiff/utils';

describe('quiz utils', () => {
  it('parses csv quiz data', () => {
    const rows = parseCsv('question,a,b,c,d\nQ1,1,2,3,4');
    expect(Array.isArray(rows)).toBe(true);
  });
});

describe('computeDiff', () => {
  it('marks added, removed, changed, and unchanged lines', () => {
    expect(computeDiff('same\nold\nremoved', 'same\nnew')).toBe('  same\n- old\n+ new\n- removed');
    expect(computeDiff('same', 'same\nadded')).toBe('  same\n+ added');
  });
});
