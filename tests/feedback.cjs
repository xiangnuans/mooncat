const { execFileSync } = require('node:child_process'),
  assert = require('node:assert/strict');
global.tone = () => {};
const { Night, readWio } = require('../engine.js');
// A virtual hand responds to the current game state, sampled at 50 Hz.
// Compare all decisions against the actual C++ controller filter before scoring.
let frames = 0,
  wins = 0;
for (let start = 0; start < 1000; start += 25) {
  const runs = [];
  for (let code = start; code < start + 25; code++)
    for (let a of [-1, 1])
      for (let b of [-1, 1]) {
        const g = new Night(code),
          cmds = [],
          result = [];
        let tilt = 0,
          L = 500,
          covered = 0,
          d = 0;
        for (let n = 0; n < 3200 && g.mode !== 'share'; n++) {
          if (n % 6 !== 5) {
            let [c, axis] = g.guide();
            cmds.push([+c, axis]);
            tilt = Math.trunc((tilt * 2 + 300 * axis) / 3);
            d = tilt > 95 ? 1 : tilt < -95 ? -1 : 0;
            L = Math.trunc((L + 3 * (500 + a * 300 * c)) / 4);
            let strength = Math.trunc((100 * (L - 500)) / (a * 300));
            if (strength >= 65) covered = 1;
            if (strength <= 35) covered = 0;
            result.push(covered + ' ' + d);
          }
          const packet = readWio(['MC1', 1, covered, d, L].join(','));
          g.tick(packet.cover, packet.axis);
        }
        runs.push({
          code,
          a,
          b,
          cmds,
          result,
          mode: g.mode,
          stage: g.n,
          fail: g.fails,
          bells: g.bells,
        });
      }
  const out = execFileSync(process.argv[2], [], {
    input:
      runs
        .map((g) => [g.a + ' ' + g.b, ...g.cmds.map((t) => t.join(' ')), '-1 0'].join('\n'))
        .join('\n') + '\n',
    maxBuffer: 4e6,
    encoding: 'utf8',
  })
    .trim()
    .split('\n');
  assert.deepEqual(
    out,
    runs.flatMap((g) => g.result),
  );

  for (const r of runs) {
    assert.equal(r.mode, 'share', 'challenge ' + r.code);
    assert.equal(r.fail, 0);
  }
  wins += runs.length;
  frames += out.length;
}
console.log({ wins, frames });
