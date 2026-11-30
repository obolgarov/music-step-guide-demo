import { describe, expect, it } from 'vitest';
import { parseYouTubeLink } from '../parseYouTubeLink';

const videoId = 'TW9d8vYrVFQ';
const expected = { kind: 'youtube', videoId };

describe('parseYouTubeLink', () => {
  it.each([
    `https://www.youtube.com/watch?v=${videoId}`,
    `https://youtube.com/watch?v=${videoId}`,
    `https://m.youtube.com/watch?v=${videoId}`,
    `https://music.youtube.com/watch?v=${videoId}`,
    `https://www.youtube.com/watch?v=${videoId}&t=42s&list=PL123`,
    `https://www.youtube.com/watch?feature=share&v=${videoId}`,
    `https://youtu.be/${videoId}`,
    `https://youtu.be/${videoId}?si=abc&t=10`,
    `https://www.youtube.com/shorts/${videoId}`,
    `https://www.youtube.com/embed/${videoId}`,
    `www.youtube.com/watch?v=${videoId}`,
    `youtu.be/${videoId}`,
    `  https://youtu.be/${videoId}  `,
    `http://www.youtube.com/watch?v=${videoId}`,
  ])('recognises %s', (link) => {
    expect(parseYouTubeLink(link)).toEqual(expected);
  });

  it.each([
    '',
    'not a link',
    videoId, // a bare id is ambiguous, so it isn't accepted
    'https://example.com/watch?v=TW9d8vYrVFQ',
    'https://www.youtube.com/',
    'https://www.youtube.com/watch',
    'https://www.youtube.com/watch?v=tooShort',
    'https://www.youtube.com/channel/UC_x5XG1OV2P6uZZ5FSM9Ttw',
    'https://youtu.be/',
  ])('rejects %j', (link) => {
    expect(parseYouTubeLink(link)).toBeUndefined();
  });
});
