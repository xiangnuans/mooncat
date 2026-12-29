// All three keepsakes are earned by the player's actions. Story clocks drive
// the choreography so pausing or retrying never advances a reveal.
function freeHare(g, T) {
  const a = 1 - g.rabbit / 110;
  const x = g.gate + (264 - g.gate) * a,
    y = 61 + 107 * a - 41 * abs(sin(a * PI * 2));
  for (let i = 1; i < 14; i++) {
    const f = Math.max(0, a - i * 0.012);
    box(g.gate + (264 - g.gate) * f, 61 + 107 * f - 41 * abs(sin(f * PI * 2)), 2, 2, '#fff8b3aa');
  }
  sprite(x, y, 0.87, 0.2 * cos(a * PI * 4), () => {
    glow(0, 0, 22, '#ffe68399');
    ell(-4, 0, 9, 7, '#ffe3bb');
    ell(-13, -1, 3, 3, '#fffbe9');
    ell(4, -4, 6, 6, '#fffbe9');
    for (let j of [-3, 2]) {
      const k = sin(a * PI * 4) * 4;
      line(4 + j, -6, j - 2 + k, -20, '#ffefcf', 4);
      line(4 + j, -7, j - 2 + k, -19, '#ffb999', 1);
      line(0, 4, 6 + j + k, 6, '#fff4d2', 3);
    }
    box(6, -6, 2, 2, '#583366');
  });
}
function sealPaw(x, y, s, angle, col) {
  sprite(x, y, s, angle, () => {
    for (let k of [-1, 1]) {
      ell(k * 5, 4, 7, 6, col);
      ell(k * 4, -2, 5, 6, col);
    }
    for (let i = 0; i < 4; i++)
      ell((i - 1.5) * 8, -11 - (i === 1 || i === 2 ? 5 : 0), 3.4, 4.4, col);
  });
}
function skyPaw(g, T) {
  const p = clamp((g.age - 0.12) / 1.2, 0, 1);
  if (!p) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, p * 4);
  const x = 137,
    y = 76,
    r = 39;
  glow(x, y, 84, '#ed629a8a');
  const pts = [
    [-1, 0.17],
    [-0.66, -0.25],
    [-0.69, -0.92],
    [-0.24, -0.53],
    [0.18, -0.54],
    [0.68, -0.96],
    [0.64, -0.23],
    [0.95, 0.2],
    [0.57, 0.56],
    [0.06, 0.74],
    [-0.59, 0.57],
    [-1, 0.17],
  ];
  const phase = Math.min(p * 1.3, 1);
  for (let i = 1; i < pts.length; i++) {
    const q = clamp(phase * 11 - i + 1, 0, 1);
    if (!q) continue;
    const [a, b] = pts[i - 1],
      [u, v] = pts[i];
    line(x + r * a, y + r * b, x + r * (a + (u - a) * q), y + r * (b + (v - b) * q), '#ffd88c', 1);
    spark(x + r * a, y + r * b, 1.3 + 0.6 * sin(T * 7 + i));
  }
  if (p > 0.58) {
    const f = clamp((p - 0.58) * 3, 0, 1);
    ctx.globalAlpha = f;
    for (let j of [-1, 1]) {
      line(x + j * 5, y, x + j * 11, y - 4, '#fff7bc', 2);
      line(x + j * 11, y - 4, x + j * 16, y, '#fff7bc', 2);
    }
    poly([x - 3, y + 5, x + 3, y + 5, x, y + 8], '#ffb887');
    for (let i = 0; i < 3; i++) sealPaw(202 + i * 18, 84 + 15 * i, 0.45 * f, -0.45, '#fff1ab');
  }
  ctx.restore();
}
function fishRain(g, T) {
  const p = 1 - g.splash / 52;
  for (let s of [-1, 1])
    for (let i = 0; i < (g.lastPerfect ? 5 : 2); i++) {
      const a = p - 0.047 * i;
      if (a <= 0) continue;
      const x = g.x + s * (6 + 86 * a),
        y = 172 - (40 + i * 7) * sin(a * PI);
      ctx.save();
      ctx.globalAlpha = clamp((1 - a) * 3, 0, 1);
      sprite(x, y, 0.28 + 0.04 * i, 0, () => {
        ctx.scale(s, 1);
        koi(0, 0, 1, -0.86 * cos(a * PI), T + i);
      });
      ctx.restore();
    }
}
function riverSky(g, T) {
  const p = clamp((g.age - 0.1) / 2.2, 0, 1);
  if (!p) return;
  ctx.save();
  // A waterfall runs upwards and carries a shoal out of its own reflection.
  const k = sin(PI * p);
  ctx.globalAlpha = k * 0.73;
  for (let i = 0; i < 42; i++) {
    const x = 7.65 * i + sin(T * 3 + i) * 3;
    const y = 164 - ((p * 268 + 37 * i) % 158);
    line(x, y, x + 3, y + 11 + 11 * sin(i), '#7deadd70');
  }
  for (let i = 0; i < 11; i++) {
    const a = clamp((p - 0.018 * i) * 1.28, 0, 1),
      s = i % 2 ? 1 : -1;
    const x = 160 + s * (150 - 254 * a),
      y = 182 - (73 + (i % 4) * 23) * sin(PI * a);
    sprite(x, y, 0.34 + 0.11 * (i % 3), 0, () => {
      ctx.scale(-s, 1);
      koi(0, 0, 1, -0.85 * cos(a * PI), T + 0.5 * i);
    });
  }
  ctx.restore();
}
function guardian(g, T) {
  const p = g.pounce ? 1 - g.pounce / 96 : 1;
  if (!p || g.mode === 'caught') return;
  if (g.mode === 'play' || g.mode === 'choice') {
    const f = sin(p * PI);
    if (f > 0) {
      // A matching paw print reaches back from the guardian's beam.
      const x = 259 + 3 * f,
        y = 84 + 53 * f;
      // A detached spirit paw condenses from the falling sparks.
      for (let j = 0; j < 15; j++) {
        const t = (j * 0.067 + p * 2) % 1;
        spark(x + sin(j * 19 + t * 3) * 17, y - 21 - 36 * t, 0.5 + t * 0.6, '#a5ffee');
      }
      glow(x, y, 36, '#5cf4c98c');
      ell(x, y + 2, 18, 16, '#9bf7dd');
      ell(x, y + 1, 17, 15, '#183547');
      for (let j = 0; j < 4; j++) {
        const u = x + (j - 1.5) * 8,
          v = y - 10 - (j === 1 || j === 2 ? 5 : 0);
        ell(u, v, 5, 6, '#85e7d4');
        ell(u, v, 4, 5, '#183547');
      }
      sealPaw(x, y, 0.84, 0.08, '#ffeda6');
      for (let j = 0; j < 14; j++)
        spark(x + 23 * cos(T + j * 1.8), y + 21 * sin(T + j * 1.8), 1, '#b7ffe6');
    }
  } else if (endings.includes(g.mode)) {
    const a = clamp((g.age - 0.4) / 1.6, 0, 1);
    for (let i = 0; i < 7; i++) {
      const f = clamp(a * 8 - i, 0, 1);
      if (f) sealPaw(258 - 30 * i, 207 + sin(i * 1.6) * 6, 0.43 * f, -1, '#89e5cb');
    }
    if (g.tales.every(Boolean) && g.age > 2.8) {
      const q = clamp((g.age - 2.8) / 0.7, 0, 1);
      const right = g.mode === 'keep';
      const rx = right ? 258 : 160,
        ry = right ? 165 : 65;
      const x = 26 + (rx - 26) * q,
        y = 169 + (ry - 169) * q - 65 * sin(PI * q);
      if (q < 1 || right) {
        glow(x, y, 20, '#ffe19391');
        ell(x, y, 8, 6, '#ffeacb');
        ell(x + 6, y - 4, 5, 5, '#fff7d1');
        for (let i of [3, 7]) line(x + i, y - 5, x + i - 3, y - 17, '#ffe8be', 3);
        box(x + 8, y - 6, 2, 2, '#482734');
      } else moonHare(x, y, T, 1.32);
      cue(160, 215 + 40 * (1 - q), '三夜奇遇 · 月兔归家', '#ffdb90');
    }
  }
}
