/**
 * Tiny Web Audio engine — no audio files needed.
 *
 * • Engine idle: two low detuned oscillators through a low-pass filter, with a
 *   slow amplitude LFO that gives the single-cylinder "thump" its uneven pulse.
 * • UI click: a very short shaped sine blip.
 *
 * Nothing is created until the user switches sound on (a browser gesture),
 * and every level is kept quiet.
 */

export class ExperienceAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private engineGain: GainNode | null = null;
  private clickGain: GainNode | null = null;
  private started = false;
  private enabled = false;

  get isSupported(): boolean {
    return typeof window !== 'undefined' && ('AudioContext' in window || 'webkitAudioContext' in window);
  }

  private ensureContext(): boolean {
    if (this.ctx || !this.isSupported) return Boolean(this.ctx);
    type WindowWithWebkit = Window & typeof globalThis & { webkitAudioContext?: typeof AudioContext };
    const Ctor = window.AudioContext ?? (window as WindowWithWebkit).webkitAudioContext;
    if (!Ctor) return false;

    const ctx = new Ctor();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    this.master = master;

    // Engines are routed through their own gain for independent shaping.
    const engineGain = ctx.createGain();
    engineGain.gain.value = 1;
    engineGain.connect(master);
    this.engineGain = engineGain;

    const clickGain = ctx.createGain();
    clickGain.gain.value = 0.7;
    clickGain.connect(master);
    this.clickGain = clickGain;

    return true;
  }

  private buildEngine(): void {
    if (!this.ctx || !this.engineGain || this.started) return;
    const ctx = this.ctx;

    // Low-pass keeps the idle soft and distant, like a bike in the next bay.
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 170;
    filter.Q.value = 0.9;

    // Uneven pulse that reads as a big single cylinder at idle.
    const thump = ctx.createGain();
    thump.gain.value = 0.62;
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 5.2;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.22;
    lfo.connect(lfoDepth).connect(thump.gain);

    const fundamental = ctx.createOscillator();
    fundamental.type = 'sawtooth';
    fundamental.frequency.value = 42;

    const sub = ctx.createOscillator();
    sub.type = 'square';
    sub.frequency.value = 21;
    const subGain = ctx.createGain();
    subGain.gain.value = 0.35;

    // A hint of air / mechanical noise.
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 620;
    noiseFilter.Q.value = 0.6;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.035;

    fundamental.connect(filter);
    sub.connect(subGain).connect(filter);
    noise.connect(noiseFilter).connect(noiseGain).connect(filter);
    filter.connect(thump).connect(this.engineGain);

    lfo.start();
    fundamental.start();
    sub.start();
    noise.start();
    this.started = true;
  }

  async setEnabled(enabled: boolean): Promise<void> {
    this.enabled = enabled;
    if (!this.ensureContext() || !this.ctx || !this.master) return;

    try {
      if (enabled) {
        await this.ctx.resume();
        this.buildEngine();
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(0.15, now, 0.4);
      } else {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(0, now, 0.15);
      }
    } catch {
      // Autoplay / resume errors are harmless: sound simply stays off.
    }
  }

  /** Short UI tick. Does nothing while sound is muted. */
  click(): void {
    if (!this.enabled || !this.ctx || !this.clickGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.2, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    osc.connect(gain).connect(this.clickGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  dispose(): void {
    this.ctx?.close().catch(() => undefined);
    this.ctx = null;
    this.master = null;
    this.engineGain = null;
    this.clickGain = null;
    this.started = false;
  }
}

let audioSingleton: ExperienceAudio | null = null;

export function getExperienceAudio(): ExperienceAudio {
  if (!audioSingleton) audioSingleton = new ExperienceAudio();
  return audioSingleton;
}
