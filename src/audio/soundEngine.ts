export class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;
  public volume = 0.65;

  private ensureCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureCtx();
  }

  public playReveal(isMythic = false) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = isMythic ? [261.6, 329.6, 392.0, 523.2, 659.2] : [293.6, 369.9, 440.0];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isMythic ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.001, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.11 * this.volume, now + i * 0.055 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.55);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isMythic ? 2400 : 1800, now);
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.6);
    });
  }

  public playBid(amount = 10, sniped = false) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const baseFreq = Math.min(980, 360 + amount * 11);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * (sniped ? 1.45 : 1.2), now + 0.11);
    gain.gain.setValueAtTime(0.16 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);

    // Metallic coin shimmer
    const chime = ctx.createOscillator();
    const cg = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(baseFreq * 2, now + 0.02);
    cg.gain.setValueAtTime(0.06 * this.volume, now + 0.02);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    chime.connect(cg).connect(ctx.destination);
    chime.start(now + 0.02);
    chime.stop(now + 0.24);
  }

  public playTick(urgent = false) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = urgent ? 'square' : 'sine';
    osc.frequency.setValueAtTime(urgent ? 880 : 520, now);
    gain.gain.setValueAtTime((urgent ? 0.09 : 0.04) * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playGavelSlam() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Deep sub punch
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.26);
    sg.gain.setValueAtTime(0.32 * this.volume, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    sub.connect(sg).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.36);

    // Wooden crack noise burst
    const bufferSize = ctx.sampleRate * 0.14;
    const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.028));
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(780, now);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.22 * this.volume, now);
    noise.connect(bp).connect(ng).connect(ctx.destination);
    noise.start(now);

    // Victory chord ring
    [523.2, 659.2, 784.0].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, now + 0.08 + idx * 0.025);
      g.gain.setValueAtTime(0.08 * this.volume, now + 0.08 + idx * 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      o.connect(g).connect(ctx.destination);
      o.start(now + 0.08 + idx * 0.025);
      o.stop(now + 0.68);
    });
  }

  public playClashImpact() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(190, now);
    sub.frequency.exponentialRampToValueAtTime(32, now + 0.35);
    sg.gain.setValueAtTime(0.26 * this.volume, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(650, now);
    sub.connect(lp).connect(sg).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.42);
  }

  public playVictoryFanfare() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [392, 523.2, 659.2, 784, 1046.5];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, now + i * 0.11);
      g.gain.setValueAtTime(0.14 * this.volume, now + i * 0.11);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.7);
      o.connect(g).connect(ctx.destination);
      o.start(now + i * 0.11);
      o.stop(now + i * 0.11 + 0.75);
    });
  }
}
