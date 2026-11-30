import type { Track, TrackId } from '@/domain/media';
import { addTrack } from '../add-track/addTrack';
import type { NewTrack } from '../data/TrackRepository';
import { deleteTrack } from '../delete-track/deleteTrack';
import type { TracksDependencies } from '../dependencies';
import { renameTrack } from '../rename-track/renameTrack';

/**
 * The user's track list as reactive state for the views (built-in tracks included, as if added
 * first). Runs the tracks use cases and reloads the list after each change.
 */
export class TrackList {
  tracks: Track[] = $state([]);
  isLoaded = $state(false);

  constructor(private readonly dependencies: TracksDependencies) {}

  async load(): Promise<void> {
    this.tracks = await this.dependencies.trackRepository.listTracks();
    this.isLoaded = true;
  }

  async addTrack(newTrack: NewTrack): Promise<Track> {
    const track = await addTrack(this.dependencies.trackRepository, newTrack);
    await this.load();
    return track;
  }

  async renameTrack(trackId: TrackId, title: string): Promise<void> {
    await renameTrack(this.dependencies.trackRepository, trackId, title);
    await this.load();
  }

  async deleteTrack(trackId: TrackId): Promise<void> {
    await deleteTrack(this.dependencies, trackId);
    await this.load();
  }
}
