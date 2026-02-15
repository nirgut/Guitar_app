import React, { useState } from 'react';
import Fretboard from './Fretboard';
import { NotePosition, AIRequestStatus } from '../types';
import { identifyChord, ChordResult } from '../services/geminiService';
import { NOTE_NAMES } from '../constants';

const ChordFinder: React.FC = () => {
  const [selectedNotes, setSelectedNotes] = useState<NotePosition[]>([]);
  const [status, setStatus] = useState<AIRequestStatus>(AIRequestStatus.IDLE);
  const [result, setResult] = useState<ChordResult | null>(null);

  const toggleNote = (stringNum: number, fretNum: number) => {
    setSelectedNotes(prev => {
      const existingOnString = prev.find(n => n.string === stringNum);
      
      if (existingOnString) {
        if (existingOnString.fret === fretNum) {
          return prev.filter(n => n.string !== stringNum);
        } else {
          const openNotesIdx = [4, 11, 7, 2, 9, 4];
          const noteIdx = (openNotesIdx[stringNum - 1] + fretNum) % 12;
          const noteName = NOTE_NAMES[noteIdx];
          return prev.map(n => n.string === stringNum ? { string: stringNum, fret: fretNum, note: noteName } : n);
        }
      } else {
        const openNotesIdx = [4, 11, 7, 2, 9, 4];
        const noteIdx = (openNotesIdx[stringNum - 1] + fretNum) % 12;
        const noteName = NOTE_NAMES[noteIdx];
        return [...prev, { string: stringNum, fret: fretNum, note: noteName }];
      }
    });
    setResult(null);
  };

  const handleIdentify = async () => {
    if (selectedNotes.length < 2) return;
    setStatus(AIRequestStatus.LOADING);
    const data = await identifyChord(selectedNotes);
    if (data) {
      setResult(data);
      setStatus(AIRequestStatus.SUCCESS);
    } else {
      setStatus(AIRequestStatus.ERROR);
    }
  };

  const clearAll = () => {
    setSelectedNotes([]);
    setResult(null);
    setStatus(AIRequestStatus.IDLE);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 animate-fade-in">
      <div className="bg-gray-800 p-8 rounded-3xl shadow-2xl border border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Chord Finder</h2>
            <p className="text-gray-400">Select notes on the fretboard to identify the chord.</p>
          </div>
          <button 
            onClick={clearAll}
            className="text-gray-500 hover:text-white transition-colors text-sm font-bold uppercase tracking-widest"
          >
            Clear Fretboard
          </button>
        </div>

        <Fretboard 
          highlightedNotes={selectedNotes} 
          onNoteClick={toggleNote}
          showNoteNames={true}
          className="mb-8"
        />

        <div className="flex justify-center">
          <button
            onClick={handleIdentify}
            disabled={selectedNotes.length < 2 || status === AIRequestStatus.LOADING}
            className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold py-4 px-12 rounded-xl text-xl shadow-lg transform transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {status === AIRequestStatus.LOADING ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing...
              </>
            ) : 'Identify Chord'}
          </button>
        </div>
      </div>

      {result && (
        <div className="bg-gray-800 p-8 rounded-3xl shadow-2xl border border-emerald-500/30 animate-fade-in-up grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-gray-500 text-sm font-bold uppercase tracking-widest mb-2">Detected Chord</h3>
            <div className="text-6xl font-black text-emerald-400 mb-4">{result.name}</div>
            <p className="text-gray-300 leading-relaxed">{result.description}</p>
          </div>
          <div className="space-y-6">
            <div>
              <h4 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-3">Notes Involved</h4>
              <div className="flex flex-wrap gap-2">
                {result.notes?.map((note, i) => (
                  <span key={i} className="bg-gray-900 border border-gray-700 text-white px-4 py-2 rounded-lg font-bold font-mono text-lg">
                    {note}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-3">Intervals (Root: {result.notes?.[0] || '?'})</h4>
              <div className="flex flex-wrap gap-2">
                {result.intervals?.map((interval, i) => (
                  <span key={i} className="bg-emerald-900/20 border border-emerald-500/30 text-emerald-400 px-3 py-1 rounded font-bold font-mono">
                    {interval}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {status === AIRequestStatus.ERROR && (
        <div className="bg-red-900/20 border border-red-500/30 p-4 rounded-xl text-red-400 text-center">
          Oops! Gemini was unable to identify this shape. Ensure the API key is valid and the notes form a valid chord.
        </div>
      )}
    </div>
  );
};

export default ChordFinder;