import { describe, expect, it } from 'vitest';
import { toArray } from '@/utils';

describe('toArray', () => {
  it('returns an empty array for nullish or empty input', () => {
    expect(toArray(null)).toEqual([]);
    expect(toArray(undefined)).toEqual([]);
    expect(toArray('')).toEqual([]);
  });

  it('wraps a single value in an array', () => {
    expect(toArray('a')).toEqual(['a']);
  });

  it('returns the original array instance', () => {
    const values = ['a', 'b'];

    expect(toArray(values)).toBe(values);
  });
});
