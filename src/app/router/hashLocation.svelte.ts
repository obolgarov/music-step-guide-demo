/**
 * The current route path, read from the URL hash ("#/catalog" -> "/catalog").
 * Hash routing works on any static host, because the server only ever serves index.html.
 */

function readPathFromHash(): string {
  const path = window.location.hash.replace(/^#/, '');
  return path === '' ? '/' : path;
}

class HashLocation {
  path = $state(readPathFromHash());

  constructor() {
    window.addEventListener('hashchange', () => {
      this.path = readPathFromHash();
    });
  }
}

export const hashLocation = new HashLocation();
