import { describe, expect, it } from 'vitest';
import { matchRoute } from '../matchRoute';

const routes = [
  { pattern: '/', name: 'library' },
  { pattern: '/catalog', name: 'catalog' },
  { pattern: '/track/:trackId', name: 'track' },
];

describe('matchRoute', () => {
  it('matches the root path', () => {
    expect(matchRoute(routes, '/')?.route.name).toBe('library');
  });

  it('treats an empty path as the root path', () => {
    expect(matchRoute(routes, '')?.route.name).toBe('library');
  });

  it('matches a static path', () => {
    expect(matchRoute(routes, '/catalog')?.route.name).toBe('catalog');
  });

  it('ignores a trailing slash', () => {
    expect(matchRoute(routes, '/catalog/')?.route.name).toBe('catalog');
  });

  it('extracts and decodes parameters', () => {
    const match = matchRoute(routes, '/track/my%20song');
    expect(match?.route.name).toBe('track');
    expect(match?.params).toEqual({ trackId: 'my song' });
  });

  it('returns undefined when nothing matches', () => {
    expect(matchRoute(routes, '/unknown')).toBeUndefined();
    expect(matchRoute(routes, '/track/abc/extra')).toBeUndefined();
  });
});
