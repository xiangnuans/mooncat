const floorY = (x) => 182 + 12 * Math.sin((Math.PI * x) / 305) - 5 * Math.exp(-x / 12);
const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
const endings = ['keep', 'return', 'share'];
class Night {
  constructor(code = 314) {
    this.code = code;
    this.total = 0;
    this.fails = 0;
    this.bells = [false, false, false];
    this.splits = [];
    this.waitRelease = false;
    this.retry = false;
    this.spent = false;
    this.tales = [false, false, false];
    this.chapter(1);
  }
  chapter(n) {
    this.n = n;
    this.t = 0;
    this.age = 0;
    this.x = n === 1 ? 85 : n === 2 ? 45 : 29;
    this.y = 63;
    this.v = this.dy = 0;
    this.count = this.charge = 0;
    this.cover = false;
    this.mode = 'play';
    this.fx = [];
    this.active = false;
    this.phase = ((this.code % 7) - 3) * 0.085;
    this.perfect = 0;
    this.gong = false;
    this.dash = 0;
    this.unlocked = false;
    this.toss = 0;
    this.chime = -99;
    this.bird = -99;
    this.grace = 0;
    this.tick0 = this.total;
    this.miss = 0;
    this.lure = 0;
    this.spin = 0;
    this.face = 1;
    this.flick = 0;
    this.ward = false;
    this.pounce = 0;
    this.footfall = 0;
    this.splash = 0;
    this.rabbit = 0;
    this.lastPerfect = false;
  }
  get lamp() {
    return 156 + 46 * Math.sin(1.65 * this.t + this.phase);
  }
  get target() {
    return (
      [99, 224, 160][Math.min(2, this.count)] +
      ((this.code % 9) - 4) * 1.65 +
      (this.count === 2 ? 16 * Math.sin(this.t * 1.37 + this.phase) : 0)
    );
  }
  get reflection() {
    return 2 * this.target - this.x;
  }
  get gate() {
    return 139 + ((((this.code / 10) | 0) % 5) - 2) * 2;
  }
  get sweet() {
    return 44 + ((((this.code / 100) | 0) + this.count * 7) % 13);
  }
  get mark() {
    return 201 + ((this.code % 5) - 2) * 2;
  }
  get beams() {
    return [85, 166, 241].map((x, i) => {
      let clock = (this.t + this.phase + 1.2 * i + 3) % 3;
      return { x, clock, lit: i === 2 || clock < 1.76, keeper: i === 2 };
    });
  }
  get all() {
    return this.bells.every(Boolean);
  }
  burst(x, y, col = '#ffd477') {
    this.fx.push({ x, y, t: this.t, col });
  }
  change(state) {
    this.mode = state;
    this.age = 0;
  }
  bell() {
    if (this.bells[this.n - 1]) return;
    this.bells[this.n - 1] = true;
    this.chime = this.t;
    [784, 988, 1318].forEach((f, i) => tone(f, 0.37, i * 0.09));
    this.burst(this.x, 155, '#8affee');
  }
  lose() {
    this.fails++;
    if (this.n === 3 && !this.spent && this.bells.slice(0, 2).some(Boolean)) {
      this.unlocked = false;
      this.change('bargain');
      tone(220, 0.4);
      return;
    }
    this.change('caught');
    this.burst(this.x, this.n === 1 ? this.y : 170, '#ff6657');
    tone(185, 0.18);
    tone(110, 0.28, 0.12);
  }
  pass() {
    this.splits[this.n - 1] = this.total;
    this.cover = false;
    this.change(this.n === 3 ? 'choice' : 'clear');
    this.burst(this.x, 163);
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.33, i * 0.115));
  }
  tick(c, d) {
    c = !!c;
    if (this.waitRelease) {
      if (!c && !d) this.waitRelease = false;
      return;
    }
    if (!this.active && (c || d)) this.active = true;
    this.age += 1 / 60;
    for (const k of ['pounce', 'footfall', 'splash', 'rabbit']) if (this[k] > 0) this[k]--;
    if (this.active) this.t += 1 / 60;
    this.fx = this.fx.filter((p) => this.t - p.t < 0.65);
    if (this.mode === 'bargain') {
      if (!c && !d) this.unlocked = true;
      if (this.unlocked && d) {
        if (d < 0) {
          this.chapter(3);
          this.waitRelease = true;
          return;
        }
        this.spent = true;
        this.bells[this.bells[0] ? 0 : 1] = false;
        this.cover = false;
        this.charge = this.dash = 0;
        const lamp = this.beams.find((b) => Math.abs(b.x - this.x) < 21);
        this.x = lamp.x + 27;
        this.ward = true;
        this.face = 1;
        this.change('play');
        this.burst(this.x, 161, '#ffe577');
        tone(787, 0.33);
        this.waitRelease = true;
      }
      return;
    }
    if (this.mode === 'caught') {
      if (this.age > 1.05) {
        this.chapter(this.n);
        this.waitRelease = !!(c || d);
      }
      return;
    }
    if (this.mode === 'clear') {
      if (this.age > 2.75) {
        this.chapter(this.n + 1);
        this.waitRelease = !!(c || d);
      }
      return;
    }
    if (this.mode === 'choice') {
      if (this.age > 0.5 && !d && !c) this.unlocked = true;
      if (this.unlocked && (d || (c && this.all))) {
        this.change(c && this.all ? 'share' : d < 0 ? 'return' : 'keep');
        [523, 784, 988, 1046, 1568].forEach((f, i) => tone(f, 0.6, i * 0.16));
      }
      return;
    }
    if (this.mode !== 'play' || !this.active) return;
    this.total++;
    const released = this.cover && !c;
    this.cover = c;
    this.dir = d;
    if (d) this.face = d;
    if (this.miss) this.miss--;
    if (this.n === 1) this.roof(c, d, released);
    if (this.n === 2) this.boat(c, d, released);
    if (this.n === 3) this.grove(c, this.flick || d, released);
    this.flick = 0;
  }
  roof(c, d, released) {
    if (this.toss > 0) {
      this.toss--;
      let p = 1 - this.toss / 75;
      this.x = this.takeoff + (85 - this.takeoff) * p;
      this.y = 174 - 111 * p - 66 * Math.sin(p * Math.PI);
      if (!this.toss) {
        this.t = 0;
        this.fx = [];
        this.chime = -99;
        this.bird = -99;
        this.v = this.dy = 0;
      }
      return;
    }
    // The crane catches the moon. Keep the original phase until the shield ends.
    if (this.grace > 0 && c) {
      this.grace--;
      this.t -= 1 / 60;
      return;
    }
    if (this.grace > 0) {
      if (this.grace >= 9) {
        this.tales[0] = true;
        this.rabbit = 110;
      }
      this.grace = 0;
      this.burst(this.x, this.y, '#80e4de');
    }
    if (!c) {
      if (released) tone(392, 0.18);
      this.v = this.dy = 0;
      this.y += (63 - this.y) * 0.19;
      return;
    }
    this.v = clamp(this.v * 0.955 + d * 0.112, -2.15, 2.15);
    this.x = clamp(this.x + this.v, 24, this.gong ? 251 : this.gate + 9);
    this.dy += 0.159;
    this.y += this.dy;
    this.spin += this.v * 0.065;
    const ground = floorY(this.x) - 12;
    if (this.y > ground) {
      this.y = ground;
      if (this.dy > 2) {
        this.dy *= -0.26;
        this.burst(this.x, this.y + 10);
        tone(330, 0.1);
      } else this.dy = 0;
    }
    if (this.x < 49 && this.y > 157 && !this.bells[0]) {
      this.bell();
      this.toss = 75;
      this.takeoff = this.x;
      return;
    }
    if (this.y > 110 && Math.abs(this.x - this.lamp) < 20) return this.lose();
    if (this.y > 158 && Math.abs(this.x - this.gate) < 12 && !this.gong) {
      this.gong = true;
      this.grace = 42;
      this.bird = this.t;
      this.burst(this.x, 171);
      tone(698, 0.5);
      tone(1046, 0.45, 0.09);
    }
    if (this.x > 232 && this.y > 146 && this.gong) this.pass();
  }
  boat(c, d, released) {
    if (this.lure > 0) {
      this.lure--;
      return;
    }
    if (this.charge === 0) {
      this.v = clamp(this.v * 0.87 + d * 0.196, -1.5, 1.5);
      this.x = clamp(this.x + this.v, 29, 289);
      if (c && Math.abs(this.x - this.target) < 10) {
        this.charge = 1;
        this.v = 0;
        this.miss = 0;
        tone(392, 0.21);
      }
      return;
    }
    this.x += (this.target - this.x) * 0.24;
    if (c) {
      this.charge++;
      if (this.charge === this.sweet - 12) tone(740, 0.22);
    }
    if (released || this.charge > this.sweet + 13) {
      const e = Math.abs(this.charge - this.sweet);
      if (released && e <= 13) {
        this.lastPerfect = e <= 6;
        this.splash = 52;
        if (this.lastPerfect) this.perfect++;
        this.burst(this.x, 166);
        tone(523 + this.count * 131, 0.32);
        this.count++;
        if (this.count === 3) {
          if (this.perfect >= 2) {
            this.bell();
            this.tales[1] = true;
          }
          this.pass();
        } else this.lure = 56;
      } else {
        this.miss = 65;
        this.early = this.charge < this.sweet;
        this.lure = 22;
        this.fails++;
        tone(147, 0.24);
      }
      this.charge = 0;
    }
  }
  grove(c, d, released) {
    if (this.dash) {
      this.dash--;
      const p = 1 - this.dash / 38;
      this.x = clamp(this.origin + this.side * 80 * p, 22, 291);
      this.y = 182 - 60 * Math.sin(Math.PI * p);
      if (!this.dash) {
        this.footfall = 18;
        this.burst(this.x, 180);
        if (Math.abs(this.origin - this.mark) <= 7 && this.side > 0) {
          this.bell();
          this.tales[2] = true;
          this.pounce = 96;
        }
        if (this.beams.some((b) => b.lit && Math.abs(this.x - b.x) < 21)) return this.lose();
      }
    } else if (c) {
      if (this.charge < 46) this.charge++;
      if (this.charge === 34) tone(880, 0.25);
    } else {
      if (released && this.charge >= 34 && d) {
        this.origin = this.x;
        this.side = d;
        this.dash = 38;
        this.charge = 0;
        tone(440, 0.15);
        tone(880, 0.19, 0.08);
        return;
      }
      this.charge = 0;
      this.x = clamp(this.x + 1.22 * d, 22, 291);
      if (this.beams.some((b) => b.lit && Math.abs(this.x - b.x) < 21)) return this.lose();
    }
    if (!this.dash && this.x >= 272) this.pass();
  }
  guide(secret = true, ending = 'share') {
    if (this.waitRelease) return [false, 0];
    if (this.mode === 'bargain') return [false, this.unlocked ? -1 : 0];
    if (this.mode === 'choice')
      return this.age < 1.18
        ? [false, 0]
        : [
            ending === 'share' && this.all,
            ending === 'keep' ? 1 : ending === 'share' && this.all ? 0 : -1,
          ];
    if (this.mode !== 'play' || this.toss) return [false, 0];
    if (this.n === 1) {
      if (secret && !this.bells[0]) return [true, -1];
      const go = this.grace > 0 ? this.grace > 12 : (this.t < 0.81 && !this.gong) || this.t > 2.19;
      return [go, go ? 1 : 0];
    }
    if (this.n === 2) {
      if (this.lure) return [false, 0];
      if (this.charge) return [this.charge < this.sweet + (secret ? 0 : 10), 0];
      let err = this.target - this.x - this.v * 6.7;
      return [Math.abs(this.x - this.target) < 7, Math.abs(err) < 1 ? 0 : Math.sign(err)];
    }
    if (this.dash) return [false, 0];
    let p = this.x < 105 ? 39 : this.x < 188 ? 119 : secret ? this.mark : 211;
    if (this.x < p - 0.75) return [false, 1];
    return this.charge >= 37 ? [false, 1] : [true, 1];
  }
}
function readWio(s) {
  const m = /^MC1,([0-3]),([01]),(-?1|0),(\d{1,4})$/.exec(s.trim());
  if (!m || +m[4] > 1023) return null;
  return { state: +m[1], cover: m[2] === '1', axis: +m[3], light: +m[4] };
}

if (typeof module !== 'undefined') module.exports = { Night, readWio };
