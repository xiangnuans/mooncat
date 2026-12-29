const assert = require('node:assert/strict'),
  pw = require('playwright-core');
(async () => {
  const b = await pw.chromium.launch({ channel: 'chrome', headless: true });
  try {
    const p = await b.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.addInitScript(() => {
      let controller;
      const port = {
        open: async () => {},
        close: async () => {},
        readable: new ReadableStream({
          start(c) {
            controller = c;
          },
        }),
      };
      Object.defineProperty(navigator, 'serial', { value: { requestPort: async () => port } });
      window.packet = (s) => controller.enqueue(new TextEncoder().encode(s));
    });
    await p.goto(require('url').pathToFileURL(require('path').resolve('mooncat.html')).href);
    await p.click('#device');
    const send = async (msg) => {
      await p.evaluate((m) => window.packet(m), msg);
      await p.waitForTimeout(65);
    };
    await send('MC1,1,1,1,55\n');
    assert.equal(await p.evaluate(() => game.active), false);
    await send('MC1,1,0,0,900\n');
    await send('MC1,1,1,');
    await send('1,71\r\n');
    assert(await p.evaluate(() => game.x > 85 && game.cover));
    await p.waitForTimeout(360);
    assert(await p.evaluate(() => !game.cover && device === null));
    const [file] = await Promise.all([p.waitForEvent('download'), p.click('#report')]);
    const stats = JSON.parse(require('fs').readFileSync(await file.path(), 'utf8'));
    assert.equal(stats.frames, 3);
    assert.equal(stats.gaps, 1);
    assert.equal(stats.shades, 1);
    assert.equal(stats.right, 1);
    await file.delete();
    await p.click('#relay');
    await send('MC1,1,0,0,800\n');
    await send('MC1,1,1,-1,66\n');
    assert.equal(await p.evaluate(() => relay.phase), 'hold');
    await send('MC1,1,0,0,830\n');
    assert.equal(await p.evaluate(() => relay.phase), 'fly');
    assert.equal(await p.evaluate(() => diag.relay.at(-1)[1]), 'fly');
    assert.equal(await p.evaluate(() => diag.mixedInput), false);
    assert.equal(
      await p.evaluate(() => document.getElementById('checks').textContent.split('✓').length),
      5,
    );
    await p.click('#relay');
    await p.click('#mirror');
    await send('MC1,1,0,0,800\n');
    await send('MC1,1,1,0,59\n');
    assert(await p.evaluate(() => mirror.run.frame > 0 && mirror.run.held));
    await send('MC1,1,0,0,800\n');
    assert(await p.evaluate(() => !mirror.run.held && diag.mirror.length >= 2 && !diag.mixedInput));
    await p.click('#mirror');
    await p.click('#palm');
    const seq = (c, d, x, n) => send(('MC1,1,' + c + ',' + d + ',' + x + '\n').repeat(n));
    await seq(0, 0, 870, 17);
    await seq(1, 0, 870, 20);
    assert.equal(await p.evaluate(() => palm.phase), 'dark');
    await seq(1, 0, 51, 18);
    for (const d of [-1, 1, 0]) {
      await seq(0, d, 470, 18);
      assert.equal(await p.evaluate(() => palm.phase), 'release');
      await seq(0, 0, 870, 10);
    }
    assert(await p.evaluate(() => palm.perfect && diag.palm.at(-1)[2] === 3));
    await p.click('#handSummary');
    assert.match(await p.inputValue('#note'), /3\/3 灯/);
    assert.doesNotMatch(await p.inputValue('#note'), /870|470|http|@/);
    await p.click('#againHand');
    await seq(0, 0, 870, 18);
    await p.waitForTimeout(390);
    assert.equal(await p.evaluate(() => palm.phase), 'light');
    await p.click('#palm');
    await p.click('#device');
    await p.waitForFunction(() => port === null, null, { timeout: 1500 });
    assert.deepEqual(errors, []);
    console.log(
      'Mock Web Serial: calibration guard, fragmented frame, right + cover, timeout release, disconnect OK',
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
