// Wio screen rehearsal. It never sends MC1 packets or records physical results.
let shore = null,
  shoreArt = null,
  shoreTouch = null,
  shoreTime = 0;
const shoreColors = shoreAssets.pal.map((c) => '#' + c.toString(16).padStart(6, '0'));
function initShoreArt() {
  const assets = {};
  for (const [name, rows] of Object.entries(shoreAssets.art)) {
    const image = document.createElement('canvas');
    image.width = rows[0].length;
    image.height = rows.length;
    const c = image.getContext('2d');
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === '.') continue;
        c.fillStyle = shoreColors[parseInt(row[x], 36)];
        c.fillRect(x, y, 1, 1);
      }
    });
    assets[name] = image;
  }
  return assets;
}
function newShore() {
  clearKeys();
  shoreTouch = null;
  shoreTime = 0;
  shore = {
    step: 0,
    route: shore ? (shore.route + Number(shore.step === 6)) % shoreAssets.routes.length : 0,
    x: 0,
    frame: 0,
    misses: 0,
    lock: 0,
    wait: 0,
    elapsed: 0,
    axis: 0,
    dark: 0,
    started: false,
    win: false,
  };
}
function openShore() {
  if (shore) return closeShore();
  enterPalm();
  newShore();
  if (!shoreArt) shoreArt = initShoreArt();
  document.body.classList.add('shores');
  say('pocketBtn', '回到三夜');
  say('name', '掌 机 预 演　/　一 猫 两 岸');
  say(
    'guide',
    '按住画面上半边，猫往指尖走。按下半边，水中倒影醒来，左右反着走。对准小鱼停一会儿。',
  );
  say('secret', '键盘用左右键移动，按住空格换倒影。板载版用手腕倾斜、手掌遮光。');
}
function closeShore() {
  shore = null;
  shoreTouch = null;
  document.body.classList.remove('shores');
  say('pocketBtn', '一猫两岸');
  if (location.hash === '#pocket')
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch {}
  leavePalm();
}
function tickShore(g, axis, dark) {
  g.frame = (g.frame + 1) % 1200;
  g.axis = axis;
  g.dark = Number(dark);
  g.x += clamp(46 * axis - g.x, -11, 11);
  if (g.wait) {
    g.wait--;
    return;
  }
  if (g.step === 6) return;
  const [lane, under, budget, need] = shoreAssets.routes[g.route][g.step];
  g.started = !!(g.started || axis || dark);
  if (!g.started) return;
  g.elapsed++;
  g.lock =
    g.x === axis * 46 && g.dark === under && (under ? -axis : axis) === lane ? g.lock + 1 : 0;
  g.win = g.lock >= need;
  if (g.win || g.elapsed >= budget) {
    if (g.win) g.step++;
    else g.misses++;
    g.lock = g.elapsed = 0;
    g.wait = 17;
  }
}
function shoreScene(g, put) {
  const t = g.frame,
    W = shoreAssets.wave,
    wave = W[Math.floor(t / 3) % 12];
  for (let i = 0; i < 4; i++)
    put('lantern', [17, 47, 116, 143][i], 12 + (i % 2) * 4 + W[(Math.floor(t / 4) + i * 5) % 12]);
  for (let i = 0; i < 6; i++) {
    put(i < g.step ? 'mark' : 'empty', 60 + i * 8, 5);
  }
  for (let i = 0; i < 6; i++)
    put('flower', [8, 53, 65, 95, 107, 151][i], 112 + W[(Math.floor(t / 4) + i) % 12]);
  const finish = g.step === 6;
  put('plaque', 80, 63);
  for (let side = 0; side < 2; side++) {
    const x = 80 + (1 - 2 * side) * g.x,
      live = side === g.dark,
      joy = finish || (g.win && g.wait && live);
    const y =
      (side ? 90 : 44) +
      wave -
      Math.min(6, Math.floor(Math.abs(g.x - 46 * g.axis) / 5)) -
      (joy ? (g.wait ? Math.floor(Math.abs(8 - g.wait) / 2) : 2) : 0);
    const key = (joy || t % 78 < 3 ? 'happy' : 'cat') + (side ? '2' : '');
    put(live || finish ? key : side ? 'cat2dim' : 'catdim', x, y);
    if (live) put(side ? 'fire' : 'star', x + 13, y - 8);
  }
  if (g.wait) {
    if (g.win) {
      const [l, under] = shoreAssets.routes[g.route][g.step - 1];
      put(
        under ? 'fish2' : 'fish',
        80 + 46 * l + (17 - g.wait) * (l <= 0 ? 1 : -1),
        under ? 90 + g.wait : 46 - g.wait,
      );
    }
    for (let i = 0; i < 5; i++)
      put(g.win ? 'star' : 'error', 80 + (18 - g.wait) * (i - 2), 63 - W[(t + i * 2) % 12] * 2);
  } else if (finish) {
    for (let i = 0; i < 7; i++)
      put(g.misses ? 'lantern' : 'wing', (t * 2 + i * 23) % 160, 12 + ((i * 11) % 24) + wave);
    put('A', 80, 63);
  } else {
    const [lane, under, budget] = shoreAssets.routes[g.route][g.step];
    const x = 80 + 46 * lane,
      y = (under ? 108 : 25) + wave;
    put(under ? 'fish2' : 'fish', x, y);
    put(under ? 'up' : 'down', x, y + (under ? -7 : 7));
    put(under ? 'shade' : 'light', 72, 63);
    put(['arrow', 'bar', 'right'][(under ? -lane : lane) + 1], 85, 63);
    for (let i = 0; i < Math.floor(((budget - g.elapsed) * 12) / budget); i++)
      put('bar', 47 + 6 * i, 119);
    for (let i = 0; i < g.lock; i++) put('mark', x - 9 + i * 3, y - 6);
  }
}
function playShore(dt) {
  const g = shore;
  shoreTime += dt;
  while (shoreTime >= 0.05) {
    const axis = shoreTouch ? shoreTouch.axis : Number(keys.ArrowRight) - Number(keys.ArrowLeft);
    const dark = shoreTouch ? shoreTouch.dark : keys.Space;
    tickShore(g, axis, dark);
    if (g.wait === 17) tone(g.win ? 930 : 180, 0.15);
    shoreTime -= 0.05;
  }
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(shoreArt.scene, 0, 0, 320, 240);
  shoreScene(g, (key, x, y) => {
    const a = shoreArt[key];
    ctx.drawImage(
      a,
      (x - Math.floor(a.width / 2)) * 2,
      (y - Math.floor(a.height / 2)) * 2,
      a.width * 2,
      a.height * 2,
    );
  });
  ctx.restore();
  const done = g.step === 6;
  const [lane, under] = shoreAssets.routes[g.route][g.step] || [0, 0];
  const hint = done
    ? g.misses
      ? '六尾归来，盏盏河灯'
      : '一尾不落，千鹤过桥'
    : g.wait
      ? g.win
        ? '接住了！'
        : '鱼溜走了，原位再试'
      : (under ? '按住下方' : '按住上方') +
        ['左侧', '中间', '右侧'][(under ? -lane : lane) + 1] +
        (under ? ' · 倒影反向' : ' · 停住接鱼');
  say(
    'story',
    done
      ? g.misses
        ? '再试一次，看看谁会飞过桥。'
        : '两只猫，共赴一场鹤雨。'
      : g.step < 1
        ? '河里那只猫，怎么跟我反着走？'
        : g.step < 3
          ? '影子醒了，换它去抓鱼。'
          : '别眨眼，鱼游得更快了。',
  );
  say('status', hint);
  say(
    'best',
    '水路 ' +
      (g.route + 1) +
      '　已接 ' +
      g.step +
      ' / 6　·　漏接 ' +
      g.misses +
      ' 次　·　浏览器模拟',
  );
}
function moveShore(e) {
  const r = canvas.getBoundingClientRect(),
    x = (e.clientX - r.left) / r.width;
  shoreTouch = {
    id: e.pointerId,
    axis: x < 0.35 ? -1 : x > 0.65 ? 1 : 0,
    dark: e.clientY - r.top > r.height / 2,
  };
}
canvas.addEventListener('pointerdown', (e) => {
  if (!shore || suspended || !e.isPrimary || e.button !== 0) return;
  if (shore.step === 6) {
    newShore();
    return;
  }
  canvas.setPointerCapture(e.pointerId);
  moveShore(e);
});
canvas.addEventListener('pointermove', (e) => {
  if (shore && shoreTouch?.id === e.pointerId && !suspended) moveShore(e);
});
for (const name of ['lostpointercapture', 'pointercancel', 'pointerup'])
  canvas.addEventListener(name, (e) => {
    if (shoreTouch?.id === e.pointerId) shoreTouch = null;
  });
window.addEventListener('blur', () => {
  shoreTouch = null;
});
el('pocketBtn').onclick = openShore;
el('resetShore').onclick = newShore;
