const { test } = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('../../musicplayer/node_modules/playwright');

const pageUrl = pathToFileURL(path.resolve(__dirname, '../sidequest.html')).href;

test('cards stay hidden until a category is selected', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.route('https://**/*', route => route.abort());
    await page.goto(pageUrl);
    assert.ok(await page.locator('.sidequest').count() > 0);
    assert.equal(await page.locator('.sidequest:visible').count(), 0);

    const cards = await page.locator('.sidequest').evaluateAll(elements =>
      elements.map(card => ({
        title: card.textContent.trim(),
        categories: card.dataset.category.split(',').map(category => category.trim()),
      }))
    );
    const filters = await page.locator('[data-filter]').evaluateAll(elements =>
      elements.map(button => button.dataset.filter)
    );
    for (const category of new Set(cards.flatMap(card => card.categories))) {
      assert.ok(filters.includes(category), `Missing category button: ${category}`);
    }

    // Select All last to exercise switching from broad to narrow categories first.
    for (const filter of [...filters.filter(value => value !== 'all'), 'all', 'physical']) {
      await page.locator(`[data-filter="${filter}"]`).click();
      const expected = cards.filter(card => filter === 'all' || card.categories.includes(filter));
      assert.deepEqual(
        await page.locator('.sidequest:visible').allTextContents().then(titles => titles.map(title => title.trim())),
        expected.map(card => card.title),
        `Only matching cards should be visible for ${filter}`
      );
      assert.equal(await page.locator('[data-filter][aria-pressed="true"]').count(), 1);
      assert.equal(await page.locator(`[data-filter="${filter}"]`).getAttribute('aria-pressed'), 'true');
    }
    await page.reload();
    assert.equal(await page.locator('.sidequest:visible').count(), 0);
  } finally {
    await browser.close();
  }
});
