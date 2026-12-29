let bus,
  recordingBus,
  beat = -1;
let neutral = false,
  ac,
  muted = true,
  game = new Night(),
  auto = false,
  port,
  reader,
  device,
  lastSample = 0,
  opening = false;
function tone(hz, d, delay = 0) {
  if (muted || !ac) return;
  for (let k of [1, 2, 3]) {
    let o = ac.createOscillator(),
      gain = ac.createGain(),
      start = ac.currentTime + delay;
    o.frequency.value = hz * k;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.074 / (k * k), start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + d + 0.1 / k);
    o.connect(gain);
    gain.connect(bus);
    o.start(start);
    o.stop(start + d + 0.15);
  }
}
const labels = ['', '第一夜　/　姑苏屋脊', '第二夜　/　锦鲤渡月', '第三夜　/　守灯之森'];
const story = ['', '今晚，猫想吃一口月亮。', '倒影咬钩了。别急着提竿。', '这回，连影子也会飞。'];
const guide = [
  '',
  '按住空格和 →，纸鹤展翅就松开空格。等灯往左走，再遮光向右，喂猫吃月亮。',
  '船与月影反向漂。驶入金环，按住遮光，等白线滑进彩条就松手。捞齐三次，留意最后会游动的月影。',
  '遮光藏身，蓄满后保持倾斜、松开遮光就能跃过灯。前两盏闭眼也能走，最后一盏永远醒着。',
];
const title = {
  keep: '你藏了月亮，猫闻着味来了。',
  return: '月归天上，满城又亮了。',
  share: '你把一轮月，分成了万家灯。',
};
function message(g) {
  const { mode: m, n, x, t, cover } = g;
  if (m === 'bargain') return '← 保留铃铛，重走森林　·　→ 送一铃，越过这盏灯';
  if (g.waitRelease) return '先松开遮光，回正方向，再动手。';
  if (m === 'caught') return '露馅了！铃铛还在，重来这一夜。';
  if (m === 'clear')
    return n === 1 ? '猫说没有偷。那肚子怎么亮了？' : '水下那条鱼，把你送到了森林。';
  if (m === 'choice')
    return !g.unlocked
      ? '先松开遮光，回正方向。'
      : g.all
        ? '← 还月　　 遮光 · 分月　　 藏月 →'
        : '← 还给夜空　　　　 留给小猫 →';
  if (endings.includes(m))
    return auto ? '演示结束 · 点「自己玩」挑战三夜' : '三夜已过 · 可回到任一夜补铃';
  if (n === 1) {
    if (g.grace) return '纸鹤接住了！现在松开遮光。';
    if (g.toss) return '纸鹤借你一程，回到天上再出发。';
    if (x < 66 && !g.bells[0]) return '遮住光，带着月亮碰一下铃铛。';
    if (cover && g.gong && g.lamp > x && g.lamp - x < 66) return '鹤醒了！松开遮光，藏回天上。';
    if (!cover && g.gong)
      return g.y < 90 && canCross(g) ? '灯笼过去了，遮光向右！' : '藏好月亮，等灯笼往左走。';
    return g.gong ? '遮光向右，快送到猫嘴边。' : '先遮光，带月亮向右碰纸鹤。';
  }
  if (n === 2) {
    if (g.miss) return g.early ? '松早了，再等白线进入彩条。' : '鱼跑了！下次提早松开。';
    if (g.lure) return g.lastPerfect ? '正中金线！锦鲤送你一道星光。' : '捞到了！去找下一圈月影。';
    if (g.charge)
      return g.charge < g.sweet - 13
        ? '别松手，等白线进彩条。'
        : g.charge > g.sweet + 6
          ? '快松手！'
          : g.charge >= g.sweet - 6
            ? '金线！现在松！'
            : '进圈了，松手收线！';
    return (
      '月影 ' +
      (g.count + 1) +
      ' / 3　' +
      (Math.abs(g.target - x) < 10
        ? '对齐了，按住遮光。'
        : x < g.target
          ? '往右划，追上金环。'
          : '往左划，追上金环。')
    );
  }
  if (g.dash) return '影子替你挨了一照。';
  if (cover)
    return g.charge < 34
      ? '保持遮光，等弧线变金。'
      : !g.dir
        ? '保持遮光，再按住方向。'
        : '保持方向，松开遮光跃过去！';
  if (Math.abs(x - g.mark) < 8) return '踩中铃印！遮光蓄满，向右跃。';
  if (x > 187) return x < 220 ? '在发光的铃印处起跳，越过守灯猫。' : '继续往右，去见月亮。';
  return '遮光蓄满，保持右倾，只松开遮光。';
}
const keys = { ArrowLeft: false, ArrowRight: false, Space: false },
  map = { left: 'ArrowLeft', right: 'ArrowRight', cover: 'Space' };
