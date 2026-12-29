let mirror = null,
  mirrorArt = null,
  suspended = false;
function newMirror(code, ghost = null) {
  const key = 'mooncat-mirror-v1-' + code;
  let personal = null;
  try {
    personal = MirrorRun.decode(localStorage.getItem(key));
  } catch {}
  if (personal?.code !== code) personal = null;
  mirrorArt ??= mirrorSet();
  mirror = {
    run: new MirrorRun(code),
    ghost: ghost || personal,
    personal,
    friend: !!ghost,
    key,
    sets: mirrorArt,
    collected: [],
    out: 0,
    wait: !!device?.cover,
  };
  document.body.classList.add('mirror');
  document.body.dataset.scene = '5';
  drag = null;
  clearKeys();
  say('mirror', '返回三夜');
  say('reset', '重游镜河');
  say('card', '保存月帖');
  el('card').hidden = true;
  el('shareRace').hidden = el('raceLink').hidden = true;
  el('raceLink').value = '';
  say('shareRace', '寄出猫影');
  say('name', '镜河　/　' + String(code).padStart(3, '0'));
  say('story', ghost ? '有人把猫影寄给了你。' : '天上一座城，水下一座城。');
  if (!port) say('hardware', '空格或按住画面潜水。松开，纸鹤会接住你。');
}
function leaveMirror() {
  mirror = null;
  document.body.classList.remove('mirror');
  clearKeys();
  drag = null;
  prev = '';
  el('shareRace').hidden = el('raceLink').hidden = el('card').hidden = true;
  say('reset', '从头来');
  say('mirror', '镜河追月');
  if (!port) say('hardware', '空格遮光，方向键移动。也可以直接按住画面。');
  if (/^#(mr1-|river-)/.test(location.hash)) {
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch {}
  }
}
function restartMirror() {
  const { run, friend, ghost } = mirror;
  newMirror(run.code, friend ? ghost : null);
}
function mirrorTick(m, held, pad) {
  const r = m.run;
  if (m !== mirror) return;
  if (m.wait) {
    if (!held && !pad?.cover) m.wait = false;
    return;
  }
  if (r.done) {
    m.out++;
    if (m.out >= 96 && pad && !held) m.armed = true;
    if (m.armed && pad?.cover) {
      restartMirror();
      mirror.wait = false;
    }
    return;
  }
  const previous = r.next,
    old = r.level,
    lastHeld = r.held;
  r.tick(held);
  if (!r.frame) return;
  if (lastHeld !== held) tone(held ? 184 : 392, 0.095);
  if (old < 0 !== r.level < 0) tone(held ? 270 : 590, 0.11);
  if (r.next !== previous) {
    const hit = !!r.last.reward;
    m.collected.push(hit);
    if (hit) {
      tone(r.last.bank ? 740 : 990, 0.18);
      tone(1318, 0.08, 0.06);
    } else tone(130, 0.19);
  }
  if (device) {
    if (drag || keys.Space) diag.mixedInput = true;
    if ((r.next !== previous || lastHeld !== held) && diag.mirror.length < 200)
      diag.mirror.push([diag.frames, r.code, r.frame, held, r.hits, r.score]);
  }
  if (r.done) {
    m.newBest = !m.personal || r.score > m.personal.score;
    if (m.newBest)
      try {
        localStorage.setItem(m.key, r.encode());
      } catch {
        m.noSave = true;
      }
    say('story', r.ending + ' · ' + r.score + ' 分');
    if (r.hits >= 12) tone(1108, 0.45);
  }
}
function renderMirror(m, pad) {
  const r = m.run,
    ev = r.events[r.next],
    ready = !r.frame,
    done = r.done;
  const verb = pad ? '遮光' : '按住';
  let instruction = ev?.bank === 1 ? verb + '潜入水下' : ev?.bank === -1 ? '松手飞回夜空' : '';
  if (ev?.bank === 0) {
    const rest = ev.frame - r.frame;
    instruction =
      rest > 36
        ? '等青月靠近，再穿水'
        : rest > 18
          ? r.held
            ? '准备松手'
            : '准备' + verb
          : rest >= 0
            ? r.held === r.cueDown
              ? '穿过水面'
              : r.cueDown
                ? '现在' + verb + '！'
                : '现在松手！'
            : '穿过水面';
  }
  const ghost = m.ghost;
  say(
    'guide',
    done
      ? r.hits === 15
        ? '满月了。把你的路线寄给朋友，让他追着你的影子走一遍。'
        : '再来一次，追着猫影练习。接到十二枚月亮，就能骑上大锦鲤。'
      : verb + '就潜入水下，松手飞回天上。金月看位置，青月要在它经过时穿过水面。',
  );
  say(
    'status',
    m.wait
      ? '先松手，再出发'
      : ready
        ? verb + '，去水里偷第一枚月亮'
        : done
          ? r.hits === 15
            ? '十五枚月，一枚也没有落下。'
            : r.hits >= 12
              ? '锦鲤来接你了！'
              : '接住十二枚，唤醒河底的大锦鲤'
          : instruction,
  );
  say(
    'secret',
    done
      ? '拾月 ' +
          r.hits +
          ' / 15　·　最长连击 ' +
          r.best +
          '　·　' +
          (m.noSave ? '未保存' : m.newBest ? '新纪录' : '再试一次')
      : '同一河段连续拾月，得分更高。青月双倍。',
  );
  say('cover', done ? '再游一次' : r.held ? '松手 · 飞天' : verb + ' · 潜水');
  el('cover').classList.toggle('on', r.held && !done);
  el('cover').classList.toggle('call', !done && ev?.bank === 0 && ev.frame - r.frame <= 18);
  say(
    'best',
    done
      ? '挑战链接只记录河道编号和按放时机。'
      : ghost
        ? (m.friend ? '朋友猫影' : '最佳猫影') +
          '　' +
          ghost.score +
          ' 分' +
          (r.frame
            ? '　·　' +
              (r.score === ghost.points[r.frame]
                ? '并肩'
                : (r.score > ghost.points[r.frame] ? '领先 ' : '落后 ') +
                  abs(r.score - ghost.points[r.frame]) +
                  ' 分')
            : '')
        : '约 20 秒一局。结束后可以把猫影寄给朋友。',
  );
  el('card').hidden = el('shareRace').hidden = !done || m.out < 96;
  mirrorDraw(m, clock);
}
function riverCard() {
  const m = mirror,
    r = m.run;
  if (!r.done || m.out < 96) return;
  const paper = document.createElement('canvas');
  paper.width = 960;
  paper.height = 990;
  const a = paper.getContext('2d');
  a.imageSmoothingEnabled = false;
  a.drawImage(canvas, 0, 0, 960, 720);
  a.fillStyle = '#10132c';
  a.fillRect(0, 720, 960, 270);
  a.font = 'bold 42px "Songti SC",serif';
  a.fillStyle = '#ffe2a2';
  a.fillText('偷月猫   /   镜河追月', 48, 794);
  a.textAlign = 'right';
  a.font = '30px monospace';
  a.fillText('No. ' + String(r.code).padStart(3, '0'), 904, 790);
  a.textAlign = 'left';
  a.font = '24px sans-serif';
  a.fillStyle = '#addfdf';
  a.fillText('这十五枚月亮，换你来偷。', 48, 850);
  a.fillStyle = '#464b67';
  a.fillRect(55, 921, 849, 2);
  r.events.forEach((ev, i) => {
    a.fillStyle = m.collected[i] ? (ev.bank ? '#ffd388' : '#7dfdef') : '#614461';
    a.beginPath();
    a.arc(61 + i * 60, 921 + ev.bank * 24, 12, 0, Math.PI * 2);
    a.fill();
  });
  const link = document.createElement('a');
  link.download = 'mooncat-mirror-' + r.code + '.png';
  link.href = paper.toDataURL();
  link.click();
}
el('mirror').onclick = () => (mirror ? leaveMirror() : newMirror(game.code));
el('shareRace').onclick = async () => {
  if (!mirror?.run.done) return;
  const url = 'https://xiangnuans.github.io/mooncat/?v=09rc1',
    input = el('raceLink');
  const fragment = mirror.run.encode();
  input.value = url + '#' + fragment;
  input.hidden = false;
  input.select();
  try {
    await navigator.clipboard.writeText(input.value);
    say('shareRace', '挑战链接已复制');
  } catch {
    say('shareRace', '请手动复制下方内容');
  }
};
function suspendGame(on) {
  suspended = on;
  shoreTouch = null;
  if (on && palm && !palm.perfect) palm.reset();
  clearKeys();
  drag = null;
  paws.a = paws.l = false;
  if (device) neutral = false;
  el('stop').hidden = !on;
  el('stop').inert = !on;
  el('pause').setAttribute('aria-pressed', String(on));
  document.querySelector('main').inert = on;
  if (on) el('resume').focus();
}
el('pause').onclick = () => suspendGame(true);
el('resume').onclick = () => suspendGame(false);
document.addEventListener('visibilitychange', () => {
  if (
    document.hidden &&
    (shore || !auto) &&
    (shore ||
      (mirror
        ? mirror.run.frame && !mirror.run.done
        : relay
          ? relay.phase !== 'ready' && relay.phase !== 'won'
          : game.active && !endings.includes(game.mode)))
  )
    suspendGame(true);
});
