// A letter is just up to 192 pairs of bounded, two-pixel coordinates.
// Reader and author run the same distance-based chase, independent of event rate.
let ink = null;
const wells = [
  [64, 68],
  [160, 132],
  [256, 68],
];
function decodeInk(hash) {
  if (!/^#lit1-(?:[0-9a-f]{4}){2,192}$/.test(hash)) return null;
  const pts = hash
    .slice(6)
    .match(/..../g)
    .map((h) => [parseInt(h.slice(0, 2), 16) * 2, parseInt(h.slice(2), 16) * 2]);
  return pts.every(([x, y]) => x >= 8 && x <= 312 && y >= 14 && y <= 180) &&
    pts.some(([x, y]) => x !== pts[0][0] || y !== pts[0][1])
    ? pts
    : null;
}
function inkLink() {
  return (
    'https://xiangnuans.github.io/mooncat/?v=09rc1#lit1-' +
    ink.path
      .flat()
      .map((n) => (n / 2).toString(16).padStart(2, '0'))
      .join('')
  );
}
function enterInk(points = null) {
  const from = !!palm;
  if (!from) enterPalm();
  ink = { from };
  document.body.classList.add('ink');
  say('ink', from ? '回掌心灯' : '回到三夜');
  say('name', '星 河　/　萤 火 来 信');
  resetInk(points);
}
function resetInk(points = null) {
  const board = ink.from && palm.perfect;
  ink = {
    from: ink.from,
    board,
    path: points || [],
    mode: points ? 'sealed' : 'draw',
    cursor: 12,
    y: 96,
    id: null,
    hits: [],
    dist: 0,
    at: clock,
  };
  el('inkLink').hidden = el('postInk').hidden = true;
  el('inkLink').value = '';
  el('flyInk').hidden = !(points || board);
  say('flyInk', points ? '拆信' : '放猫追星');
  say('story', points ? '有人给你寄来一片星空。' : '今晚，换你替猫画一片天。');
  say(
    'guide',
    points
      ? '轻点画面，看看它要追着谁跑。'
      : board
        ? '先倾斜起笔。左右倾斜运笔，手掌遮得越多，萤火飞得越低。画好点「放猫追星」。'
        : '在夜空中按住画一笔，穿过三颗金星。松手，猫会沿你的笔迹飞起来。',
  );
  say(
    'secret',
    points ? '拆开后可以回画一封。' : '试着从不同的星星起笔。最后唤醒的精灵会带走你的信。',
  );
  say('best', points ? '轻点拆信' : '萤火未落笔');
}
function exitInk() {
  const from = ink.from;
  ink = null;
  document.body.classList.remove('ink');
  say('ink', '萤火来信');
  if (/^#(ink$|lit1-)/.test(location.hash))
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch {}
  if (!from) {
    leavePalm();
    return;
  }
  say('name', 'WIO　/　掌心灯');
  say('story', '别让最后一盏灯熄灭。');
  say('guide', '接好三盏灯，可以用开发板画一封萤火信。');
  say('secret', '三盏灯，先左，再右，最后回到掌心。');
}
function dotInk(x, y) {
  const p = [2 * round(clamp(x, 8, 312) / 2), 2 * round(clamp(y, 14, 180) / 2)];
  const a = ink.path.at(-1);
  if (!a || Math.hypot(p[0] - a[0], p[1] - a[1]) >= 4) {
    ink.path.push(p);
    if (ink.path.length === 192) flyInk();
  }
}
function sampleInk(m) {
  if (!ink.board || ink.mode !== 'draw') return;
  if (m.state !== 1 || !palm.perfect) {
    ink.invalid = true;
    return;
  }
  if (ink.invalid) return;
  ink.cursor = clamp(ink.cursor + 2 * m.axis, 8, 312);
  const level = clamp((palm.base - m.light) / (palm.base - palm.dark), 0, 1);
  ink.y += 0.3 * (16 + 160 * level - ink.y);
  if (m.axis || ink.path.length) dotInk(ink.cursor, ink.y);
}
function flyInk() {
  if (!ink || ink.mode === 'run' || ink.path.length < 2) return;
  ink.id = null;
  ink.hits = [];
  ink.dist = 0;
  ink.at = clock;
  ink.mode = 'run';
  ink.route = [{ p: ink.path[0], d: 0 }];
  for (const p of ink.path.slice(1)) {
    const a = ink.route.at(-1);
    ink.route.push({ p, d: a.d + Math.hypot(a.p[0] - p[0], a.p[1] - p[1]) });
  }
  ink.length = ink.route.at(-1).d;
  el('flyInk').hidden = el('postInk').hidden = el('inkLink').hidden = true;
  say('story', '它跑进了你的笔迹里。');
  say('guide', '猫的爪子每碰到一颗金星，夜里就多一个伙伴。');
  say('secret', '');
  tone(510, 0.09);
}
function onTrail(d) {
  const j = ink.route.findIndex((a) => a.d >= d);
  if (j < 0) return ink.path.at(-1);
  if (!j) return ink.path[0];
  const a = ink.route[j - 1],
    b = ink.route[j];
  return a.p.map((v, i) => v + ((b.p[i] - v) * (d - a.d)) / (b.d - a.d));
}
function stepInk(t) {
  if (ink.mode !== 'run') return;
  const dest = ink.length * clamp((t - ink.at - 0.24) / clamp(ink.length / 125, 1.65, 5.6), 0, 1);
  // Sweep the whole interval, including after a dropped frame.
  for (let d = ink.dist; ; d = Math.min(dest, d + 2)) {
    const [x, y] = onTrail(d);
    wells.forEach(([u, v], i) => {
      if (!ink.hits.some((a) => a.i === i) && Math.hypot(x - u, y - v) <= 17) {
        ink.hits.push({ i, t });
        tone([790, 980, 1280][i], 0.21);
      }
    });
    if (d >= dest) break;
  }
  ink.dist = dest;
  if (dest >= ink.length) {
    ink.mode = 'open';
    ink.at = t;
    const last = ink.hits.at(-1);
    say(
      'story',
      last
        ? ['月兔把星路藏进耳朵里。', '锦鲤驮着夜空游走了。', '纸鹤替你捎走了这封信。'][last.i]
        : '它把星光留在了脚印里。',
    );
    say(
      'guide',
      ink.hits.length === 3 ? '三颗星都醒了，看看水里的倒影。' : '再画一次，让线穿过发亮的星星。',
    );
    say('secret', '点「寄出星路」后复制链接。只带画线坐标，打开就能看猫重走这一笔。');
    el('flyInk').hidden = el('postInk').hidden = false;
    say('flyInk', '再看一次');
  }
}
function tracePointer(e) {
  const b = canvas.getBoundingClientRect();
  dotInk(((e.clientX - b.left) * 320) / b.width, ((e.clientY - b.top) * 240) / b.height);
}
canvas.addEventListener('pointerdown', (e) => {
  if (!ink || suspended || !e.isPrimary || e.button !== 0) return;
  if (ink.mode === 'sealed') return flyInk();
  if (ink.mode !== 'draw' || ink.board) return;
  canvas.setPointerCapture(e.pointerId);
  ink.id = e.pointerId;
  tracePointer(e);
});
canvas.addEventListener('pointermove', (e) => {
  if (ink && ink.id === e.pointerId && !suspended) tracePointer(e);
});
canvas.addEventListener('pointerup', (e) => {
  if (!ink || ink.id !== e.pointerId) return;
  if (suspended) return resetInk();
  tracePointer(e);
  if (ink.path.length < 2) return resetInk();
  flyInk();
});
for (const type of ['pointercancel', 'lostpointercapture'])
  canvas.addEventListener(type, (e) => {
    if (ink && ink.id === e.pointerId) resetInk();
  });
el('ink').onclick = () => (ink ? exitInk() : enterInk());
el('rewind').onclick = () => resetInk();
el('flyInk').onclick = flyInk;
el('postInk').onclick = () => {
  const a = el('inkLink');
  a.value = inkLink();
  a.hidden = false;
  a.focus();
  a.select();
};
function inkScene(t) {
  stepInk(t);
  const { mode, hits, path, board } = ink,
    sealed = mode === 'sealed',
    done = mode === 'open',
    draw = mode === 'draw';
  const age = t - ink.at,
    all = hits.length === 3;
  const hint = sealed
    ? '轻点夜空，拆开这封信'
    : draw
      ? board
        ? ink.invalid
          ? '返回掌心灯，重新接光'
          : !device
            ? '等待开发板读数'
            : path.length < 2
              ? '倾斜起笔 · 遮光调高度'
              : '画好后，点放猫追星'
        : path.length
          ? '松手，让猫沿星路奔跑'
          : '按住画一笔 · 串起三颗星'
      : done
        ? all
          ? '三星相逢 · 满河花开'
          : '星路已成 · 可以再画一笔'
        : '追上那点光！';
  say('status', hint);
  if (!sealed)
    say(
      'best',
      hits.length + ' / 3　' + hits.map((a) => ['月兔', '锦鲤', '纸鹤'][a.i]).join(' · '),
    );
  ctx.drawImage(back[2], 0, 0);
  box(0, 0, 320, 240, '#060b2cb8');
  glow(164, 90, 142, all ? '#a75da48f' : '#145f806b');
  for (let j = 0; j < 49; j++) {
    const u = (j * 93 + sin(t + j) * 3 + 320) % 320,
      v = 172 - ((j * 71 + t * 3) % 171);
    if (j % 7 === 0) glow(u, v, 6, '#6dffe677');
    box(u, v, 1, 1, j % 3 ? '#8ee6dc' : '#ffd686');
  }
  if (!sealed) {
    for (let j = 1; j < path.length; j++) {
      const [x, y] = path[j],
        a = path[j - 1];
      line(a[0], a[1], x, y, '#42dcca40', 3);
      line(a[0], a[1], x, y, done ? '#fff4bb' : '#80f6da');
      if (j % 4 === 1) {
        glow(x, y, 8, '#96fff978');
        spark(x, y, 1, '#fff7cb');
      }
    }
  }
  wells.forEach(([x, y], i) => {
    const hit = hits.find((a) => a.i === i);
    if (hit) {
      const f = Math.min(1, (t - hit.t) * 2.4),
        b = y - (i === 1 ? 31 : 9) * f + sin(t * 3 + i) * 3;
      if (f < 1) ring(x, y, 10 + 28 * f, 1, '#fff9af85');
      if (!i) {
        moon(x, b, 17, t);
        moonHare(x, b, t, 0.91);
      } else if (i === 1) koi(x, b, 0.68, -0.21 + sin(t * 2) * 0.2, t);
      else crane(x, b, 0.94, t, -1);
      for (let j = 0; j < 8; j++)
        spark(x + 26 * f * cos(j * 0.8 + t), b + 20 * f * sin(j * 0.8 + t), 1, '#ffefac');
    } else {
      glow(x, y, 26, '#ffab4da9');
      ring(x, y, 14 + sin(3 * t + i) * 2, 1, '#ffc87c95');
      spark(x, y, 6, '#ffe2a0');
      ell(x, y, 2, 2, '#fffada');
    }
  });
  const a = path.at(-1) || [ink.cursor, ink.y];
  const [x, y] = mode === 'run' ? onTrail(ink.dist) : a;
  const [nx, ny] = mode === 'run' ? onTrail(ink.dist + 8) : [x, y];
  const fly = mode === 'run' ? clamp(age * 5, 0, 1) : done ? Math.max(0, 1 - age * 1.6) : 0;
  const cx = 160 + (x - 160) * fly,
    cy = 196 + (y - 190) * fly - 13 * sin(PI * fly);
  if (draw && (board || path.length)) {
    glow(x, y, 24, '#6ef9ffbd');
    spark(x, y, 5);
  }
  if (sealed) {
    moon(160, 72, 26, t);
    sealPaw(160, 72, 1, 0, '#bd572d');
  }
  if (done && all) {
    for (let i = 0; i < 10; i++)
      blossom(10 + 33 * i, 177 + sin(t + i) * 5, Math.min(1.15, age * 2), t + i);
  }
  for (let j = 0; j < 53; j++) {
    const shift = round(sin(t * 3 + j * 0.67) * (1 + j * 0.07) + sin(j * 1.7 + t) * 1.7);
    ctx.drawImage(canvas, 0, 179 - j * 3, 320, 1, shift, 183 + j, 320, 1);
  }
  box(0, 183, 320, 57, '#08244079');
  ripples(cx, 198, t, '#7fe8eb');
  ell(160, 196, 41, 6, '#281733');
  cat(
    cx,
    cy,
    0.98 - 0.53 * fly,
    t,
    done ? 'full' : draw && path.length ? 'ready' : '',
    fly ? Math.sign(nx - x) * 3 : sealed ? 0 : clamp((x - 160) / 40, -3, 3),
    {
      glance: -2,
      paw: fly ? 0.9 : sealed ? 0.4 : 0,
      pitch: fly * Math.atan2(ny - y, Math.abs(nx - x) + 1) * 0.24,
      crouch: draw && path.length ? 0.35 : 0,
    },
  );
  if (done && hits.length) {
    const [u, v] = wells[hits.at(-1).i];
    const s = clamp((age - 0.45) / 1.2, 0, 1);
    const ax = 160 + (u - 160) * s,
      ay = 169 + (v - 190) * s - 31 * sin(PI * s);
    if (s < 1) {
      glow(ax, ay, 15, '#ffc8788f');
      box(ax - 5, ay - 3, 11, 7, '#ffe5ad');
      for (let k of [-1, 1]) line(ax, ay + 1, ax + k * 5, ay - 3, '#a55c46');
    } else
      for (let j = 0; j < 6; j++)
        spark(u + 22 * cos((j * PI) / 3 + t), v - 20 + 19 * sin((j * PI) / 3 + t), 1);
  }
  if (draw && !path.length) cue(160, 222, hint);
  else if (!sealed)
    for (let i = 0; i < 3; i++)
      sealPaw(137 + 23 * i, 221, 0.7, (i - 1) * 0.2, hits.length > i ? '#ffd993' : '#acb2c277');
}
