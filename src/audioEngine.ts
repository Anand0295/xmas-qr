import type { PresetId } from './presets';

interface NoteStep {
  freq: number; // 0 = rest
  dur: number;  // seconds
  wave?: OscillatorType;
  harmony?: number;
}

interface ThemeSoundtrack {
  label: string;
  tempoScale: number;
  instrument: 'celesta' | 'bell' | 'harp' | 'chiptune' | 'synth' | 'musicbox';
  notes: NoteStep[];
}

// Equal-tempered note frequencies (Hz)
const N: Record<string, number> = {
  R: 0,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99,
  G4: 392.0, Gs4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, Eb5: 622.25, E5: 659.25,
  F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, D6: 1174.66,
};

const SOUNDTRACKS: Record<PresetId, ThemeSoundtrack> = {
  plain: {
    label: 'Winter Chime',
    tempoScale: 1,
    instrument: 'celesta',
    notes: [
      { freq: N.E5, dur: 0.25 },
      { freq: N.G5, dur: 0.25 },
      { freq: N.B5, dur: 0.5 },
    ],
  },
  // Classic: Jingle Bells (sleigh bells + warm chime)
  classic: {
    label: 'Jingle Bells',
    tempoScale: 1,
    instrument: 'bell',
    notes: [
      { freq: N.E5, dur: 0.22, harmony: N.C5 }, { freq: N.E5, dur: 0.22 }, { freq: N.E5, dur: 0.44, harmony: N.G4 },
      { freq: N.E5, dur: 0.22, harmony: N.C5 }, { freq: N.E5, dur: 0.22 }, { freq: N.E5, dur: 0.44, harmony: N.G4 },
      { freq: N.E5, dur: 0.22 }, { freq: N.G5, dur: 0.22 }, { freq: N.C5, dur: 0.32 }, { freq: N.D5, dur: 0.14 }, { freq: N.E5, dur: 0.72, harmony: N.C4 },
      { freq: N.F5, dur: 0.22, harmony: N.A4 }, { freq: N.F5, dur: 0.22 }, { freq: N.F5, dur: 0.32 }, { freq: N.F5, dur: 0.14 },
      { freq: N.F5, dur: 0.22 }, { freq: N.E5, dur: 0.22 }, { freq: N.E5, dur: 0.22 }, { freq: N.E5, dur: 0.22 },
      { freq: N.E5, dur: 0.22 }, { freq: N.D5, dur: 0.22 }, { freq: N.D5, dur: 0.22 }, { freq: N.E5, dur: 0.22 },
      { freq: N.D5, dur: 0.44, harmony: N.G4 }, { freq: N.G5, dur: 0.52 },
    ],
  },
  // Silver: Silver Bells (waltz glockenspiel)
  dots: {
    label: 'Silver Bells',
    tempoScale: 1.05,
    instrument: 'bell',
    notes: [
      { freq: N.E5, dur: 0.32, harmony: N.C5 }, { freq: N.D5, dur: 0.32 }, { freq: N.C5, dur: 0.32 },
      { freq: N.A4, dur: 0.85, harmony: N.F4 },
      { freq: N.D5, dur: 0.32, harmony: N.G4 }, { freq: N.C5, dur: 0.32 }, { freq: N.B4, dur: 0.32 },
      { freq: N.G4, dur: 0.85, harmony: N.E4 },
      { freq: N.C5, dur: 0.32 }, { freq: N.D5, dur: 0.32 }, { freq: N.E5, dur: 0.32 },
      { freq: N.G5, dur: 0.48, harmony: N.C5 }, { freq: N.F5, dur: 0.32 }, { freq: N.E5, dur: 0.32 },
      { freq: N.D5, dur: 0.9, harmony: N.G4 },
    ],
  },
  // Blush: Dance of the Sugar Plum Fairy (Nutcracker celesta)
  blush: {
    label: 'Sugar Plum Fairy',
    tempoScale: 0.96,
    instrument: 'celesta',
    notes: [
      { freq: N.G5, dur: 0.19, harmony: N.E4 }, { freq: N.E5, dur: 0.19 }, { freq: N.G5, dur: 0.36 }, { freq: N.Fs5, dur: 0.36 },
      { freq: N.Ds5, dur: 0.22 }, { freq: N.E5, dur: 0.22 }, { freq: N.D5, dur: 0.19 }, { freq: N.C5, dur: 0.19 }, { freq: N.B4, dur: 0.45, harmony: N.E4 },
      { freq: N.E5, dur: 0.19 }, { freq: N.C5, dur: 0.19 }, { freq: N.E5, dur: 0.36 }, { freq: N.D5, dur: 0.36 },
      { freq: N.B4, dur: 0.22 }, { freq: N.C5, dur: 0.22 }, { freq: N.A4, dur: 0.48 },
    ],
  },
  // Snowy: Silent Night (icy wind + crystalline chimes)
  snow: {
    label: 'Silent Night',
    tempoScale: 1.15,
    instrument: 'celesta',
    notes: [
      { freq: N.G4, dur: 0.45, harmony: N.C4 }, { freq: N.A4, dur: 0.18 }, { freq: N.G4, dur: 0.35 }, { freq: N.E4, dur: 0.85, harmony: N.C4 },
      { freq: N.G4, dur: 0.45, harmony: N.C4 }, { freq: N.A4, dur: 0.18 }, { freq: N.G4, dur: 0.35 }, { freq: N.E4, dur: 0.85, harmony: N.C4 },
      { freq: N.D5, dur: 0.55, harmony: N.G4 }, { freq: N.D5, dur: 0.28 }, { freq: N.B4, dur: 0.8, harmony: N.G4 },
      { freq: N.C5, dur: 0.55, harmony: N.E4 }, { freq: N.C5, dur: 0.28 }, { freq: N.G4, dur: 0.85 },
    ],
  },
  // Midnight: Carol of the Bells (Home Alone ostinato)
  blue: {
    label: 'Carol of the Bells',
    tempoScale: 0.92,
    instrument: 'bell',
    notes: [
      { freq: N.Bb4, dur: 0.24, harmony: N.G4 }, { freq: N.A4, dur: 0.12 }, { freq: N.Bb4, dur: 0.12 }, { freq: N.G4, dur: 0.24 },
      { freq: N.Bb4, dur: 0.24, harmony: N.G4 }, { freq: N.A4, dur: 0.12 }, { freq: N.Bb4, dur: 0.12 }, { freq: N.G4, dur: 0.24 },
      { freq: N.Bb4, dur: 0.24, harmony: N.Eb4 }, { freq: N.A4, dur: 0.12 }, { freq: N.Bb4, dur: 0.12 }, { freq: N.G4, dur: 0.24 },
      { freq: N.D5, dur: 0.24, harmony: N.Bb4 }, { freq: N.C5, dur: 0.12 }, { freq: N.D5, dur: 0.12 }, { freq: N.Bb4, dur: 0.24 },
      { freq: N.G5, dur: 0.24, harmony: N.G4 }, { freq: N.G5, dur: 0.12 }, { freq: N.G5, dur: 0.12 }, { freq: N.F5, dur: 0.12 }, { freq: N.Eb5, dur: 0.12 }, { freq: N.D5, dur: 0.45 },
    ],
  },
  // Fairy: Greensleeves / What Child Is This (golden harp)
  fairy: {
    label: 'Greensleeves',
    tempoScale: 1.05,
    instrument: 'harp',
    notes: [
      { freq: N.A4, dur: 0.26, harmony: N.A4 * 0.5 },
      { freq: N.C5, dur: 0.48 }, { freq: N.D5, dur: 0.24 },
      { freq: N.E5, dur: 0.36, harmony: N.C5 }, { freq: N.F5, dur: 0.16 }, { freq: N.E5, dur: 0.26 },
      { freq: N.D5, dur: 0.48, harmony: N.G4 }, { freq: N.B4, dur: 0.24 },
      { freq: N.G4, dur: 0.36 }, { freq: N.A4, dur: 0.16 }, { freq: N.B4, dur: 0.26 },
      { freq: N.C5, dur: 0.48, harmony: N.A4 }, { freq: N.A4, dur: 0.24 },
      { freq: N.A4, dur: 0.36 }, { freq: N.Gs4, dur: 0.16 }, { freq: N.A4, dur: 0.26 },
      { freq: N.B4, dur: 0.48, harmony: N.E4 }, { freq: N.Gs4, dur: 0.24 }, { freq: N.E4, dur: 0.55 },
    ],
  },
  // Neon: 8-bit Arcade Joy to the World
  neon: {
    label: '8-Bit Joy to the World',
    tempoScale: 0.9,
    instrument: 'chiptune',
    notes: [
      { freq: N.C6, dur: 0.36, harmony: N.C5 }, { freq: N.B5, dur: 0.26 }, { freq: N.A5, dur: 0.14 },
      { freq: N.G5, dur: 0.48, harmony: N.G4 }, { freq: N.F5, dur: 0.2 },
      { freq: N.E5, dur: 0.36, harmony: N.C5 }, { freq: N.D5, dur: 0.36 }, { freq: N.C5, dur: 0.52, harmony: N.C4 },
      { freq: N.G5, dur: 0.2 }, { freq: N.A5, dur: 0.44 }, { freq: N.A5, dur: 0.2 },
      { freq: N.B5, dur: 0.44 }, { freq: N.B5, dur: 0.2 }, { freq: N.C6, dur: 0.65, harmony: N.C5 },
    ],
  },
  // Lace: O Tannenbaum / O Christmas Tree (delicate music box)
  lace: {
    label: 'O Christmas Tree',
    tempoScale: 1.0,
    instrument: 'musicbox',
    notes: [
      { freq: N.C5, dur: 0.26 },
      { freq: N.F5, dur: 0.32, harmony: N.A4 }, { freq: N.F5, dur: 0.16 }, { freq: N.F5, dur: 0.42 },
      { freq: N.G5, dur: 0.24 },
      { freq: N.A5, dur: 0.32, harmony: N.C5 }, { freq: N.A5, dur: 0.16 }, { freq: N.A5, dur: 0.44 },
      { freq: N.A5, dur: 0.22 }, { freq: N.G5, dur: 0.22 }, { freq: N.A5, dur: 0.22 },
      { freq: N.Bb5, dur: 0.4, harmony: N.D5 }, { freq: N.E5, dur: 0.36 }, { freq: N.G5, dur: 0.36 }, { freq: N.F5, dur: 0.62, harmony: N.A4 },
    ],
  },
  // Glitch: Synthwave Carol of the Bells
  glitch: {
    label: 'Synthwave Bells',
    tempoScale: 0.85,
    instrument: 'synth',
    notes: [
      { freq: N.B4, dur: 0.2, harmony: N.E4 }, { freq: N.A4, dur: 0.1 }, { freq: N.B4, dur: 0.1 }, { freq: N.G4, dur: 0.2 },
      { freq: N.B4, dur: 0.2, harmony: N.E4 }, { freq: N.A4, dur: 0.1 }, { freq: N.B4, dur: 0.1 }, { freq: N.G4, dur: 0.2 },
      { freq: N.E5, dur: 0.18, harmony: N.G4 }, { freq: N.D5, dur: 0.12 }, { freq: N.C5, dur: 0.12 }, { freq: N.B4, dur: 0.22 },
      { freq: N.C5, dur: 0.18 }, { freq: N.B4, dur: 0.12 }, { freq: N.A4, dur: 0.12 }, { freq: N.G4, dur: 0.28 },
    ],
  },
  // Pink: Upbeat Pop Holiday Bounce (Jingle Bell Rock vibe)
  ribbon: {
    label: 'Pop Jingle Bounce',
    tempoScale: 0.92,
    instrument: 'synth',
    notes: [
      { freq: N.C5, dur: 0.2, harmony: N.E4 }, { freq: N.C5, dur: 0.2 }, { freq: N.C5, dur: 0.36 },
      { freq: N.B4, dur: 0.2, harmony: N.D4 }, { freq: N.B4, dur: 0.2 }, { freq: N.B4, dur: 0.36 },
      { freq: N.A4, dur: 0.22 }, { freq: N.B4, dur: 0.22 }, { freq: N.A4, dur: 0.22 }, { freq: N.E4, dur: 0.42 },
      { freq: N.G4, dur: 0.22 }, { freq: N.A4, dur: 0.22 }, { freq: N.G4, dur: 0.22 }, { freq: N.D5, dur: 0.48, harmony: N.G4 },
    ],
  },
};

