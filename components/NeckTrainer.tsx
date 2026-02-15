import React, { useState, useEffect, useCallback } from 'react';
import { NotePosition, NoteName } from '../types';
import { NOTE_NAMES } from '../constants';
import Fretboard from './Fretboard';

const NeckTrainer: React.FC = () => {
  const [target, setTarget] = useState<NotePosition | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [timer, setTimer] = useState(5);
  const [timeLeft, setTimeLeft] = useState(0);
  const [revealTime, setRevealTime] = useState(1.5);

  const generateTarget = useCallback(() => {
    // Random string 1-6
    const string = Math.floor(Math.random() * 6) + 1;
    // Random fret 0-12
    const fret = Math.floor(Math.random() * 13);
    
    // Calculate note name (simplified logic assuming Standard E Tuning)
    // String Open Notes: E, B, G, D, A, E
    const openNotesIdx = [4, 11, 7, 2, 9, 4]; // Indices in NOTE_NAMES for strings 1-6
    const noteIdx = (openNotesIdx[string - 1] + fret) % 12;
    const noteName = NOTE_NAMES[noteIdx];

    setTarget({ string, fret, note: noteName });
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    let countdown: ReturnType<typeof setInterval>;

    if (isActive) {
      // Immediate first target
      if (!target) generateTarget();
      setTimeLeft(timer);

      // Countdown timer for visuals
      countdown = setInterval(() => {
        setTimeLeft((prev) => {
            if (prev <= 0.1) return timer;
            return prev - 0.1;
        });
      }, 100);

      // Change target every X seconds
      interval = setInterval(() => {
        generateTarget();
        setTimeLeft(timer);
      }, timer * 1000);
    } else {
        setTarget(null);
        setTimeLeft(0);
    }

    return () => {
      clearInterval(interval);
      clearInterval(countdown);
    };
  }, [isActive, timer, generateTarget, target]);

  const showAnswer = !isActive || (target && timeLeft <= revealTime);

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center">
      <div className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700 w-full mb-8 text-center">
        <h2 className="text-3xl font-bold mb-4 text-emerald-400">Neck Memorizer</h2>
        
        <div className="flex flex-wrap justify-center items-center gap-6 mb-8 bg-gray-900/50 p-4 rounded-xl">
            <div className="flex flex-col items-center">
                <label className="text-gray-400 text-xs mb-1 font-semibold uppercase">Total Time (s)</label>
                <input 
                    type="number" 
                    min="1" 
                    max="60" 
                    value={timer}
                    onChange={(e) => {
                        const val = Math.max(1, parseInt(e.target.value));
                        setTimer(val);
                        // Ensure reveal time is not greater than timer
                        if (revealTime >= val) setRevealTime(Math.max(0.5, val - 0.5));
                    }}
                    className="bg-gray-800 border border-gray-600 text-white rounded p-2 w-20 text-center focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
                    disabled={isActive}
                />
            </div>

            <div className="flex flex-col items-center">
                <label className="text-gray-400 text-xs mb-1 font-semibold uppercase">Reveal Last (s)</label>
                <input 
                    type="number" 
                    min="0.5" 
                    max={timer - 0.5} 
                    step="0.5"
                    value={revealTime}
                    onChange={(e) => setRevealTime(Math.min(timer - 0.5, parseFloat(e.target.value)))}
                    className="bg-gray-800 border border-gray-600 text-white rounded p-2 w-20 text-center focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
                    disabled={isActive}
                />
            </div>

            <div className="h-10 w-px bg-gray-700 mx-2"></div>

            <button
                onClick={() => setIsActive(!isActive)}
                className={`px-8 py-3 rounded-lg font-bold text-lg transition-colors shadow-lg min-w-[120px] ${
                    isActive 
                    ? 'bg-red-500 hover:bg-red-600 text-white' 
                    : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                }`}
            >
                {isActive ? 'Stop' : 'Start'}
            </button>
        </div>

        {/* Display Area */}
        <div className="h-56 flex items-center justify-center mb-4 relative">
            {isActive && target ? (
                <div className="animate-fade-in text-center">
                    <p className="text-gray-400 text-xl mb-4">Find this note:</p>
                    <div className="flex flex-col items-center justify-center gap-2">
                        <div className="flex items-baseline gap-4">
                            <span className="text-8xl font-black text-white">{target.note}</span>
                            <span className="text-3xl text-gray-400 font-light">String {target.string}</span>
                        </div>
                        
                        <div className={`mt-4 transition-all duration-300 ${showAnswer ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform -translate-y-4'}`}>
                            <div className="text-4xl text-emerald-400 font-mono font-bold bg-gray-900 px-6 py-2 rounded-lg border border-gray-700">
                                Fret {target.fret}
                            </div>
                        </div>
                        {!showAnswer && (
                             <div className="mt-4 text-4xl text-gray-700 font-mono font-bold select-none blur-sm">
                                Fret ?
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="text-gray-500 text-xl flex flex-col items-center">
                    <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
                    Press start to begin...
                </div>
            )}
        </div>

        {/* Progress Bar */}
        {isActive && (
            <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden relative">
                <div 
                    className={`h-full transition-all duration-100 ease-linear ${showAnswer ? 'bg-red-500' : 'bg-emerald-500'}`}
                    style={{ width: `${(timeLeft / timer) * 100}%` }}
                />
                {/* Reveal Marker */}
                <div 
                    className="absolute top-0 bottom-0 w-0.5 bg-white opacity-50" 
                    style={{ left: `${(1 - (revealTime / timer)) * 100}%` }}
                />
            </div>
        )}
      </div>

      <div className={`w-full transition-opacity duration-300 ${showAnswer ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
           <Fretboard 
                highlightedNotes={target ? [target] : []} 
                showNoteNames={true}
           />
           <p className="text-center text-gray-500 mt-2 text-sm">(Answer Reference)</p>
      </div>
    </div>
  );
};

export default NeckTrainer;