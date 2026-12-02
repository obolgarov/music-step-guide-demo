import { describe, expect, it } from 'vitest';
import { linkTo, trackPagePath } from '../paths';

describe('paths', () => {
  it('builds the track page path, encoding the id', () => {
    expect(trackPagePath('danzarin')).toBe('/track/danzarin');
    expect(trackPagePath('a b/c')).toBe('/track/a%20b%2Fc');
  });

  it('turns a path into a hash link', () => {
    expect(linkTo(trackPagePath('danzarin'))).toBe('#/track/danzarin');
  });
});
