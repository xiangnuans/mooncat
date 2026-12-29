const assert = require('node:assert/strict'),
  { MirrorRun } = require('../mirror.js');
for (let c = 0; c < 1000; c++) {
  const g = new MirrorRun(c);
  g.tick(false);
  assert.equal(g.frame, 0);
  let cover = true;
  for (let i = 0; i < g.limit; i++) {
    const e = g.events[g.next];
    if (e?.bank === 0) {
      if (i === e.frame - 10) cover = !cover;
    } else if (e) cover = e.bank === 1;
    g.tick(cover);
  }
  assert.equal(g.hits, 15, 'code ' + c);
  assert.equal(g.score, 3120);
  const replay = MirrorRun.decode(g.encode());
  assert.equal(replay.score, g.score);
  assert.equal(replay.code, c);
  assert.equal(replay.path.length, g.limit + 1);
  const hold = new MirrorRun(c);
  for (let i = 0; i < g.limit; i++) hold.tick(true);
  assert(hold.hits < 12);
  assert(hold.score < g.score);
  assert.equal(hold.best <= 2, true);
}
for (const data of [
  undefined,
  null,
  'mr1-000-',
  'mr1-000-' + 'A'.repeat(200),
  'mr1-#00-?',
  'x'.repeat(30000),
])
  assert.equal(MirrorRun.decode(data), null);
console.log(
  'Mirror River · 1000 complete routes + hold-only controls + verified replays and invalid input OK',
);
const patterns = new Set();
for (let code = 0; code < 1000; code++) {
  for (const shift of [-5, 5]) {
    const g = new MirrorRun(code);
    patterns.add(JSON.stringify(g.events));
    let held = true;
    for (let i = 0; i < g.limit; i++) {
      const ev = g.events[g.next];
      if (ev?.bank === 0) {
        if (i === ev.frame - 10 + shift) held = !held;
      } else if (ev && i >= ev.frame - 36 + shift) held = ev.bank === 1;
      g.tick(held);
    }
    assert.equal(g.score, 3120);
  }
}
assert.equal(patterns.size, 1000);
console.log('1000 distinct schedules × 2 timing shifts OK');
