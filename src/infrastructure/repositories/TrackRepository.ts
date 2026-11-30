import type { Track, TrackId, TrackSource } from '@/domain/media';
import { createId } from '@/domain/shared';
import type { KeyValueStore } from '@/infrastructure/storage';
import { parseListSkippingInvalid, parseTrack } from './parseData';

const ADDED_TRACKS_KEY = 'userTracks';
const BUILT_IN_TRACK_TITLES_KEY = 'builtInTrackTitles';

export interface NewTrack {
  title: string;
  source: TrackSource;
}

/**
 * The user's track list. Built-in tracks are part of it from the start, as if they had been added
 * first, and work like added tracks (e.g. they can be renamed) except that they can't be deleted.
 *
 * Storage: added tracks under `userTracks`; new titles for built-in tracks under
 * `builtInTrackTitles` (the built-in data files themselves never change).
 */
export class TrackRepository {
  constructor(
    private readonly store: KeyValueStore,
    private readonly builtInTracks: readonly Track[],
  ) {}

  async listTracks(): Promise<Track[]> {
    const builtInTitles = await this.readBuiltInTitles();
    const builtInTracks = this.builtInTracks.map((track) => ({
      ...track,
      title: builtInTitles[track.id] ?? track.title,
    }));
    return [...builtInTracks, ...(await this.readAddedTracks())];
  }

  async findTrack(trackId: TrackId): Promise<Track | undefined> {
    return (await this.listTracks()).find((track) => track.id === trackId);
  }

  async addTrack(newTrack: NewTrack): Promise<Track> {
    const track: Track = {
      id: createId<TrackId>(),
      title: requireTitle(newTrack.title),
      source: newTrack.source,
      origin: 'user',
    };
    await this.writeAddedTracks([...(await this.readAddedTracks()), track]);
    return track;
  }

  async renameTrack(trackId: TrackId, title: string): Promise<void> {
    const tidyTitle = requireTitle(title);

    if (this.isBuiltIn(trackId)) {
      const builtInTitles = await this.readBuiltInTitles();
      await this.store.write(BUILT_IN_TRACK_TITLES_KEY, { ...builtInTitles, [trackId]: tidyTitle });
      return;
    }

    const addedTracks = await this.readAddedTracksIncluding(trackId);
    await this.writeAddedTracks(
      addedTracks.map((track) => (track.id === trackId ? { ...track, title: tidyTitle } : track)),
    );
  }

  /** Deletes a track the user added. Built-in tracks can't be deleted. */
  async deleteTrack(trackId: TrackId): Promise<void> {
    if (this.isBuiltIn(trackId)) throw new Error("Built-in tracks can't be deleted");

    const addedTracks = await this.readAddedTracksIncluding(trackId);
    await this.writeAddedTracks(addedTracks.filter((track) => track.id !== trackId));
  }

  private isBuiltIn(trackId: TrackId): boolean {
    return this.builtInTracks.some((track) => track.id === trackId);
  }

  private async readAddedTracks(): Promise<Track[]> {
    return parseListSkippingInvalid(
      await this.store.read(ADDED_TRACKS_KEY),
      (item) => parseTrack(item, 'user'),
      'track',
    );
  }

  /** Reads the added tracks, checking that `trackId` is one of them. */
  private async readAddedTracksIncluding(trackId: TrackId): Promise<Track[]> {
    const addedTracks = await this.readAddedTracks();
    if (!addedTracks.some((track) => track.id === trackId)) {
      throw new Error(`There is no track with id "${trackId}"`);
    }
    return addedTracks;
  }

  private async writeAddedTracks(tracks: Track[]): Promise<void> {
    // The origin isn't stored: everything under this key was added by the user.
    const storedTracks = tracks.map(({ id, title, source }) => ({ id, title, source }));
    await this.store.write(ADDED_TRACKS_KEY, storedTracks);
  }

  /** New titles the user gave built-in tracks, by track id. Broken entries are ignored. */
  private async readBuiltInTitles(): Promise<Record<string, string>> {
    const stored = await this.store.read(BUILT_IN_TRACK_TITLES_KEY);
    if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) return {};

    return Object.fromEntries(
      Object.entries(stored).filter(
        (entry): entry is [string, string] =>
          typeof entry[1] === 'string' && entry[1].trim() !== '',
      ),
    );
  }
}

function requireTitle(title: string): string {
  const tidyTitle = title.trim();
  if (tidyTitle === '') throw new Error('A track needs a title');
  return tidyTitle;
}
