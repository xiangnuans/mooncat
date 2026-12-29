// Wio Terminal MC1: use raw light, not just the "covered" bit.
// Only serial samples advance the gesture. An animation frame is not a sample.
class LanternHand {
  constructor() {
    this.reset();
  }
  reset() {
    this.phase = 'light';
    this.base = null;
    this.dark = null;
    this.samples = [];
    this.energy = 0;
    this.shade = 0;
    this.stamps = 0;
    this.axis = 0;
    this.reason = '';
  }
  get target() {
    return [-1, 1, 0, 0][this.stamps];
  }
  get perfect() {
    return this.phase === 'home';
  }
  sample(m) {
    if (m.state !== 1) {
      this.reset();
      this.reason = ['先按 B 校亮，遮光右倾按 C', '', '光差小，换个亮处再校准', '检查加速度计'][
        m.state
      ];
      return;
    }
    this.reason = '';
    this.axis = m.axis;
    if (this.perfect) return;
    if (this.phase === 'light' || this.phase === 'dark') {
      const bright = this.phase === 'light';
      if (m.axis || m.cover === bright) {
        this.samples = [];
        return;
      }
      this.samples.push(m.light);
      if (this.samples.length < 14) return;
      const a = this.samples.slice().sort((a, b) => a - b);
      this.samples.shift();
      if (a[11] - a[2] > 24) {
        this.reason = '保持手势，等光线稳定';
        return;
      }
      if (bright) {
        this.base = a[7];
        this.phase = 'dark';
      } else if (Math.abs(a[7] - this.base) < 30) {
        this.reason = '需要真的遮住光感，按 A 无效';
        return;
      } else {
        this.dark = a[7];
        this.phase = 'steady';
        this.shade = 1;
      }
      this.samples = [];
      return;
    }
    this.shade = Math.max(0, Math.min(1, (this.base - m.light) / (this.base - this.dark)));
    if (this.phase === 'release') {
      if (!m.axis && this.shade < 0.18 && !m.cover) {
        this.energy++;
        if (this.energy >= 8) {
          this.stamps++;
          this.phase = this.stamps === 3 ? 'home' : 'steady';
          this.energy = 0;
        }
      } else this.energy = 0;
      return;
    }
    if (this.axis !== this.target || this.shade < 0.3 || this.shade > 0.7) {
      this.energy = Math.max(0, this.energy - 3);
      return;
    }
    if (++this.energy >= 18) {
      this.energy = 0;
      this.phase = 'release';
    }
  }
  get hint() {
    if (this.reason) return this.reason;
    if (this.phase === 'light') return '放平，移开手，让猫看见光';
    if (this.phase === 'dark') return '保持水平，盖住背面光感';
    if (this.phase === 'release') return '接住了！放平、移开手，放灯';
    if (this.perfect) return '三灯齐明 · 它把月亮还给你了';
    const dir = ['向左倾', '放平', '向右倾'][this.target + 1];
    return (
      dir +
      '，' +
      (this.shade > 0.7 ? '稍稍抬起手' : this.shade < 0.3 ? '慢慢盖住一半' : '停在金圈里')
    );
  }
}
if (typeof module !== 'undefined') module.exports = { LanternHand };
