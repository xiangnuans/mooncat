const assert = require('node:assert/strict'),
  pw = require('playwright-core');
(async () => {
  const b = await pw.chromium.launch({ channel: 'chrome', headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 800 } });
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => {
      let next;
      window.requestAnimationFrame = (f) => {
        next = f;
        return 1;
      };
      window.advance = (ms) => next(ms);
    });
    await p.goto(require('url').pathToFileURL(require('path').resolve('mooncat.html')).href);
    const run = async (n) =>
      p.evaluate((n) => {
        for (let j = 0; j < n; j++) window.advance(last + 16.667);
      }, n);
    await run(1);
    await p.keyboard.down('Space');
    await p.keyboard.down('ArrowLeft');
    await run(42);
    assert(await p.evaluate(() => game.bells[0]));
    await p.keyboard.up('ArrowLeft');
    await p.keyboard.up('Space');
    await p.click('#reset');
    for (const goal of ['keep', 'return', 'share']) {
      await p.click('#reset');
      let outcome = await p.evaluate((goal) => {
        let prev = [false, false, false],
          shots = 0;
        for (let j = 0; j < 2700 && !endings.includes(game.mode); j++) {
          const [c, d] = game.guide(goal === 'share', goal),
            flags = [!!c, d < 0, d > 0];
          flags.forEach((v, i) => {
            if (v !== prev[i]) {
              window.dispatchEvent(
                new KeyboardEvent(v ? 'keydown' : 'keyup', {
                  code: ['Space', 'ArrowLeft', 'ArrowRight'][i],
                }),
              );
              shots++;
            }
          });
          prev = flags;
          window.advance(last + 16.667);
        }
        for (let code of ['Space', 'ArrowLeft', 'ArrowRight'])
          window.dispatchEvent(new KeyboardEvent('keyup', { code }));
        return [game.mode, game.fails, game.bells, auto, shots];
      }, goal);
      console.log('keyboard path', outcome);
      assert.equal(outcome[0], goal);
      assert.equal(outcome[3], false);
      await p.click('[data-ch="2"]');
      await run(2);
      assert(await p.evaluate(() => game.retry && game.n === 2 && game.mode === 'play'));
    }
    assert.deepEqual(errs, []);
    console.log('keyboard path + replay OK');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
