const $ = (id) => document.getElementById(id),
  canvas = document.querySelector('canvas'),
  c = canvas.getContext('2d'),
  { sin, cos, PI } = Math;
const cells = {
  cat: [42, 30, 575, 540],
  eat: [660, 27, 589, 545],
  cake: [28, 642, 573, 580],
  bun: [640, 669, 603, 531],
};
const positions = [
    [445, 378],
    [706, 272],
    [968, 378],
  ],
  ranks = ['一', '二', '三'];
const clamp = (x) => Math.min(1, Math.max(0, x));
let g,
  last = 0,
  ac,
  sound = true,
  key = false,
  finger = false,
  wio = null,
  hold = false,
  reader,
  port,
  serialBusy = false,
  sampleAt = 0,
  ready = false;
function restart() {
  g = {
    mode: 'choose',
    at: 0,
    time: 0,
    round: 0,
    miss: 0,
    heat: 0,
    combo: 0,
    paused: false,
    lane: -1,
    prize: 0,
    hidden: 0,
    back: 0,
    bonus: 0,
    order: [
      [0, 2, 1],
      [2, 0, 1],
      [1, 0, 2],
      [0, 1, 2],
    ][Math.floor(Math.random() * 4)],
  };
  key = finger = false;
  ready = false;
  $('pause').textContent = '暂停';
  $('hide').textContent = '按住藏好';
}
function go(mode) {
  g.mode = mode;
  g.at = 0;
}
function audioReady() {
  if (!sound || !window.AudioContext) return;
  ac ??= new AudioContext();
  if (ac.state === 'suspended') ac.resume();
}
function knock(freq, end, d = 0.13) {
  if (!ac || !sound) return;
  const osc = ac.createOscillator(),
    gain = ac.createGain(),
    t = ac.currentTime;
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(end, t + d);
  gain.gain.setValueAtTime(0.125, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + d);
}
function choose(lane) {
  if (g.paused || g.mode !== 'choose' || !loaded()) return;
  audioReady();
  if (lane !== g.order[g.round]) {
    g.back = 0.35;
    knock(165, 80);
    return;
  }
  g.lane = lane;
  g.prize = 0;
  g.hidden = 0;
  g.heat = 0;
  go('pounce');
  knock(285, 980, 0.21);
}
function pause() {
  if (g.mode === 'baked' || g.mode === 'win') return;
  g.paused = !g.paused;
  finger = key = false;
  ready = false;
  $('pause').textContent = g.paused ? '继续' : '暂停';
}
function loaded() {
  return table.naturalWidth && dough.naturalWidth;
}
function tick(dt) {
  if (g.paused || !loaded()) return;
  g.time += dt;
  g.at += dt;
  g.back = Math.max(0, g.back - dt);
  hold = key || finger || !!(wio && ready && wio.cover);
  if (g.mode === 'choose') return;
  if (g.mode === 'pounce' && g.at >= 0.48) {
    go('taste');
    knock(735, 160);
  }
  if (g.mode === 'taste') {
    if (g.at > 0.32 && hold) {
      g.hidden = 1;
      go('watch');
      knock(440, 100);
    } else if (g.at > [2.1, 1.74, 1.44][g.round]) {
      g.miss++;
      go('caught');
      knock(180, 49, 0.41);
    } else if (g.at > [1.48, 1.17, 0.91][g.round]) g.prize = 1;
  }
  if (g.mode === 'watch') {
    g.heat += dt / [3.35, 2.96, 2.7][g.round];
    if (!hold) {
      if (g.at < [1.49, 1.65, 1.72][g.round]) {
        g.miss++;
        go('caught');
        knock(144, 53, 0.3);
      } else {
        g.bonus += g.prize;
        g.round++;
        go('safe');
        knock(830, 1340, 0.24);
      }
    } else if (g.heat >= 1) {
      go('baked');
      knock(250, 48, 0.45);
      $('hide').textContent = '重新开张';
    }
  }
  if (g.mode === 'caught' && g.at >= 1.13) {
    go('choose');
    g.lane = -1;
  }
  if (g.mode === 'safe' && g.at > 1.15) {
    if (g.round === 3) {
      go('win');
      $('hide').textContent = '再偷一盘';
    } else {
      go('choose');
      g.lane = -1;
    }
  }
}
function text(str, x, y, px, col, weight = 700) {
  c.fillStyle = col;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = weight + ' ' + px + 'px "Songti SC","STSong",serif';
  c.fillText(str, x, y);
}
function draw(name, x, y, width, angle = 0, opacity = 1) {
  const r = cells[name],
    h = (width * r[3]) / r[2];
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  if (name === 'cat' && g.order[g.round] === 0) c.scale(-1, 1);
  c.globalAlpha = opacity;
  c.drawImage(dough, ...r, -width / 2, -h / 2, width, h);
  c.restore();
}
function shadow(x, y, w, h, a = 0.4) {
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  let grd = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  grd.addColorStop(0, 'rgba(66,21,3,' + a + ')');
  grd.addColorStop(1, 'rgba(78,20,0,0)');
  c.fillStyle = grd;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
function crumbs(x, y, r, n, seed) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + seed,
      u = x + cos(a) * r * (0.72 + 0.3 * sin(i * 78)),
      v = y + sin(a) * r * (0.74 + 0.28 * cos(i * 46));
    c.fillStyle = i % 2 ? '#f8d284' : '#b6632a';
    c.beginPath();
    c.ellipse(u, v, 3 + (i % 5), 2 + (i % 3), a, 0, 2 * PI);
    c.fill();
  }
}
function yolk(x, y, r) {
  const f = c.createRadialGradient(x - r * 0.44, y - r * 0.58, 0, x, y, r);
  f.addColorStop(0, '#fff49d');
  f.addColorStop(0.29, '#ffbb22');
  f.addColorStop(0.81, '#f27402');
  f.addColorStop(1, '#c4450a');
  c.fillStyle = f;
  c.beginPath();
  c.arc(x, y, r, 0, PI * 2);
  c.fill();
  for (let i = 1; i < 180; i++) {
    const a = i * 2.4,
      d = r * Math.sqrt(i / 180);
    c.fillStyle = i % 2 ? '#fff6a64a' : '#cc51223b';
    c.fillRect(x + cos(a) * d, y + sin(a) * d, 2, 2);
  }
  c.strokeStyle = '#fff1ac';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(x, y, r * 0.8, 3.59, 4.59);
  c.stroke();
}
function arc(x, y, r, f, col, width) {
  c.beginPath();
  c.arc(x, y, r, -PI / 2, 2 * PI * f - PI / 2);
  c.strokeStyle = col;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.stroke();
}
function pastry(x, y, active, empty, dir) {
  shadow(x + 13, y + 24, 151, 131, 0.61);
  if (empty) {
    c.fillStyle = '#fce6b08c';
    c.beginPath();
    c.arc(x, y, 97, 0, PI * 2);
    c.fill();
    crumbs(x, y, 115, 32, dir);
    text('食', x, y + 2, 66, '#bf713b91');
    return;
  }
  draw('cake', x, y, 223, dir * 0.17);
  if (!active) return;
  const v = y - 12 - 8 * sin(g.time * 4);
  shadow(x, y + 8, 83, 73, 0.87);
  yolk(x, v, 46);
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4 + g.time * 0.38,
      k = 124 + 6 * sin(g.time * 4 + j);
    c.fillStyle = '#fff8d3';
    c.beginPath();
    c.arc(x + cos(a) * k, y + sin(a) * k, 3 + (j % 4), 0, 2 * PI);
    c.fill();
  }
}
function seal(str, sub) {
  c.save();
  c.translate(708, 865);
  c.rotate(-0.018);
  c.fillStyle = '#71321848';
  c.beginPath();
  c.roundRect(-280, -39, 566, 86, 43);
  c.fill();
  c.fillStyle = '#512119';
  c.beginPath();
  c.roundRect(-280, -45, 560, 86, 43);
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = '#d79651';
  c.stroke();
  text(str, 0, -1, 39, '#ffefc4');
  if (sub) text(sub, 0, 87, 29, '#672e1b');
  c.restore();
}
function inspection(p) {
  // The shopkeeper's rolling pin crosses the board; its shadow leads it.
  const x = -270 + 2000 * p;
  c.save();
  c.translate(x, 490);
  c.rotate(-0.24);
  c.shadowColor = 'rgba(62,23,0,.49)';
  c.shadowBlur = 44;
  c.shadowOffsetX = 43;
  c.shadowOffsetY = 30;
  for (const [w, h] of [
    [57, 1360],
    [146, 892],
  ]) {
    const grd = c.createLinearGradient(-w / 2, 0, w / 2, 0);
    for (const [v, col] of [
      [0, '#8c4720'],
      [0.12, '#d98f49'],
      [0.29, '#ffd78a'],
      [0.64, '#d68c40'],
      [1, '#813512'],
    ])
      grd.addColorStop(v, col);
    c.fillStyle = grd;
    c.beginPath();
    c.roundRect(-w / 2, -h / 2, w, h, 25);
    c.fill();
  }
  c.shadowColor = 'transparent';
  for (let i = 0; i < 61; i++) {
    const a = sin(i * 44) * 66,
      b = cos(i * 297) * 348;
    c.beginPath();
    c.moveTo(a, b);
    c.quadraticCurveTo(a + 8, b + 50, a + 4, b + 80 + (i % 37));
    c.lineWidth = 1 + (i % 2);
    c.strokeStyle = '#8a481622';
    c.stroke();
  }
  for (const y of [-412, -400, 400, 412]) {
    c.fillStyle = '#932f21';
    c.fillRect(-72, y, 144, 5);
  }
  c.restore();
}
function scene() {
  if (!loaded()) return;
  c.drawImage(table, 0, 0, 1448, 1086);
  const { time: t, mode: m, at, round } = g;
  const finish = m === 'baked' || m === 'win',
    hide = m === 'watch';
  const lane = g.order[round],
    target = positions[g.lane] || [705, 632];
  let title = '',
    sub = '';
  if (!finish) {
    for (let i = 0; i < 3; i++) {
      const used = g.order.indexOf(i) < round || (i === lane && ['taste', 'watch'].includes(m));
      pastry(...positions[i], i === lane && m === 'choose', used, i - 1);
    }
    const leap = m === 'pounce' ? sin(PI * clamp(at / 0.48)) : 0;
    const x = 705 + (target[0] - 705) * leap,
      y = 632 + (target[1] - 632) * leap - 105 * leap;
    const size = hide ? 259 : 345 + round * 15 + leap * 25;
    shadow(x + 13, y + (hide ? 36 : 118) + 18 * leap, size * 0.66, size * 0.28, 0.67);
    const angle =
      m === 'caught' ? sin(at * 31) * 0.15 : leap * (g.lane - 1) * 0.29 + 0.023 * sin(3 * t);
    draw(
      hide ? 'cake' : m === 'taste' || m === 'safe' ? 'eat' : 'cat',
      x,
      y + (hide ? 1 : 4 * sin(4 * t)),
      size,
      angle,
    );
    if (m === 'choose') {
      title = g.back ? '那块没有蛋黄' : '点金黄的那一颗';
      sub =
        '第' + ranks[round] + '口   ·   ' + ['先尝一口', '掌柜脚步快了', '最后一口，别贪心'][round];
    }
    if (m === 'pounce') title = '嘘……';
    if (m === 'taste') {
      const time = [2.1, 1.74, 1.44][round],
        f = at / time;
      title = g.prize ? '双黄到手！快藏' : '掌柜来了，按住藏好';
      sub = '多等半拍，能偷第二颗';
      arc(705, 630, 202, 1 - f, f > 0.6 ? '#ae2617' : '#fff5b2', 10);
      crumbs(705, 666, 210, 21, 5);
      if (g.prize) yolk(865, 716, 41);
    }
    if (hide) {
      const f = at / [1.49, 1.65, 1.72][round];
      title = f < 1 ? '别动，装月饼' : '快松手！要烤熟了';
      sub = f < 1 ? '等擀面杖过去' : '松开恢复猫身';
      arc(705, 632, 157, g.heat, '#a52c18', 13);
      if (f < 1) inspection(f);
    }
    if (m === 'safe') {
      title = g.prize ? '两颗都归我了' : '偷到了！';
      crumbs(705, 660, 150 + at * 165, 32, 4);
    }
    if (m === 'caught') {
      title = '露馅了！';
      sub = '这一口，重新来';
      inspection(clamp(at * 1.4));
    }
  } else {
    const baked = m === 'baked';
    const perfect = g.bonus === 3 && !g.miss;
    shadow(726, 673, 363, 129, 0.7);
    crumbs(708, 495, 368, 80, 2);
    draw(baked ? 'bun' : 'eat', 707, 478, 594, 0.045 * sin(t * 3));
    if (!baked)
      for (let i = 0; i < 3 + g.bonus; i++)
        yolk(
          706 + 315 * cos((i * 2 * PI) / (3 + g.bonus)),
          478 + 303 * sin((i * 2 * PI) / (3 + g.bonus)),
          33,
        );
    title = baked ? '新鲜出炉 · 猫黄酥' : perfect ? '六黄大盗，分毫不漏' : '本店今日，蛋黄售罄';
    sub = baked
      ? '藏得太久，自己成了月饼'
      : '叼走 ' + (3 + g.bonus) + ' 颗   ·   露馅 ' + g.miss + ' 次';
  }
  seal(title, sub);
  if (g.paused) {
    c.fillStyle = '#2a110caa';
    c.fillRect(0, 0, 1448, 1086);
    text('掌柜歇业中', 724, 549, 91, '#ffefc0');
  }
}
function frame(now) {
  const dt = last ? Math.min(0.08, (now - last) / 1000) : 0;
  last = now;
  if (wio && now - sampleAt > 320) {
    wio = null;
    ready = false;
    if (!g.paused) pause();
    $('hardware').textContent = '信号中断，恢复后请点继续。';
  }
  tick(dt);
  scene();
  requestAnimationFrame(frame);
}
function press(e) {
  e.preventDefault();
  audioReady();
  if (g.paused) return;
  if (['baked', 'win'].includes(g.mode)) {
    restart();
    return;
  }
  if (!e.isPrimary) return;
  e.currentTarget.setPointerCapture(e.pointerId);
  if (g.mode === 'choose' && e.currentTarget === canvas) {
    const r = canvas.getBoundingClientRect(),
      x = ((e.clientX - r.left) * 1448) / r.width,
      y = ((e.clientY - r.top) * 1086) / r.height;
    positions.forEach(([u, v], i) => {
      if (Math.hypot(x - u, y - v) < 132) choose(i);
    });
  } else if (['pounce', 'taste', 'watch'].includes(g.mode)) finger = true;
}
for (const item of [canvas, $('hide')]) {
  item.onpointerdown = press;
  item.onlostpointercapture = item.onpointerup = item.onpointercancel = () => (finger = false);
}
window.onkeydown = (e) => {
  if (e.repeat) return;
  if (e.code === 'KeyP') return pause();
  if (e.code === 'KeyR') return restart();
  if (g.paused) return;
  if (e.code === 'Space') {
    e.preventDefault();
    audioReady();
    key = true;
  }
  if (['ArrowLeft', 'ArrowDown', 'ArrowRight'].includes(e.code))
    choose(['ArrowLeft', 'ArrowDown', 'ArrowRight'].indexOf(e.code));
};
window.onkeyup = (e) => {
  if (e.code === 'Space') key = false;
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !g.paused) pause();
});
window.onblur = () => {
  key = finger = false;
};
$('reset').onclick = restart;
$('pause').onclick = pause;
$('audio').onclick = () => {
  sound = !sound;
  $('audio').textContent = sound ? '音效开' : '音效关';
  audioReady();
};
function sample(m) {
  if (!m) return;
  sampleAt = performance.now();
  if (m.state !== 1) {
    wio = null;
    ready = false;
    $('hardware').textContent = '平放见光按 B，再遮光右倾按 C。需正常光感。';
    return;
  }
  const prev = wio;
  wio = m;
  if (g.paused) return;
  const wasReady = ready;
  if (!m.cover && !m.axis) ready = true;
  $('hardware').textContent = '倾斜选左右，放平选中间。盖一下再松开偷吃，再遮光藏好。';
  if (wasReady && g.mode === 'choose' && prev?.cover && !m.cover) choose(m.axis + 1);
}
$('board').onclick = async () => {
  if (reader) {
    await reader.cancel();
    return;
  }
  if (serialBusy) return;
  if (!navigator.serial) {
    $('hardware').textContent = '串口需要桌面 Chrome。也可以直接点月饼。';
    return;
  }
  serialBusy = true;
  try {
    port = await navigator.serial.requestPort({ filters: [{ usbVendorId: 0x2886 }] });
    await port.open({ baudRate: 115200 });
    reader = port.readable.getReader();
    $('board').textContent = '断开 Wio';
    let buf = '',
      decoder = new TextDecoder();
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop().slice(-80);
      lines.forEach((l) => sample(readWio(l)));
    }
  } catch (e) {
    $('hardware').textContent = '未连接。可用触屏或键盘继续。';
  } finally {
    reader?.releaseLock();
    reader = null;
    ready = false;
    wio = null;
    try {
      await port?.close();
    } catch {}
    port = null;
    serialBusy = false;
    $('board').textContent = '接 Wio';
    if ($('hardware').textContent.startsWith('倾斜')) $('hardware').textContent = '';
  }
};
restart();
requestAnimationFrame(frame);