function clearKeys() {
  for (const k in keys) keys[k] = false;
}
function start(demo = false) {
  drag = null;
  if (duel) {
    duel.finished = false;
    duel.runs[duel.turn] = contestant();
    if (duel.turn) el('code').value = game.code;
  }
  say('reset', duel ? '重跑本棒' : '从头来');
  neutral = false;
  let code = el('code');
  if (!/^\d{1,3}$/.test(code.value)) code.value = String(game.code);
  game = new Night(+code.value);
  code.value = String(game.code).padStart(3, '0');
  auto = demo;
  clearKeys();
  el('auto').textContent = demo ? '自己玩' : '看一遍';
}
function down(k) {
  if (mirror) {
    if (k === 'Space' && mirror.run.done) {
      restartMirror();
      return;
    }
    keys[k] = true;
    return;
  }
  if (relay) {
    if (relay.phase === 'won') {
      pauseStory(true);
      return;
    }
    keys[k] = true;
    return;
  }
  if (duel?.finished) return;
  if (auto || endings.includes(game.mode)) start();
  keys[k] = true;
}
for (const [id, k] of Object.entries(map)) {
  let b = el(id);
  b.onpointerdown = (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    down(k);
  };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => (keys[k] = false);
  b.oncontextmenu = (e) => e.preventDefault();
}
document.addEventListener('focusin', (e) => {
  if (e.target.matches('button'))
    e.target.dataset.tabFocus = e.target.matches(':focus-visible') ? '1' : '0';
});
document.addEventListener('click', (e) => {
  if (e.target.matches('button')) e.target.blur();
});
window.onkeydown = (e) => {
  if (e.target === el('inkLink') || e.target === el('note') || e.target === el('raceLink')) {
    if (e.code === 'Escape') e.target.blur();
    return;
  }
  if (e.code === 'KeyP' && !e.repeat && e.target !== el('code') && !e.metaKey && !e.ctrlKey) {
    suspendGame(!suspended);
    return;
  }
  if (suspended) {
    if (e.code === 'Escape') suspendGame(false);
    return;
  }
  if (shore) {
    if (e.code === 'Escape') closeShore();
    else if (e.code === 'KeyR' && !e.repeat) newShore();
    else if (e.code in keys && !e.target.matches('button:focus-visible,a')) {
      e.preventDefault();
      keys[e.code] = true;
    }
    return;
  }
  if (ink) {
    if (e.code === 'Escape') exitInk();
    if (e.code === 'KeyR') resetInk();
    if (e.code === 'Space' && !e.repeat && !e.target.matches('button')) {
      e.preventDefault();
      el('flyInk').click();
    }
    return;
  }
  if (palm) {
    if (e.code === 'Escape') leavePalm();
    if (e.code === 'KeyR') palm.reset();
    return;
  }
  if (mirror) {
    if (e.code === 'Escape') return leaveMirror();
    if (e.code === 'KeyR' && !e.repeat) return restartMirror();
  }
  if (relay) {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') return pauseStory(false);
    if (e.code === 'KeyR') return pauseStory(true);
    if (e.code === 'KeyA' || e.code === 'KeyL') {
      paws[e.code === 'KeyA' ? 'a' : 'l'] = true;
      return;
    }
  }
  if (
    e.code === 'Space' &&
    e.target?.matches?.('button:focus-visible') &&
    e.target.closest('footer,#finish,#replay') &&
    e.target.dataset.tabFocus === '1'
  )
    return;
  if (e.target === el('code')) {
    if (e.key === 'Enter') {
      start();
      el('code').blur();
    }
    return;
  }
  if (e.code in keys) {
    e.preventDefault();
    if (!e.repeat) down(e.code);
  }
  if (!relay && e.code === 'KeyR' && !e.repeat && !duel?.finished) start();
};
window.onkeyup = (e) => {
  if (e.code === 'KeyA' || e.code === 'KeyL') paws[e.code === 'KeyA' ? 'a' : 'l'] = false;
  if (e.code in keys) keys[e.code] = false;
};
window.onblur = () => {
  clearKeys();
  paws.a = paws.l = false;
  drag = null;
};
el('relay').onclick = () => pauseStory(!relay);
el('reset').onclick = el('set').onclick = () =>
  mirror ? restartMirror() : relay ? pauseStory(true) : start();
