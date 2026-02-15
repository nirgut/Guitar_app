import { TUNER_STRINGS } from '../constants';

export class AudioEngine {
  private static instance: AudioEngine;
  private audioCtx: AudioContext | null = null;
  
  // Metronome State
  private isPlaying: boolean = false;
  private bpm: number = 60;
  private nextNoteTime: number = 0.0;
  private timerID: number | null = null;
  private lookahead: number = 25.0; // ms
  private scheduleAheadTime: number = 0.1; // s
  private currentBeat: number = 0;
  private beatsPerMeasure: number = 4;
  
  // Tuner Oscillators
  private activeOscillators: Map<number, OscillatorNode> = new Map();
  private masterGain: GainNode | null = null;

  private constructor() {}

  public static getInstance(): AudioEngine {
    if (!AudioEngine.instance) {
      AudioEngine.instance = new AudioEngine();
    }
    return AudioEngine.instance;
  }

  private initAudioContext() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = 0.5;
      this.masterGain.connect(this.audioCtx.destination);
    }
  }

  public async resumeContext() {
    this.initAudioContext();
    if (this.audioCtx?.state === 'suspended') {
      await this.audioCtx.resume();
    }
  }

  // --- Global Control ---
  public stopAll() {
    this.stopMetronome();
    this.activeOscillators.forEach((osc) => {
        try {
            osc.stop();
            osc.disconnect();
        } catch (e) {
            // ignore
        }
    });
    this.activeOscillators.clear();
  }

  // --- Metronome Logic ---

  public startMetronome(bpm: number, beats: number) {
    this.resumeContext().then(() => {
      this.isPlaying = true;
      this.bpm = bpm;
      this.beatsPerMeasure = beats;
      this.currentBeat = 0;
      if (this.audioCtx) {
        this.nextNoteTime = this.audioCtx.currentTime;
      }
      this.scheduler();
    });
  }

  public stopMetronome() {
    this.isPlaying = false;
    if (this.timerID !== null) {
      window.clearTimeout(this.timerID);
      this.timerID = null;
    }
  }

  public setBpm(bpm: number) {
    this.bpm = bpm;
  }

  private nextNote() {
    const secondsPerBeat = 60.0 / this.bpm;
    this.nextNoteTime += secondsPerBeat;
    this.currentBeat++;
    if (this.currentBeat === this.beatsPerMeasure) {
      this.currentBeat = 0;
    }
  }

  private scheduleNote(beatNumber: number, time: number) {
    if (!this.audioCtx || !this.masterGain) return;

    const osc = this.audioCtx.createOscillator();
    const envelope = this.audioCtx.createGain();

    osc.connect(envelope);
    envelope.connect(this.masterGain);

    // Accent the first beat
    if (beatNumber === 0) {
      osc.frequency.value = 1000;
    } else {
      osc.frequency.value = 800;
    }

    envelope.gain.value = 1;
    envelope.gain.exponentialRampToValueAtTime(1, time + 0.001);
    envelope.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

    osc.start(time);
    osc.stop(time + 0.055);
  }

  private scheduler() {
    if (!this.audioCtx) return;

    // While there are notes that will need to play before the next interval, schedule them
    while (this.nextNoteTime < this.audioCtx.currentTime + this.scheduleAheadTime) {
      this.scheduleNote(this.currentBeat, this.nextNoteTime);
      this.nextNote();
    }

    if (this.isPlaying) {
      this.timerID = window.setTimeout(() => this.scheduler(), this.lookahead);
    }
  }

  // --- Tuner & Drill Logic ---

  private getFrequency(stringNum: number, fret: number): number {
    const openString = TUNER_STRINGS.find(s => s.stringNum === stringNum);
    if (!openString) return 0;
    return openString.frequency * Math.pow(2, fret / 12);
  }

  public playFret(stringNum: number, fret: number, duration: number = 0.5) {
    this.resumeContext();
    if (!this.audioCtx || !this.masterGain) return;
    
    const freq = this.getFrequency(stringNum, fret);
    if (freq === 0) return;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    
    osc.type = 'triangle'; // Smoother for sequence playback
    osc.frequency.value = freq;
    
    osc.connect(gain);
    gain.connect(this.masterGain);

    const now = this.audioCtx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    
    osc.start(now);
    osc.stop(now + duration + 0.1);
  }

  public playTone(frequency: number, stringNum: number) {
    this.resumeContext();
    if (!this.audioCtx || !this.masterGain) return;
    
    // Stop existing for this string if any
    this.stopTone(stringNum);

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    
    osc.type = 'sawtooth'; 
    osc.frequency.value = frequency;
    
    osc.connect(gain);
    gain.connect(this.masterGain);

    gain.gain.setValueAtTime(0, this.audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.4, this.audioCtx.currentTime + 0.1);
    
    osc.start();
    this.activeOscillators.set(stringNum, osc);

    // Auto-fade out after 4 seconds if not stopped manually
    gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 4);
    osc.stop(this.audioCtx.currentTime + 4);
    setTimeout(() => {
        if (this.activeOscillators.get(stringNum) === osc) {
            this.activeOscillators.delete(stringNum);
        }
    }, 4000);
  }

  public stopTone(stringNum: number) {
    const osc = this.activeOscillators.get(stringNum);
    if (osc) {
      try {
        osc.stop();
        osc.disconnect();
      } catch (e) {
        // ignore if already stopped
      }
      this.activeOscillators.delete(stringNum);
    }
  }
}