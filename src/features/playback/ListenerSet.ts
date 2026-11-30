import type { Unsubscribe } from './MediaPlayer';

/** A list of listeners to notify, used by media players for their status and time events. */
export class ListenerSet<Value> {
  private readonly listeners = new Set<(value: Value) => void>();

  add(listener: (value: Value) => void): Unsubscribe {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(value: Value): void {
    for (const listener of this.listeners) listener(value);
  }

  clear(): void {
    this.listeners.clear();
  }
}
