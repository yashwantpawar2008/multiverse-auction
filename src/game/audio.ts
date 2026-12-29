export class SoundFX {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ac(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  public pick(isGod = false) {
    const ctx = this.ac();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = isGod ? [392, 523.2, 659.2, 784, 1046.5] : [440, 587.3];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = isGod ? 'sawtooth' : 'triangle';
      o.frequency.setValueAtTime(f, now + i * 0.05);
      g.gain.setValueAtTime(0.09, now + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.35);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2000, now);
      o.connect(lp).connect(g).connect(ctx.destination);
      o.start(now + i * 0.05);
      o.stop(now + i * 0.05 + 0.38);
    });
  }

  public reroll() {
    const ctx = this.ac();
    if (!ctx) return;
    const now = ctx.currentTime;
    [320, 460, 620, 480].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, now + i * 0.035);
      g.gain.setValueAtTime(0.07, now + i * 0.035);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.035 + 0.14);
      o.connect(g).connect(ctx.destination);
      o.start(now + i * 0.035);
      o.stop(now + i * 0.035 + 0.16);
    });
  }

  public clash() {
    const ctx = this.ac();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(160, now);
    o.frequency.exponentialRampToValueAtTime(34, now + 0.3);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now);
    o.connect(lp).connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.38);
  }

  public verdict(win: boolean) {
    const ctx = this.ac();
    if (!ctx) return;
    const now = ctx.currentTime;
    const seq = win ? [392, 493.8, 587.3, 784, 987.7] : [293.6, 261.6, 220, 174.6];
    seq.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, now + i * 0.09);
      g.gain.setValueAtTime(0.11, now + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.55);
      o.connect(g).connect(ctx.destination);
      o.start(now + i * 0.09);
      o.stop(now + i * 0.09 + 0.6);
    });
  }
}
