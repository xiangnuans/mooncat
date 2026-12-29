// Mirror River. One bit per simulation tick is enough to replay a race.
// The race carries just a three-digit course and shade timing. No device readings.
class MirrorRun {
  constructor(code) {
    this.code = code;
    this.frame = 0;
    this.level = -1;
    this.held = false;
    this.run = 0;
    this.events = [];
    this.next = 0;
    this.hits = 0;
    this.chain = 0;
    this.best = 0;
    this.score = 0;
    this.ripples = [];
    this.moves = [];
    this.wake = [];
    this.last = null;
    let t = 0,
      seed = code + 137;
    // The opening teaches both shores before introducing the moving waterline.
    for (let i = 0; i < 15; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      t += i < 5 ? 94 : i < 10 ? 76 : 62;
      // Each course changes the beat in three pairs, keeping the total duration fixed.
      if (i === 6 || i === 8 || i === 10) t += (Math.floor(code / 10 ** ((10 - i) / 2)) % 10) - 5;
      if (i === 7 || i === 9 || i === 11) t -= (Math.floor(code / 10 ** ((11 - i) / 2)) % 10) - 5;
      let bank = i < 4 ? [1, -1, 1, -1][i] : [5, 9, 12, 14].includes(i) ? 0 : seed >>> 31 ? 1 : -1;
      if (i >= 4 && bank && this.events[i - 1]?.bank === bank && this.events[i - 2]?.bank === bank)
        bank = -bank;
      this.events.push({ frame: t, bank });
    }
    this.limit = t + 20;
  }
  get y() {
    return 120 + 44 * Math.sin((this.level * Math.PI) / 2);
  }
  get done() {
    return this.frame === this.limit;
  }
  get act() {
    return Math.min(2, Math.floor(this.next / 5));
  }
  get ending() {
    return this.hits === 15
      ? '双城同月'
      : this.hits >= 12
        ? '鲤跃天门'
        : this.hits >= 8
          ? '千灯照水'
          : '萤火引路';
  }
  tick(down) {
    down = !!down;
    if (this.done || (!this.frame && !down)) return;
    if (this.held !== down) {
      this.held = down;
      this.moves.push(this.frame);
    }
    this.frame++;
    const old = this.level;
    this.level = Math.min(1, Math.max(-1, old + (down ? 1 : -1) / 10));
    if (old < 0 !== this.level < 0) {
      this.ripples.push(this.frame);
      this.crossedAt = this.frame;
    }
    this.ripples = this.ripples.filter((n) => this.frame - n < 30);
    this.wake.push(this.y);
    if (this.wake.length > 22) this.wake.shift();
    const ev = this.events[this.next];
    if (!ev) return;
    const dt = this.frame - ev.frame;

    if (!ev.bank && dt === -18) this.cueDown = this.level < 0;
    // Bank moons are forgiving. A water moon needs an actual crossing.
    const inGate =
      ev.bank === 0 ? old < 0 !== this.level < 0 : Math.abs(this.y - 120 - 44 * ev.bank) < 20;
    if (dt >= -11 && dt <= 11 && inGate) {
      this.hits++;
      this.chain++;
      this.best = Math.max(this.best, this.chain);
      const reward = (ev.bank === 0 ? 2 : 1) * (100 + 10 * Math.min(9, this.chain - 1));
      this.score += reward;
      this.last = { frame: this.frame, bank: ev.bank, reward };
      this.next++;
    } else if (dt > 11) {
      this.chain = 0;
      this.last = {
        frame: this.frame,
        bank: ev.bank,
        reward: 0,
        miss: ev.bank
          ? ev.bank === 1
            ? '要潜水'
            : '要飞天'
          : this.crossedAt > ev.frame - 48
            ? '穿水早了'
            : '慢了一步',
      };
      this.next++;
    }
  }
  encode() {
    if (!this.done) return null;
    const bytes = new Uint8Array(Math.ceil(this.limit / 8));
    for (const i of this.moves) bytes[i >> 3] |= 1 << (i & 7);
    return (
      'mr1-' +
      String(this.code).padStart(3, '0') +
      '-' +
      btoa(String.fromCharCode(...bytes))
        .replaceAll('+', '-')
        .replaceAll('/', '_')
        .replace(/=+$/, '')
    );
  }
  static decode(payload) {
    if (typeof payload !== 'string' || payload.length > 240) return null;
    const parts = /^mr1-(\d{3})-([A-Za-z0-9_-]+)$/.exec(payload);
    if (!parts) return null;
    const g = new MirrorRun(+parts[1]);
    let bytes;
    try {
      bytes = atob(parts[2].replaceAll('-', '+').replaceAll('_', '/'));
    } catch {
      return null;
    }
    if (bytes.length !== Math.ceil(g.limit / 8) || !(bytes.charCodeAt(0) & 1)) return null;
    const path = [g.y],
      points = [0];
    let pressed = false;
    for (let i = 0; i < g.limit; i++) {
      if (bytes.charCodeAt(i >> 3) & (1 << (i & 7))) pressed = !pressed;
      g.tick(pressed);
      path.push(g.y);
      points.push(g.score);
    }
    if (g.encode() !== payload) return null;
    return { code: g.code, score: g.score, hits: g.hits, path, points };
  }
}
if (typeof module !== 'undefined') module.exports = { MirrorRun };
