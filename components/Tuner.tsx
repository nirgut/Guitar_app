import React from 'react';
import { AudioEngine } from '../services/audioService';
import { TUNER_STRINGS } from '../constants';

const Tuner: React.FC = () => {
  const engine = AudioEngine.getInstance();

  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700 flex flex-col items-center w-full max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-blue-400">Standard Tuner</h2>
      
      <div className="grid grid-cols-3 gap-6 w-full">
        {TUNER_STRINGS.slice().reverse().map((s) => (
          <div key={s.stringNum} className="flex flex-col items-center">
            <button
              onMouseDown={() => engine.playTone(s.frequency, s.stringNum)}
              onMouseUp={() => engine.stopTone(s.stringNum)}
              onMouseLeave={() => engine.stopTone(s.stringNum)}
              onTouchStart={(e) => { e.preventDefault(); engine.playTone(s.frequency, s.stringNum); }}
              onTouchEnd={(e) => { e.preventDefault(); engine.stopTone(s.stringNum); }}
              className="w-20 h-20 rounded-full bg-gray-900 border-4 border-blue-500 hover:border-blue-400 hover:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 transition-all flex flex-col items-center justify-center group active:scale-95"
            >
              <span className="text-2xl font-bold text-white group-hover:text-blue-200">{s.note}</span>
              <span className="text-xs text-gray-500 mt-1">{s.stringNum}</span>
            </button>
            <span className="text-gray-500 text-sm mt-2 font-mono">{s.frequency}Hz</span>
          </div>
        ))}
      </div>
      <p className="mt-8 text-gray-400 text-sm text-center">
        Press and hold a note to hear the tone.
      </p>
    </div>
  );
};

export default Tuner;
