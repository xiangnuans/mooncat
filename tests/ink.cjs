const pw = require('playwright-core'),
  assert = require('node:assert/strict'),
  { pathToFileURL } = require('url');
(async () => {
  const b = await pw.chromium.launch({ channel: 'chrome', headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 1220, height: 800 } }),
      errors = [];
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.log(e.message);
    });
    const u = pathToFileURL(process.cwd() + '/mooncat.html').href;
    await p.goto(u + '#ink');
    const c = await p.locator('canvas').first().boundingBox();
    const go = (x, y, n = 8) =>
      p.mouse.move(c.x + (c.width * x) / 320, c.y + (c.height * y) / 240, { steps: n });
    await go(28, 144);
    await p.mouse.down();
    for (const [x, y] of [
      [64, 68],
      [107, 109],
      [143, 57],
      [160, 132],
      [187, 57],
      [217, 108],
      [256, 68],
      [290, 144],
    ])
      await go(x, y);
    await p.mouse.up();
    await p.waitForFunction(() => ink?.mode === 'open', null, { timeout: 8000 });
    assert.deepEqual(await p.evaluate(() => ink.hits.map((x) => x.i)), [0, 1, 2]);
    await p.waitForTimeout(780);
    if (process.env.INK_SHOT)
      await p.screenshot({ path: '../drawing.jpg', quality: 94, fullPage: true });
    await p.click('#postInk');
    const link = await p.locator('#inkLink').inputValue();
    const original = await p.evaluate(() => ink.path);
    assert.equal(
      await p.evaluate(() =>
        [
          decodeInk('#lit1-ffff0000'),
          decodeInk('#lit1-' + '100f'.repeat(193)),
          decodeInk('#lit1-08080808'),
        ].every((x) => !x),
      ),
      true,
    );
    await p.goto(u + new URL(link).hash);
    await p.reload();
    assert.deepEqual(await p.evaluate(() => [ink.mode, ink.path]), ['sealed', original]);
    await p.click('#flyInk');
    await p.evaluate(() => {
      stepInk((clock += 9));
    });
    assert.deepEqual(await p.evaluate(() => ink.hits.map((x) => x.i)), [0, 1, 2]);
    await p.click('#ink');
    await p.click('#palm');
    assert.equal(await p.isVisible('#ink'), false);
    await p.evaluate(() => {
      window.emit = (light, axis, cover, n) => {
        for (let i = 0; i < n; i++) onPalm({ state: 1, light, axis, cover });
      };
      emit(810, 0, false, 18);
      emit(90, 0, true, 18);
      for (let x of [-1, 1, 0]) {
        emit(450, x, false, 18);
        emit(810, 0, false, 9);
      }
    });
    await p.click('#ink', { timeout: 2000 });
    await p.evaluate(() => {
      emit(575, 1, false, 35);
      emit(288, 1, false, 45);
      emit(575, 1, false, 55);
    });
    await p.click('#flyInk');
    await p.evaluate(() => stepInk((clock += 8)));
    assert.deepEqual(await p.evaluate(() => [ink.board, palm.stamps, ink.hits.map((x) => x.i)]), [
      true,
      3,
      [0, 1, 2],
    ]);
    await p.click('#ink');
    await p.click('#palm');
    assert.deepEqual(await p.evaluate(() => [ink, palm, game.n]), [null, null, 1]);
    assert.deepEqual(errors, []);
    console.log(
      'Star letter: pointer, sealed replay, frame skip, malformed links, simulated light+tilt and return OK',
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
