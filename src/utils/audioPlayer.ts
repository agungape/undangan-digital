// Multi-preset ambient Web Audio lullaby player + custom MP3 URL / uploaded Blob support.
import { loadUploadedAudioUrl } from './audioStorage';

export type MusicPresetId = 'sholawat' | 'hijaz' | 'piano' | 'musicbox';
export type MusicSourceType = 'preset' | 'url' | 'upload';

export interface MusicPresetMeta {
  id: MusicPresetId;
  title: string;
  subtitle: string;
}

export const MUSIC_PRESETS: MusicPresetMeta[] = [
  {
    id: 'sholawat',
    title: 'Lullaby Sholawat Lembut',
    subtitle: 'Melodi harpa pentatonik hangat & menenangkan',
  },
  {
    id: 'hijaz',
    title: 'Harmoni Hijaz Timur Tengah',
    subtitle: 'Petikan bernuansa Islami klasik yang syahdu',
  },
  {
    id: 'piano',
    title: 'Piano Syukur Sederhana',
    subtitle: 'Alunan akor piano lembut penuh ketenangan',
  },
  {
    id: 'musicbox',
    title: 'Kotak Musik Si Kecil',
    subtitle: 'Dentingan celesta halus seperti kotak musik bayi',
  },
];

interface NoteStep {
  freq: number;
  bass?: number;
  dur: number;
}

const PRESET_PATTERNS: Record<MusicPresetId, NoteStep[]> = {
  sholawat: [
    { freq: 349.23, bass: 174.61, dur: 1.3 },
    { freq: 440.0, dur: 0.9 },
    { freq: 523.25, dur: 0.9 },
    { freq: 587.33, dur: 1.3 },
    { freq: 523.25, bass: 196.0, dur: 1.3 },
    { freq: 440.0, dur: 0.9 },
    { freq: 392.0, dur: 1.1 },
    { freq: 349.23, bass: 146.83, dur: 1.5 },
    { freq: 440.0, dur: 1.0 },
    { freq: 523.25, dur: 1.0 },
    { freq: 659.25, bass: 130.81, dur: 1.4 },
    { freq: 587.33, dur: 1.1 },
    { freq: 523.25, dur: 1.1 },
    { freq: 440.0, bass: 174.61, dur: 1.6 },
    { freq: 392.0, dur: 1.0 },
    { freq: 349.23, dur: 1.8 },
  ],
  // D Hijaz scale: D4 (293.66), Eb4 (311.13), F#4 (369.99), G4 (392.00), A4 (440.00), Bb4 (466.16), C5 (523.25), D5 (587.33)
  hijaz: [
    { freq: 293.66, bass: 146.83, dur: 1.2 },
    { freq: 369.99, dur: 1.0 },
    { freq: 392.0, dur: 1.0 },
    { freq: 440.0, bass: 146.83, dur: 1.4 },
    { freq: 466.16, dur: 0.95 },
    { freq: 440.0, dur: 0.95 },
    { freq: 392.0, bass: 196.0, dur: 1.2 },
    { freq: 369.99, dur: 1.1 },
    { freq: 311.13, bass: 155.56, dur: 1.3 },
    { freq: 293.66, dur: 1.6 },
    { freq: 440.0, bass: 146.83, dur: 1.1 },
    { freq: 392.0, dur: 1.0 },
    { freq: 369.99, dur: 1.0 },
    { freq: 311.13, dur: 1.1 },
    { freq: 293.66, bass: 146.83, dur: 1.9 },
  ],
  // Warm C Major / A Minor peaceful piano chords
  piano: [
    { freq: 261.63, bass: 130.81, dur: 1.4 },
    { freq: 329.63, dur: 1.0 },
    { freq: 392.0, dur: 1.0 },
    { freq: 493.88, dur: 1.5 },
    { freq: 440.0, bass: 110.0, dur: 1.4 },
    { freq: 392.0, dur: 1.0 },
    { freq: 329.63, dur: 1.3 },
    { freq: 349.23, bass: 174.61, dur: 1.4 },
    { freq: 440.0, dur: 1.0 },
    { freq: 523.25, dur: 1.4 },
    { freq: 392.0, bass: 196.0, dur: 1.6 },
    { freq: 293.66, dur: 1.2 },
    { freq: 261.63, bass: 130.81, dur: 1.9 },
  ],
  // Delicate high-register music box
  musicbox: [
    { freq: 523.25, dur: 0.9 },
    { freq: 659.25, dur: 0.9 },
    { freq: 783.99, dur: 1.1 },
    { freq: 659.25, dur: 0.9 },
    { freq: 880.0, bass: 220.0, dur: 1.2 },
    { freq: 783.99, dur: 0.9 },
    { freq: 698.46, dur: 1.1 },
    { freq: 659.25, bass: 174.61, dur: 1.3 },
    { freq: 587.33, dur: 0.9 },
    { freq: 659.25, dur: 0.9 },
    { freq: 523.25, bass: 130.81, dur: 1.6 },
  ],
};

