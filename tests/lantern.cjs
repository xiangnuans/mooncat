const { execFileSync } = require('node:child_process'),
  assert = require('node:assert/strict');
const { LanternHand } = require('../palm.js'),
  { readWio } = require('../engine.js');
const runs = execFileSync(process.argv[2], [], {
  encoding: 'utf8',
  maxBuffer: 4 * 1024 * 1024,
})
  .trim()
  .split('END')
  .slice(0, -1);
assert.equal(runs.length, 144);
let frames = 0;
for (const data of runs) {
  const hand = new LanternHand();
  for (const line of data.trim().split('\n')) {
    const m = readWio(line);
    assert(m);
    hand.sample(m);
    frames++;
  }
  assert(hand.perfect);
}
console.log({ palmRuns: runs.length, frames });
