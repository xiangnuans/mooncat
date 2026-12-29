const assert = require('node:assert/strict'),
  pw = require('playwright-core'),
  { execFileSync } = require('node:child_process'),
  { pathToFileURL } = require('node:url');
(async () => {
  const fixtures = JSON.parse(
    execFileSync('python3', ['-B', 'tests/shores.py', '--json'], { maxBuffer: 8e6 }),
  );
  const browser = await pw.chromium.launch({ channel: 'chrome', headless: true });
  try {
    const p = await browser.newPage({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      }),
      errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(pathToFileURL(process.cwd() + '/mooncat.html').href + '#pocket');
    await p.keyboard.down('ArrowLeft');
    await p.waitForFunction(() => shore.step === 1, null, { timeout: 2500 });
    await p.keyboard.up('ArrowLeft');
    await p.keyboard.press('p');
    assert.equal(await p.evaluate(() => suspended), true);
    await p.keyboard.press('p');
    await p.keyboard.press('r');
    const diff = await p.evaluate((fixtures) => {
      for (const [j, samples] of fixtures.entries()) {
        const g = { ...shore, route: Math.floor(j / 2), frame: 0 };
        for (const [i, [a, b, s, m, w, l, ops]] of samples.entries()) {
          tickShore(g, a, b);
          const rows = [];
          shoreScene(g, (...op) => rows.push(op));
          if (
            [g.step, g.misses, g.wait, g.lock].join() != [s, m, w, l].join() ||
            JSON.stringify(ops) !== JSON.stringify(rows)
          )
            return [
              j,
              i,
              ops.filter((r, k) => r.join() !== rows[k]?.join()),
              rows.filter((r, k) => r.join() !== ops[k]?.join()),
            ];
        }
      }
      return null;
    }, fixtures);
    assert.equal(JSON.stringify(diff), 'null');
    const r = await p.locator('canvas').first().boundingBox(),
      session = await p.context().newCDPSession(p);
    assert.equal(await p.evaluate(() => document.body.scrollWidth <= innerWidth), true);
    for (const [i, [x, y]] of [
      [0.2, 0.25],
      [0.8, 0.75],
      [0.2, 0.75],
      [0.8, 0.25],
      [0.5, 0.75],
      [0.5, 0.25],
    ].entries()) {
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: r.x + r.width * x, y: r.y + r.height * y }],
      });
      await p.waitForFunction((i) => shore.step > i, i, { timeout: 4200 });
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    await p.waitForFunction(() => !shore.wait);
    assert.equal(await p.evaluate(() => shore.misses), 0);
    await p.tap('#resetShore');
    assert.equal(await p.evaluate(() => shore.route), 1);
    await p.tap('#pocketBtn');
    assert.deepEqual(await p.evaluate(() => [shore, palm, game.n]), [null, null, 1]);
    assert.deepEqual(errors, []);
    console.log(
      'Python vs Chrome: all sprite names/coordinates, scoring, retries match. Six touchscreen catches, replay and exit OK',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
