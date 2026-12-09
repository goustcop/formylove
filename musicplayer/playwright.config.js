const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:8767',
    headless: true,
    launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] },
  },
  webServer: {
    command: 'python3 -m http.server 8767 --bind 127.0.0.1 --directory ..',
    url: 'http://127.0.0.1:8767/musicplayer/music.html',
    reuseExistingServer: false,
    // Browsers cancel MP3 preloads; Python logs harmless connection resets.
    stderr: 'ignore',
  },
});
