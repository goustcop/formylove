const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  // Buffer real MP3 responses: Python's server lacks byte-range support,
  // and Chromium's speculative preloads can exhaust its HTTP connections.
  await page.route('**/*.mp3', async route => {
    const response = await route.fetch();
    await route.fulfill({ response });
  });
  await page.goto('/musicplayer/music.html');
});

async function expectPlaying(page, audio) {
  await expect.poll(() => audio.evaluate(el => !el.paused && el.currentTime > 0)).toBe(true);
  await expect(page.locator('#nowPlayingTitle')).toHaveText(
    await audio.locator('..').locator('h3').textContent()
  );
  await expect(page.locator('#nowPlayingStatus')).toHaveText('Playing');
  await expect(page.locator('#nowPlayingToggle')).toHaveText('Pause');
  await expect.poll(() => page.locator('audio').evaluateAll(
    elements => elements.filter(el => !el.paused).length
  )).toBe(1);
}

test('Next starts the adjacent booth track and pauses the old one', async ({ page }) => {
  await page.getByRole('tab', { name: 'Listening booth' }).click();
  const players = page.locator('#musicList audio');
  await players.nth(0).evaluate(el => el.play());
  await expectPlaying(page, players.nth(0));
  await expect(page.getByRole('button', { name: 'Next song' })).toBeEnabled();
  await page.getByRole('button', { name: 'Next song' }).click();
  await expectPlaying(page, players.nth(1));
  await expect.poll(() => players.nth(0).evaluate(el => el.paused)).toBe(true);
});

test('Previous wraps from the first booth track to the last', async ({ page }) => {
  await page.getByRole('tab', { name: 'Listening booth' }).click();
  const players = page.locator('#musicList audio');
  await players.first().evaluate(el => el.play());
  await expect(page.getByRole('button', { name: 'Previous song' })).toBeEnabled();
  await page.getByRole('button', { name: 'Previous song' }).click();
  await expectPlaying(page, players.last());
  await page.getByRole('button', { name: 'Next song' }).click();
  await expectPlaying(page, players.first());
});

test('crate navigation stays in crate order and wraps both ways', async ({ page }) => {
  const players = page.locator('#crateList audio');
  await players.first().evaluate(el => el.play());
  await expectPlaying(page, players.first());
  await page.getByRole('button', { name: 'Next song' }).click();
  await expectPlaying(page, players.nth(1));
  await page.getByRole('button', { name: 'Previous song' }).click();
  await expectPlaying(page, players.first());
  await page.getByRole('button', { name: 'Previous song' }).click();
  await expectPlaying(page, players.last());
  await page.getByRole('button', { name: 'Next song' }).click();
  await expectPlaying(page, players.first());
  await expect(page.locator('#nowPlayingAnnotation')).toBeHidden();
});

test('switching lists pauses the old track and uses the new list', async ({ page }) => {
  const crates = page.locator('#crateList audio');
  await crates.first().evaluate(el => el.play());
  await page.getByRole('tab', { name: 'Listening booth' }).click();
  const booth = page.locator('#musicList audio');
  await booth.first().evaluate(el => el.play());
  await expectPlaying(page, booth.first());
  await expect.poll(() => crates.first().evaluate(el => el.paused)).toBe(true);
  await page.getByRole('button', { name: 'Next song' }).click();
  await expectPlaying(page, booth.nth(1));
  await expect(page.locator('#nowPlayingAnnotation')).toBeVisible();
  await page.getByRole('tab', { name: 'Record crates' }).click();
  await crates.first().evaluate(el => el.play());
  await page.getByRole('button', { name: 'Next song' }).click();
  await expectPlaying(page, crates.nth(1));
});

test('navigation works while paused and Play/Pause still works', async ({ page }) => {
  const players = page.locator('#crateList audio');
  await players.first().evaluate(el => el.play());
  await page.locator('#nowPlayingToggle').click();
  await expect(page.locator('#nowPlayingStatus')).toHaveText('Paused');
  await page.getByRole('button', { name: 'Next song' }).click();
  await expectPlaying(page, players.nth(1));
  await page.locator('#nowPlayingToggle').click();
  await expect(page.locator('#nowPlayingStatus')).toHaveText('Paused');
  await page.locator('#nowPlayingToggle').click();
  await expectPlaying(page, players.nth(1));
});

test('navigation uses filtered list order', async ({ page }) => {
  await page.locator('#crateSearch').fill('Pink Floyd');
  const players = page.locator('#crateList audio');
  expect(await players.count()).toBeGreaterThan(1);
  await players.first().evaluate(el => el.play());
  await page.getByRole('button', { name: 'Previous song' }).click();
  await expectPlaying(page, players.last());
  await page.getByRole('button', { name: 'Next song' }).click();
  await expectPlaying(page, players.first());
});

test('one remaining track wraps to itself', async ({ page }) => {
  await page.getByRole('tab', { name: 'Listening booth' }).click();
  await page.locator('#search').fill('Secrets');
  const players = page.locator('#musicList audio');
  await expect(players).toHaveCount(1);
  await players.first().evaluate(el => el.play());
  for (const name of ['Next song', 'Previous song']) {
    await page.getByRole('button', { name }).click();
    await expectPlaying(page, players.first());
  }
});

test('navigation is disabled until a track becomes active', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Previous song' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Next song' })).toBeDisabled();
  await expect(page.locator('#nowPlayingToggle')).toBeDisabled();
});
