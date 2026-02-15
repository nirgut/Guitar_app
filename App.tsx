import React, { useState, useEffect } from 'react';
import Metronome from './components/Metronome';
import Tuner from './components/Tuner';
import NeckTrainer from './components/NeckTrainer';
import TriadTrainer from './components/TriadTrainer';
import DrillTrainer from './components/DrillTrainer';
import ChordFinder from './components/ChordFinder';
import { AudioEngine } from './services/audioService';

enum AppMode {
  METRONOME = 'metronome',
  TUNER = 'tuner',
  NECK = 'neck',
  TRIADS = 'triads',
  DRILLS = 'drills',
  CHORDS = 'chords'
}

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.DRILLS);

  // Stop any playing audio when the mode changes
  useEffect(() => {
    AudioEngine.getInstance().stopAll();
  }, [mode]);

  const renderContent = () => {
    switch (mode) {
      case AppMode.METRONOME:
        return (
            <div className="flex justify-center mt-12">
                <Metronome />
            </div>
        );
      case AppMode.TUNER:
        return (
            <div className="flex justify-center mt-12">
                <Tuner />
            </div>
        );
      case AppMode.NECK:
        return <NeckTrainer />;
      case AppMode.TRIADS:
        return <TriadTrainer />;
      case AppMode.DRILLS:
        return <DrillTrainer />;
      case AppMode.CHORDS:
        return <ChordFinder />;
      default:
        return <DrillTrainer />;
    }
  };

  const NavButton = ({ label, targetMode }: { label: string, targetMode: AppMode }) => (
    <button
      onClick={() => setMode(targetMode)}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
        mode === targetMode 
          ? 'bg-gray-100 text-gray-900 shadow-md' 
          : 'text-gray-400 hover:text-white hover:bg-gray-800'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      {/* Header / Nav */}
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
                FretMaster
              </span>
            </div>
            <nav className="hidden md:flex space-x-2">
              <NavButton label="Drills & AI" targetMode={AppMode.DRILLS} />
              <NavButton label="Chord Finder" targetMode={AppMode.CHORDS} />
              <NavButton label="Neck Trainer" targetMode={AppMode.NECK} />
              <NavButton label="Triads" targetMode={AppMode.TRIADS} />
              <NavButton label="Tuner" targetMode={AppMode.TUNER} />
              <NavButton label="Metronome" targetMode={AppMode.METRONOME} />
            </nav>
            {/* Mobile Menu Button - Simplified for demo */}
            <div className="md:hidden">
               <select 
                value={mode}
                onChange={(e) => setMode(e.target.value as AppMode)}
                className="bg-gray-800 text-white border border-gray-700 rounded p-1"
               >
                   <option value={AppMode.DRILLS}>Drills</option>
                   <option value={AppMode.CHORDS}>Chords</option>
                   <option value={AppMode.NECK}>Neck</option>
                   <option value={AppMode.TRIADS}>Triads</option>
                   <option value={AppMode.TUNER}>Tuner</option>
                   <option value={AppMode.METRONOME}>Metronome</option>
               </select>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 md:p-8">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 border-t border-gray-800 py-6 text-center text-gray-600 text-sm">
        <p>&copy; {new Date().getFullYear()} FretMaster Pro. Practice everyday.</p>
      </footer>
    </div>
  );
};

export default App;