const assert = require('node:assert/strict'),
  { chromium } = require('playwright-core'),
  { pathToFileURL } = require('node:url'),
  fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      }),
      errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const url = process.env.BAKERY_URL || pathToFileURL(process.cwd() + '/bakery.html').href;
    const resp = await page.goto(url);
    if (process.env.BAKERY_URL) assert((await resp.body()).equals(fs.readFileSync('bakery.html')));
    await page.waitForFunction(() => loaded());
    assert.equal(await page.evaluate(() => document.body.scrollWidth <= innerWidth), true);
    const box = await page.locator('canvas').boundingBox();
    const touch = async () => {
      const [x, y] = await page.evaluate(() => positions[g.order[g.round]]);
      await page.touchscreen.tap(box.x + (x * box.width) / 1448, box.y + (y * box.height) / 1086);
      await page.waitForFunction(() => g.mode === 'taste', null, { timeout: 2400 });
    };
    const client = await page.context().newCDPSession(page),
      btn = await page.locator('#hide').boundingBox();
    const down = () =>
      client.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: btn.x + 26, y: btn.y + 16 }],
      });
    const up = () => client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await touch();
    await down();
    await page.waitForFunction(() => g.mode === 'watch');
    await up();
    await page.waitForFunction(() => g.mode === 'caught' && !hold, null, { timeout: 1400 });
    await page.waitForFunction(() => g.miss === 1 && g.mode === 'choose');
    await touch();
    await down();
    await page.waitForFunction(() => g.mode === 'baked', null, { timeout: 8400 });
    await up();
    await page.tap('#reset');
    for (let i = 0; i < 3; i++) {
      await touch();
      if (!i) {
        await page.tap('#pause');
        assert(await page.evaluate(() => g.paused));
        await page.tap('#pause');
      }
      await down();
      await page.waitForFunction(() => g.mode === 'watch' && g.at > 1.79, null, { timeout: 5700 });
      await up();
      await page.waitForFunction(() => ['choose', 'win'].includes(g.mode), null, { timeout: 3400 });
    }
    assert.deepEqual(await page.evaluate(() => [g.mode, g.round, g.miss]), ['win', 3, 0]);
    const total = await page.evaluate(() => {
      const spin = (t) => {
        for (let i = 0; i < t; i++) tick(0.01);
      };
      restart();
      sample(readWio('MC1,1,0,0,850'));
      for (const n of [0, 1, 2]) {
        const axis = g.order[n] - 1;
        sample({ state: 1, axis, cover: true });
        sample({ state: 1, axis, cover: false });
        spin(49 + [157, 124, 100][n]);
        sample({ state: 1, axis, cover: true });
        spin(181);
        sample({ state: 1, axis, cover: false });
        spin(123);
      }
      return [g.mode, g.bonus, g.round, g.miss, readWio('MC1,1,0,0,4000')];
    });
    assert.deepEqual(total, ['win', 3, 3, 0, null]);
    assert.deepEqual(errors, []);
    console.log(
      'Touch: early escape, retry, baked, pause, three steals OK. Synthetic MC1: six yolks and invalid data OK.',
    );
  } finally {
    await browser.close();
  }
})()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
