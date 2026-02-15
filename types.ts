export type NoteName = 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F' | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B';

export interface NotePosition {
  string: number; // 1-6 (1 is high E)
  fret: number; // 0-24
  note?: NoteName;
}

export interface Drill {
  id: string;
  title: string;
  description: string;
  notes: NotePosition[];
  suggestedBpm?: number;
}

export interface TriadQuestion {
  root: NoteName;
  quality: 'Major' | 'Minor' | 'Diminished' | 'Augmented';
  inversion: 'Root' | '1st Inv' | '2nd Inv';
  stringSet: string; // e.g. "Strings 1-2-3"
}

export interface TunerString {
  name: string;
  frequency: number;
  note: string;
  octave: number;
  stringNum: number;
}

// Gemini Types
export enum AIRequestStatus {
  IDLE = 'idle',
  LOADING = 'loading',
  SUCCESS = 'success',
  ERROR = 'error',
}
