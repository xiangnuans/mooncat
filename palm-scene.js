let cardRun = null;
function newNote() {
  cardRun = { max: 0, phase: 'light', samples: 0, lost: 0 };
  el('note').hidden = el('handSummary').hidden = true;
  el('note').value = '';
}
function lostHand() {
  if (!palm) return;
  if (cardRun.samples) cardRun.lost++;
  if (!palm.perfect) palm.reset();
}
el('handSummary').onclick = () => {
  if (!cardRun?.samples || !palm) return;
  const label = {
    light: '见光校准',
    dark: '遮光校准',
    steady: '半遮光接萤火',
    release: '回正放灯',
    home: '已完成',
  };
  const note = el('note');
  note.value =
    '偷月猫 0.9 · 掌心灯（MC1 串口记录，来源待确认）\n单轮最多 ' +
    cardRun.max +
    '/3 灯，最近一步：' +
    label[cardRun.phase] +
    '，断流 ' +
    cardRun.lost +
    ' 次。\n请另补充：实机或模拟、遮光手感、左右方向。';
  note.hidden = false;
  note.focus();
  note.select();
};
let palm = null,
  palmStart = 0;
function enterPalm() {
  if (palm) return leavePalm();
  newNote();
  palm = new LanternHand();
  palmStart = clock;
  clearKeys();
  drag = null;
  neutral = false;
  document.body.classList.add('palm');
  say('palm', '返回原局');
  say('name', 'WIO　/　掌心灯');
  say('story', '别让最后一盏灯熄灭。');
  say('guide', '用手掌和光感之间的距离，控制萤火的高度。倾斜开发板选方向，让它在金圈里停一会儿。');
  say('secret', '三盏灯，先左，再右，最后回到掌心。');
  say('best', '仅使用光线和倾斜读数。按键无法代替半遮光。');
}
function leavePalm() {
  if (ink) exitInk();
  document.body.classList.remove('lit');
  newNote();
  palm = null;
  document.body.classList.remove('palm');
  say('palm', '掌心灯 · Wio');
  if (!port) say('hardware', '空格遮光，方向键移动。也可以直接按住画面。');
  clearKeys();
  neutral = false;
  prev = '';
  window.lastGame = null;
  if (location.hash === '#palm')
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch {}
}
document.addEventListener('visibilitychange', () => {
  if (palm && document.hidden && !palm.perfect) palm.reset();
});
function onPalm(m) {
  if (shore || !palm || suspended || document.hidden) return;
  const state = palm.phase;
  if (ink) {
    sampleInk(m);
    return;
  }
  palm.sample(m);
  cardRun.samples++;
  cardRun.max = Math.max(cardRun.max, palm.stamps);
  cardRun.phase = palm.phase;
  el('handSummary').hidden = false;
  if (state !== palm.phase) {
    if (palm.phase === 'release') tone(836, 0.17);
    if (state === 'release') tone(1190, 0.32);
    if (palm.perfect) palmStart = clock;
    if (diag.palm.length < 120) diag.palm.push([diag.frames, palm.phase, palm.stamps, m.light]);
  }
}
function palmScene(T) {
  document.body.classList.toggle('lit', palm.perfect);
  const hand = palm,
    f = T - palmStart,
    live = !!device,
    done = hand.perfect;
  const light = live ? hand.shade : 0.5 + 0.28 * sin(f * 1.3),
    axis = live ? hand.axis : sin(f * 0.9);
  const x = 160 + axis * 91,
    y = 50 + light * 100;
  const ready = hand.phase === 'steady',
    p = hand.phase === 'release' ? 1 : hand.energy / 18;
  let hint = live ? hand.hint : port ? '等待开发板数据' : '连接 Wio Terminal 后，用手掌接萤火';
  say('status', hint);
  say(
    'best',
    live
      ? '已放灯 ' +
          hand.stamps +
          ' / 3　·　' +
          (ready ? '遮光 ' + round(light * 100) + '%　目标 30–70%' : '掌心灯仅用板载传感器')
      : '动作示意 · 仅真实串口输入可以点灯',
  );
  if (!port && !opening && !el('hardware').classList.contains('warn'))
    say('hardware', '用桌面 Chrome 连接运行 MC1 的 Wio Terminal。');
  ctx.drawImage(back[2], 0, 0);
  box(0, 0, 320, 240, '#080b2b8f');
  for (let j = 0; j < 20; j++) {
    const u = (j * 79 + sin(T + j) * 5) % 320,
      v = 164 - ((j * 24 + T * 5) % 145);
    glow(u, v, 7, '#88ffff4c');
    box(u, v, 1, 2, '#c3fff0');
  }
  for (let i = 0; i < 3; i++) {
    const u = [69, 251, 160][i],
      lit = i < hand.stamps;
    const v = lit ? 55 + 8 * sin(T + i) : 100;
    if (lit) {
      lantern(u, v, 0.89);
      glow(u, v, 27, '#ff9f415c');
      ripples(u, 197, T + i, '#ffb962');
    } else if (i === hand.stamps) {
      glow(u, v, 30, '#fbb46450');
      ring(u, v, 21, 1, '#ffde7f');
      if (p) ring(u, v, 25, p, '#94ffef');
      for (let s of [-1, 1]) line(u - 4, v + s * 19, u + 4, v + s * 19, '#ffcc74', 2);
    } else ring(u, v, 5, 1, '#ffeac958');
  }
  if (done) {
    const k = clamp(f / 1.2, 0, 1);
    moon(160, 139 - 67 * k, 10 + 19 * k, f);
    for (let j = 0; j < 28; j++)
      spark(160 + (42 + 2 * j) * k * cos(T + j), 73 + 42 * k * sin(T + j), 1, '#ffe196');
  } else {
    for (let j = 1; j < 11; j++) box(x + sin(2 * T + j * 0.4) * 6, y + j * 2, 1, 1, '#c3ffdd');
    glow(x, y, 34, '#7affd8b9');
    ell(x, y, 5, 5, '#fffbc0');
    for (let s of [-1, 1]) ell(x + s * 5, y - 4 + sin(T * 22) * 2, 3, 2, '#c5fffa');
  }
  const mid = 160 + 25 * axis;
  ripples(mid, 195, T, '#6cfbea');
  ell(mid, 193, 42, 7, '#261a32');
  cat(mid, 190, 0.95, T, done ? 'full' : p > 0.2 ? 'ready' : '', axis * 3, {
    paw: p,
    glance: -2,
    pitch: axis * 0.14,
  });
  for (let i = 0; i < 4; i++) {
    blossom(16 + 18 * i, 199 + 6 * sin(i + T), 1.1, T + i);
    blossom(305 - 18 * i, 199 + 6 * sin(i + T), 1, T + i);
  }
  cue(160, 21, live ? hint : '掌心灯 · 动作示意', '#ffedaf');
  if (ready) {
    box(57, 218, 206, 4, '#0a1129');
    box(120, 218, 80, 4, '#fbd27f');
    box(58 + 201 * light, 215, 3, 10, '#aaffef');
  }
}
el('palm').onclick = enterPalm;
el('againHand').onclick = () => {
  palm.reset();
  palmStart = clock;
};
