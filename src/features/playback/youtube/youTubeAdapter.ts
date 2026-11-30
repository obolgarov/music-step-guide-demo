import type { TrackSourceAdapter } from '../MediaPlayer';
import { parseYouTubeLink } from './parseYouTubeLink';
import { YouTubePlayer } from './YouTubePlayer';

export const youTubeAdapter: TrackSourceAdapter = {
  kind: 'youtube',
  parseLink: parseYouTubeLink,
  createPlayer: () => new YouTubePlayer(),
};
