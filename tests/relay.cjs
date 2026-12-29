const assert = require('node:assert/strict');
const { Relay } = require('../relay.js');
const { Night } = require('../engine.js');
global.tone = () => {};
const advance = (r, k, n) => {
  for (let i = 0; i < n; i++) r.tick(k);
};
for (let pattern = 0; pattern < 32; pattern++) {
  const r = new Relay(314);
  r.tick(-1);
  for (let i = 0; i < 5; i++) {
    const high = !!(pattern & (1 << i));
    advance(r, r.side, high ? 27 : 26);
    r.tick(0);
    assert.equal(r.high, high);
    advance(r, 0, r.len - 1);
    r.tick(r.side);
  }
  assert.equal(r.phase, 'won');
  assert.equal(r.clean, 5);
  assert.equal(r.misses, 0);
}
for (const high of [false, true]) {
  for (const timing of ['early', 'start', 'end', 'late']) {
    const r = new Relay(314);
    r.tick(-1);
    advance(r, -1, high ? 35 : 6);
    r.tick(0);
    const frame = { early: r.start - 1, start: r.start, end: r.end, late: r.end + 1 }[timing];
    advance(r, 0, frame - 1);
    r.tick(1);
    if (['start', 'end'].includes(timing)) {
      assert.equal(r.passes, 1);
      assert.equal(r.clean, 0);
      continue;
    }
    advance(r, 1, 100);
    assert.equal(r.passes, 0);
    assert.equal(r.misses, 1);
    assert.equal(r.phase, 'ready');
    r.tick(0);
    r.tick(1);
    assert.equal(r.phase, 'hold');
  }
}
for (const spend of [true, false]) {
  const g = new Night();
  g.chapter(3);
  g.bells = [true, true, false];
  g.x = 240;
  g.tick(false, 1);
  assert.equal(g.mode, 'bargain');
  g.tick(false, 1);
  assert.equal(g.spent, false);
  g.tick(false, 0);
  g.tick(false, spend ? 1 : -1);
  assert.equal(g.bells[0], !spend);
  assert.equal(g.bells[1], true);
  assert.equal(g.x, spend ? 268 : 29);
  g.tick(false, 0);
  if (spend) {
    g.x = 240;
    g.tick(false, 1);
    assert.equal(g.mode, 'caught');
    assert.equal(g.bells[1], true);
  }
}
console.log(
  'Relay: all 32 paths, 8 timing boundaries, two forest choices and no double spending OK',
);
