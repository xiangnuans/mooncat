const assert = require('node:assert/strict'),
  pw = require('playwright-core');
(async () => {
  const b = await pw.chromium.launch({ channel: 'chrome', headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 1240, height: 810 } });
    let errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.addInitScript(() => {
      let next;
      window.requestAnimationFrame = (f) => {
        next = f;
        return 1;
      };
      window.advance = (ms) => next(ms);
    });
    await p.goto(require('url').pathToFileURL(require('path').resolve('mooncat.html')).href);
    const step = async (n = 1) =>
      p.evaluate((n) => {
        for (let j = 0; j < n; j++) window.advance(last + 16.667);
      }, n);
    await step();
    await p.click('#duel');
    await step();
    assert(await p.isDisabled('#code'));
    for (const first of [true, false]) {
      await p.keyboard.down('Space');
      await p.keyboard.down('ArrowRight');
      await step(46);
      if (first) await p.screenshot({ path: 'test-crane.png' });
      else {
        assert(await p.evaluate(() => duel.runs[0].paths[0].filter(Boolean).length > 35));
        await p.screenshot({ path: 'test-shadow.png' });
      }
      await p.keyboard.up('Space');
      await p.keyboard.up('ArrowRight');
      const result = await p.evaluate((first) => {
        const go = (c, d) => {
          for (let [k, v] of [
            ['ArrowLeft', d < 0],
            ['ArrowRight', d > 0],
            ['Space', !!c],
          ])
            if (keys[k] !== v)
              window.dispatchEvent(new KeyboardEvent(v ? 'keydown' : 'keyup', { code: k }));
          window.advance(last + 16.667);
        };
        for (let i = 0; i < 2600 && !duel.finished; i++)
          go(...game.guide(!first, first ? 'return' : 'keep'));
        for (let i = 0; i < 120; i++) go(false, 0);
        return {
          score: duel.runs[duel.turn].score,
          mode: game.mode,
          verdict: verdict(),
          stored: localStorage.length,
        };
      }, first);
      console.log(result);
      assert.equal(result.stored, 0);
      assert.equal(result.mode, first ? 'return' : 'keep');
      if (first) {
        await p.click('#handoff');
        await step();
      } else {
        assert(result.verdict.includes('青瓷猫胜'));
        let [dl] = await Promise.all([p.waitForEvent('download'), p.click('#card')]);
        await dl.saveAs('test-postcard.png');
        await dl.delete();
        await p.screenshot({ path: 'test-duel.png' });
      }
    }
    await p.click('#handoff');
    await step();
    assert(await p.evaluate(() => !duel.runs[0].score && !duel.runs[1].score));
    await p.click('#duel');
    await step();
    assert(await p.isEnabled('#code'));
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
