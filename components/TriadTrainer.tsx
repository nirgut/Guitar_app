import React, { useState } from 'react';
import { NoteName, TriadQuestion } from '../types';
import { NOTE_NAMES } from '../constants';

const QUALITIES = ['Major', 'Minor', 'Diminished', 'Augmented'] as const;
const INVERSIONS = ['Root', '1st Inv', '2nd Inv'] as const;
const STRING_SETS = ['6-5-4', '5-4-3', '4-3-2', '3-2-1'];

const TriadTrainer: React.FC = () => {
  const [question, setQuestion] = useState<TriadQuestion | null>(null);

  const nextTriad = () => {
    const root = NOTE_NAMES[Math.floor(Math.random() * NOTE_NAMES.length)];
    const quality = QUALITIES[Math.floor(Math.random() * QUALITIES.length)];
    const inversion = INVERSIONS[Math.floor(Math.random() * INVERSIONS.length)];
    const stringSet = STRING_SETS[Math.floor(Math.random() * STRING_SETS.length)];

    setQuestion({ root, quality, inversion, stringSet });
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto">
        <div className="bg-gray-800 rounded-3xl p-8 shadow-2xl border border-gray-700 w-full text-center">
            <h2 className="text-3xl font-bold mb-6 text-amber-400">Triad Explorer</h2>
            
            <div className="bg-gray-900 rounded-xl p-8 min-h-[240px] flex flex-col items-center justify-center mb-8 border border-gray-800">
                {question ? (
                    <div className="space-y-4 animate-fade-in-up">
                        <div className="text-xl text-gray-400 uppercase tracking-widest">Find this Triad</div>
                        <div className="text-7xl font-black text-white">{question.root} <span className="text-4xl font-light text-amber-400">{question.quality}</span></div>
                        <div className="flex items-center justify-center space-x-4 mt-4">
                            <span className="bg-gray-700 px-4 py-2 rounded-lg text-lg text-gray-200">{question.inversion}</span>
                            <span className="bg-gray-700 px-4 py-2 rounded-lg text-lg text-gray-200">Strings {question.stringSet}</span>
                        </div>
                    </div>
                ) : (
                     <div className="text-gray-600 text-xl">Ready for a challenge?</div>
                )}
            </div>

            <button 
                onClick={nextTriad}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold py-4 px-8 rounded-xl text-xl shadow-lg transform transition hover:scale-[1.02] active:scale-95"
            >
                {question ? 'Next Triad' : 'Start'}
            </button>
        </div>
    </div>
  );
};

export default TriadTrainer;
