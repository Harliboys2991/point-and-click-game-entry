// The Clockwork Conservatory — synthesised sound.
// No audio files: a soft glasshouse pad, water drops, brass clicks
// and small arpeggios are all made with WebAudio oscillators.

export class ConservatoryAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
    this.padTimer = 0;
  }

  ensureStarted() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    this.context = new AudioCtor();
    this.master = this.context.createGain();
    this.master.gain.value = this.muted ? 0 : 0.16;
    this.master.connect(this.context.destination);
    this.playPadChord();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.16, this.context.currentTime, 0.04);
    }
  }

  tone(frequency, seconds, type = 'sine', volume = 0.5, delay = 0, glideTo = null) {
    if (!this.context || !this.master) return;
    const start = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (glideTo) oscillator.frequency.exponentialRampToValueAtTime(glideTo, start + seconds);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain).connect(this.master);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.05);
  }

  playPadChord() {
    if (!this.context) return;
    const chords = [
      [196, 293.66, 392],
      [174.61, 261.63, 349.23],
      [164.81, 246.94, 329.63],
      [146.83, 220, 293.66],
    ];
    const chord = chords[Math.floor(this.padTimer) % chords.length];
    chord.forEach((note, index) => {
      this.tone(note, 5.8, index === 0 ? 'triangle' : 'sine', 0.055, index * 0.08);
    });
    this.padTimer += 1;
    window.setTimeout(() => this.playPadChord(), 5600);
  }

  click() { this.tone(740, 0.07, 'triangle', 0.18); }
  step() { this.tone(150, 0.05, 'sine', 0.05, 0, 110); }
  pickup() { [523.25, 659.25, 783.99].forEach((n, i) => this.tone(n, 0.22, 'sine', 0.22, i * 0.07)); }
  success() { [392, 523.25, 659.25, 1046.5].forEach((n, i) => this.tone(n, 0.42, 'triangle', 0.24, i * 0.09)); }
  wrong() { this.tone(220, 0.18, 'triangle', 0.16, 0, 196); }
  water() { this.tone(880, 0.34, 'sine', 0.16, 0, 440); this.tone(1174, 0.28, 'sine', 0.1, 0.12, 587); }
  gear() { [196, 196, 261.63].forEach((n, i) => this.tone(n, 0.13, 'square', 0.055, i * 0.11)); }
  chime() { this.tone(1318.5, 0.7, 'sine', 0.2); this.tone(1975.5, 0.55, 'sine', 0.1, 0.08); }
  dawn() { [261.63, 329.63, 392, 523.25, 659.25].forEach((n, i) => this.tone(n, 1.1, 'triangle', 0.22, i * 0.16)); }
}
