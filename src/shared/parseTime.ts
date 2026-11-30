/**
 * Reads a time typed by the user, as shown by formatTime: "1:05", "1:05.3", "0:18", or plain
 * seconds ("65", "18.3"). Returns seconds, or undefined if the text isn't a time.
 */
export function parseTime(text: string): number | undefined {
  const trimmed = text.trim();
  const match = /^(?:(\d+):)?(\d+(?:\.\d+)?)$/.exec(trimmed);
  if (!match) return undefined;

  const minutes = match[1] === undefined ? 0 : Number(match[1]);
  const seconds = Number(match[2]);
  if (match[1] !== undefined && seconds >= 60) return undefined; // "1:75" isn't a time
  return minutes * 60 + seconds;
}