el('auto').onclick = () => start(!auto);
el('sound').onclick = () => {
  if (!ac) {
    ac = new AudioContext();
    bus = ac.createGain();
    bus.connect(ac.destination);
    const echo = ac.createDelay(),
      tail = ac.createGain();
    echo.delayTime.value = 0.29;
    tail.gain.value = 0.17;
    bus.connect(echo);
    echo.connect(tail);
    tail.connect(ac.destination);
  }
  muted = !muted;
  bus.gain.setTargetAtTime(muted ? 0 : 0.88, ac.currentTime, 0.025);
  if (!muted) {
    ac.resume();
    tone(523, 0.17);
  }
  say('sound', muted ? '开启音效' : '关闭音效');
};
function scoreMusic(g) {
  if (!ac || muted || !g.active || document.hidden) return;
  const b = Math.floor(clock * 2.8);
  if (beat === b) return;
  beat = b;
  const part = [
    [0],
    [0, 7, 12, 0, 16, 14, 12, 7, 9, 0, 12, 7, 4, 0, 2, 0],
    [12, 9, 7, 2, 0, 7, 9, 14, 16, 0, 14, 9, 7, 4, 2, 0],
    [2, 0, 9, 12, 0, 9, 7, 0, 4, 7, 9, 0, 7, 0, 2, 0],
  ];
  const n = part[g.n][b % 16],
    f = 196 * 2 ** (n / 12);
  function note(freq, dur, vol) {
    let o = ac.createOscillator(),
      gain = ac.createGain(),
      u = ac.currentTime;
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * 1.008, u);
    o.frequency.exponentialRampToValueAtTime(freq, u + 0.07);
    gain.gain.setValueAtTime(0.0001, u);
    gain.gain.exponentialRampToValueAtTime(vol, u + 0.028);
    gain.gain.exponentialRampToValueAtTime(0.0001, u + dur);
    o.connect(gain);
    gain.connect(bus);
    o.start(u);
    o.stop(u + dur + 0.01);
  }
  if (b % 4 === 0) note([98, 73.416, 82.407, 110][(b >> 2) % 4], 2.35, 0.058);
  if (n) {
    note(f, 1.55, 0.041);
    note(f * 2, 0.49, 0.011);
  }
}
let diag;
function initReport() {
  diag = {
    build: '0.9.0-rc.1',
    palm: [],
    mirror: [],
    relay: [],
    play: [],
    mixedInput: false,
    source: 'MC1 serial · unverified hardware',
    frames: 0,
    invalid: 0,
    gaps: 0,
    shades: 0,
    left: 0,
    right: 0,
    recentered: 0,
    range: [1024, -1],
    states: [0, 0, 0, 0],
    transitions: [],
  };
}
initReport();
function observe(m) {
  if (!m) {
    diag.invalid++;
    return;
  }
  if (!palm && (auto || drag || paws.a || paws.l || Object.values(keys).some(Boolean)))
    diag.mixedInput = true;
  diag.frames++;
  diag.states[m.state]++;
  diag.range = [Math.min(m.light, diag.range[0]), Math.max(m.light, diag.range[1])];
  if (device && !device.cover && m.cover) diag.shades++;
  if (device && device.axis !== m.axis) diag[['left', 'recentered', 'right'][m.axis + 1]]++;
  say(
    'checks',
    [
      ['遮光', diag.shades],
      ['左倾', diag.left],
      ['右倾', diag.right],
      ['回正', diag.recentered],
    ]
      .map(([k, n]) => (n ? '✓ ' : '○ ') + k)
      .join('　') + (diag.mixedInput ? '　混合输入' : ''),
  );
  const evt = [m.state, m.cover ? 1 : 0, m.axis];
  if (!device || device.state !== m.state || device.axis !== m.axis || device.cover !== m.cover) {
    if (diag.transitions.length < 600) diag.transitions.push([diag.frames, ...evt, m.light]);
  }
  el('report').hidden = false;
}
el('report').onclick = () => {
  const a = document.createElement('a'),
    url = URL.createObjectURL(
      new Blob([JSON.stringify(diag, null, 2)], { type: 'application/json' }),
    );
  a.download = 'mooncat-inputs.json';
  a.href = url;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
};
function say(id, text) {
  if (el(id).textContent !== text) el(id).textContent = text;
}
async function connect() {
  if (opening) return;
  if (port && reader) {
    await reader.cancel();
    return;
  }
  if (!navigator.serial) {
    say('hardware', '请使用支持 Web Serial 的桌面 Chrome。');
    return;
  }
  opening = true;
  try {
    port = await navigator.serial.requestPort({ filters: [{ usbVendorId: 0x2886 }] });
    await port.open({ baudRate: 115200 });
    say('device', '断开 Wio Terminal');
    say('hardware', '等待 MC1 数据。请运行随附的 Arduino 或 CircuitPython 程序。');
    reader = port.readable.getReader();
    opening = false;
    initReport();
    el('report').hidden = true;
    let s = '',
      decoder = new TextDecoder();
    while (true) {
      let { value, done } = await reader.read();
      if (done) break;
      s += decoder.decode(value, { stream: true });
      let lines = s.split('\n');
      s = lines.pop().slice(-80);
      for (let l of lines) {
        let m = readWio(l);
        observe(m);
        if (!m) continue;
        if (palm && device && performance.now() - lastSample > 260) lostHand();
        if (!device || m.state !== device.state) neutral = false;
        if (!m.cover && !m.axis) neutral = true;
        device = m;
        onPalm(m);
        lastSample = performance.now();
        el('meters').hidden = false;
        el('level').value = m.light;
        say(
          'reading',
          String(m.light).padStart(4, '0') +
            '  ' +
            (m.cover ? '遮光' : '见光') +
            '  ' +
            ['← 左倾', '· 回正', '右倾 →'][m.axis + 1],
        );
        el('hardware').classList.toggle('warn', m.state !== 1 || !neutral);
        say(
          'hardware',
          !neutral && [1, 2].includes(m.state)
            ? '松开遮光并回正，准备开始。'
            : [
                '先平放无遮挡按 B，再遮光并向右倾斜按 C。',
                '已校准 · 遮光或按 A，左右倾斜移动。',
                '光差小 · 用 A 代替遮光，倾斜移动。',
                '未读取到加速度计，请检查开发板。',
              ][m.state],
        );
      }
    }
  } catch (e) {
    say(
      'hardware',
      e.name === 'NotFoundError' ? '已取消选择。' : '连接失败，检查固件或关闭串口监视器。',
    );
  } finally {
    opening = false;
    if (palm) palm.reset();
    if (device && relay) resetGrip();
    device = null;
    neutral = false;
    el('meters').hidden = true;
    if (reader) {
      reader.releaseLock();
      reader = null;
      say('hardware', '设备已断开，可用键盘继续。');
    }
    if (port) await port.close().catch(() => {});
    port = null;
    say('device', '连接 Wio Terminal');
  }
}
el('device').onclick = connect;
let last = performance.now(),
  carry = 0,
  clock = 0,
  prev = '',
  input = [false, 0];
