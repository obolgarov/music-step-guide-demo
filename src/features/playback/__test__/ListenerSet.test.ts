import { describe, expect, it, vi } from 'vitest';
import { ListenerSet } from '../ListenerSet';

describe('ListenerSet', () => {
  it('notifies every listener until it unsubscribes or the set is cleared', () => {
    const listeners = new ListenerSet<number>();
    const first = vi.fn();
    const second = vi.fn();
    const unsubscribeFirst = listeners.add(first);
    listeners.add(second);

    listeners.notify(1);
    unsubscribeFirst();
    listeners.notify(2);
    listeners.clear();
    listeners.notify(3);

    expect(first.mock.calls).toEqual([[1]]);
    expect(second.mock.calls).toEqual([[1], [2]]);
  });
});
