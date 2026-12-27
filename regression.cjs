const assert = require('node:assert/strict');
global.tone = () => {};
const { Night, readWio } = require('./engine.js');
let ms = [];
for (let code = 0; code < 1000; code++) {
  let g = new Night(code),
    at;
  for (let i = 0; i < 420; i++) {
    g.tick(true, 1);
    if (g.gong && at === undefined) at = i;
    if (g.mode === 'caught' && g.age === 0) ms.push(((i - at) * 1000) / 60);
  }
  assert.equal(g.fails, 1);
  assert(g.waitRelease);
  g.tick(false, 0);
  assert(!g.waitRelease && !g.active);
  for (let i = 0; i < 720 && g.mode !== 'clear'; i++) g.tick(...g.guide(false));
  assert.equal(g.mode, 'clear');
}
assert.equal(ms.length, 1000);
assert(Math.min(...ms) >= 1000);
console.log(
  'All 1000 codes: continuous hold, release lock, recovery, minimum time ' +
    Math.round(Math.min(...ms)) +
    ' ms',
);
