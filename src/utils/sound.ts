class SoundManager {
  private ctx: AudioContext | null = null;
  private muted = false;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute) {
      this.stopEngine();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public startEngine(): void {
    const ctx = this.getContext();
    if (!ctx || this.engineOsc) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(58, ctx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(220, ctx.currentTime);

      gain.gain.setValueAtTime(0.025, ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      this.engineOsc = osc;
      this.engineGain = gain;
    } catch {
      // ignore audio errors
    }
  }

  public updateEngineSpeed(speedRatio: number): void {
    if (this.muted || !this.ctx || !this.engineOsc || !this.engineGain) return;
    const clamped = Math.max(0, Math.min(1.5, speedRatio));
    const targetFreq = 52 + clamped * 68;
    const targetGain = clamped > 0.05 ? 0.028 : 0.012;
    try {
      this.engineOsc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.08);
      this.engineGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.08);
    } catch {
      // ignore
    }
  }

  public stopEngine(): void {
    try {
      if (this.engineOsc) {
        this.engineOsc.stop();
        this.engineOsc.disconnect();
      }
      if (this.engineGain) {
        this.engineGain.disconnect();
      }
    } catch {
      // ignore
    }
    this.engineOsc = null;
    this.engineGain = null;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
    slideToFreq?: number,
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.playTone(540, 0.07, 'triangle', 0.1);
  }

  public playCountdown(isGo: boolean): void {
    if (isGo) {
      this.playTone(880, 0.32, 'triangle', 0.18, 0, 1046);
    } else {
      this.playTone(440, 0.16, 'triangle', 0.14);
    }
  }

  public playStarPickup(): void {
    this.playTone(659.25, 0.1, 'triangle', 0.14, 0);
    this.playTone(987.77, 0.16, 'triangle', 0.14, 0.06);
  }

  public playTurboBoost(): void {
    this.playTone(260, 0.35, 'sawtooth', 0.08, 0, 780);
    this.playTone(523.25, 0.25, 'triangle', 0.12, 0.05, 1046.5);
  }

  public playHitObstacle(): void {
    this.playTone(210, 0.2, 'sawtooth', 0.12, 0, 95);
  }

  public playCorrectAnswer(): void {
    this.playTone(523.25, 0.12, 'triangle', 0.15, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.15, 0.09);
    this.playTone(783.99, 0.12, 'triangle', 0.15, 0.18);
    this.playTone(1046.5, 0.28, 'triangle', 0.18, 0.27);
  }

  public playWrongAnswer(): void {
    this.playTone(340, 0.16, 'triangle', 0.13, 0, 260);
    this.playTone(260, 0.22, 'triangle', 0.13, 0.14, 210);
  }

  public playFinishFanfare(): void {
    this.stopEngine();
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.11, 0.22, 0.34, 0.52, 0.65];
    const durations = [0.1, 0.1, 0.1, 0.16, 0.1, 0.45];
    notes.forEach((n, idx) => {
      this.playTone(n, durations[idx], 'triangle', 0.16, times[idx]);
    });
  }
}

export const sound = new SoundManager();
