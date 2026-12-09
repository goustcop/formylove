# Music player checks

The page remains plain HTML/CSS/JavaScript; Node is only needed for tests.

From `musicplayer/`:

```sh
npm ci
npx playwright install chromium
npm test
```

Requires Node.js and Python 3. The suite starts its own localhost server on port
8767 and closes it afterward. Tests use Chromium and the project's actual MP3s,
checking initial disabled controls, adjacent-track selection, both wraparound
directions, list isolation, exclusive playback, pause/resume, filtered order,
and single-track lists.

The tests buffer actual MP3 HTTP responses through Playwright before delivering
them to Chromium. Python's simple server does not support byte-range requests;
concurrent native media preloads can otherwise exhaust Chromium's HTTP
connections and stall playback. No audio methods or media files are mocked.
For normal use, a static host with byte-range support avoids this server limitation.
