/**
 * Formats a number of seconds for display: "1:05", or "1:05.3" with tenths.
 * Rounds down, like media players do, so 18.9 s shows as "0:18".
 */
export function formatTime(seconds: number, precision: 'seconds' | 'tenths' = 'seconds'): string {
  const totalTenths = Math.floor(seconds * 10);
  const minutes = Math.floor(totalTenths / 600);
  const wholeSeconds = Math.floor((totalTenths % 600) / 10);
  const minutesAndSeconds = `${minutes}:${String(wholeSeconds).padStart(2, '0')}`;

  return precision === 'tenths' ? `${minutesAndSeconds}.${totalTenths % 10}` : minutesAndSeconds;
}
