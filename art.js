const w = 320,
  h = 240,
  ctx = canvas.getContext('2d'),
  { sin, cos, abs, round, PI, sqrt } = Math;
let seed = 41293;
function rnd(n = 1) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return (seed * n) / 4294967296;
}
const box = (x, y, w, h, c) => {
  ctx.fillStyle = c;
  ctx.fillRect(round(x), round(y), round(w), round(h));
};
function ell(x, y, a, b, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.ellipse(round(x), round(y), a, b, 0, 0, 2 * PI);
  ctx.fill();
}
function poly(p, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  for (let i = 0; i < p.length; i += 2) ctx.lineTo(round(p[i]), round(p[i + 1]));
  ctx.closePath();
  ctx.fill();
}
function line(x, y, X, Y, c, r = 1) {
  const n = Math.ceil(Math.max(abs(X - x), abs(Y - y))) || 1;
  for (let i = 0; i <= n; i++) box(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, r, r, c);
}
function glow(x, y, r, c) {
  let g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, c);
  g.addColorStop(1, c.slice(0, 7) + '00');
  box(x - r, y - r, r * 2, r * 2, g);
}
function grad(y, Y, ...colors) {
  let g = ctx.createLinearGradient(0, y, 0, Y);
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  return g;
}
function roof(x, y, r, dark, edge) {
  for (let i = -r; i <= r; i++) {
    let q = abs(i / r),
      u = y - 6 * (1 - q) + 3 * sin(PI * q) - Math.pow(q, 12) * 4;
    box(x + i, u, 1, y + 4 - u, dark);
    box(x + i, u, 1, 1, edge);
    if (i % 4 == 0) box(x + i, y + 4, 2, 1, dark);
  }
}
function tower(x, y, r, n, dark, edge) {
  for (let j = 0; j < n; j++) {
    let t = y - j * 13,
      s = r - j * 2;
    box(x - s * 0.67, t - 12, s * 1.34, 14, dark);
    for (let i = x - s * 0.62; i < x + s * 0.62; i += 3) {
      if (rnd() < 0.84) box(i, t - 7, 2, 5, rnd() < 0.45 ? '#ea8151' : '#ffcc79');
    }
    box(x - s * 0.77, t - 2, s * 1.54, 1, edge);
    roof(x, t - 12, s, dark, edge);
    if (j === n - 1) {
      box(x - 1, t - 29, 2, 15, dark);
      ell(x, t - 24, 2, 2, edge);
      box(x, t - 31, 1, 3, '#ffd183');
    }
  }
}
function lantern(x, y, s = 1) {
  let a = '#ff7851',
    b = '#ffca77';
  glow(x, y, 18 * s, '#f6533477');
  box(x - 3 * s, y - 7 * s, 6 * s, 15 * s, '#412038');
  ell(x, y, 6 * s, 6.4 * s, '#cd3436');
  ell(x, y, 4.6 * s, 6 * s, a);
  ell(x, y, 2.8 * s, 6 * s, b);
  box(x - 2 * s, y - 4 * s, 1, 8 * s, '#fff4b0');
  box(x - 2 * s, y + 7 * s, 4 * s, 1, b);
  box(x - 1, y + 8 * s, 2, 5 * s, a);
  box(x, y + 10 * s, 1, 5 * s, b);
}
function scenery() {
  seed = 8675309;
  box(0, 0, 320, 240, grad(0, 180, '#091530', '#143659', '#24718a', '#65aca9', '#f7b074'));
  for (let i = 0; i < 185; i++) {
    let x = rnd(320),
      y = rnd(112);
    box(x, y, 1, 1, rnd() < 0.8 ? '#67a9bf' : '#ffebc9');
    if (i % 12 === 0) {
      box(x - 1, y, 3, 1, '#ffcb93');
      box(x, y - 1, 1, 3, '#fff4c6');
    }
  }
  for (let i = 0; i < 18; i++) {
    let x = rnd(360) - 20,
      y = rnd(80) + 28;
    for (let j = 0; j < 8; j++)
      box(x + rnd(40) - 20, y + rnd(7), rnd(44) + 5, 1 + rnd(2), '#a4d6d518');
  }
  for (let k = 0; k < 3; k++)
    for (let x = 0; x < 320; x++) {
      let y =
        96 +
        18 * k +
        18 * sin(x * 0.027 + k * 1.8) +
        7 * cos(0.086 * x + k) +
        3 * sin(x * 0.259) +
        rnd(3);
      box(x, y, 1, 170 - y, ['#356d84', '#2a536f', '#213b5b'][k]);
      if (rnd() < 0.1) box(x, y - 3, 1, 6, '#31566b');
    }
  for (let k = 0; k < 2; k++)
    for (let x = -4; x < 324; x += rnd(19) + 12) {
      let y = 129 + 15 * k + rnd(12),
        r = 10 + rnd(6);
      box(x - r + 2, y, r * 2 - 4, 165 - y, k ? '#192b43' : '#29425c');
      roof(x, y, r, '#142338', '#3b6172');
      for (let i = 0; i < 9; i++) {
        let a = x - r + 4 + rnd(r * 2 - 9),
          b = y + 6 + rnd(12);
        box(a, b, 2, 3, rnd() < 0.4 ? '#ffba71' : '#a45247');
      }
    }
  tower(30, 155, 27, 4, '#16253e', '#6d8090');
  tower(196, 151, 17, 4, '#1e3550', '#779697');
  tower(306, 153, 30, 6, '#122137', '#6d7d8b');
  box(0, 161, 320, 79, grad(161, 204, '#287c89', '#123956', '#0f1a35'));
  for (let j = 0; j < 680; j++) {
    let x = rnd(320),
      y = rnd(35) + 161;
    box(
      x,
      y,
      1 + rnd(6),
      1,
      sin(x * 0.178) + sin(x * 0.74) > 1 && rnd() < 0.7 ? '#ffad5eac' : '#90dee338',
    );
  }
  for (let i = 0; i < 102; i++) {
    let x = 86 + i,
      y = 159 - 12 * sin((i / 102) * PI);
    box(x, y, 1, 5, '#102339');
    box(x, y - 3, 1, 1, '#243854');
    if (i % 5 == 0) box(x, y - 4, 1, 6, '#152636');
    if (i % 19 === 0) lantern(x, y - 7, 0.42);
  }
  for (let k = 0; k < 2; k++) {
    ctx.save();
    if (k) {
      ctx.translate(320, 0);
      ctx.scale(-1, 1);
    }
    poly([0, 68, 6, 41, 19, 25, 47, 14, 57, 3, 42, 11, 17, 15, 0, 26], '#09152c');
    line(8, 28, 50, 9, '#351e3c', 3);
    line(36, 15, 74, 18, '#16192d', 2);
    line(20, 22, 53, 33, '#12172f', 2);
    line(14, 31, 14, 77, '#151524');
    lantern(14, 79, 0.98);
    line(39, 15, 39, 42, '#131528');
    lantern(39, 47, 0.63);
    for (let i = 0; i < 92; i++) {
      let x = rnd(83),
        y = rnd(32) - x * 0.3;
      if (i > 54) {
        x = rnd(57);
        y = rnd(6) + 32 - x * 0.09;
      }
      for (let j = 0; j < 24; j++) {
        let xx = x + rnd(15) - 7,
          yy = y + rnd(10) - 6;
        box(
          xx,
          yy,
          1 + rnd(4),
          1 + rnd(3),
          ['#321935', '#61203f', '#ac3451', '#ee5a62', '#ff9c78'][
            Math.min(4, Math.max(0, Math.floor((yy - y + 6) * 0.33 + rnd(2) - 1)))
          ],
        );
      }
    }
    ctx.restore();
  }
}
function tiles() {
  for (let i = 0; i < 320; i++) {
    let y = floorY(i);
    box(i, y, 1, 240 - y, '#090d20');
    box(i, y, 1, 4, '#476680');
    box(i, y - 1, 1, 1, '#96c5c9');
    box(i, y + 5, 1, 17, '#192235');
    box(i, y + 24, 1, 2, '#753440');
    box(i, y + 27, 1, 2, '#c36447');
    if (i % 6 < 2) box(i, y + 6, 1, 16, '#2d4158');
  }
  for (let i = -2; i < 325; i += 9) {
    let y = floorY(i);
    ell(i, y + 3, 4.5, 4, '#0a1226');
    ell(i, y + 2, 3, 3, '#334a5f');
    ell(i, y + 2, 1.3, 1.3, '#10132a');
    box(i - 2, y - 1, 4, 1, '#75a4af');
    if (i % 27 == 7) box(i - 4, y + 28, 6, 16, '#522737');
  }
  seed = 612;
  for (let j = 0; j < 68; j++) {
    let x = rnd(320);
    box(x, floorY(x) + rnd(6) - 1, rnd(3) + 1, 1, rnd() > 0.5 ? '#ea6b6d' : '#96354a');
  }
}
function moon(x, y, r, t) {
  glow(x, y, r * 2.6, '#ffbc5975');
  glow(x, y, r * 1.5, '#ffde7580');
  ell(x, y, r, r, '#ff9543');
  ell(x, y - 1, r - 0.6, r - 0.5, grad(y - r, y + r, '#fffdda', '#ffeaa1', '#ffc666'));
  ctx.save();
  ctx.translate(round(x), round(y));
  ctx.scale(r / 28, r / 28);
  ctx.rotate(t);
  for (let [u, v, s] of [
    [-12, -15, 6],
    [-4, -18, 3],
    [12, 7, 7],
    [17, -6, 4],
    [3, 12, 4],
    [-12, 17, 3],
    [-19, -2, 2],
  ])
    ell(u, v, s, s, '#f3ac5057');
  ctx.restore();
  box(x - r * 0.67, y - r * 0.65, 3, 2, '#fffce0');
}
function kitty(x, y, t, mode, look, breed = 0, tailSide = 1, motion = {}) {
  let win = mode === 'full',
    shock = mode === 'caught',
    d = win ? 1.7 * sin(t * 4) : shock ? -4 : sin(t * 3) * 1.6;
  const fur = ['#101125', '#903c26', '#555167', '#512f3a', '#314566', '#281e32', '#773944'][breed],
    rim = ['#616893', '#ffad60', '#ded7b1', '#f88965', '#7ddcd4', '#9d6a9e', '#e6b374'][breed],
    orange = '#ffbd58';
  ctx.save();
  ctx.translate(round(x), round(y));
  // The ears, gaze, leading paw and tail respond on different beats.
  const crouch = motion.crouch || 0,
    spring = motion.spring || 0,
    paw = motion.paw || 0;
  const focus = clamp(look, -3, 3),
    head = motion.pitch || 0,
    glance = motion.glance || 0;
  const blink = (t + breed * 0.31) % 5.2;
  const nap = motion.nap || false;
  ctx.scale(1 + crouch * 0.11 - spring * 0.07, 1 - crouch * 0.2 + spring * 0.1);
  for (let i = 0; i < 43; i++) {
    let u = tailSide * (17 + sin(i * 0.074) * 22),
      v =
        -8 -
        i * (0.71 - crouch * 0.35) +
        (shock ? 2 : 6) * sin(i * 0.15 + t * (shock ? 10 : win ? 5.4 : 3.1)) -
        (i / 43) ** 3 * (6 * sin(t * 2.1) + paw * 10);
    ell(u, v, 4.5, 4.5, fur);
    if (i > 36) ell(u, v, 3.5, 3.5, orange);
  }
  ell(0, -14, 23, 24, rim);
  ell(0, -13, 23, 24, fur);
  ell(0, -9, 13, 13, '#ffd8971c');
  for (let side of [-1, 1]) {
    line(15 * side, -18, 11 * side, -14, rim, 1);
    line(16 * side, -14, 14 * side, -12, rim, 1);
  }
  if (win) {
    glow(0, -13, 38, '#ffaf48ba');
    moon(0, -12, 13, 0);
  }
  ctx.translate(
    focus * 0.8 + sin(t * 2) * 0.6,
    round(d) - 36 - (win ? 10 : 0) + crouch * 4 + glance,
  );
  ctx.rotate(head);
  ctx.rotate(shock ? -0.17 : win ? 0.1 : -0.065 + 0.04 * sin(t * 2));
  for (let k of [-1, 1]) {
    ctx.save();
    ctx.scale(k, 1);
    ctx.translate(17, -10);
    ctx.rotate(
      shock
        ? 0.52
        : nap
          ? 0.31
          : 0.06 * sin(t * 3 + k) +
            0.32 * Math.pow(Math.max(0, sin(t * 3.5 + k)), 22) +
            0.07 * k * focus -
            crouch * 0.12,
    );
    ctx.translate(-17, 10);
    poly([6, -14, 23, -27, 25, 3], rim);
    poly([6, -12, 22, -25, 24, 3], fur);
    poly([12, -13, 21, -21, 21, -8], '#db6262');
    ctx.restore();
  }
  ell(0, 0, 26, 19, rim);
  ell(0, 1, 26, 19, fur);
  if (breed % 2) {
    ell(0, 8, 9, 8, '#e6aa7a');
    for (let j = -1; j <= 1; j++) line(6 * j, -16, 4 * j, -10, '#ee9d60', 2);
  } else if (breed) {
    poly([-8, -18, 8, -18, 0, -7], '#f8dbbe');
    ell(0, 8, 10, 8, '#ba7e68');
  }
  for (let k of [-1, 1]) {
    let u = k * 11,
      v = 1;
    if (
      (win && (!breed || sin(t * 2) < 0.46)) ||
      (!shock && (nap || blink < 0.11 || (blink > 0.25 && blink < 0.32)))
    ) {
      line(u - 5, 1, u, -2, orange, 2);
      line(u, -2, u + 4, 1, orange, 2);
    } else {
      ell(u, v, 7, shock ? 9 : 6, shock ? '#fffcdd' : '#ffd16c');
      ell(u + focus, v - 1 + glance * 0.43, shock ? 1.8 : mode === 'ready' ? 4 : 3, 5, fur);
      box(u + focus + 2, v + 1 + glance * 0.43, 1, 1, '#ffeed0');
      box(u + focus - 1, v - 4 + glance * 0.43, 2, 2, '#fff9ce');
    }
    for (let j = 0; j < 2; j++) line(k * 18, 7 + j * 3, k * 30, 5 + j * 6, '#dda29a');
    box(k * 16 - 2, 8, 5, 2, '#b74b55');
  }
  poly([-2, 5, 3, 5, 0, 8], '#fc9294');
  if (shock || mode === 'ready') ell(0, 12, shock ? 3 : 6, shock ? 4 : 5, '#9a354b');
  else {
    line(-5, 9, -2, 11, '#ffd8a0');
    line(-2, 11, 0, 9, '#ffd8a0');
    line(0, 9, 3, 11, '#ffd8a0');
    line(3, 11, 5, 9, '#ffd8a0');
  }
  box(-13, 18, 26, 3, '#ca3e39');
  ell(0, 22, 3, 3, '#ffbb46');
  box(0, 22, 1, 2, '#764032');
  ctx.restore();
  for (let i of [-1, 1]) {
    const f = i === (look > 0 ? 1 : -1) ? paw : 0;
    const X = x + i * (15 + 12 * f),
      Y = y - 15 * f - (motion.step || 0) * Math.max(0, i * sin(t * 17)) * 6;
    if (f > 0) line(x + i * 13 - 4, y - 10, X - 4, Y - 4, fur, 8);
    ell(X, Y - 1, 7, 5, rim);
    ell(X, Y, 7, 5, fur);
    if (f > 0.3) ell(X, Y - 1, 3, 2, '#ff9989');
    for (let j = -1; j <= 1; j++)
      box(X + j * 3, Y + (f > 0.3 ? -4 : 2), 2, 1, f > 0.3 ? '#ffb19c' : '#977681');
  }
}