function frame(now) {
  let dt = clamp((now - last) / 1000, 0, 0.1);
  last = now;
  if (document.hidden) {
    requestAnimationFrame(frame);
    return;
  }

  if (device && now - lastSample > 260) {
    if (relay) resetGrip();
    device = null;
    neutral = false;
    el('meters').hidden = true;
    lostHand();
    diag.gaps++;
    say('hardware', '数据中断，已释放输入。');
  }
  if (suspended) {
    requestAnimationFrame(frame);
    return;
  }
  clock += dt;
  carry += dt;
  if (palm) {
    carry = 0;
    if (shore) playShore(dt);
    else if (ink) inkScene(clock);
    else palmScene(clock);
    requestAnimationFrame(frame);
    return;
  }
  const pad = neutral && device && [1, 2].includes(device.state) ? device : null;
  if (mirror) {
    while (carry >= 1 / 60) {
      mirrorTick(mirror, !!(drag || keys.Space || pad?.cover), pad);
      carry -= 1 / 60;
    }
    renderMirror(mirror, pad);
    requestAnimationFrame(frame);
    return;
  }
  if (relay) {
    while (carry >= 1 / 60) {
      const held = pawInput(pad);
      if (relayNeutral) {
        if (!held && !pad?.axis && !pad?.cover) relayNeutral = false;
      } else {
        if (device && (drag || paws.a || paws.l || Object.values(keys).some(Boolean)))
          diag.mixedInput = true;
        let phase = relay.phase;
        relay.tick(held);
        if (device && phase !== relay.phase && diag.relay.length < 150)
          diag.relay.push([
            diag.frames,
            relay.phase,
            relay.side,
            relay.passes,
            relay.misses,
            !!relay.high,
          ]);
      }
      carry -= 1 / 60;
    }
    relayPanel(relay, pad);
    drawRelay(relay, clock);
    requestAnimationFrame(frame);
    return;
  }
  const g = game;
  while (carry >= 1 / 60) {
    input = auto
      ? g.guide()
      : touchMove(g) || [
          !!(keys.Space || pad?.cover),
          +keys.ArrowRight - keys.ArrowLeft || pad?.axis || 0,
        ];
    if (device && (auto || drag || Object.values(keys).some(Boolean))) diag.mixedInput = true;
    const modeBefore = g.mode;
    g.tick(...input);
    if (modeBefore !== g.mode) drag = null;
    recordRun(g);
    if (device && diag.play.length < 150) {
      const event = [
        g.code,
        g.n,
        g.mode,
        g.fails,
        g.bells.filter(Boolean).length,
        g.count,
        !!g.gong,
      ];
      if (JSON.stringify(event) !== JSON.stringify(diag.play.at(-1)?.slice(1)))
        diag.play.push([diag.frames, ...event]);
    }
    carry -= 1 / 60;
  }
  const m = g.mode,
    end = endings.includes(m),
    choice = m === 'choice';
  if (prev !== m || g !== window.lastGame) {
    let key = 'mooncat-night-v3-' + g.code,
      best = null;
    try {
      best = JSON.parse(localStorage.getItem(key));
      const bells = g.bells.filter(Boolean).length;
      if (
        end &&
        !auto &&
        !duel &&
        !g.retry &&
        (!best ||
          bells > best[0] ||
          (bells === best[0] && (g.fails < best[1] || (g.fails === best[1] && g.total < best[2]))))
      ) {
        best = [bells, g.fails, g.total];
        localStorage.setItem(key, JSON.stringify(best));
      }
    } catch {}
    say(
      'best',
      g.retry
        ? '补铃模式 · 保留本局铃铛，不覆盖纪录'
        : best
          ? '同码最佳　' +
            best[0] +
            ' 铃 · 失手 ' +
            best[1] +
            ' 次 · ' +
            (best[2] / 60).toFixed(2) +
            ' 秒'
          : '双人追影 · 同机轮流玩，追上一棒的红猫影。',
    );
    prev = m;
    window.lastGame = g;
  }
  if (document.body.dataset.scene !== String(g.n)) document.body.dataset.scene = g.n;
  say('name', labels[g.n]);
  say('story', title[m] || (choice ? '这一夜，由你作主。' : story[g.n]));
  say(
    'guide',
    choice
      ? '先松开所有键，等守灯猫闭眼。左右各有一种结局。三铃齐鸣时，遮光还有另一种选择。'
      : end
        ? '可以从任一夜继续补铃。也可从头再来，和朋友用相同的三位码轮流挑战。'
        : g.n === 1 && matchMedia('(pointer:coarse)').matches && !pad
          ? '同时按住遮光和右倾，纸鹤展开时松开遮光。等灯往左走，再遮光向右。'
          : g.n === 1 && pad
            ? '遮住背面光感，向右倾。纸鹤展翅时移开手，等灯往左走，再遮光向右。'
            : guide[g.n],
  );
  let secret = [
    '',
    '想多拿一铃？先去左边，再向右。',
    '三次里有两次在金色区松手，水铃就会响。',
    '最后一次，从铃印跃过守灯猫。',
  ];
  say(
    'secret',
    g.all
      ? '三铃齐鸣 · 第三种选择已解锁'
      : end || choice
        ? '有些夜色，得换条路才能看见。'
        : g.bells[g.n - 1]
          ? '这夜的铃铛已经到手。'
          : secret[g.n],
  );
  el('replay').classList.toggle('show', end && !auto);
  Array.from(el('bells').children).forEach((e, i) => e.classList.toggle('lit', g.bells[i]));
  say(
    'cover',
    choice && g.all ? '分月' : g.n === 2 ? '按住 · 松手提竿' : g.n === 3 ? '按住蓄力' : '按住遮光',
  );
  say('status', (auto && !end ? '演示 · ' : '') + message(g));
  say('score', '失手 ' + g.fails + ' 次　' + (g.total / 60).toFixed(1) + ' s');
  for (let id in map)
    el(id).classList.toggle(
      'on',
      id === 'cover' ? input[0] : input[1] === (id === 'left' ? -1 : 1),
    );
  renderContest(g);
  say('mirror', end ? '闯入镜河' : '镜河追月');
  if (g.mode === 'bargain') {
    say('story', '它也想要一枚铃。');
    say(
      'guide',
      '留铃可以重试这一夜。送掉一枚旧铃就能越过这盏灯，但会错过三铃结局，也会影响排名。',
    );
    say('secret', '一局只能借路一次。');
  }
  if (!choice && !end && g.mode === 'play' && !pad && !auto) {
    say(
      'guide',
      [
        '',
        '按住月亮向右滚，纸鹤展翅就松手。等绿箭头亮起，再按住送到猫嘴边。',
        '按住金环划船，白线进入金色区时松手。第三轮月影会游动。',
        '按住猫右边蓄力，等弧线变金、落点变绿再松手。跳两次后，按住铃印试试。',
      ][g.n],
    );
  }
  say('left', choice ? '← 还月' : m === 'bargain' ? '← 留铃重来' : '← 左倾');
  say('right', choice ? '藏月 →' : m === 'bargain' ? '送铃借路 →' : '右倾 →');
  if ((choice && !g.all) || m === 'bargain') say('cover', '松手后选方向');
  if (
    !device &&
    !port &&
    !opening &&
    !el('hardware').classList.contains('warn') &&
    el('hardware').textContent.startsWith('空格')
  )
    say('hardware', '空格遮光，方向键移动。也可以直接按住画面。');
  say('relay', duel?.turn && duel.finished ? '一起接月' : '双猫接月');
  el('cover').classList.toggle(
    'call',
    !!g.grace || (g.n === 2 && abs(g.sweet - g.charge) <= 13) || (g.n === 3 && g.charge >= 34),
  );
  if (g.grace && g.mode === 'play') say('cover', '松手 · 藏月');
  if (g.n === 3 && g.charge >= 34) say('cover', '保持方向 · 松手');
  if (!duel) {
    const item = ['兔', '鲤', '爪'];
    if (g.mode === 'clear' || choice || end) {
      say(
        'secret',
        '奇遇印　' +
          item.map((v, i) => (g.tales[i] ? v : '〇')).join('　') +
          '　·　' +
          g.tales.filter(Boolean).length +
          ' / 3',
      );
      if (g.mode === 'clear')
        say(
          'status',
          g.n === 1
            ? g.tales[0]
              ? '月亮里跑出了一只兔子。'
              : '下次，趁纸鹤刚展翅就松手。'
            : g.tales[1]
              ? '钓起一尾鱼，整条河跟着上了天。'
              : '试试两次金色提竿，看看水里藏着什么。',
        );
      if (end && g.tales.every(Boolean) && g.age > 2.8) say('story', '原来它一直在等月兔回家。');
      if (!end && g.mode === 'play' && g.n === 1 && !g.tales[0] && !g.bells[0])
        say('secret', '先往左，找一枚铃。松手够快，还能碰见藏在月亮里的小家伙。');
      if (g.mode === 'clear')
        say(
          'guide',
          g.n === 1
            ? '它吃了一口月亮，掉进水里的那一半却自己游走了。'
            : '猫循着岸边的萤火走进林子，远处也有一双眼睛，正等着它。',
        );
    }
  }
  scoreMusic(g);
  paint(g, clock);
  trail(g);
  cues(g, clock, pad);
  requestAnimationFrame(frame);
}
for (let b of el('replay').children)
  b.onclick = () => {
    clearKeys();
    game.chapter(+b.dataset.ch);
    game.retry = true;
    prev = '';
    neutral = false;
  };
start();
const letter = MirrorRun.decode(location.hash.slice(1));
if (location.hash === '#pocket') openShore();
else if (location.hash === '#ink' || decodeInk(location.hash)) enterInk(decodeInk(location.hash));
else if (location.hash === '#palm') enterPalm();
else if (letter) newMirror(letter.code, letter);
else if (/^#river-\d{3}$/.test(location.hash)) newMirror(Number(location.hash.slice(-3)));
requestAnimationFrame(frame);
