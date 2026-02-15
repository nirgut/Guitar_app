import React, { useState, useEffect } from 'react';
import { AudioEngine } from '../services/audioService';

const Metronome: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(100);
  const [beats, setBeats] = useState(4);

  const engine = AudioEngine.getInstance();

  const togglePlay = () => {
    if (isPlaying) {
      engine.stopMetronome();
    } else {
      engine.startMetronome(bpm, beats);
    }
    setIsPlaying(!isPlaying);
  };

  const handleBpmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newBpm = parseInt(e.target.value);
    setBpm(newBpm);
    if (isPlaying) engine.setBpm(newBpm);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      engine.stopMetronome();
    };
  }, []);

  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700 flex flex-col items-center justify-center max-w-sm mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-purple-400">Metronome</h2>
      
      <div className="text-6xl font-black text-white mb-2 font-mono">
        {bpm} <span className="text-xl text-gray-500 font-normal">BPM</span>
      </div>

      <div className="w-full mb-6 px-4">
        <input 
          type="range" 
          min="40" 
          max="220" 
          value={bpm} 
          onChange={handleBpmChange} 
          className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-purple-500"
        />
      </div>

      <div className="flex space-x-4 items-center mb-6">
        <button 
          onClick={() => { const b = Math.max(40, bpm - 1); setBpm(b); if(isPlaying) engine.setBpm(b); }}
          className="w-10 h-10 rounded-full bg-gray-700 hover:bg-gray-600 text-white flex items-center justify-center font-bold text-xl transition-colors"
        >
          -
        </button>
         <button 
          onClick={() => { const b = Math.min(220, bpm + 1); setBpm(b); if(isPlaying) engine.setBpm(b); }}
          className="w-10 h-10 rounded-full bg-gray-700 hover:bg-gray-600 text-white flex items-center justify-center font-bold text-xl transition-colors"
        >
          +
        </button>
      </div>
      
      <button
        onClick={togglePlay}
        className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg transition-all transform hover:scale-105 ${
          isPlaying 
            ? 'bg-red-500 hover:bg-red-600 shadow-red-500/50' 
            : 'bg-green-500 hover:bg-green-600 shadow-green-500/50'
        }`}
      >
        {isPlaying ? (
          <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
        ) : (
          <svg className="w-10 h-10 text-white translate-x-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
        )}
      </button>

      <div className="mt-6 flex items-center space-x-2">
         <span className="text-gray-400 text-sm uppercase tracking-wider font-bold">Time Sig</span>
         <select 
            value={beats}
            onChange={(e) => {
                const b = parseInt(e.target.value);
                setBeats(b);
                if(isPlaying) {
                    engine.stopMetronome();
                    engine.startMetronome(bpm, b);
                }
            }}
            className="bg-gray-900 border border-gray-600 text-white text-sm rounded-lg focus:ring-purple-500 focus:border-purple-500 block p-2"
         >
            <option value="3">3/4</option>
            <option value="4">4/4</option>
            <option value="5">5/4</option>
            <option value="6">6/8</option>
         </select>
      </div>
    </div>
  );
};

export default Metronome;
