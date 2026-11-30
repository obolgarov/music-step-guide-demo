import { describe, expect, it } from 'vitest';
import { formatTime, seconds } from '../Seconds';

describe('seconds', () => {
  it('accepts zero and positive numbers', () => {
    expect(seconds(0)).toBe(0);
    expect(seconds(12.5)).toBe(12.5);
  });

  it('rejects negative and non-finite numbers', () => {
    expect(() => seconds(-1)).toThrow(RangeError);
    expect(() => seconds(Number.NaN)).toThrow(RangeError);
    expect(() => seconds(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe('formatTime', () => {
  it('formats minutes and zero-padded seconds', () => {
    expect(formatTime(seconds(0))).toBe('0:00');
    expect(formatTime(seconds(5))).toBe('0:05');
    expect(formatTime(seconds(65))).toBe('1:05');
    expect(formatTime(seconds(600))).toBe('10:00');
  });

  it('rounds down to the whole second', () => {
    expect(formatTime(seconds(18.9))).toBe('0:18');
  });

  it('can show tenths of a second', () => {
    expect(formatTime(seconds(18.25), 'tenths')).toBe('0:18.2');
    expect(formatTime(seconds(65), 'tenths')).toBe('1:05.0');
  });
});
