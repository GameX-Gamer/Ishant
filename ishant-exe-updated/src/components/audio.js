import { CONFIG } from '../config.js';

/**
 * Web Audio API sound engine + drop-in real audio file support.
 * - Muted by default until the user explicitly toggles sound ON.
 * - Plays a cozy background ambient loop (or CONFIG.audio.bgMusic if configured).
 * - Supports crazy meme SFX (procedural or CONFIG.audio.memeSound).
 * - Supports looping Ishant saying "DTC" (CONFIG.audio.ishantDtc) with a funny synth fallback!
 */

class SoundEngine {
  constructor() {
    this.enabled = false;
    this.ctx = null;
    this.listeners = new Set();

    // Cozy ambient loop state
    this.bgTimer = null;
    this.bgStep = 0;
    this.bgEl = null;
    this.bgMode = 'cozy'; // 'cozy' | 'calm' | 'hype'
    this.scene = 'intro';

    // Ishant "DTC" voice loop state
    this.dtcLoopActive = false;
    this.dtcLoopTimer = null;
    this.dtcEl = null;

    // Optional real meme SFX audio element
    this.memeEl = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureContext();
      this.play('click');
      this.startBg();
      if (this.dtcLoopActive) this._beginDtcLoopTimer();
    } else {
      this.stopBg();
      this._haltDtcLoopTimer();
    }
    this.listeners.forEach((fn) => fn(this.enabled));
    return this.enabled;
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  setMood(mode = 'cozy') {
    this.bgMode = mode;
    if (this.bgEl) {
      this.bgEl.volume = mode === 'calm' ? 0.16 : 0.24;
    }
  }

  setScene(id) {
    const changesTrack = (this.scene === 'finale') !== (id === 'finale');
    this.scene = id;
    if (!changesTrack || !CONFIG.audio.finaleTrack) return;
    this.stopBg();
    this.bgEl = null;
    this.startBg();
  }

  /* ----------------------------------------------------------------------
   * COZY BACKGROUND AMBIENT LOOP
   * -------------------------------------------------------------------- */
  /** Pause the background music while a video is playing */
  holdBg(hold) {
    this.bgHeld = hold;
    if (hold) this.stopBg();
    else this.startBg();
  }

  startBg() {
    if (!this.enabled || this.bgHeld) return;
    const track = (this.scene === 'finale' && CONFIG.audio.finaleTrack) || CONFIG.audio.bgMusic;
    if (track) {
      if (!this.bgEl) {
        this.bgEl = new Audio(track);
        this.bgEl.loop = true;
        this.bgEl.volume = this.bgMode === 'calm' ? 0.16 : 0.24;
      }
      this.bgEl.play().catch((err) => {
        if (err.name !== 'AbortError' && this.enabled) this._startSynthBg();
      });
      return;
    }
    this._startSynthBg();
  }

