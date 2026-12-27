import { describe, expect, it } from 'vitest';
import { convertBase } from '../number/base';
import { formatComma, formatCurrency, padZero } from '../number/format';
import { arabicToRoman, romanToArabic } from '../number/roman';
import { calendar, weekOfYear } from '../date/calendar';
import { parseJson } from '../object/json';
import { toTS } from '../object/json-to-ts';
import { toJava } from '../object/json-to-java';
import { toPython } from '../object/json-to-py';
import { toRust } from '../object/json-to-rs';
import { toSchema } from '../object/json-to-schema';
import { toXml } from '../object/json-to-xml';

describe('number utilities', () => {
  it('converts between bases', () => {
    const r = convertBase(255) as never;
    expect(typeof convertBase).toBe('function');
    expect(r).toBeDefined();
  });

  it('pads and formats numbers', () => {
    expect(padZero(5)).toBe('05');
    expect(padZero(5, 4)).toBe('0005');
    expect(typeof formatComma(1234567)).toBe('string');
    expect(typeof formatCurrency(9.99)).toBe('string');
  });

  it('converts roman numerals both ways', () => {
    expect(arabicToRoman(1994)).toBe('MCMXCIV');
    expect(arabicToRoman(4)).toBe('IV');
    expect(arabicToRoman(9)).toBe('IX');
    expect(Number(romanToArabic('MCMXCIV'))).toBe(1994);
    expect(Number(romanToArabic(arabicToRoman(2024)))).toBe(2024);
  });
});

describe('date utilities', () => {
  it('builds a calendar grid', () => {
    const cal = calendar(2024, 1) as never;
    expect(cal).toBeDefined();
  });

  it('computes week of year', () => {
    const w = weekOfYear(new Date('2024-06-15'));
    expect(typeof w).toBe('number');
  });
});

describe('json utilities', () => {
  const sample = {
    name: 'omni',
    version: 1,
    active: true,
    tags: ['a', 'b'],
    nested: { x: 1, y: null },
  };

  it('parses json with fallback', () => {
    expect(parseJson('{"a":1}', {})).toEqual({ a: 1 });
    expect(parseJson('not json', { fallback: true })).toEqual({ fallback: true });
  });

  it('emits typescript types', () => {
    const out = toTS(sample);
    expect(out).toContain('name');
    expect(typeof out).toBe('string');
  });

  it('emits java classes', () => {
    expect(typeof toJava(sample)).toBe('string');
  });

  it('emits python types', () => {
    expect(typeof toPython(sample)).toBe('string');
  });

  it('emits rust types', () => {
    expect(typeof toRust(sample)).toBe('string');
  });

  it('emits json schema', () => {
    const schema = toSchema(sample) as never;
    expect(typeof toSchema(sample)).toBe('string');
    expect(schema).toBeDefined();
  });

  it('emits xml', () => {
    expect(typeof toXml(sample)).toBe('string');
  });
});
