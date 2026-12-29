// The lantern relay is a self-contained encore. A side is -1 (left) or +1 (right).
// A fresh touch is required each time. Catching by holding both controls is impossible.
class Relay {
  constructor(code, ribbons = 0) {
    this.code = code;
    this.ribbons = ribbons;
    this.passes = 0;
    this.misses = 0;
    this.clean = 0;
    this.side = -1;
    this.phase = 'ready';
    this.age = 0;
    this.shot = 0;
    this.history = [];
    this.last = 0;
    this.time = 0;
    this.timing = '';
    this.trail = [];
    this.bloom = -100;
  }
  get len() {
    return this.high ? 118 : 86;
  }
  get start() {
    return this.len - (this.high ? 25 : 19);
  }
  get end() {
    return this.len + 9;
  }
  get home() {
    return 160 + 90 * this.side;
  }
  get pos() {
    if (this.phase === 'won') {
      const p = Math.min(1, this.age / 72);
      return [this.home + (160 - this.home) * p, 150 - 76 * p - 35 * Math.sin(Math.PI * p)];
    }
    if (this.phase === 'splash') return [this.home, Math.min(196, 166 + this.age * 2)];
    if (this.phase !== 'fly') return [this.home, 148 + 2 * Math.sin(this.time / 13)];
    const t = this.age / this.len;
    return [160 + this.side * 90 * (2 * t - 1), 148 - (this.high ? 112 : 69) * 4 * t * (1 - t)];
  }
  set(phase) {
    this.phase = phase;
    this.age = 0;
  }
  tick(held) {
    if (this.phase === 'won') {
      this.last = 0;
      this.age++;
      return;
    }
    this.time++;
    this.age++;
    const push = held !== 0 && held !== this.last;
    this.last = held;
    if (this.phase === 'splash') {
      if (this.age >= 48) {
        this.set('ready');
        this.trail = [];
      }
      return;
    }
    if (this.phase === 'ready') {
      if (push && held === this.side) {
        this.set('hold');
        this.timing = '';
        tone(392, 0.12);
      }
      return;
    }
    if (this.phase === 'hold') {
      if (held === this.side) return;
      this.high = this.age >= 28;
      if (this.history.length === 12) this.history.shift();
      this.history.push(this.high ? '高' : '低');
      this.side = -this.side;
      this.trail = [];
      this.set('fly');
      tone(this.high ? 710 : 510, 0.22);
      return;
    }
    this.trail.push(this.pos);
    if (this.trail.length > 22) this.trail.shift();
    if (this.age === this.start) tone(890, 0.08);
    if (push && held === this.side && this.age <= this.end) {
      if (this.age < this.start) {
        this.timing = '早';
        return;
      }
      this.passes++;
      this.bloom = this.time;
      this.timing = '';
      if (Math.abs(this.age - this.len) <= 6) this.clean++;
      this.set(this.passes === 5 ? 'won' : 'hold');
      tone(610 + this.passes * 57, 0.24);
      tone(1150, 0.15, 0.07);
    } else if (this.age > this.end) {
      this.misses++;
      this.timing = this.timing || '晚';
      this.set('splash');
      tone(140, 0.26);
    }
  }
}
if (typeof module !== 'undefined') module.exports = { Relay };
let relay = null,
  relayNeutral = false,
  relayBase = null;
