/**
 * Test helpers for rendering components with real app dependencies, backed by in-memory storage
 * and fake media players instead of the browser's localStorage and YouTube. See PLAN.md, section 7.3.
 */
import { render } from '@testing-library/svelte';
import type { Component } from 'svelte';
import {
  createDependencies,
  dependenciesContextKey,
  type AppDependencies,
  type DependencyOptions,
} from '@/app/dependencies';
import { InMemoryKeyValueStore } from '@/infrastructure/storage';
import { createFakePlayerRegistry } from './FakeMediaPlayer';

/**
 * Real dependencies with fresh in-memory storage and fake media players (no YouTube).
 * Any dependency option can be overridden, e.g. to pass a fake player registry the test controls.
 */
export function createTestDependencies(options: DependencyOptions = {}): Promise<AppDependencies> {
  return createDependencies({
    keyValueStore: new InMemoryKeyValueStore(),
    playerRegistry: createFakePlayerRegistry().playerRegistry,
    ...options,
  });
}

export function renderWithDependencies<Props extends Record<string, unknown>>(
  page: Component<Props>,
  props: Props,
  dependencies: AppDependencies,
) {
  // Testing Library's types can't follow a generic component's props, so the component is
  // widened here. Callers still get type-checked props through `Props`.
  return render(page as Component<Record<string, unknown>>, {
    props,
    context: new Map([[dependenciesContextKey, dependencies]]),
  });
}
