import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/svelte';
import { afterEach } from 'vitest';

// jsdom doesn't lay pages out, so it has no ResizeObserver (used by Svelte's bind:clientHeight).
// A stand-in that never reports sizes is enough: in tests, measured sizes stay 0.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Remove rendered components after each test, so tests don't see each other's output.
afterEach(() => cleanup());