const paws = { a: false, l: false };
function resetGrip() {
  relayNeutral = true;
  if (relay.phase === 'hold') {
    relay.set('ready');
    relay.last = 0;
  }
}
function pawInput(pad) {
  if (drag) return drag.x < 160 ? -1 : 1;
  const left = paws.a || keys.ArrowLeft,
    right = paws.l || keys.ArrowRight;
  if (left || right) return left === right ? relay.last : left ? -1 : 1;
  if (pad?.cover) return pad.axis || relay.last;
  return keys.Space ? relay.side : 0;
}
function pauseStory(on) {
  drag = null;
  clearKeys();
  paws.a = paws.l = false;
  relayNeutral = true;
  if (on) {
    if (!relay && !port) el('hardware').textContent = '两人各守一边，也可以单人按住中央键接抛。';
    relay = new Relay(
      game.code,
      duel?.finished && duel.turn ? duel.runs.reduce((n, r) => n + r.score[0], 0) : 0,
    );
    relayBase = cache(waterTown);
  } else {
    if (!port) el('hardware').textContent = '空格遮光，方向键移动。也可以直接按住画面。';
    relay = null;
    relayBase = null;
    neutral = false;
    prev = '';
    if (device && !device.axis && !device.cover) neutral = true;
  }
  document.body.classList.toggle('encore', on);
  say('relay', on ? '返回三夜' : '双猫接月');
  for (const id of ['auto', 'duel', 'set', 'code'])
    el(id).disabled = on || (!!duel && id !== 'duel');
  el('reset').disabled = !on && !!duel?.finished;
  say('reset', on ? '重开接月' : duel ? '重跑本棒' : '从头来');
  say('left', on ? 'A　朱砂猫' : '← 左倾');
  say('right', on ? '青瓷猫　L' : '右倾 →');
  if (!on) {
    el('card').hidden = true;
    el('match').hidden = !duel;
    el('handoff').hidden = !duel?.finished;
  }
}
function relayPanel(r, pad) {
  const cat = r.side < 0 ? '朱砂猫' : '青瓷猫',
    key = pad ? (r.side < 0 ? '左倾遮光' : '右倾遮光') : r.side < 0 ? '按 A' : '按 L';
  const won = r.phase === 'won',
    can = r.phase === 'fly' && r.age >= r.start;
  document.body.dataset.scene = '4';
  say('name', '番外　/　双猫接月');
  say('story', won ? '你们把月亮抛成了星河。' : '这轮月，要两只猫来接。');
  say(
    'guide',
    won
      ? '保存月帖，看看你们画出的弧线。再来一次，试试五次全都正中。'
      : pad
        ? '向亮起的猫倾斜并遮光。移开手抛月，换边，等光环变金再遮光。'
        : '左边按 A，右边按 L。松手把月抛给伙伴，等对岸的光环变金再按住接月。也可以一个人玩。',
  );
  say(
    'status',
    relayNeutral
      ? '松开按键，回正后开始'
      : won
        ? '五灯齐明 · 合作完成'
        : r.phase === 'splash'
          ? (r.timing === '早' ? '早了，松开再接。' : '差一点，月亮掉进了河里。') + ' 灯还在。'
          : r.phase === 'hold'
            ? r.age >= 28
              ? '松手抛高月，给对岸多一点时间'
              : '松手低抛 · 再按一会儿就能高抛'
            : r.phase === 'ready'
              ? cat + ' 先来，' + key + '，再松手'
              : can && r.last !== r.side
                ? cat + '，现在' + key + '！'
                : r.timing === '早'
                  ? '先松开，金环亮了再按'
                  : cat + ' 准备，等金环亮',
  );
  say('secret', '已点亮 ' + r.passes + ' / 5　·　正中 ' + r.clean + '　·　落水 ' + r.misses);
  say('cover', won ? '再来一局' : '单人 · 接抛');
  say('best', won ? '这一局的弧线，画在你们的月帖上。' : '轻点低抛，长按高抛。落水从对岸继续。');
  for (const id of ['left', 'right', 'cover'])
    el(id).classList.toggle(
      'on',
      id === 'left' ? r.last < 0 : id === 'right' ? r.last > 0 : keys.Space,
    );
  el('cover').classList.toggle('call', can);
  el('card').hidden = !won || r.age < 75;
}
function relayCard() {
  const out = document.createElement('canvas');
  out.width = 960;
  out.height = 965;
  const c = out.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.drawImage(canvas, 0, 0, 960, 720);
  c.fillStyle = '#10162a';
  c.fillRect(0, 720, 960, 245);
  c.fillStyle = '#ffe2aa';
  c.font = 'bold 44px "Songti SC",serif';
  c.fillText('两只猫，把一轮月亮抛成了星河。', 44, 796);
  c.fillStyle = '#a3e6d7';
  c.font = '25px sans-serif';
  c.fillText(
    '双猫接月    /    五灯齐明       正中 ' + relay.clean + ' 次      落水 ' + relay.misses + ' 次',
    45,
    852,
  );
  const path = relay.history.slice(-12);
  path.forEach((h, i) => {
    c.beginPath();
    c.moveTo(46 + i * 70, 927);
    c.quadraticCurveTo(80 + i * 70, h === '高' ? 834 : 885, 114 + i * 70, 927);
    c.strokeStyle = i % 2 ? '#6adecb' : '#fc9970';
    c.lineWidth = 4;
    c.stroke();
  });
  const a = document.createElement('a');
  a.download = 'mooncat-relay.png';
  a.href = out.toDataURL();
  a.click();
}
