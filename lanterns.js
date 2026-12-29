// Water town at blue hour. The water samples the skyline, lanterns and changing
// sky before the near bank is painted. The play field keeps its 320x240 grid.
function waterTown() {
  seed = 20261229;
  box(0, 0, w, h, grad(0, 170, '#100d32', '#26215c', '#995486', '#ff956c', '#ffd272'));
  for (let i = 0; i < 190; i++) box(rnd(320), rnd(120), 1, 1, i % 3 ? '#9186bf' : '#ffe5b7');
  glow(160, 95, 106, '#ff917584');
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 320; i++) {
      let y =
        84 +
        18 * j +
        11 * sin(i * 0.032 + j) +
        7 * sin(i * 0.061) +
        5 * sin(i * 0.17 + 3 * j) +
        rnd(3);
      box(i, y, 1, 178 - y, ['#7a4977', '#563667', '#372852'][j]);
    }
  for (let i = 0; i < 12; i++) {
    let x = i * 31 - 6,
      y = 139 + rnd(9);
    if (abs(x - 160) < 24) continue;
    tower(x, y, 20, (i % 3) + 1, '#231b40', '#97536a');
  }
  for (let k of [-1, 1]) tower(160 + k * 113, 146, 23, 6, '#181731', '#be6668');
  for (let i = 0; i < 320; i++) {
    let t = (i - 160) / 160,
      y = 127 + t * t * 34;
    let inner = 186 - Math.sqrt(Math.max(0, 49 ** 2 - ((i - 160) * 0.56) ** 2));
    box(i, y, 1, inner - y, '#1c1c37');
    box(i, inner - 3, 1, 2, '#9f5360');
    box(i, y, 1, 1, '#ffb768');
    box(i, y - 8, 1, 1, '#b25049');
    if (i % 10 === 0) box(i, y - 10, 2, 11, '#e38854');
  }
  for (let i = 0; i < 7; i++) {
    const x = 125 + 11 * i,
      y = 159 + 4 * cos(i);
    box(x, y, 6, 14, '#452c4d');
    box(x + 1, y + 2, 2, 6, '#f58556');
  }
  for (let i = 0; i < 13; i++) lantern(4 + 26 * i, 114 + 32 * ((i - 6) / 6) ** 2, 0.47);
  for (let k of [-1, 1]) {
    for (let i = 0; i < 140; i++) {
      const x = 160 + k * (104 + rnd(60)),
        y = 7 + rnd(40) - (160 - abs(x - 160)) * 0.37;
      ell(x, y, rnd(9), rnd(8), i % 4 ? '#0e1128' : '#412242');
    }
    for (let i = 0; i < 8; i++) {
      let x = 160 + k * (99 + 8 * i),
        y = 12 + sin(i) * 6;
      for (let j = 0; j < 13; j++) {
        ell(
          x + rnd(15),
          y + rnd(14),
          4 + rnd(4),
          2 + rnd(3),
          ['#482046', '#85274d', '#b34658', '#ed7871'][j % 4],
        );
      }
    }
    for (let j = 0; j < 19; j++) {
      let x = 160 + k * (118 + j * 2.3);
      for (let i = 0; i < 13; i++)
        box(
          x + sin(j + i) * 6,
          8 + rnd(26) - 0.25 * (18 - j),
          3,
          2,
          ['#a5375a', '#fd896e', '#6f2957', '#ed5463'][i % 4],
        );
    }
    line(160 + k * 141, 0, 160 + k * 141, 38, '#30152f', 1);
    lantern(160 + k * 141, 40, 1.4);
  }
}
function spray(x, y, p, c) {
  if (p < 0 || p >= 1) return;
  for (let i = 0; i < 27; i++) {
    let a = i * 2.39996,
      r = ((i % 4) * 4 + 15) * Math.sin(p * 1.7);
    let X = x + r * cos(a),
      Y = y + r * sin(a) + p * p * 19;
    if (i % 4 === 0) spark(X, Y, 1 - p, c);
    else box(X, Y, 1.4 - p, 2 - p, c);
  }
}
function pawCat(x, y, side, t, power, breed) {
  ctx.save();
  ctx.translate(round(x), round(y));
  ctx.scale(-side, 1);
  const reach = power * 11;
  ctx.rotate(0.08 * power);
  kitty(0, 0, t, power > 0.35 ? 'ready' : '', 2, breed, -1);
  const trim = breed === 1 ? '#ffbd77' : '#9dfbe8';
  poly([-17, -18, 12, -16, 2, -8, -1, -13, -12, -12], trim);
  line(-18, -17, -30, -10 + sin(t * 5) * 4, trim, 2);
  line(-17, -16, -25, -5 + sin(t * 6) * 3, trim, 2);
  const color = breed === 1 ? '#903c26' : '#314566';
  ell(19 + reach, -13 - reach, 7, 6, color);
  ell(22 + reach, -14 - reach, 4, 3, '#ffaf8c');
  for (let i = -1; i <= 1; i++) ell(22 + reach + i * 3, -19 - reach + abs(i), 1.2, 1.6, '#ffd8ab');
  ctx.restore();
}
function drawRelay(r, t) {
  ctx.drawImage(relayBase, 0, 0);
  let win = r.phase === 'won',
    p = clamp(r.age / 72, 0, 1);
  const [x, y] = r.pos;
  for (let i = 0; i < 18; i++) {
    let u = 62 + i * 12,
      v = 90 + sin(i * 0.83 + t * 0.35) * 8;
    box(u, v, 5 + sin(i) * 7, 1, '#ffc7a232');
  }
  for (let j = 0; j < 5; j++) {
    const u = 108 + j * 26,
      v = 22 - 12 * sin(j * 0.785);
    if (j < r.passes) {
      glow(u, v, 14, '#ff8848b0');
      lantern(u, v + sin(t * 2 + j) * 2, 1);
      spark(u + 6, v - 4, 1);
    } else {
      ell(u, v, 4, 6, '#15142f');
      ring(u, v, 5, 1, '#b48674');
    }
  }
  if (win) {
    for (let i = 0; i < 4; i++)
      spray(
        [70, 248, 103, 217][i],
        52 + 22 * (i % 2),
        (r.age / 70 + i * 0.44) % 1.82,
        i % 2 ? '#ffde7c' : '#92ffe1',
      );
    for (let i = 0; i < 19; i++)
      lantern((i * 57) % 320, 174 - ((r.age * 0.57 + i * 19) % 198), 0.24 + 0.1 * (i % 4));
    for (let i = 0; i < 6; i++)
      crane(((t * 52 + 67 * i) % 396) - 38, 72 + 32 * sin(t * 1.5 + i), 0.5, t + i);
  }
  const trail = r.trail;
  if (!win && r.phase === 'fly') {
    for (let i = 0; i < trail.length; i++) {
      let [u, v] = trail[i],
        f = i / trail.length;
      box(u, v, 2, 1, i % 3 ? '#fff0bb' : '#9efde5');
      ell(u, v, 2 + 4 * f, 2 + 4 * f, '#ffdb762a');
      if (i % 4 === 0) spark(u, v + 4 + 4 * sin(t * 4 + i), 0.5);
    }
  }
  for (let i = 0; i < 2; i++) {
    let side = 2 * i - 1,
      u = 160 + side * 90;
    const active = side === r.side,
      dir = active && (r.phase === 'ready' || (r.phase === 'fly' && r.age >= r.start));
    if (active && !win) {
      glow(u, 148, dir ? 43 : 25, dir ? '#ffcf68a8' : '#8edfd54a');
      ring(
        u,
        148,
        17 + sin(7 * t),
        r.phase === 'hold' ? Math.min(1, r.age / 28) : 1,
        dir || (r.age >= 28 && r.phase === 'hold') ? '#ffea86' : '#95cdd3',
      );
      if (dir)
        for (let j = 0; j < 4; j++)
          spark(u + 21 * cos(t * 2 + (j * PI) / 2), 148 + 21 * sin(t * 2 + (j * PI) / 2), 1);
    }
    if (!win && active && r.phase === 'hold') {
      for (let j = 1; j < 10; j++) {
        let f = j * 0.1;
        box(
          u - side * 180 * f,
          148 - (r.age >= 28 ? 112 : 69) * 4 * f * (1 - f),
          2,
          2,
          '#ffe498cc',
        );
      }
    }
  }
  if (r.phase !== 'splash') moon(x, y, win ? 11 + 21 * p : 11, t * 0.25);
  if (win && p >= 1) {
    glow(160, 75, 55, '#fff19945');
    moonHare(160, 75, t, 1);
  }
  // Reflect the dynamic sky in water broken by wind.
  box(0, 174, 320, 66, grad(174, 240, '#62385e', '#271939', '#0d1330'));
  ctx.save();
  ctx.globalAlpha = 0.53;
  for (let i = 0; i < 66; i++) {
    const shift = round((1 + i * 0.058) * (sin(i * 1.4 + 4 * t) + 0.45 * cos(i * 2.7 + 2 * t)));
    ctx.drawImage(canvas, 0, 173 - round(i * 2.45), 320, 1, shift, 174 + i, 320, 1);
  }
  ctx.restore();
  for (let i = 0; i < 33; i++)
    box(
      x - 7 + sin(t * 3 + i * 2.3) * (3 + i * 0.38),
      175 + i * 2,
      4 + 9 * Math.abs(cos(i)),
      1,
      i % 3 ? '#ffbe6c90' : '#ffea9aab',
    );
  for (let k of [-1, 1]) {
    let u = 160 + 122 * k;
    roof(u, 179, 54, '#18132b', '#cd6c55');
    box(u - 46, 184, 92, 56, '#110f28');
    for (let i = -5; i <= 5; i++) {
      let a = u + 9 * i;
      box(a, 189, 8, 36, '#371932');
      box(a + 1, 192, 6, 30, grad(192, 222, '#a44149', '#fe9057', '#ed6147'));
      box(a + 2, 193, 3, 28, '#ffd46a78');
      box(a + 4, 192, 1, 30, '#541a2f');
      for (let j = 0; j < 5; j++) box(a + 1, 194 + j * 6, 6, 1, '#602338');
    }
    box(u - 47, 204, 98, 3, '#23152e');
    box(u - 47, 222, 98, 9, '#201327');
    for (let i = 0; i < 4; i++) box(u - 44 + i * 25, 183, 3, 53, '#1d1631');
    line(u - 42, 227, u + 45, 227, '#ae5c51');
    lantern(u - 29 * k, 196 + 0.9 * sin(t * 3), 1.15);
    for (let i = 0; i < 13; i++)
      ell(u + k * round(sin(i) * 50), 235 + sin(7 * i) * 4, 8, 7, i % 2 ? '#121e32' : '#203144');
    pawCat(
      u,
      171 - (win ? Math.max(0, sin(t * 4 + k)) * 8 : 0),
      k,
      t + k + 2,
      win
        ? 1
        : k === r.side
          ? r.phase === 'hold' || r.phase === 'ready'
            ? 1
            : clamp(r.age / r.len, 0, 1)
          : 0,
      k === -1 ? 1 : 4,
    );
    if (r.ribbons)
      for (let j = 0; j < Math.min(3, r.ribbons - (k === 1 ? 3 : 0)); j++)
        bell(u - 20 + 20 * j, 201, t + j, 0.65);
  }
  if (win) {
    const f = (t * 0.42) % 1;
    const u = 106 + 108 * f;
    koi(u, 205 - 49 * sin(PI * f), 0.63, Math.atan2(-49 * PI * cos(PI * f), 108), t);
    ripples(160, 210, t, '#eeae67');
  }
  if (r.phase === 'splash') {
    ripples(x, 194, t, '#ffda91');
    spray(x, 189, r.age / 42, '#ffd892');
    koi(x, 197 - 38 * sin((PI * r.age) / 48), 0.58, Math.sin(t), t);
  }
  spray(r.home, 144, (r.time - r.bloom) / 37, '#ffdf75');
  for (let i = 0; i < 18; i++)
    box((i * 79 + t * 10) % 321, (i * 29 + t * 16) % 240, 2, 1, '#f98b92');
}
function moonHare(x, y, t, s) {
  // Tiny cut-paper rabbit inside the disc.
  sprite(x, y, s, 0, () => {
    const c = '#cb743282',
      hop = 3 * Math.max(0, Math.sin(t * 3));
    ell(0, 6 - hop, 8, 7, c);
    ell(5, -1 - hop, 5, 5, c);
    ell(4, -9 - hop, 2, 6, c);
    ell(8, -9 - hop, 1.5, 5, c);
    ell(-8, 4 - hop, 3, 3, '#fffcc3');
    box(7, -2 - hop, 1, 2, '#8b4636');
  });
}
// One pointer can operate every chapter. Move across the scene to steer.
let drag = null;
const getX = (e) =>
  clamp(
    ((e.clientX - canvas.getBoundingClientRect().left) * 320) /
      canvas.getBoundingClientRect().width,
    0,
    320,
  );
