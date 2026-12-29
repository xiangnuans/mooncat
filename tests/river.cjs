const pw = require('playwright-core'),
  assert = require('node:assert/strict'),
  { pathToFileURL } = require('url');
(async () => {
  const b = await pw.chromium.launch({ channel: 'chrome', headless: true });
  try {
    let p = await b.newPage({ viewport: { width: 1220, height: 800 } });
    p.on('pageerror', (e) => {
      console.error(e);
      process.exitCode = 1;
    });
    await p.addInitScript(() => {
      let cb;
      window.requestAnimationFrame = (f) => {
        cb = f;
        return 1;
      };
      window.advance = (n = 1) => {
        for (let i = 0; i < n; i++) cb(last + 16.667);
      };
    });
    await p.goto(pathToFileURL(process.cwd() + '/mooncat.html').href);
    const step = (n) => p.evaluate((n) => advance(n), n);
    const base = p.url();
    await step(3);
    await p.click('#mirror');
    await step(2);
    const { events, limit } = await p.evaluate(() => mirror.run);
    let held = false,
      f = 0;
    for (const e of events) {
      const next = e === events[0] ? 0 : e.frame - (e.bank ? 36 : 10);
      await step(next - f);
      f = next;
      const desired = e.bank ? e.bank === 1 : !held;
      if (desired !== held) await p.keyboard[desired ? 'down' : 'up']('Space');
      held = desired;
      if (e === events[1]) {
        await p.keyboard.press('p');
        await step(115);
        assert.equal(await p.evaluate(() => mirror.run.frame), f);
        await p.click('#resume');
      }
    }
    await step(limit - f + 120);
    assert.deepEqual(await p.evaluate(() => [mirror.run.hits, mirror.run.score]), [15, 3120]);
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#card')]);
    assert.match(dl.suggestedFilename(), /^mooncat-mirror-\d+.png$/);
    assert(require('fs').statSync(await dl.path()).size > 5000);
    await dl.delete();
    await p.click('#shareRace');
    const url = await p.inputValue('#raceLink');
    assert(url.startsWith('https://xiangnuans.github.io/mooncat/?v=07rc1#mr1-'));
    await p.goto(base + '?r=1' + new URL(url).hash);
    await step(3);
    assert.deepEqual(await p.evaluate(() => [mirror.friend, mirror.ghost.score]), [true, 3120]);
    await p.click('#mirror');
    await step(3);
    assert(await p.evaluate(() => !mirror));
    await p.goto(base + '?r=2#river-314');
    await step(3);
    assert.equal(await p.evaluate(() => mirror.run.code), 314);
    const rect = await p.locator('canvas').first().boundingBox();
    await p.mouse.move(rect.x + 90, rect.y + 90);
    await p.mouse.down();
    await step(96);
    await p.mouse.up();
    await step(100);
    assert.equal(await p.evaluate(() => mirror.run.hits), 2);
    await p.click('#pause');
    await step(130);
    assert.equal(await p.evaluate(() => mirror.run.frame), 196);
    await p.keyboard.press('Escape');
    await step(12);
    assert.equal(await p.evaluate(() => mirror.run.frame), 208);
    await p.keyboard.press('r');
    await step(2);
    assert.equal(await p.evaluate(() => mirror.run.frame), 0);
    console.log(
      'Mirror keyboard, pause, save card, share, friend race, story return, mouse + restart OK',
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
