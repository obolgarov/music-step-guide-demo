import { describe, expect, it } from 'vitest';
import { linkTo, trackPagePath } from '../paths';

describe('paths', () => {
  it('builds the track page path, encoding the id', () => {
    expect(trackPagePath('sky-high')).toBe('/track/sky-high');
    expect(trackPagePath('a b/c')).toBe('/track/a%20b%2Fc');
  });

  it('turns a path into a hash link', () => {
    expect(linkTo(trackPagePath('sky-high'))).toBe('#/track/sky-high');
  });
});
