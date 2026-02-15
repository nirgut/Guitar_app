import { TunerString, NoteName, Drill } from './types';

export const TUNER_STRINGS: TunerString[] = [
  { name: 'E', frequency: 329.63, note: 'E', octave: 4, stringNum: 1 },
  { name: 'B', frequency: 246.94, note: 'B', octave: 3, stringNum: 2 },
  { name: 'G', frequency: 196.00, note: 'G', octave: 3, stringNum: 3 },
  { name: 'D', frequency: 146.83, note: 'D', octave: 3, stringNum: 4 },
  { name: 'A', frequency: 110.00, note: 'A', octave: 2, stringNum: 5 },
  { name: 'E', frequency: 82.41, note: 'E', octave: 2, stringNum: 6 },
];

export const NOTE_NAMES: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const INITIAL_DRILLS: Drill[] = [
  {
    id: 'spider-1',
    title: 'Spider Walk (Basic)',
    description: '1-2-3-4 pattern on each string starting from Low E. Focus on minimizing finger movement.',
    suggestedBpm: 60,
    notes: [
      { string: 6, fret: 1 }, { string: 6, fret: 2 }, { string: 6, fret: 3 }, { string: 6, fret: 4 },
      { string: 5, fret: 1 }, { string: 5, fret: 2 }, { string: 5, fret: 3 }, { string: 5, fret: 4 },
      { string: 4, fret: 1 }, { string: 4, fret: 2 }, { string: 4, fret: 3 }, { string: 4, fret: 4 },
      { string: 3, fret: 1 }, { string: 3, fret: 2 }, { string: 3, fret: 3 }, { string: 3, fret: 4 },
      { string: 2, fret: 1 }, { string: 2, fret: 2 }, { string: 2, fret: 3 }, { string: 2, fret: 4 },
      { string: 1, fret: 1 }, { string: 1, fret: 2 }, { string: 1, fret: 3 }, { string: 1, fret: 4 },
    ]
  },
  {
    id: 'pentatonic-em',
    title: 'E Minor Pentatonic (Pos 1)',
    description: 'Standard box shape for E Minor Pentatonic.',
    suggestedBpm: 80,
    notes: [
      { string: 6, fret: 0 }, { string: 6, fret: 3 },
      { string: 5, fret: 0 }, { string: 5, fret: 2 },
      { string: 4, fret: 0 }, { string: 4, fret: 2 },
      { string: 3, fret: 0 }, { string: 3, fret: 2 },
      { string: 2, fret: 0 }, { string: 2, fret: 3 },
      { string: 1, fret: 0 }, { string: 1, fret: 3 },
    ]
  }
];
