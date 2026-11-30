import type { Track, TrackId, TrackSource } from '@/domain/media';
import { createId } from '@/domain/shared';
import type { KeyValueStore } from '@/infrastructure/storage';
import { parseListSkippingInvalid, parseTrack } from './parseData';

const USER_TRACKS_KEY = 'userTracks';

export interface NewUserTrack {
  title: string;
  source: TrackSource;
}

/** All tracks: the built-in ones (read-only) followed by the ones the user added. */
export class TrackRepository {
  constructor(
    private readonly store: KeyValueStore,
    private readonly builtInTracks: readonly Track[],
  ) {}

  async listTracks(): Promise<Track[]> {
    return [...this.builtInTracks, ...(await this.readUserTracks())];
  }

  async findTrack(trackId: TrackId): Promise<Track | undefined> {
    return (await this.listTracks()).find((track) => track.id === trackId);
  }

  async addUserTrack(newTrack: NewUserTrack): Promise<Track> {
    const track: Track = {
      id: createId<TrackId>(),
      title: requireTitle(newTrack.title),
      source: newTrack.source,
      origin: 'user',
    };
    await this.writeUserTracks([...(await this.readUserTracks()), track]);
    return track;
  }

  async renameUserTrack(trackId: TrackId, title: string): Promise<void> {
    const userTracks = await this.readUserTracksIncluding(trackId);
    const tidyTitle = requireTitle(title);
    await this.writeUserTracks(
      userTracks.map((track) => (track.id === trackId ? { ...track, title: tidyTitle } : track)),
    );
  }

  async removeUserTrack(trackId: TrackId): Promise<void> {
    const userTracks = await this.readUserTracksIncluding(trackId);
    await this.writeUserTracks(userTracks.filter((track) => track.id !== trackId));
  }

  private async readUserTracks(): Promise<Track[]> {
    return parseListSkippingInvalid(
      await this.store.read(USER_TRACKS_KEY),
      (item) => parseTrack(item, 'user'),
      'track',
    );
  }

  /** Reads the user's tracks, checking that `trackId` is one of them (built-in tracks can't change). */
  private async readUserTracksIncluding(trackId: TrackId): Promise<Track[]> {
    const userTracks = await this.readUserTracks();
    if (!userTracks.some((track) => track.id === trackId)) {
      throw new Error(`"${trackId}" is not a user track, so it can't be changed`);
    }
    return userTracks;
  }

  private async writeUserTracks(tracks: Track[]): Promise<void> {
    // The origin isn't stored: everything under this key is a user track.
    const storedTracks = tracks.map(({ id, title, source }) => ({ id, title, source }));
    await this.store.write(USER_TRACKS_KEY, storedTracks);
  }
}

function requireTitle(title: string): string {
  const tidyTitle = title.trim();
  if (tidyTitle === '') throw new Error('A track needs a title');
  return tidyTitle;
}
