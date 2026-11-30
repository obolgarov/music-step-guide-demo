import { describe, expect, it } from 'vitest';
import { formatTime } from '../formatTime';

describe('formatTime', () => {
  it('formats minutes and zero-padded seconds', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(5)).toBe('0:05');
    expect(formatTime(65)).toBe('1:05');
    expect(formatTime(600)).toBe('10:00');
  });

  it('rounds down to the whole second', () => {
    expect(formatTime(18.9)).toBe('0:18');
  });

  it('can show tenths of a second', () => {
    expect(formatTime(18.25, 'tenths')).toBe('0:18.2');
    expect(formatTime(65, 'tenths')).toBe('1:05.0');
  });
});
