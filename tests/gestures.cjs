const pw = require('playwright-core'),
  assert = require('node:assert/strict');
(async () => {
  const b = await pw.chromium.launch({ channel: 'chrome', headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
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
    await p.goto(require('url').pathToFileURL(require('path').resolve('mooncat.html')).href);
    const step = (n) => p.evaluate((n) => advance(n), n);
    await step(10);
    const press = async (x) => {
      const r = await p.locator('canvas').first().boundingBox();
      await p.mouse.move(r.x + (r.width * x) / 320, r.y + r.height / 2);
      await p.mouse.down();
    };
    const release = async () => {
      await p.mouse.up();
      await step(1);
    };
    const state = () =>
      p.evaluate(() => [game.n, game.mode, game.x, game.count, game.bells, game.fails, game.total]);
    await press(85);
    await p.evaluate(() => {
      for (let j = 0; j < 120 && !game.grace; j++) advance();
    });
    await release();
    assert(await p.evaluate(() => game.gong), JSON.stringify(await state()));
    await p.evaluate(() => {
      for (let j = 0; j < 290 && !(game.y < 90 && canCross(game)); j++) advance();
    });
    await press(90);
    await step(95);
    await release();
    assert.equal((await state())[1], 'clear', JSON.stringify(await state()));
    await step(174);
    for (let i = 0; i < 3; i++) {
      await press(await p.evaluate(() => game.target));
      await p.evaluate(() => {
        for (let j = 0; j < 250 && game.charge < game.sweet; j++) advance();
      });
      await release();
      assert.equal((await state())[3], i + 1, JSON.stringify(await state()));
      await step(57);
    }
    await step(120);
    for (let i = 0; i < 3; i++) {
      await press(i < 2 ? 280 : await p.evaluate(() => game.mark));
      await step(60);
      await release();
      await step(40);
    }
    assert.equal((await state())[1], 'choice', JSON.stringify(await state()));
    await step(40);
    await press(250);
    await step(2);
    await release();
    assert.equal((await state())[1], 'keep');
    const prev = await state();
    await p.click('#relay');
    await step(3);
    for (let i = 0; i < 5; i++) {
      await p.keyboard.down('Space');
      await step(i % 2 ? 15 : 38);
      await p.keyboard.up('Space');
      await step(1);
      await p.evaluate(() => advance(relay.len - relay.age - 3));
    }
    await p.keyboard.down('Space');
    await step(90);
    await p.keyboard.up('Space');
    assert.equal(await p.evaluate(() => relay.clean), 5);
    const [file] = await Promise.all([
      p.waitForEvent('download', { timeout: 3500 }),
      p.click('#card'),
    ]);
    assert.equal(file.suggestedFilename(), 'mooncat-relay.png');
    await file.delete();
    await p.keyboard.press('Escape');
    await step(1);
    assert.deepEqual(await state(), prev);
    assert.deepEqual(errors, []);
    console.log('390px pointer: roof, 3 catches, 3 jumps, ending; solo relay, postcard, resume OK');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