  _startSynthBg() {
    if (this.bgTimer) return;
    // Soft lo-fi major-7th / add9 progression (cozy, nostalgic, never harsh)
    const chords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0] // Gadd9
    ];

    const playChord = () => {
      if (!this.enabled) return;
      const chord = chords[this.bgStep % chords.length];
      this.bgStep += 1;
      const gainLevel = this.bgMode === 'calm' ? 0.014 : this.bgMode === 'hype' ? 0.018 : 0.016;
      const dur = this.bgMode === 'calm' ? 2.6 : 2.1;

      chord.forEach((f, idx) => {
        this.tone({
          freq: f,
          duration: dur,
          type: 'sine',
          gain: gainLevel,
          delay: idx * 0.055
        });
      });
      // Soft bass anchor note
      this.tone({
        freq: chord[0] / 2,
        duration: dur * 0.9,
        type: 'triangle',
        gain: gainLevel * 0.85
      });
    };

    playChord();
    this.bgTimer = window.setInterval(playChord, 2300);
  }

  stopBg() {
    if (this.bgTimer) {
      clearInterval(this.bgTimer);
      this.bgTimer = null;
    }
    if (this.bgEl) {
      this.bgEl.pause();
    }
  }

  /* ----------------------------------------------------------------------
   * ISHANT "DTC" LOOP MEME SOUND (Drop in public/assets/audio/ishant-dtc.mp3)
   * -------------------------------------------------------------------- */
  setDtcLoop(active) {
    this.dtcLoopActive = active;
    if (active && this.enabled) {
      this._beginDtcLoopTimer();
    } else {
      this._haltDtcLoopTimer();
    }
  }

  _beginDtcLoopTimer() {
    this._haltDtcLoopTimer();
    if (CONFIG.audio.ishantDtc) {
      if (!this.dtcEl) {
        this.dtcEl = new Audio(CONFIG.audio.ishantDtc);
        this.dtcEl.loop = true;
        this.dtcEl.volume = 0.55;
      }
      this.dtcEl.play().catch(() => this._startFallbackDtcLoop());
      return;
    }
    this._startFallbackDtcLoop();
  }

  _startFallbackDtcLoop() {
    const chirp = () => {
      if (!this.enabled || !this.dtcLoopActive) return;
      // Playful 3-syllable rhythmic motif: "D - T - C!"
      this.tone({ freq: 392, endFreq: 420, duration: 0.09, type: 'square', gain: 0.03, delay: 0 });
      this.tone({ freq: 523.25, endFreq: 554, duration: 0.09, type: 'square', gain: 0.03, delay: 0.14 });
      this.tone({ freq: 659.25, endFreq: 493.88, duration: 0.18, type: 'sawtooth', gain: 0.028, delay: 0.28 });
    };
    chirp();
    this.dtcLoopTimer = window.setInterval(chirp, 2100);
  }

  _haltDtcLoopTimer() {
    if (this.dtcLoopTimer) {
      clearInterval(this.dtcLoopTimer);
      this.dtcLoopTimer = null;
    }
    if (this.dtcEl) {
      this.dtcEl.pause();
    }
  }

  /* ----------------------------------------------------------------------
   * CORE SYNTH HELPER
   * -------------------------------------------------------------------- */
  tone({ freq = 440, endFreq = null, duration = 0.08, type = 'triangle', gain = 0.08, delay = 0 }) {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const vol = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.02);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(vol);
    vol.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  /* ----------------------------------------------------------------------
   * SFX + CRAZY MEME SOUNDS
   * -------------------------------------------------------------------- */
  play(name) {
    if (!this.enabled) return;
    switch (name) {
      case 'click':
        this.tone({ freq: 520, endFreq: 760, duration: 0.06, type: 'square', gain: 0.04 });
        break;
      case 'stamp':
        this.tone({ freq: 170, endFreq: 55, duration: 0.14, type: 'sawtooth', gain: 0.085 });
        this.tone({ freq: 90, endFreq: 40, duration: 0.16, type: 'triangle', gain: 0.095 });
        break;
      case 'pop':
        this.tone({ freq: 380, endFreq: 690, duration: 0.09, type: 'triangle', gain: 0.065 });
        break;
      case 'jump':
        this.tone({ freq: 240, endFreq: 620, duration: 0.13, type: 'triangle', gain: 0.07 });
        break;
      case 'ticket':
        this.tone({ freq: 659.25, duration: 0.06, type: 'triangle', gain: 0.075, delay: 0 });
        this.tone({ freq: 987.77, duration: 0.11, type: 'triangle', gain: 0.075, delay: 0.05 });
        break;
      case 'bump':
        this.tone({ freq: 160, endFreq: 48, duration: 0.22, type: 'sawtooth', gain: 0.09 });
        break;
      case 'horn':
        this.tone({ freq: 295, duration: 0.14, type: 'sawtooth', gain: 0.042, delay: 0 });
        this.tone({ freq: 370, duration: 0.14, type: 'sawtooth', gain: 0.038, delay: 0 });
        this.tone({ freq: 295, duration: 0.22, type: 'sawtooth', gain: 0.042, delay: 0.19 });
        this.tone({ freq: 370, duration: 0.22, type: 'sawtooth', gain: 0.038, delay: 0.19 });
        break;
      case 'coin':
        this.tone({ freq: 740, duration: 0.07, type: 'triangle', gain: 0.07, delay: 0 });
        this.tone({ freq: 1080, duration: 0.14, type: 'triangle', gain: 0.07, delay: 0.06 });
        break;
      case 'meme':
        if (CONFIG.audio.memeSound) {
          if (!this.memeEl) this.memeEl = new Audio(CONFIG.audio.memeSound);
          this.memeEl.currentTime = 0;
          this.memeEl.volume = 0.65;
          this.memeEl.play().catch(() => this._playSynthMeme());
        } else {
          this._playSynthMeme();
        }
        break;
      case 'error':
        this.tone({ freq: 210, endFreq: 130, duration: 0.18, type: 'sawtooth', gain: 0.06 });
        break;
      case 'chord':
        [261.63, 329.63, 392.0, 493.88].forEach((f, i) => {
          this.tone({ freq: f, duration: 0.95, type: 'sine', gain: 0.032, delay: i * 0.07 });
        });
        break;
      case 'glitch':
        this.tone({ freq: 160, endFreq: 90, duration: 0.12, type: 'square', gain: 0.055, delay: 0 });
        this.tone({ freq: 620, endFreq: 210, duration: 0.1, type: 'sawtooth', gain: 0.05, delay: 0.09 });
        this.tone({ freq: 920, endFreq: 120, duration: 0.14, type: 'square', gain: 0.05, delay: 0.16 });
        break;
      default:
        break;
    }
  }

  _playSynthMeme() {
    // Vine-boom sub drop + wacky cartoon boing
    this.tone({ freq: 140, endFreq: 32, duration: 0.42, type: 'sine', gain: 0.22, delay: 0 });
    this.tone({ freq: 260, endFreq: 880, duration: 0.12, type: 'triangle', gain: 0.06, delay: 0.08 });
    this.tone({ freq: 880, endFreq: 320, duration: 0.18, type: 'sawtooth', gain: 0.045, delay: 0.2 });
  }
}

export const sound = new SoundEngine();
