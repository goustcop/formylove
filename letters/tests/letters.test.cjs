const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('../../musicplayer/node_modules/playwright');

const notes = fs.readFileSync(path.resolve(__dirname, '../assets/notes.md'), 'utf8')
  .trim().split(/\n\s*\n/).map(entry => {
    const [author, ...lines] = entry.trim().split('\n');
    return { author: author === 'Levi / ME' ? 'Levi' : author, text: lines.join('\n').trim() };
  });

test('every source letter has a matching card and working dialog', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://**/*', route => route.abort());
    await page.goto(pathToFileURL(path.resolve(__dirname, '../letters.html')).href);
    assert.deepEqual(await page.locator('.letter-card span').allTextContents(), notes.map(note => note.author));
    assert.equal(await page.locator('.letter-dialog').count(), notes.length);
    assert.equal(await page.locator('dialog[open]').count(), 0);
    for (const note of notes) {
      const card = page.getByRole('button', { name: note.author, exact: true });
      assert.equal(await card.locator('img').getAttribute('src'), 'assets/windowslogo.svg');
      await card.click();
      const dialog = page.getByRole('dialog', { name: `A letter from ${note.author}`, exact: true });
      assert.ok(await dialog.isVisible());
      assert.equal((await dialog.locator('.window-body').textContent()).trim(), note.text);
      await dialog.getByRole('button', { name: 'Close', exact: true }).click();
      assert.equal(await page.locator('dialog[open]').count(), 0);
      await card.focus();
      await page.keyboard.press('Enter');
      assert.ok(await dialog.isVisible());
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('dialog[open]').count(), 0);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
