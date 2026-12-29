function cache(draw) {
  ctx.clearRect(0, 0, w, h);
  draw();
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(canvas, 0, 0);
  return c;
}
function river() {
  seed = 3012;
  box(0, 0, w, h, grad(0, 150, '#160f32', '#4e3965', '#d37568', '#ffbe85'));
  glow(225, 78, 100, '#ffa1479d');
  for (let i = 0; i < 170; i++) box(rnd(320), rnd(85), 1, 1, '#fffadfa1');
  for (let i = 0; i < 3; i++)
    for (let x = 0; x < 320; x++) {
      let j = 75 + i * 18 + 16 * sin(x * 0.047 + i) + 7 * cos(x * 0.13 + i) + rnd(3);
      box(x, j, 1, 150 - j, ['#944c66', '#563457', '#2e2444'][i]);
    }
  for (let x = 9; x < 340; x += 25) tower(x, 142, 17, 1 + ~~rnd(3), '#231936', '#6d4253');
  tower(161, 142, 26, 6, '#211c38', '#a26760');
  for (let x = 0; x < 320; x++) {
    let q = Math.min(abs(x - 103), abs(x - 226)) / 53,
      y = 96 + 15 * Math.min(q, 1) ** 2;
    let lo = 148 - 40 * sqrt(Math.max(0, 1 - q * q));
    box(x, y, 1, lo - y, '#19172d');
    box(x, y, 1, 2, '#f6a86e');
    box(x, y - 6, 1, 1, '#532944');
    if (!(x % 9)) box(x, y - 9, 2, 10, '#251933');
    box(x, lo - 3, 1, 2, '#b46750');
  }
  for (let x = 4; x < w; x += 30) lantern(x, 82 + 14 * sin(((x - 165) * PI) / 123) ** 2, 0.63);
  const mirror = document.createElement('canvas');
  mirror.width = w;
  mirror.height = h;
  mirror.getContext('2d').drawImage(canvas, 0, 0);
  box(0, 146, w, 94, grad(146, 240, '#804761', '#2b2447', '#0c122a'));
  ctx.globalAlpha = 0.52;
  for (let y = 146; y < h; y++)
    ctx.drawImage(mirror, 0, Math.max(1, 144 - (y - 146)), 320, 1, round(rnd(5) - 2), y, 320, 1);
  ctx.globalAlpha = 1;
  for (let i = 0; i < 600; i++)
    box(rnd(320), 146 + rnd(94), rnd(10) + 1, 1, i % 6 ? '#db8da337' : '#ffb36799');
}
function night() {
  seed = 484;
  box(0, 0, w, h, grad(0, 191, '#060c20', '#192948', '#177273'));
  for (let i = 0; i < 244; i++) box(rnd(320), rnd(150), 1, 1, '#a2efdc99');
  for (let k = 0; k < 3; k++)
    for (let j = 0; j < 13; j++) {
      let x = rnd(330),
        base = 180,
        top = rnd(87) + 10 + 25 * k;
      let c = ['#183452', '#132943', '#0a1931'][k];
      line(x, base, x, top, c, 3);
      for (let y = top; y < 170; y += 9) {
        let a = (y - top) * 0.34 + 3 + rnd(6);
        poly([x - a, y + 16, x, y - 9, x + a, y + 16, x, y + 12], c);
      }
    }
  for (let x = 0; x < 320; x++) {
    let y = 183 + sin(x * 0.143) * 1.8;
    box(x, y, 1, 70, '#081023');
    box(x, y, 1, 4, '#206369');
    box(x, y - 1, 1, 1, '#83cab0');
    if (x % 14 === 0) box(x, y + 3, 2, 9, '#0e3443');
  }
  for (let k = 0; k < 2; k++) {
    ctx.save();
    if (k) {
      ctx.translate(320, 0);
      ctx.scale(-1, 1);
    }
    poly([0, 0, 65, 0, 49, 14, 23, 49, 17, 94, 21, 155, 44, 190, 0, 203], '#060f21');
    for (let i = 0; i < 200; i++) {
      let x = rnd(103),
        y = 3 + rnd(48) - 0.38 * x;
      ell(x, y, 1 + rnd(5), 1 + rnd(3), ['#091631', '#0b2936', '#186157', '#459680'][i % 4]);
    }
    ctx.restore();
  }
  for (let i = 0; i < 280; i++) {
    let x = rnd(320),
      y = rnd(45) + 202;
    line(x, y, x + rnd(19) - 9, y - rnd(15), '#0d3540');
    if (i % 13 === 0) ell(x, y - 8, 2, 2, '#d86255');
  }
}
const back = [null, cache(scenery), cache(river), cache(night)],
  edge = cache(tiles);
