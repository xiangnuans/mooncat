const assert = require('node:assert/strict'),
  { LanternHand } = require('../palm.js'),
  { Night } = require('../engine.js');
global.tone = () => {};
for (let rev of [false, true])
  for (let gap of [32, 83, 485, 896]) {
    const g = new LanternHand(),
      v = rev ? 42 : 970,
      send = (k, cover, axis, n) => {
        for (let i = 0; i < n; i++)
          g.sample({
            state: 1,
            light: Math.round(v + (rev ? 1 : -1) * gap * k) + (i % 5) - 2,
            cover,
            axis,
          });
      };
    send(0, false, 0, 18);
    assert.equal(g.phase, 'dark');
    send(0, true, 0, 25);
    assert.equal(g.phase, 'dark');
    send(1, true, 0, 18);
    assert.equal(g.phase, 'steady');
    for (const axis of [-1, 1, 0]) {
      send(0, false, axis, 20);
      send(1, true, axis, 20);
      send(0.5, true, axis === 0 ? 1 : 0, 55);
      assert.equal(g.energy, 0);
      send(0.52, true, axis, 17);
      assert.equal(g.phase, 'steady');
      send(0.52, true, axis, 1);
      assert.equal(g.phase, 'release');
      send(0, false, 0, 8);
    }
    assert(g.perfect);
    g.sample({ state: 2 });
    assert.equal(g.stamps, 0);
  }
for (let code = 0; code < 1000; code++) {
  const g = new Night(code);
  for (let i = 0; i < 3000 && g.mode !== 'share'; i++) g.tick(...g.guide());
  assert.equal(g.mode, 'share');
  assert(g.tales.every(Boolean));
}
console.log(
  '3 keepsakes × 1000, both light polarities × 4 contrasts, button & wrong-axis rejection, release guard OK',
);
