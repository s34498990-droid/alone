// Web Audio API procedural sound synthesizer (100% Offline, no external audio files needed)

import { KeyboardSoundType } from '../types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isEnabled: boolean = true;
  private volume: number = 0.5;
  private soundType: KeyboardSoundType = 'mechanical-blue';

  private initContext() {
    try {
      if (!this.ctx && typeof window !== 'undefined') {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // AudioContext unavailable or restricted
    }
  }

  public setConfig(enabled: boolean, volume: number, type: KeyboardSoundType) {
    this.isEnabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
    this.soundType = type;
  }

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  public setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  public setSoundType(type: KeyboardSoundType) {
    this.soundType = type;
  }

  public playKeyClick() {
    if (!this.isEnabled || this.soundType === 'off' || this.volume <= 0) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const gainNode = this.ctx.createGain();
    gainNode.connect(this.ctx.destination);
    gainNode.gain.setValueAtTime(this.volume * 0.4, now);

    if (this.soundType === 'mechanical-blue') {
      // Crisp mechanical click with high pitch snap + body
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.035);

      gainNode.gain.setValueAtTime(this.volume * 0.35, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gainNode);
      osc.start(now);
      osc.stop(now + 0.045);
    } else if (this.soundType === 'mechanical-brown') {
      // Deeper tactile thock
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(450, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.05);

      gainNode.gain.setValueAtTime(this.volume * 0.4, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

      osc.connect(gainNode);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (this.soundType === 'typewriter') {
      // Vintage mechanical typewriter clack
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.03);

      gainNode.gain.setValueAtTime(this.volume * 0.25, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      osc.connect(gainNode);
      osc.start(now);
      osc.stop(now + 0.04);
    } else if (this.soundType === 'soft') {
      // Soft gentle tap
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.03);

      gainNode.gain.setValueAtTime(this.volume * 0.2, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      osc.connect(gainNode);
      osc.start(now);
      osc.stop(now + 0.04);
    } else if (this.soundType === 'beep') {
      // Retro terminal beep
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(900, now);
      gainNode.gain.setValueAtTime(this.volume * 0.2, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

      osc.connect(gainNode);
      osc.start(now);
      osc.stop(now + 0.025);
    }
  }

  public playError() {
    if (!this.isEnabled || this.volume <= 0) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.linearRampToValueAtTime(110, now + 0.12);

    gainNode.gain.setValueAtTime(this.volume * 0.35, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playSuccess() {
    if (!this.isEnabled || this.volume <= 0) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99]; // C5, E5, G5
    freqs.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      const noteTime = now + idx * 0.06;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, noteTime);

      gain.gain.setValueAtTime(0, noteTime);
      gain.gain.linearRampToValueAtTime(this.volume * 0.25, noteTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(noteTime);
      osc.stop(noteTime + 0.26);
    });
  }

  public playLevelUp() {
    if (!this.isEnabled || this.volume <= 0) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const freqs = [440, 554.37, 659.25, 880]; // A4, C#5, E5, A5
    freqs.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      const noteTime = now + idx * 0.09;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, noteTime);

      gain.gain.setValueAtTime(0, noteTime);
      gain.gain.linearRampToValueAtTime(this.volume * 0.35, noteTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(noteTime);
      osc.stop(noteTime + 0.36);
    });
  }

  public playCombo(comboCount: number) {
    if (!this.isEnabled || this.volume <= 0) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const baseFreq = 400;
    const pitch = Math.min(1200, baseFreq + comboCount * 35);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.2, now + 0.08);

    gain.gain.setValueAtTime(this.volume * 0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }
}

export const sound = new SoundEngine();
