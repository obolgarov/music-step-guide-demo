import type { Track, TrackId } from '@/domain/media';
import type {
  ChoreographyRepository,
  NewTrack,
  TrackRepository,
} from '@/infrastructure/repositories';

/**
 * The user's track list (built-in tracks included, as if added first), and the changes the user
 * can make to it.
 */
export class TrackLibrary {
  tracks: Track[] = $state([]);
  isLoaded = $state(false);

  constructor(
    private readonly trackRepository: TrackRepository,
    private readonly choreographyRepository: ChoreographyRepository,
  ) {}

  async load(): Promise<void> {
    this.tracks = await this.trackRepository.listTracks();
    this.isLoaded = true;
  }

  async addTrack(newTrack: NewTrack): Promise<Track> {
    const track = await this.trackRepository.addTrack(newTrack);
    await this.load();
    return track;
  }

  async renameTrack(trackId: TrackId, title: string): Promise<void> {
    await this.trackRepository.renameTrack(trackId, title);
    await this.load();
  }

  /** Deletes a track together with its steps and song sections. Built-in tracks can't be deleted. */
  async deleteTrack(trackId: TrackId): Promise<void> {
    await this.trackRepository.deleteTrack(trackId);
    await this.choreographyRepository.deleteChoreography(trackId);
    await this.load();
  }
}
