const assert = require('node:assert/strict');
global.tone = () => {};
const { Night, readWio } = require('./engine.js');
for (let i = 0; i < 1000; i++) {
  for (const goal of ['share', 'return', 'keep']) {
    const g = new Night(i);
    for (let j = 0; j < 2600 && g.mode !== goal; j++) g.tick(...g.guide(goal === 'share', goal));
    assert.equal(
      g.mode,
      goal,
      JSON.stringify([i, goal, g.n, g.x, g.t, g.mode, g.fails, g.bells, g.charge, g.count]),
    );
    assert.equal(g.fails, 0);
    assert.equal(g.all, goal === 'share');
  }
}
let g = new Night();
const feed = (n, c, d) => {
  for (let i = 0; i < n; i++) g.tick(c, d);
};
feed(125, true, 1);
assert.equal(g.mode, 'caught');
feed(85, false, 0);
assert.equal(g.x, 85);
g.chapter(2);
g.x = g.target;
feed(9, true, 0);
feed(1, false, 0);
assert(g.miss && g.early);
feed(30, false, 0);
feed(75, true, 0);
assert(g.miss && !g.early);
g.chapter(3);
feed(42, false, 1);
assert.equal(g.mode, 'caught');
g.chapter(3);
g.x = 210;
feed(34, true, 1);
feed(39, false, 1);
assert.equal(g.mode, 'choice');
feed(40, false, 0);
feed(4, true, 0);
assert.equal(g.mode, 'choice');
feed(2, false, -1);
assert.equal(g.mode, 'return');
assert.equal(readWio('MC1,1,1,-1,901').axis, -1);
for (const s of ['MC1,1,2,-1,901', 'MC1,1,0,1,1024', 'serial', 'MC1,1,1,123,1'])
  assert.equal(readWio(s), null);
console.log(
  '3000 routes (1000 codes x 3 endings) + failure/retry, fishing timing, secret gate, jump, MC1 parsing OK',
);
