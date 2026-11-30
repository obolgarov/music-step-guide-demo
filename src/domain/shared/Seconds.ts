import type { Brand } from './Brand';

/** The only unit of time in the domain. Every time value is stored in seconds. */
export type Seconds = Brand<number, 'Seconds'>;

export function seconds(value: number): Seconds {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`A time must be a finite number of seconds >= 0, got ${value}`);
  }
  return value as Seconds;
}

/**
 * Formats a time for display: "1:05", or "1:05.3" with tenths.
 * Rounds down, like media players do, so a step at 18.9 s shows as "0:18".
 */
export function formatTime(time: Seconds, precision: 'seconds' | 'tenths' = 'seconds'): string {
  const totalTenths = Math.floor(time * 10);
  const minutes = Math.floor(totalTenths / 600);
  const wholeSeconds = Math.floor((totalTenths % 600) / 10);
  const minutesAndSeconds = `${minutes}:${String(wholeSeconds).padStart(2, '0')}`;

  return precision === 'tenths' ? `${minutesAndSeconds}.${totalTenths % 10}` : minutesAndSeconds;
}