export class HolidayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled = true;
  private loopTimer: number | null = null;
  private currentPreset: PresetId = 'plain';
  private stepIdx = 0;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.18;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    if (!on) {
      this.stopMusic();
    } else if (this.currentPreset !== 'plain') {
      this.playThemeMusic(this.currentPreset);
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  getTrackLabel(presetId: PresetId): string {
    return SOUNDTRACKS[presetId]?.label ?? 'Holiday Chime';
  }

  stopMusic(): void {
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }

  playThemeMusic(presetId: PresetId): void {
    this.currentPreset = presetId;
    this.stopMusic();
    if (!this.enabled || presetId === 'plain') return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const track = SOUNDTRACKS[presetId];
    this.stepIdx = 0;

    const tick = () => {
      if (!this.enabled || this.currentPreset !== presetId) return;
      const step = track.notes[this.stepIdx % track.notes.length];
      this.stepIdx++;

      if (step.freq > 0) {
        this.triggerNote(step.freq, step.dur * 1.15, track.instrument);
        if (step.harmony) {
          this.triggerNote(step.harmony, step.dur * 1.35, track.instrument, 0.42);
        }
      }

      const delayMs = Math.max(80, step.dur * track.tempoScale * 1000);
      this.loopTimer = window.setTimeout(tick, delayMs);
    };

    tick();
  }

  playMorphSfx(toView: 'qr' | 'tree'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const notes = toView === 'tree' ? [N.C5, N.E5, N.G5, N.C6] : [N.C6, N.G5, N.E5, N.C5];
    notes.forEach((freq, i) => {
      window.setTimeout(() => this.triggerNote(freq, 0.28, 'celesta', 0.45), i * 55);
    });
  }

  playToggleSfx(on: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.triggerNote(on ? N.G5 : N.D5, 0.16, 'musicbox', 0.45);
  }

  private triggerNote(
    freq: number,
    dur: number,
    instrument: ThemeSoundtrack['instrument'],
    level = 0.7
  ): void {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || freq <= 0) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    if (instrument === 'chiptune') {
      osc.type = 'square';
      osc2.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 0.5, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14 * level, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.9);
    } else if (instrument === 'synth') {
      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 1.004, now);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2600, now);
      filter.frequency.exponentialRampToValueAtTime(650, now + dur);
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18 * level, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      gain.connect(master);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + dur + 0.03);
      osc2.stop(now + dur + 0.03);
      return;
    } else if (instrument === 'bell' || instrument === 'musicbox') {
      osc.type = 'sine';
      osc2.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2.0, now); // bell harmonic overtone
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24 * level, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur * 1.25);
    } else if (instrument === 'harp') {
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22 * level, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur * 1.3);
    } else {
      // celesta
      osc.type = 'sine';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 3, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22 * level, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur * 1.1);
    }

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + dur * 1.4 + 0.04);
    osc2.stop(now + dur * 1.4 + 0.04);
  }
}
