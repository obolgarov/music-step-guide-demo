import { describe, expect, it } from 'vitest';
import { isImageLink } from '../isImageLink';

describe('isImageLink', () => {
  it('accepts web addresses', () => {
    expect(isImageLink('https://example.com/spin.png')).toBe(true);
    expect(isImageLink(' http://example.com/a.gif ')).toBe(true);
  });

  it('rejects anything else', () => {
    for (const text of [
      '',
      'spin.png',
      'example.com/spin.png',
      'javascript:alert(1)',
      'ftp://x/y',
    ]) {
      expect(isImageLink(text), text).toBe(false);
    }
  });
});