class AmbientMusicController {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private uploadedObjectUrl: string | null = null;
  private stepTimer: number | null = null;
  private isPlayingState = false;
  private sourceType: MusicSourceType = 'preset';
  private presetId: MusicPresetId = 'sholawat';
  private customUrl = '';
  private stepIndex = 0;

  public get isPlaying(): boolean {
    return this.isPlayingState;
  }

  public configure(options: {
    sourceType: MusicSourceType;
    presetId: MusicPresetId;
    customUrl: string;
  }): void {
    const changed =
      options.sourceType !== this.sourceType ||
      options.presetId !== this.presetId ||
      options.customUrl.trim() !== this.customUrl;

    if (!changed) return;

    const wasPlaying = this.isPlayingState;
    this.stop();
    this.sourceType = options.sourceType;
    this.presetId = options.presetId;
    this.customUrl = options.customUrl.trim();
    if (wasPlaying) {
      void this.play();
    }
  }

  public async play(): Promise<boolean> {
    if (this.isPlayingState) return true;

    if (this.sourceType === 'upload') {
      // Prioritaskan URL server (/uploads/audio/...) agar semua tamu di perangkat apa pun mendengarnya
      if (this.customUrl) {
        const ok = await this.playHtmlAudio(this.customUrl);
        if (ok) return true;
      }

      const uploaded = await loadUploadedAudioUrl();
      if (uploaded) {
        if (this.uploadedObjectUrl && this.uploadedObjectUrl !== uploaded.url) {
          URL.revokeObjectURL(this.uploadedObjectUrl);
        }
        this.uploadedObjectUrl = uploaded.url;
        const ok = await this.playHtmlAudio(uploaded.url);
        if (ok) return true;
      }
    }

    if (this.sourceType === 'url' && this.customUrl) {
      const ok = await this.playHtmlAudio(this.customUrl);
      if (ok) return true;
    }

    return this.playWebAudioPreset();
  }

  private async playHtmlAudio(src: string): Promise<boolean> {
    try {
      if (!this.htmlAudio || this.htmlAudio.src !== src) {
        this.htmlAudio = new Audio(src);
        this.htmlAudio.loop = true;
        this.htmlAudio.volume = 0.5;
      }
      await this.htmlAudio.play();
      this.isPlayingState = true;
      return true;
    } catch {
      return false;
    }
  }

  private async playWebAudioPreset(): Promise<boolean> {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }

      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.setValueAtTime(0.001, this.audioCtx.currentTime);
      this.masterGain.gain.exponentialRampToValueAtTime(0.18, this.audioCtx.currentTime + 1.0);
      this.masterGain.connect(this.audioCtx.destination);

      this.isPlayingState = true;
      this.scheduleNextNote();
      return true;
    } catch {
      return false;
    }
  }

  public pause(): void {
    this.isPlayingState = false;
    if (this.stepTimer !== null) {
      window.clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }
    if (this.audioCtx && this.masterGain) {
      try {
        const now = this.audioCtx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.001, this.masterGain.gain.value), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      } catch {
        // Ignore
      }
    }
  }

  public stop(): void {
    this.pause();
    if (this.htmlAudio) {
      this.htmlAudio.currentTime = 0;
      this.htmlAudio = null;
    }
    this.stepIndex = 0;
  }

  public async toggle(): Promise<boolean> {
    if (this.isPlayingState) {
      this.pause();
      return false;
    }
    return this.play();
  }

  private scheduleNextNote(): void {
    if (!this.isPlayingState || !this.audioCtx || !this.masterGain) return;

    const pattern = PRESET_PATTERNS[this.presetId] ?? PRESET_PATTERNS.sholawat;
    const note = pattern[this.stepIndex % pattern.length];
    this.stepIndex += 1;

    const isMusicBox = this.presetId === 'musicbox';
    this.triggerSoftPluck(
      note.freq,
      isMusicBox ? 0.24 : 0.34,
      note.dur * (isMusicBox ? 1.0 : 1.35),
      isMusicBox ? 'triangle' : 'sine'
    );
    if (note.bass) {
      this.triggerWarmPad(note.bass, 0.2, note.dur * 2.0);
    }

    this.stepTimer = window.setTimeout(() => {
      this.scheduleNextNote();
    }, note.dur * 640);
  }

  private triggerSoftPluck(
    freq: number,
    volume: number,
    duration: number,
    wave: OscillatorType = 'sine'
  ): void {
    if (!this.audioCtx || !this.masterGain) return;
    const now = this.audioCtx.currentTime;

    const osc = this.audioCtx.createOscillator();
    const harmonic = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    const filter = this.audioCtx.createBiquadFilter();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = this.audioCtx.createGain();
    harmonicGain.gain.setValueAtTime(this.presetId === 'hijaz' ? 0.14 : 0.08, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(this.presetId === 'musicbox' ? 2400 : 1600, now);
    filter.frequency.exponentialRampToValueAtTime(480, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }

  private triggerWarmPad(freq: number, volume: number, duration: number): void {
    if (!this.audioCtx || !this.masterGain) return;
    const now = this.audioCtx.currentTime;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }
}

export const ambientMusic = new AmbientMusicController();