function cat(x, y, s, t, pose, look = 0, motion = {}) {
  ctx.save();
  ctx.translate(round(x), round(y));
  ctx.scale(s, s);
  kitty(0, 0, t, pose, look, 0, 1, motion);
  ctx.restore();
}
function ring(x, y, r, frac, c) {
  ctx.strokeStyle = c;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r, -PI / 2, -PI / 2 + frac * 2 * PI);
  ctx.stroke();
}
function eye(x, y, hit, lit, t) {
  line(x, 0, x, y, '#120f22', 1);
  if (lit) {
    poly(
      [x - 4, y, x + 4, y, x + 23, 188, x - 23, 188],
      grad(y, 187, '#ffb951c4', hit ? '#f83628c4' : '#ff974750'),
    );
    ell(x, 187, 22, 3, '#ffce7285');
    lantern(x, y, 1.6);
    ell(x, y, 7, 4, '#fff0bd');
    ell(x + cos(t * 1.65) * 3, y, 2.5, 4, '#301027');
  } else {
    ell(x, y, 10, 11, '#203546');
    line(x - 5, y, x, y + 2, '#81cbc4');
    line(x, y + 2, x + 5, y, '#81cbc4');
  }
  if (hit) {
    box(x - 1, y - 27, 3, 8, '#ffd77b');
    box(x - 1, y - 17, 3, 2, '#ffd77b');
  }
}
const tau = 2 * PI;
function sprite(x, y, s, rot, draw) {
  ctx.save();
  ctx.translate(round(x), round(y));
  ctx.scale(s, s);
  ctx.rotate(rot);
  draw();
  ctx.restore();
}
function spark(x, y, size, col = '#fff2b8') {
  line(x - size, y, x + size, y, col);
  line(x, y - size - 1, x, y + size + 1, col);
  box(x, y, 1, 1, '#fff');
}
function bell(x, y, t, s = 1) {
  glow(x, y, 17 * s, '#ffb339a6');
  sprite(x, y, s, 0.23 * sin(3 * t), () => {
    ell(0, -6, 2, 3, '#ffe497');
    ell(0, 0, 6, 6, '#7b3642');
    ell(0, -1, 5.6, 5.4, '#ff972a');
    ell(-1, -2, 4, 3, '#ffe694');
    box(-6, 0, 12, 1, '#b05125');
    box(-6, 1, 12, 1, '#ffef94');
    box(0, 3, 1, 3, '#673242');
    ell(0, 4, 1, 1, '#673242');
    box(-2, 6, 4, 2, '#ef454a');
    line(-1, 7, -3, 12, '#ff5c45', 2);
    line(1, 7, 3, 11, '#ff9559');
    box(-3, -4, 3, 2, '#fff');
  });
}
function crane(x, y, s, t, dir = 1) {
  const q = sin(t * 10);
  sprite(x, y, s, -0.13, () => {
    ctx.scale(dir, 1);
    poly([-14, -3, -3, 0, 0, 4], '#e5a66b');
    poly([-6, 1, -18, -12 * q - 5, 5, 0], '#ffbd95');
    poly([-9, 0, 4, -3, 10, -11, 6, 2, 0, 5], '#fff6d2');
    poly([10, -11, 15, -8, 10, -8], '#ff7132');
    poly([4, 1, -3, 2, -16, -14 * q + 1], '#fffbea');
    poly([3, 1, -6, -14 * q, -16, -14 * q + 1], '#ffd084');
    line(-7, 0, 1, 4, '#ef6750');
  });
}
function koi(x, y, s, angle, t) {
  sprite(x, y, s, angle, () => {
    const f = sin(8 * t);
    glow(0, 1, 43, '#ff974569');
    poly(
      [
        -17,
        0,
        -31,
        -12 + 4 * f,
        -39,
        -10 + 4 * f,
        -32,
        -5,
        -25,
        1,
        -37,
        9,
        -39,
        13,
        -28,
        11 + f * 4,
      ],
      '#ffb661',
    );
    poly([-18, 1, -36, -9 + 4 * f, -25, 1, -37, 11 + f * 4], '#f65b39');
    poly([-12, -6, -19, -15, -8, -13, 6, -7], '#f67440');
    for (let i = -23; i < 21; i++) {
      let r = 10 * sqrt(1 - (i + 1) ** 2 / 484) * (0.85 + i * 0.011),
        k = f * Math.max(0, -i - 10) * 0.24;
      box(i, k - r, 2, 2 * r, grad(k - r, k + r, '#ffaf59', '#ffefb4', '#fff7d4', '#ef9963'));
      if ((i + 8) ** 2 + (r - 5) ** 2 < 31 || (i > 6 && i < 16))
        box(i, k - r, 2, Math.max(1, r * 0.85 + 2 * sin(i * 0.45)), '#e84427');
      if (i % 3 === 0 && i < 10)
        for (let j = 1; j < r; j += 4) {
          box(i, j - 1, 1, 1, '#f1934988');
          box(i + 1, j, 1, 1, '#fffbe0');
        }
    }
    poly([7, 4, -4, 14, -11, 12, 0, 4], '#ff8e4b');
    line(5, 4, -7, 12, '#ffda99');
    ell(13, -2, 3, 3, '#ffce53');
    ell(14, -2, 2, 2, '#26132a');
    box(14, -3, 1, 1, '#fff');
    line(18, 3, 26, 4 + f * 2, '#ffce89');
    line(26, 4 + f * 2, 28, 2 + f * 2, '#ffeb9a');
  });
}
function blossom(x, y, s, t) {
  glow(x, y, 14 * s, '#fb485e45');
  sprite(x, y, s, 0.3 * sin(t), () => {
    for (let i = 0; i < 5; i++) {
      ctx.rotate(tau / 5);
      ell(0, -3, 2.5, 3.8, '#cb395e');
      ell(-0.6, -3, 1.7, 3, '#ff8181');
      box(-1, -6, 2, 1, '#ffd1a9');
    }
    ell(0, 0, 1.8, 1.8, '#ffc367');
    box(0, -1, 1, 1, '#fff');
  });
}
function meteor(x, y, k) {
  for (let i = 0; i < 18; i++)
    box(x + i * 1.5, y - i * 0.63, 2, 1, 'rgba(255,225,178,' + (1 - i / 18) * 0.8 + ')');
  spark(x, y, k);
}
function ripples(x, y, t, col) {
  for (let i = 0; i < 3; i++) {
    let f = (t * 0.9 + i / 3) % 1;
    ctx.save();
    ctx.globalAlpha = 0.78 * (1 - f);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y, f * 46, f * 6, 0, 0, tau);
    ctx.stroke();
    ctx.restore();
  }
}
function veil(x, y, k) {
  ctx.save();
  ctx.globalAlpha = clamp(k, 0, 1);
  for (let i = 0; i < 9; i++) glow(x + 17 * i, y + sin(i) * 8, 27, '#65ceeb22');
  ctx.restore();
}
function sceneOne(g, T) {
  const { x, y, t, age } = g,
    win = g.mode === 'clear',
    hit = g.mode === 'caught';
  if (g.cover && !win) box(0, 0, 320, 240, '#02082055');
  if (T % 6 < 1.65) meteor(266 - (T % 6) * 109, 17 + (T % 6) * 42, 1);
  for (let i = 0; i < 8; i++)
    blossom(
      i < 4 ? 9 + i * 16 : 313 - (i - 4) * 17,
      9 + (i % 3) * 10,
      0.59 + (i % 3) * 0.18,
      T + i,
    );
  if (!win) {
    if (g.cover)
      for (let i = 1; i < 8; i++) {
        ctx.globalAlpha = 0.19 - i * 0.021;
        ell(x - g.v * i * 1.4, y - g.dy * i * 1.45, 12 - i, 12 - i, '#ffb456');
      }
    ctx.globalAlpha = 1;
    moon(x, hit ? y - 50 * age : y, 12 + 16 * clamp((171 - y) / 108, 0, 1), g.spin);
    if (!g.cover || g.toss)
      for (let k = 0; k < 14; k++)
        box(x - 12 + sin(T * 3 + k) * 6, 162 + k * 2, 13 + rnd(14), 1, '#ffd978a6');
  }
  ctx.drawImage(edge, 0, 0);
  if (!g.gong && !win) {
    let z = g.gate;
    ell(z, 193, 14, 3, '#f39639');
    glow(z, 182, 22, '#ffcb405a');
    for (let i = 0; i < 2; i++)
      (line(z - 5, 169 + i * 5, z, 172 + i * 5, '#fff0a9'),
        line(z, 172 + i * 5, z + 5, 169 + i * 5, '#fff0a9'));
    crane(z, 186, 0.55, T * 0.3);
  }
  if (!g.bells[0]) bell(37, 164 + 2 * sin(T * 3), T);
  if (g.toss) {
    crane(x - 1, y - 22, 1.5, T);
    for (let i = 0; i < 14; i++) spark(x - 8 - rnd(27), y + rnd(29), 0.5);
  }
  if (!win) eye(g.lamp, 101 + sin(T * 3) * 3, hit, true, t);
  if (g.grace) {
    const f = 1 - g.grace / 42;
    glow(x, y - 11, 37, '#8bfff189');
    ring(x, y, 19, 1 - f, '#99ffe6');
    crane(x - 2, y - 24 - 7 * sin(f * PI), 1.24, T);
    for (let j = 0; j < 9; j++) {
      let a = (j * tau) / 9 + f;
      spark(x + cos(a) * 26, y + sin(a) * 22, 1, '#98ffee');
    }
    for (let i = 0; i < 3; i++) {
      let yy = 116 - i * 9 + sin(T * 6) * 2;
      line(x - 6, yy, x, yy - 5, '#bcfff4', 2);
      line(x, yy - 5, x + 6, yy, '#bcfff4', 2);
    }
  }
  if (!g.grace && g.gong && t - g.bird < 3.7) {
    for (let i = 0; i < 7; i++) {
      let f = (t - g.bird - i * 0.126) / 2.45;
      if (f < 0 || f >= 1) continue;
      crane(
        g.gate + f * (i % 2 ? 216 : -187) + sin(8 * f + i) * 7,
        180 - f * 168 - 51 * sin(f * PI),
        0.33 + 0.56 * sin(f * PI),
        T + i,
        i % 2 ? 1 : -1,
      );
    }
  }
  if (win) {
    let p = clamp(age / 0.6, 0, 1);
    if (p < 0.8) moon(x + (260 - x) * p, 163 - p * 29, 12 - p * 8, age);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 24; i++) {
        let z = age - 0.4 - j * 0.43;
        if (z < 0 || z > 1.22) continue;
        let a = (i * tau) / 24,
          r = (1 - Math.exp(-z * 3)) * (18 + 8 * (i % 3));
        box(
          [168, 82, 224][j] + r * cos(a),
          [54, 85, 53][j] + r * sin(a) + z * z * 17,
          2,
          2,
          ['#fff6b1', '#ff8670', '#80f8f1'][j],
        );
      }
  }
  const leap = win ? sin(clamp(age / 0.54, 0, 1) * PI) : 0;
  let pawX = 266 - 23 * leap;
  cat(
    pawX,
    floorY(266) - 2 - 19 * leap,
    1,
    T,
    win && age > 0.36 ? 'full' : hit ? 'caught' : x > 188 ? 'ready' : '',
    win ? 0 : clamp((x - 266) / 32, -3, 0),
    {
      glance: win ? 0 : clamp((y - 145) / 25, -3, 2),
      paw: hit ? 0 : win ? leap : clamp((x - 137) / 78, 0, 1) * (0.75 + 0.25 * sin(T * 7)),
      pitch: hit ? 0 : win ? 0.16 * sin(age * 6) : 0.11 * sin(T * 2),
      spring: leap,
      nap: !g.active && T % 10 > 8.4,
    },
  );
  if (g.rabbit && !win) freeHare(g, T);
  if (win && g.tales[0]) skyPaw(g, T);
}
function sceneTwo(g, T) {
  const { x, charge, count, lure, age } = g,
    win = g.mode === 'clear';
  for (let j = 0; j < 88; j += 2) {
    let u = round((1 + j * 0.046) * sin(j * 1.4 + T * 4) + 1.2 * sin(T + j * 0.5));
    ctx.drawImage(back[2], 0, 146 + j, 320, 2, u, 146 + j, 320, 2);
  }
  for (let i = 0; i < 17; i++) {
    let a = 14 + i * 18.4,
      b = 209 + 10 * sin(i * 4 + T);
    glow(a, b, 9, '#ff731f7c');
    ell(a, b, 5, 2, '#ee8068');
    ell(a, b - 2, 2, 3, '#ffe387');
  }
  for (let i = 0; i < 18; i++) {
    let b = 148 - ((T * (5 + (i % 3)) + i * 41) % 162);
    lantern((i * 83 + sin(T + i) * 8) % 320, b, 0.28 + (i % 3) * 0.083);
  }
  for (let i = 0; i < 2; i++) if (count > i) lantern([103, 226][i], 125, 0.85);
  if (!win && !lure) {
    const p = g.target,
      r = clamp(g.reflection, 16, 304);
    glow(r, 180, 31, '#ffbb587d');
    for (let j = -12; j <= 12; j++) {
      let k = sqrt(144 - j * j);
      box(r - k + sin(T * 5 + j) * 2, 180 + j, k * 2, 1, j % 4 ? '#ffdf89' : '#ef8c42');
    }
    ripples(r, 184, T, '#ffe68e');
    ring(p, 171, 22, 1, '#ffeab388');
    spark(p, 144, 2);
  }
  if ((lure && !g.miss) || win) {
    let p = clamp(win ? age / 2 : 1 - lure / 56, 0, 1);
    if (p < 1) {
      const a = win ? 29 + 271 * p : count === 1 ? 103 + 125 * p : 224 - 64 * p;
      const b = 176 - (win ? 115 : 82) * sin(p * PI);
      let rot = Math.atan2(-(win ? 115 : 82) * PI * cos(p * PI), win ? 271 : 121);
      for (let i = 0; i < 16; i++) spark(a - 30 + rnd(60), b + 8 + rnd(27), 0.4);
      ctx.save();
      ctx.translate(a, b);
      if (count === 2) ctx.scale(-1, 1);
      koi(0, 0, win ? 1.8 : 0.94, rot, T);
      ctx.restore();
    }
    if (win && age > 1.45)
      for (let i = 0; i < 10; i++)
        crane((i * 67) % 320, 195 - (age - 1.45) * 143 + i * 6, 0.46, T + i, i % 2 ? 1 : -1);
  }
  if (g.splash && !win) fishRain(g, T);
  if (win && g.tales[1]) riverSky(g, T);
  let b = 166 + sin(T * 4) * 1.7 + (g.splash ? (sin(g.splash * 0.39) * g.splash) / 10 : 0);
  line(x + 15, b - 38, x + 26, b + 22, '#482033', 2);
  cat(
    x,
    b,
    0.54,
    T,
    g.miss ? 'caught' : charge ? 'ready' : g.splash || win ? 'full' : '',
    Math.sign(g.target - x) * 2,
    {
      pitch: clamp(g.v * 0.13, -0.22, 0.22),
      glance: charge ? 2 : g.splash ? -2 : 1,
      paw: charge ? clamp(charge / g.sweet, 0, 1) : 0,
      crouch: charge ? 0.6 : 0,
      spring: g.splash / 52,
    },
  );
  poly([x - 28, b - 4, x - 17, b + 8, x + 17, b + 8, x + 28, b - 4, x, b], '#27162e');
  line(x - 24, b, x + 24, b, '#f6934e', 2);
  lantern(x - 20, b - 9, 0.53);
  ripples(x, b + 10, T, '#efc181');
  for (let i = 0; i < 8; i++)
    box(x - 17 + sin(i + T * 3) * 5, b + 10 + i, 29 - i * 3, 1, '#ffb25788');
  if (charge) {
    let s = g.sweet,
      at = charge / (s + 14);
    let z = clamp(x, 43, 277),
      l = z - 39;
    box(l - 3, 93, 84, 16, '#100e22eb');
    box(l, 99, 78, 4, '#6d414c');
    let loc = (v) => (78 * v) / (s + 14);
    box(l + loc(s - 13), 98, loc(26), 6, '#419f95');
    box(l + loc(s - 6), 97, loc(12), 8, '#ffcd62');
    box(l + 78 * at - 1, 95, 2, 12, '#fffef2');
    line(z, 110, x, 121, '#f9c67e');
    spark(x, 121, 1);
  }
  for (let i = 0; i < 3; i++) if (i < count) crane(139 + i * 21, 27 + 3 * sin(T + i), 0.64, T + i);
  for (let i = 0; i < 17; i++) {
    let a = i < 9 ? rnd(72) : 320 - rnd(67);
    ell(a, 232 + rnd(14), 7, 3, '#104143');
    if (i % 3 === 0) blossom(a, 229 + rnd(11), 0.86, T + i);
  }
}
function spirit(T, size, asleep) {
  sprite(241, 43, size, 0.05 * sin(T * 2), () => {
    glow(0, 0, 58, '#81fcce61');
    for (let s of [-1, 1]) {
      ctx.save();
      ctx.scale(s, 1);
      poly([2, -17, 26, -32, 23, 1, 0, 20], '#74e6c9');
      poly([12, -16, 24, -29, 21, -6], '#2c6068');
      ctx.restore();
    }
    ell(0, 0, 29, 22, '#aae2cd');
    ell(0, 1, 28, 21, '#16283e');
    for (let s of [-1, 1]) {
      ctx.save();
      ctx.scale(s, 1);
      for (let j = 0; j < 3; j++) line(16, 8 + j * 3, 34, 6 + j * 6, '#65afa5');
      line(9, -9, 18, -7, '#ed643a', 2);
      line(16, -8, 22, -12, '#ffaf76');
      if (asleep) {
        line(5, 0, 11, 3, '#ffd996');
        line(11, 3, 18, 0, '#ffd996');
      } else {
        glow(12, 1, 14, '#ff6e4391');
        ell(12, 1, 7, 5, '#ffce60');
        ell(11, 1, 2, 5, '#811c38');
        box(10, -1, 2, 2, 'white');
      }
      line(0, 9, 6, 12, '#d38568');
      line(6, 12, 11, 9, '#d38568');
      ctx.restore();
    }
    poly([-3, 6, 3, 6, 0, 9], '#ffab80');
    poly([0, -19, -4, -13, 0, -6, 4, -13], '#fdb960');
    box(-1, -15, 2, 4, '#fff');
  });
}
function sceneThree(g, T) {
  const { age, x, mode, cover, dash } = g,
    end = endings.includes(mode),
    hit = mode === 'caught',
    choosing = mode === 'choice';
  veil(50, 110 + 5 * sin(T), 0.95);
  for (let i = 0; i < 68; i++) {
    let u = (i * 81 + sin(T + i) * 12 + 320) % 320,
      v = 190 - ((i * 17 + T * 10) % 166);
    if (sin(i * 12 + T * 2) > 0.3) {
      glow(u, v, 5, '#affc744d');
      box(u, v, 1, 1, '#d2ff8e');
    }
  }
  for (let i = 0; i < 45; i++) {
    let u = i * 7 + sin(i) * 3,
      v = 204 + 23 * (0.5 + 0.5 * sin(i * 19));
    line(u, v + 17, u + sin(T + i) * 3, v, '#258183');
    if (i % 3 === 1) blossom(u, v, 0.5 + 0.25 * sin(i), T);
  }
  if (!end && !choosing) {
    for (let b of g.beams) {
      if (!b.keeper) {
        let h = 87 + sin(T * 2 + b.x) * 4;
        eye(b.x, h, hit && abs(x - b.x) < 21, b.lit, T);
        ring(
          b.x,
          h,
          15,
          b.lit ? 1 - b.clock / 1.76 : (3 - b.clock) / 1.24,
          b.lit ? '#ff8c4f' : '#6ce0c5',
        );
      } else {
        poly([229, 55, 253, 55, 262, 186, 220, 186], grad(55, 186, '#ef4c3588', '#ffbd6460'));
        ell(241, 185, 21, 3, '#ff9859');
        spirit(T, clamp((x - 90) / 75, 0.16, 1), !!dash);
      }
    }
    if (!g.bells[2]) {
      bell(g.mark, 166 + sin(T * 4), T, 0.75);
      box(g.mark - 7, 183, 15, 2, '#ffcd74');
    }
  }
  if (mode === 'share') {
    // Reveal the skyline rebuilt from the collected lights.
    const f = clamp((age - 1.35) / 1.7, 0, 1);
    ctx.save();
    ctx.globalAlpha = f * 0.93;
    for (let y = 0; y < 87; y++) {
      ctx.globalAlpha = f * clamp(y / 23, 0, 1) * clamp((87 - y) / 12, 0, 1);
      ctx.drawImage(back[1], 0, 99 + y, 320, 1, 0, round(166 - 70 * f) + y, 320, 1);
    }
    ctx.globalAlpha = f;
    for (let i = 0; i < 14; i++) {
      const x = 9 + 23 * i,
        y = 171 + sin(3 * T + i) * 2;
      glow(x, y, 8, '#ff983551');
      ell(x, y, 4, 1.7, '#f67d59');
      ell(x, y - 2, 1.5, 2.7, '#ffe983');
    }
    for (let i = 0; i < 7; i++) {
      const phase = (age * 0.25 + i * 0.136) % 1;
      crane(
        350 - 400 * phase,
        107 - 57 * sin(PI * phase) + sin(i) * 11,
        0.28 + i * 0.03,
        T + i,
        -1,
      );
    }
    ctx.restore();
  }
  if (mode === 'return' || mode === 'share') {
    let p = clamp(age / 1.65, 0, 1);
    moon(x - (x - 160) * p, 167 - 103 * p, 10 + 23 * p, p * 2);
    if (mode === 'share')
      for (let i = 0; i < 24; i++) {
        let f = clamp((age - 1.55 - i * 0.047) / 1.65, 0, 1),
          z = i % 12,
          side = z < 6 ? -1 : 1,
          u = 160 + f * (side * (42 + 17 * (z % 6)) + (i >= 12 ? 7 : -2) + sin(T + i) * 3),
          v = 74 + (i >= 12 ? 44 : -36) * f + f * 15 * sin(7 * i + T * 0.9) - 33 * sin(f * PI);
        if (f > 0) {
          glow(u, v, 16, '#ffa42677');
          lantern(u, v, 0.64 * f);
        }
      }
  }
  if (mode === 'keep' || mode === 'share')
    for (let i = 0; i < 6; i++) {
      let p = 30 + 37 * i,
        f = clamp((age - i * 0.24 - (mode === 'share' ? 0.86 : 0)) * 3, 0, 1);
      if (f > 0) {
        const jump = clamp(1 - abs(((T * 0.88 + i * 0.145) % 2) - 1) * 6, 0, 1);
        sprite(
          p,
          184 + 49 * (1 - f) - jump * 9,
          [0.52, 0.39, 0.46, 0.56, 0.38, 0.48][i],
          0.1 * sin(T * 3 + i),
          () => {
            if (i % 2) ctx.scale(-1, 1);
            kitty(0, 0, T + i, mode === 'share' ? 'full' : 'ready', 2, i + 1);
          },
        );
      }
    }
  if (choosing) {
    spirit(T, 1, true);
    for (let i = 0; i < 3; i++) if (g.bells[i]) bell(100 + 42 * i, 89 + 4 * sin(T * 2 + i), T);
  }
  if (g.pounce || (g.tales[2] && (choosing || end))) guardian(g, T);
  const foot = dash ? g.y : 181 + (cover && mode === 'play' ? 5 : sin(x * 0.18) * 2);
  if (dash) {
    for (let i = 1; i < 8; i++) {
      const p = clamp(1 - (dash + 3 * i) / 38, 0, 1);
      glow(g.origin + 80 * g.side * p, 167 - 60 * sin(PI * p), 14, '#9afff1c9');
    }
  }
  if (!cover || mode !== 'play') glow(x, foot - 20, 63, '#ffb54064');
  ctx.save();
  ctx.translate(x, foot);
  ctx.scale(dash ? g.side : 1, 1);
  ctx.rotate(dash ? 0.42 * cos((dash / 38) * PI) : 0);
  cat(
    0,
    0,
    0.64,
    T,
    hit ? 'caught' : dash ? 'ready' : end && mode !== 'return' ? 'full' : '',
    dash ? 3 : g.face * 2,
    {
      crouch: Math.min(1, g.charge / 34 + Math.sin((g.footfall * PI) / 18) * 0.9),
      spring: dash ? sin((dash * PI) / 38) : 0,
      step: !cover && mode === 'play' && !dash && g.dir ? 1 : 0,
      paw: dash ? 0.8 : g.pounce ? 0.7 : 0,
      glance: dash ? -2 : 0,
    },
  );
  ctx.restore();
  if (cover && mode === 'play' && !dash) {
    let z = clamp(x + g.face * 80, 22, 291),
      unsafe = g.beams.some((b) => (b.keeper || (b.clock + 0.65) % 3 < 1.76) && abs(z - b.x) < 21);
    for (let i = 0; i <= 16; i++) {
      let p = i / 16;
      box(x + (z - x) * p, 181 - 60 * sin(PI * p), 2, 2, i * 2 <= g.charge ? '#ffee99' : '#66b19b');
    }
    ell(z, 182, 8, 2, unsafe ? '#ff6260' : '#a4ffe0');
    ring(x, 162, 25, Math.min(1, g.charge / 34), g.charge >= 34 ? '#ffe774' : '#7ddfc8');
  }
}
function paint(g, T) {
  ctx.drawImage(back[g.n], 0, 0);
  seed = 725;
  for (let i = 0; i < 39; i++) {
    let a = (rnd(321) + T * (rnd(4) + 3)) % 320,
      b = (rnd(201) + T * (rnd(6) + 3)) % 202;
    if (g.n === 1) {
      box(a + sin(T + i) * 4, b, 2, 1, '#ff9292');
      box(a + sin(T + i) * 4, b + 1, 1, 1, '#c64956');
    } else box(a, b, 1, 1, i % 3 ? '#ffc374' : '#86fcd7');
  }
  [null, sceneOne, sceneTwo, sceneThree][g.n](g, T);
  for (let p of g.fx)
    for (let j = 0; j < 28; j++) {
      let a = (j * PI) / 14,
        v = (g.t - p.t) * 80;
      box(p.x + v * cos(a), p.y + v * sin(a) + v * v * 0.005, 2, 2, j % 3 ? p.col : '#fff4b3');
    }
  if (g.mode === 'caught' && g.age < 0.15) box(0, 0, 320, 240, '#ff452833');
  if (g.mode === 'play' && g.n === 1 && g.gong && !g.cover && g.y < 90 && canCross(g)) {
    for (let i = 0; i < 6; i++) {
      let xx = g.x + 14 + i * 12;
      if (xx < 242) {
        let yy = floorY(xx) - 11 + 2 * sin(T * 6 - i);
        line(xx, yy - 3, xx + 3, yy, '#92ffcf', 2);
        line(xx + 3, yy, xx, yy + 3, '#92ffcf', 2);
      }
    }
  }
  if (g.t - g.chime < 1.18) bell(40, 46 - 10 * (g.t - g.chime), T, 1.27);
  let close =
    g.mode === 'clear'
      ? clamp((g.age - 2.15) / 0.6, 0, 1)
      : clamp(1 - g.age / 0.38, 0, 1) * (g.n > 1 && g.mode === 'play' ? 1 : 0);
  if (close > 0) {
    for (let i = 0; i < w; i += 4) {
      let height = close * 132 + sin(i * 0.08) * 5;
      box(i, 0, 4, height, '#070e21');
      box(i, 240 - height, 4, height, '#070e21');
    }
  }
}
