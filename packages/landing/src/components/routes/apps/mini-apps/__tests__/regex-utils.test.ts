import { describe, expect, it } from 'vitest';
import { generateRegex, testRegex } from '../Regex/utils';

describe('generateRegex', () => {
  it('returns null for fewer than two inputs', () => {
    expect(generateRegex([])).toBeNull();
    expect(generateRegex(['only'])).toBeNull();
    expect(generateRegex(['', ''])).toBeNull();
  });

  it('escapes identical strings', () => {
    expect(generateRegex(['a.b', 'a.b'])).toBe('a\\.b');
  });

  it('generates digit classes for numeric segments', () => {
    const re = generateRegex(['123-456', '789-012']);
    expect(re).toContain('\\d');
  });

  it('handles alpha segments of same length', () => {
    const re = generateRegex(['abc-def', 'xyz-uvw']);
    expect(re).toBeTruthy();
  });

  it('handles mixed length segments', () => {
    const re = generateRegex(['ab-cdef', 'abcd-ef']);
    expect(re).toBeTruthy();
  });

  it('handles unequal separator part counts', () => {
    const re = generateRegex(['a-b-c', 'x-y']);
    expect(re).toBeTruthy();
  });

  it('handles differing parts of different lengths', () => {
    const re = generateRegex(['aa-bb', 'aaa-bb']);
    expect(re).toBeTruthy();
  });

  it('handles prefix/suffix extraction paths', () => {
    const re = generateRegex(['preXpost', 'preYpost']);
    expect(re).toBeTruthy();
    const re2 = generateRegex(['preApost', 'preBpost']);
    expect(re2).toBeTruthy();
  });

  it('handles mixed class characters at same positions', () => {
    const re = generateRegex(['a1-b2', '1a-2b']);
    expect(re).toBeTruthy();
  });

  it('handles unclassifiable segments', () => {
    const re = generateRegex(['a!@-b', 'c#$-d']);
    expect(re).toBeTruthy();
  });

  it('handles alphanumeric mixed segments', () => {
    const re = generateRegex(['abc123-def456', 'xyz789-uvw012']);
    expect(re).toBeTruthy();
  });

  it('handles uppercase-only segments', () => {
    const re = generateRegex(['ABC-DEF', 'XYZ-UVW']);
    expect(re).toContain('[A-Z]');
  });

  it('handles same prefix different endings without separators', () => {
    const re = generateRegex(['fileA', 'fileB']);
    expect(re).toBeTruthy();
  });

  it('testRegex validates patterns', () => {
    expect(testRegex('\\d+', '', ['123', 'abc'])).toEqual([true, false]);
    expect(testRegex('[invalid', '', ['x'])).toEqual([false]);
  });
});
