# infrastructure/media-players/youtube

The YouTube adapter: everything needed to recognise YouTube links and play YouTube videos.

- `parseYouTubeLink.ts`: recognises `youtube.com/watch?v=`, `youtu.be/`, `/shorts/` and `/embed/`
  links (with or without `www.`, `https://` or extra parameters) and returns a `TrackSource`.
- `youTubeIframeApi.ts`: hand-written types for the parts of YouTube's IFrame Player API the app
  uses, and `loadYouTubeIframeApi()`, which adds YouTube's script to the page once.
- `YouTubePlayer.ts`: the `MediaPlayer` implementation. It translates YouTube's player states
  and error codes into playback statuses and readable messages. YouTube has no "time changed"
  event, so it reads the current time every 100 ms while playing (and once after seeking).
- `lookUpYouTubeVideo.ts`: asks YouTube's oEmbed endpoint for a video's title; its status code
  tells whether the video exists (400/404 = not found) and allows embedding (401/403 = not
  allowed). Network failures give an "unknown" result.
- `youTubeAdapter.ts`: the `TrackSourceAdapter` registered in `createPlayerRegistry()`.

Tests run against a stub of YouTube's API (`__test__/youTubeApiStub.ts`), never real YouTube.
