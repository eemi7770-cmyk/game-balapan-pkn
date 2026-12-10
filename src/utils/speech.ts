class SpeechNarrator {
  private lastText = '';
  private muted = false;
  private listeners = new Set<(speaking: boolean) => void>();
  private speaking = false;

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public subscribe(cb: (speaking: boolean) => void): () => void {
    this.listeners.add(cb);
    cb(this.speaking);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private notify(state: boolean): void {
    this.speaking = state;
    this.listeners.forEach((cb) => cb(state));
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute) {
      this.stop();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private pickIndonesianVoice(): SpeechSynthesisVoice | null {
    if (!this.isSupported()) return null;
    const voices = window.speechSynthesis.getVoices();
    const exactId = voices.find((v) => v.lang.toLowerCase() === 'id-id');
    if (exactId) return exactId;
    const anyId = voices.find((v) => v.lang.toLowerCase().startsWith('id'));
    if (anyId) return anyId;
    return null;
  }

  public speak(text: string): void {
    this.lastText = text;
    if (this.muted || !this.isSupported() || !text.trim()) {
      this.notify(false);
      return;
    }

    // Cancel any active speech so voices never overlap
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';
    utterance.rate = 0.96;
    utterance.pitch = 1.05;

    const voice = this.pickIndonesianVoice();
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => this.notify(true);
    utterance.onend = () => this.notify(false);
    utterance.onerror = () => this.notify(false);

    window.speechSynthesis.speak(utterance);
  }

  public repeat(): void {
    if (this.lastText) {
      this.speak(this.lastText);
    }
  }

  public stop(): void {
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
    this.notify(false);
  }
}

export const narrator = new SpeechNarrator();
