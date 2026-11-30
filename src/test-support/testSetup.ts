import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/svelte';
import { afterEach } from 'vitest';

// Remove rendered components after each test, so tests don't see each other's output.
afterEach(() => cleanup());