canvas.onpointerdown = (e) => {
  if(palm)return;
  if (mirror) {
    if (drag || e.button !== 0) return;
    if (mirror.run.done) {
      restartMirror();
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId };
    e.preventDefault();
    return;
  }
  if (drag || e.button !== 0 || (!relay && duel?.finished)) return;
  if (!relay && (auto || endings.includes(game.mode))) start();
  if (relay?.phase === 'won') {
    pauseStory(true);
    return;
  }
  canvas.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x: getX(e), mode: game.mode, n: game.n, init: game.x };
  e.preventDefault();
};
canvas.onpointermove = (e) => {
  if (drag?.id === e.pointerId) drag.x = getX(e);
};
canvas.onpointerup = (e) => {
  if (drag?.id !== e.pointerId) return;
  if (!mirror && !relay && game.n === 3 && game.mode === 'play' && game.charge >= 34)
    game.flick = drag.x < game.x - 10 ? -1 : 1;
  drag = null;
};
canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
  if (drag?.id === e.pointerId) drag = null;
};
function touchMove(g) {
  if (!drag || drag.mode !== g.mode || drag.n !== g.n) return null;
  let x = drag.x;
  if (g.mode === 'choice') return [x >= 116 && x <= 204, x < 116 ? -1 : x > 204 ? 1 : 0];
  if (g.mode === 'bargain') return [false, x < 160 ? -1 : 1];
  if (g.n === 1) return [true, x < 55 ? -1 : 1];
  if (g.n === 2) {
    let delta = x - g.x - g.v * 6.7;
    return [
      !!g.charge || (Math.abs(g.target - g.x) < 10 && abs(x - g.target) < 26),
      abs(delta) > 1 ? Math.sign(delta) : 0,
    ];
  }
  if (
    !g.charge &&
    drag.init >= 183 &&
    drag.init < g.mark &&
    abs(x - g.mark) <= 14 &&
    g.x < g.mark - 1
  )
    return [false, 1];
  if (g.x >= 266 && !g.charge && x >= g.x - 10) return [false, 1];
  return [true, x < g.x - 10 ? -1 : 1];
}
function cue(x, y, s, colour = '#fff0bd') {
  ctx.save();
  ctx.font = 'bold 10px "PingFang SC",sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const r = Math.ceil(ctx.measureText(s).width * 0.5) + 8;
  x = clamp(x, r + 2, 318 - r);
  box(x - r, y - 9, r * 2, 18, '#0b1025ed');
  box(x - r, y - 7, 1, 14, colour);
  box(x + r, y - 7, 1, 14, colour);
  ctx.fillStyle = colour;
  ctx.fillText(s, round(x), round(y) + 0.5);
  ctx.restore();
}
function cues(g, T, pad) {
  if (g.mode === 'bargain') {
    box(0, 0, 320, 240, '#080920a6');
    cue(160, 80, '守灯猫醒了。留一枚铃给它？');
    bell(105, 121, T, 1.6);
    cat(211, 135, 0.62, T, 'caught', -2);
    cue(87, 166, '← 留铃重来', '#ffcc9e');
    cue(231, 166, '送铃过关 →', '#9cfff4');
    if (!g.unlocked) cue(160, 210, '先松手，回正');
    return;
  }
  if (g.mode === 'play' && g.n === 1) {
    if (g.cover && g.y < 153 && !g.toss) {
      for (let j = 0; j < 12; j++) {
        let f = j / 12;
        box(
          g.x + (6 + f * 11) * sin(T * 10 + j * 0.53),
          g.y - 10 - 30 * f,
          2,
          1,
          j % 3 ? '#ffd981' : '#fffce0',
        );
      }
    }
    if (!g.active || g.y < 78) {
      let v = T * 1.3;
      for (let j = 0; j < 4; j++)
        crane(
          332 - ((v * 14 + j * 12) % 377),
          51 + sin(T + j) * 3 + j * 5,
          0.24 + j * 0.045,
          T + j,
          -1,
        );
    }
  }
  if (g.mode === 'caught') {
    cue(
      160,
      46,
      g.n === 1 ? (g.gong ? '等绿箭头亮起，再按住向右' : '纸鹤展翅时松手') : '落点有灯，往后退一点',
      '#ffd8aa',
    );
    return;
  }
  if (g.mode !== 'play' || g.waitRelease) return;
  if (g.n === 1) {
    if (!g.active) {
      moonHare(g.x, g.y, T, 1);
      const f = 0.5 + 0.5 * sin(T * 3);
      ring(g.x, g.y, 31 + f * 5, 1, '#ffe29e44');
      cue(84, 112, pad ? '遮光 · 向右倾' : '按住月亮');
    } else if (g.grace) cue(g.x, 66, pad ? '移开手' : '现在松手', '#a1ffde');
    else if (g.gong && !g.cover && g.y < 90) {
      const go = canCross(g);
      cue(
        g.x,
        22,
        go ? (pad ? '遮光，向右倾' : '按住向右送月') : '等巡灯走开',
        go ? '#a1ffde' : '#ffd2a0',
      );
    }
  }
  if (g.n === 2 && !g.charge && !g.lure) {
    const k = g.target;
    for (let j = 0; j < 3; j++)
      spark(k + 12 * sin(T * 3 + j * 2.1), 160 + 5 * cos(T * 3 + j * 2.1), 0.6, '#fff8ab');
    if (abs(k - g.x) > 10) {
      let s = Math.sign(k - g.x);
      for (let j = 0; j < 3; j++) {
        const u = g.x + (k - g.x) * (0.3 + 0.17 * j);
        line(u - s * 3, 183, u, 186, '#fff6ab');
        line(u, 186, u - s * 3, 189, '#fff6ab');
      }
    }
  }
  if (g.n === 3 && g.charge >= 34 && !g.dash) cue(g.x, 68, '松手 · 影跃', '#91ffe0');
}
function canCross(g) {
  // Forecast the first half of the slide, including the time until the moon drops.
  let x = g.x,
    v = 0,
    y = g.y,
    dy = 0;
  for (let i = 1; i <= 90; i++) {
    v = Math.min(2.15, v * 0.955 + 0.112);
    x += v;
    dy += 0.159;
    y = Math.min(y + dy, floorY(x) - 12);
    if (y > 110 && abs(x - (156 + 46 * sin(1.65 * (g.t + i / 60) + g.phase))) < 20) return false;
    if (x > 232 && y > 146) return true;
  }
  return false;
}
