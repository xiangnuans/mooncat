// Two depths of parallax around a single water line. Scenery is cached on entry.
function silkTown() {
  seed = 512;
  box(0, 0, 320, 120, grad(0, 122, '#101130', '#393265', '#a75471', '#ffaf62'));
  glow(232, 61, 112, '#ff935e9f');
  moon(232, 63, 35, -0.95);
  for (let j = 0; j < 116; j++) box(rnd(320), rnd(74), 1, 1, j % 5 ? '#ffffda83' : '#fffcde');
  for (let i = 0; i < 18; i++) {
    let x = rnd(320),
      y = 44 + rnd(47);
    for (let j = 0; j < 10; j++)
      box(x + rnd(34) - 22, y + rnd(6), 4 + rnd(31), 1, j % 2 ? '#ffd6b942' : '#e386886b');
  }
  for (let i = 0; i < 3; i++) {
    for (let x = 0; x < 320; x++) {
      const peak =
        sin(x * 0.033 + i * 3.7) * 11 + cos(x * 0.057 + i * 7) * 7 + cos(x * 0.16 + i) * 3 + rnd(2);
      const y = 78 + i * 11 + peak + 12 * Math.cos((x - 232) * 0.029);
      box(x, y, 1, 123 - y, ['#72466b', '#4f3860', '#352c51'][i]);
    }
    for (let j = 0; j < 20; j++) box(rnd(316), 92 + i * 8 + rnd(5), rnd(38), 1, '#ffc58546');
  }
  for (let x = 1; x < 320; x += 15) {
    let y = 108 + rnd(8);
    box(x - 10, y, 20, 120 - y, '#2b2346');
    roof(x, y, 12, '#221e3c', '#b8686b');
    for (let j = -7; j < 8; j += 4) box(x + j, y + 4, 2, 4, '#feb06c');
  }
  // Distant pavilion and its two curved galleries.
  tower(156, 111, 21, 4, '#261c3c', '#ea9979');
  for (let k of [-1, 1]) {
    tower(156 + 32 * k, 113, 10, 2, '#301f45', '#e07a73');
    for (let i = 0; i < 30; i++) {
      const a = 156 + k * (20 + i);
      box(a, 105 + sin(i * 0.105) * 3, 1, 2, '#ce7955');
      if (i % 4 === 0) box(a, 107 + sin(i * 0.105) * 3, 1, 8, '#241730');
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = 52 + i * 46,
      y = 96 + (i % 3) * 3;
    glow(x, y, 13, '#ff936a68');
    spark(x, y, 0.7);
  }
}
function silkShore() {
  seed = 820;
  for (let x = 2; x < 320; x += 20) {
    if (x > 112 && x < 220) continue;
    let y = 101 + rnd(14);
    box(x - 11, y, 22, 120 - y, '#191932');
    roof(x, y, 14, '#11152d', '#9c5660');
    for (let j = -7; j < 7; j += 4) box(x + j, y + 4, 2, 6, j % 3 ? '#dd684c' : '#ffcd76');
  }
  for (let x = 0; x < 320; x++) {
    let y = 106 - 17 * sin((PI * x) / 320) ** 4;
    let arch = 120 - sqrt(Math.max(0, 33 ** 2 - (x - 160) ** 2)) * 0.73;
    box(x, y, 1, arch - y, '#181733');
    box(x, y, 1, 1, '#f7a769');
    if (x % 10 === 0) {
      box(x, y - 5, 2, 7, '#211832');
      box(x, y - 6, 2, 1, '#ffda8a');
    }
    box(x, y - 3, 1, 1, '#68344a');
    if (x % 36 === 0) lantern(x, y - 11, 0.64);
  }
  for (let x of [24, 288]) tower(x, 105, 17, 3, '#18152e', '#ee7b6a');
}
function mirrorSet() {
  const far = cache(silkTown),
    near = cache(silkShore);
  const sky = cache(() => {
    box(0, 0, 320, 240, grad(0, 240, '#191538', '#293152', '#18394a', '#091727', '#090e24'));
    for (let i = 0; i < 180; i++) box(rnd(320), 125 + rnd(116), 1, 1, '#74fdff99');
  });
  return { far, near, sky };
}
function mirage(m, t) {
  const { far, near, sky } = m.sets,
    f = m.run.frame,
    drift = round(f * 0.34) % 320;
  ctx.drawImage(sky, 0, 0);
  ctx.drawImage(far, 0, 0);
  for (let i = 0; i < 14; i++) {
    const x = (18 * i * 17 - f * 0.072 + 320 * 4) % 320;
    lantern(x, 25 + ((i * 937) % 59) - 4 * sin(0.9 * t + i), 0.28 + (i % 3) * 0.14);
  }
  for (let j = 0; j < 4; j++)
    crane(
      325 - ((t * 18 + j * 12) % 370),
      52 - 3 * j + sin(j + t) * 3,
      0.24 + j * 0.035,
      t + j,
      -1,
    );
  ctx.drawImage(near, -drift, 0);
  ctx.drawImage(near, 320 - drift, 0);
  const fade = Math.min(1, f / 680);
  box(0, 0, 320, 120, 'rgba(14,10,54,' + (0.12 + 0.35 * fade) + ')');
  ctx.save();
  ctx.globalAlpha = 0.6;
  for (let i = 0; i < 120; i += 2) {
    let dx = round((i * 0.019 + 0.5) * sin(i * 0.72 + t * 2.9) + sin(i * 1.9 + t * 3) * 0.6);
    ctx.drawImage(canvas, 0, 118 - i, 320, 2, dx, 120 + i, 320, 2);
  }
  ctx.restore();
  box(0, 120, 320, 120, grad(120, 240, '#00838d63', '#073458ac', '#080d2ade'));
  for (let i = 0; i < 13; i++) {
    const x = ((i * 41 + sin(i * 3 + t * 0.4) * 9) % 339) - 10;
    poly([x, 120, x + 7, 120, x - 9, 226, x - 23, 218], grad(120, 225, '#8dfaf51b', '#37abe700'));
  }
  for (let j = 0; j < 44; j++) {
    let x = 242 + sin(0.49 * t + 12 * j) * (10 + j * 0.9);
    box(x, 120 + j * 2.5, 2 + 9 * abs(cos(t * 2 + j)), 1, j % 4 ? '#fbbd7055' : '#ffdf9381');
  }
  for (let j = 0; j < 45; j++) {
    const x = (650 + j * 19 - ((f * 0.36) % 330)) % 330;
    const y = 238 - ((j * 17 + t * 11) % 112);
    if (j % 3) spark(x, y, 0.31, '#8ffaff80');
    else ell(x, y, 1, 1, '#9cfedf78');
  }
  for (let j = 0; j < 8; j++) {
    const x = 355 - ((f * 0.48 + j * 13 + 120 * (j % 2)) % 390);
    sprite(x, 203 + sin(t + 2 * j) * 6 + (j % 3) * 6, 0.49, 0.1, () => {
      poly([8, 0, -1, -4, -10, 0, -1, 3], '#65d7d882');
      poly([6, 0, 12, -4, 12, 4], '#65d7d8a6');
    });
  }
  for (let j = 0; j < 80; j++)
    box(4 * j, 119 + sin(t * 4 + j * 0.55), 4, 1, j % 6 ? '#ffdba679' : '#ffe399');
  for (let i = 0; i < 15; i++)
    box((32 * i + 7 * t) % 330, 121 + sin(i) * 2, 4 + 6 * abs(cos(i + t)), 1, '#b3fbe680');
}
function mirrorRider(x, y, t, down, angle, shadow = false) {
  sprite(x, y, 1, angle, () => {
    if (shadow) ctx.globalAlpha = 0.52;
    if (down) koi(0, 8, 0.67, -0.12, t);
    else crane(0, 9, 1.06, t);
    sprite(-3, 6, 0.46, 0, () => kitty(0, 0, t, '', 3, 0, -1));
    const c = down ? '#78f8e7' : '#ff7651';
    for (let j = 0; j < 22; j++) box(-7 - j, -3 + 2 * sin(j * 0.3 + t * 7), 2, 2, c);
    ell(-2, -3, 1.5, 1.5, '#ffda86');
  });
}
function moonSeal(x, y, t, water, first) {
  const hot = water ? '#83fff0' : '#ffdc82';
  glow(x, y, first ? 27 : 19, water ? '#1addf484' : '#ff995baa');
  ell(x, y, 12, 12, water ? '#073c55' : '#52243e');
  ring(x, y, 11, 1, hot);
  if (first)
    for (let j = 0; j < 4; j++)
      spark(x + 16 * cos((j * PI) / 2 + t), y + 16 * sin((j * PI) / 2 + t), 0.8, hot);
  if (!water) {
    ell(x, y, 7, 7, '#ffdf80');
    ell(x + 3, y - 2, 6, 6, '#52243e');
    spark(x + 4, y - 3, 0.6);
  } else
    for (let k of [-1, 1])
      poly([x - 5, y + 2 * k, x, y + 8 * k, x + 5, y + 2 * k, x, y + 4 * k], hot);
}
function mirrorDraw(m, t) {
  const r = m.run,
    f = r.frame;
  mirage(m, t);
  const finishing = r.done,
    rise = Math.min(1, m.out / 96),
    x = 68 + rise * 94,
    y = r.y;
  if (finishing) {
    // Catch an entire skyline on the carp's back at the end of the crossing.
    box(0, 0, 320, 240, 'rgba(8,12,38,' + rise * 0.37 + ')');
    const yy = y + (103 - y) * rise;
    if (r.hits >= 12) {
      const size = 1 + rise * 1.25;
      koi(x, yy + size * 13 + sin(t * 3) * 2, size, -0.08, t);
      sprite(x - 2, yy, 0.54 + rise * 0.45, 0, () => kitty(0, 0, t, 'full', 1, 0, -1));
      for (let i = 0; i < 4; i++)
        spray(
          [59, 256, 40, 283][i],
          51 + 36 * (i % 2),
          (m.out / 72 + i * 0.43) % 1.85,
          i % 2 ? '#ffba73' : '#89fef4',
        );
    } else mirrorRider(x, yy, t, false, 0);
    for (let j = 0; j < r.hits; j++)
      lantern((43 * j + 22) % 320, 230 - ((m.out * 0.54 + 69 * j) % 254), 0.45 + 0.13 * (j % 4));
    if (rise === 1) {
      cue(160, 171, r.ending + '   ·   ' + r.score + ' 分', '#ffe197');
      cue(160, 197, '拾月 ' + r.hits + ' / 15     最长连击 ' + r.best, '#aff7ea');
    }
    return;
  }
  const moving = !!f;
  const track = m.ghost;
  if (track && f) {
    ctx.save();
    ctx.globalAlpha = 0.6;
    const path = track.path;
    for (let i = 1; i < 10; i++) if (f >= 2 * i) ell(42 - i * 3, path[f - 2 * i], 1, 1, '#d5baff');
    mirrorRider(42, path[f], t, path[f] > 120, 0, true);
    ctx.restore();
  }
  for (const n of r.ripples) {
    const j = f - n;
    for (let k of [-1, 1])
      for (let i = 0; i < 8; i++)
        box(68 + k * j * (0.55 + 0.09 * i), 120 - j * (i * 0.22 - j * 0.066), 2, 2, '#b7fffb');
    box(68 - j * 1.4, 121, 2.8 * j, 1, '#fff2bc');
  }
  for (let i = 0; i < r.wake.length; i++) {
    const by = r.wake[i],
      bx = 68 - 2.7 * (r.wake.length - i);
    ctx.globalAlpha = (i + 1) / 30;
    box(bx, by + 7, 3, 2, by > 120 ? '#82fff5' : '#ffc773');
  }
  ctx.globalAlpha = 1;
  for (let i = r.next; i < 15; i++) {
    const ev = r.events[i],
      dx = 68 + (ev.frame - f) * 1.77;
    if (dx > 346) break;
    const by = 120 + ev.bank * 44;
    if (i === r.next) {
      for (let j = 80; j < dx - 13; j += 8) box(j, by, 3, 1, ev.bank ? '#ffe6a3ae' : '#7fffebdb');
      if (!ev.bank) {
        const rest = ev.frame - f;
        if (rest > 36) cue(Math.min(dx, 280), 94, '穿水 ×2', '#96f4eb');
        else if (rest > 18) cue(145, 95, r.held ? '准备松手' : '准备下潜', '#d3fffb');
        else {
          ring(68, 120, Math.max(12, 12 + rest), 1, '#88ffed');
          cue(
            145,
            95,
            r.held === r.cueDown ? '穿水 ×2' : r.cueDown ? '现在潜水！' : '现在松手！',
            '#fff5af',
          );
        }
      }
    }
    moonSeal(dx, by, t, !ev.bank, i === r.next);
  }
  if (r.last) {
    const a = f - r.last.frame,
      cy = 120 + 44 * r.last.bank;
    spray(76, cy, a / 33, r.last.reward ? '#ffda83' : '#94c8d1');
    if (a < 29)
      cue(
        112,
        cy - 18 - a * 0.55,
        r.last.reward ? '+' + r.last.reward : r.last.miss,
        r.last.reward ? '#ffe395' : '#facabd',
      );
  }
  const dy = (y - (r.wake.at(-3) ?? y)) * 0.021;
  mirrorRider(x, y + 2 * sin(t * 5), t, y > 120, dy);
  if (!moving) cue(163, 34, '按住潜水，松手飞天', '#fff1c2');
  else {
    cue(36, 15, r.score + ' 分');
    if (r.chain > 1) cue(159, 15, '连击 ×' + r.chain, '#ffd176');
    cue(277, 15, '拾月 ' + r.hits + '/15', '#affeef');
    box(10, 231, 300, 1, '#fffce234');
    for (let i = 0; i < 15; i++)
      box(
        10 + 20 * i,
        230,
        i === r.next ? 19 : 17,
        3,
        i >= r.next ? '#98b9dd52' : m.collected[i] ? '#ffda77' : '#bd7b8e',
      );
  }
}
