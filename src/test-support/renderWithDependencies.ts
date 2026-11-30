/**
 * Test helpers for rendering components with real app dependencies, backed by in-memory storage
 * instead of the browser's localStorage. See plan.md, section 7.3.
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

/** Real dependencies with fresh in-memory storage. Any dependency option can be overridden. */
export function createTestDependencies(options: DependencyOptions = {}): Promise<AppDependencies> {
  return createDependencies({ keyValueStore: new InMemoryKeyValueStore(), ...options });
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
