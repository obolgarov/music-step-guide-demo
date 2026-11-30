import { describe, expect, it } from 'vitest';
import { formatTime } from '../formatTime';
import { parseTime } from '../parseTime';

describe('parseTime', () => {
  it('reads minutes and seconds, with or without tenths', () => {
    expect(parseTime('1:05')).toBe(65);
    expect(parseTime('0:18.3')).toBeCloseTo(18.3);
    expect(parseTime(' 10:00 ')).toBe(600);
  });

  it('reads plain seconds', () => {
    expect(parseTime('65')).toBe(65);
    expect(parseTime('18.3')).toBeCloseTo(18.3);
  });

  it('reads what formatTime writes', () => {
    expect(parseTime(formatTime(83.4, 'tenths'))).toBeCloseTo(83.4);
  });

  it('rejects text that is not a time', () => {
    for (const text of ['', 'abc', '1:75', '-3', '1:2:3', '1:', ':30']) {
      expect(parseTime(text), text).toBeUndefined();
    }
  });
});
