import type { Track } from '@/domain/media';
import builtInTracksFile from './built-in/tracks.json';
import { parseTrack } from './parseTrack';

/** The tracks that ship with the app, checked like stored data so a mistake fails loudly in tests. */
export function loadBuiltInTracks(): Track[] {
  return builtInTracksFile.map((track) => parseTrack(track, 'built-in'));
}
