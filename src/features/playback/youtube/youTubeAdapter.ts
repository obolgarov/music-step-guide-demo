import type { TrackSourceAdapter } from '../MediaPlayer';
import { lookUpYouTubeVideo } from './lookUpYouTubeVideo';
import { parseYouTubeLink } from './parseYouTubeLink';
import { YouTubePlayer } from './YouTubePlayer';

export const youTubeAdapter: TrackSourceAdapter = {
  kind: 'youtube',
  parseLink: parseYouTubeLink,
  lookUpTrack: (source) => lookUpYouTubeVideo(source),
  createPlayer: () => new YouTubePlayer(),
};
