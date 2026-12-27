import { describe, expect, it } from 'vitest';
import { json, parseJson } from '../object/json';
import { toSchema } from '../object/json-to-schema';
import { convertBase } from '../number/base';

describe('parseJson', () => {
  it('parses valid and invalid json', () => {
    expect(parseJson('{"a":1}', {})).toEqual({ a: 1 });
    expect(parseJson('not json', { fallback: true })).toEqual({ fallback: true });
  });
});

describe('json helper', () => {
  const sample = { b: 2, a: { nested: [1, 2, { x: null }] }, c: 'str', d: true, e: 1.5 };

  it('parses and formats', () => {
    const j = json(sample);
    expect(j.parse()).toEqual(sample);
    const fmt = j.format();
    expect(fmt.beautify()).toContain('\n');
    expect(fmt.minify()).not.toContain('\n');
    const sorted = fmt.sort();
    expect(sorted.indexOf('"a"')).toBeLessThan(sorted.indexOf('"b"'));
  });

  it('converts to every target format', () => {
    const j = json(sample);
    for (const format of ['java', 'py', 'rs', 'ts', 'xml', 'yaml', 'schema'] as const) {
      const out = j.convert(format);
      expect(typeof out).toBe('string');
      expect(out.length).toBeGreaterThan(0);
    }
  });

  it('handles invalid format', () => {
    const j = json(sample);
    expect(j.convert('bogus' as never)).toBe('Invalid Format');
  });

  it('handles arrays at the root', () => {
    const j = json([{ a: 1 }, { a: 2, b: 'x' }] as never);
    expect(j.convert('schema')).toContain('array');
    expect(j.convert('ts').length).toBeGreaterThan(0);
  });
});

describe('toSchema deep branches', () => {
  it('builds schemas for every primitive type', () => {
    const schema = toSchema({
      int: 5,
      float: 1.5,
      str: 's',
      bool: true,
      nul: null,
      arr: [],
      nested: { deep: { deeper: 1 } },
    });
    expect(schema).toContain('integer');
    expect(schema).toContain('number');
    expect(schema).toContain('string');
    expect(schema).toContain('boolean');
    expect(schema).toContain('null');
  });

  it('merges array item schemas', () => {
    const mixed = toSchema({ items: [{ a: 1 }, { b: 'x' }] });
    expect(mixed).toContain('properties');
    const uniform = toSchema({ items: [{ a: 1 }, { a: 2 }] });
    expect(uniform).toContain('a');
    const primitives = toSchema({ items: [1, 'two', true] });
    expect(primitives.length).toBeGreaterThan(0);
    const single = toSchema({ items: [{ only: 1 }] });
    expect(single).toContain('only');
  });

  it('handles custom root name and indent', () => {
    const out = toSchema({ a: 1 }, 'Custom', 4);
    expect(out.length).toBeGreaterThan(0);
  });

  it('handles undefined and function values', () => {
    const out = toSchema({ fn: () => {}, undef: undefined });
    expect(typeof out).toBe('string');
  });
});

describe('convertBase', () => {
  it('converts between bases', () => {
    expect(convertBase(255).from(10).to(16)).toBe('FF');
    expect(convertBase('ff').from(16).to(10)).toBe('255');
    expect(convertBase('1010').from(2).to(8)).toBe('12');
    expect(convertBase('xyz').from(10).to(2)).toBe('Invalid number or base');
  });
});
