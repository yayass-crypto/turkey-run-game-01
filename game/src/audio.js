// audio.js — every sound in GOBBLE RUN is synthesised with WebAudio:
// gobbles, wing flaps, knife whistles, oven sizzles, chimes, fanfares.
// No audio files, no network. Silent until the first user gesture.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  // Call from a user gesture (key, click) — browsers block audio before one.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol = 0.15, filterFreq = 1200, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  // The turkey's own voice: three quick descending gobbles.
  gobble() {
    this.tone(320, 0.09, 'square', 0.12, 180);
    this.tone(300, 0.09, 'square', 0.12, 170, 0.1);
    this.tone(280, 0.12, 'square', 0.12, 150, 0.2);
  }

  flap() {
    this.noise(0.12, 0.1, 900);
  }

  jump() {
    this.tone(300, 0.18, 'sine', 0.14, 620);
  }

  slide() {
    this.noise(0.18, 0.08, 500);
  }

  knifeWhistle() {
    this.tone(1400, 0.35, 'sine', 0.1, 300);
  }

  ovenSizzle() {
    this.noise(0.4, 0.12, 2400);
  }

  pickup() {
    this.tone(880, 0.1, 'sine', 0.16);
    this.tone(1318, 0.14, 'sine', 0.16, null, 0.08);
  }

  goldenPickup() {
    [880, 1108, 1318, 1760].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.15, null, i * 0.07));
  }

  hurt() {
    this.tone(220, 0.25, 'sawtooth', 0.18, 90);
    this.noise(0.2, 0.14, 400);
  }

  caught() {
    [392, 370, 349, 311].forEach((f, i) => this.tone(f, 0.3, 'sawtooth', 0.16, null, i * 0.22));
    this.noise(0.5, 0.1, 300, 0.1);
  }

  escaped() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.18, null, i * 0.12));
    this.tone(1046, 0.6, 'triangle', 0.12, null, 0.6);
  }

  click() {
    this.tone(660, 0.06, 'sine', 0.12);
  }
}
