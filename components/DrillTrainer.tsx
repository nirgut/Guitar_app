import React, { useState, useEffect, useRef } from 'react';
import { INITIAL_DRILLS, NOTE_NAMES } from '../constants';
import { Drill, AIRequestStatus, NotePosition } from '../types';
import Fretboard from './Fretboard';
import Metronome from './Metronome';
import Tablature from './Tablature';
import { generateDrill } from '../services/geminiService';
import { AudioEngine } from '../services/audioService';

const STORAGE_KEY = 'fretmaster_custom_drills';

const DrillTrainer: React.FC = () => {
  // Initialize state with robust error handling for localStorage
  const [drills, setDrills] = useState<Drill[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [...INITIAL_DRILLS];
      const customDrills = JSON.parse(saved);
      return Array.isArray(customDrills) ? [...INITIAL_DRILLS, ...customDrills] : [...INITIAL_DRILLS];
    } catch (e) {
      console.error("Failed to load drills from storage", e);
      return [...INITIAL_DRILLS];
    }
  });
  
  const [currentDrill, setCurrentDrill] = useState<Drill>(drills[0] || INITIAL_DRILLS[0]);
  const [playbackBpm, setPlaybackBpm] = useState<number>(currentDrill.suggestedBpm || 80);
  const [aiPrompt, setAiPrompt] = useState('');
  const [status, setStatus] = useState<AIRequestStatus>(AIRequestStatus.IDLE);
  const [isPlaybackActive, setIsPlaybackActive] = useState(false);
  const [currentNoteIndex, setCurrentNoteIndex] = useState<number | null>(null);
  
  const playbackTimeoutRef = useRef<number | null>(null);

  // Sync playback BPM when current drill changes
  useEffect(() => {
    setPlaybackBpm(currentDrill.suggestedBpm || 80);
    stopPlayback();
  }, [currentDrill.id]);

  // Creator Mode State
  const [isCreatorMode, setIsCreatorMode] = useState(false);
  const [draftDrill, setDraftDrill] = useState<{
    title: string;
    description: string;
    bpm: number;
    notes: NotePosition[];
  }>({
    title: '',
    description: '',
    bpm: 80,
    notes: []
  });

  // Persist only custom drills to localStorage whenever the drills list changes
  useEffect(() => {
    const customDrills = drills.filter(d => 
        !INITIAL_DRILLS.some(initial => initial.id === d.id)
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customDrills));
  }, [drills]);

  const stopPlayback = () => {
    setIsPlaybackActive(false);
    setCurrentNoteIndex(null);
    if (playbackTimeoutRef.current) {
        window.clearTimeout(playbackTimeoutRef.current);
        playbackTimeoutRef.current = null;
    }
  };

  const playDrill = async () => {
    if (isPlaybackActive) {
        stopPlayback();
        return;
    }

    const engine = AudioEngine.getInstance();
    await engine.resumeContext();
    
    setIsPlaybackActive(true);
    const notes = currentDrill.notes || [];
    const interval = 60000 / playbackBpm;

    const playNote = (index: number) => {
        if (index >= notes.length) {
            setIsPlaybackActive(false);
            setCurrentNoteIndex(null);
            return;
        }

        setCurrentNoteIndex(index);
        const note = notes[index];
        engine.playFret(note.string, note.fret, (interval / 1000) * 0.8);
        
        playbackTimeoutRef.current = window.setTimeout(() => {
            playNote(index + 1);
        }, interval);
    };

    playNote(0);
  };

  useEffect(() => {
    return () => stopPlayback();
  }, []);

  const randomizeDrill = () => {
    if (drills.length === 0) return;
    const random = drills[Math.floor(Math.random() * drills.length)];
    setCurrentDrill(random);
    setIsCreatorMode(false);
    stopPlayback();
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setStatus(AIRequestStatus.LOADING);
    
    const result = await generateDrill(aiPrompt);
    
    if (result) {
        setDrills(prev => [...prev, result]);
        setCurrentDrill(result);
        setStatus(AIRequestStatus.SUCCESS);
        setAiPrompt('');
    } else {
        setStatus(AIRequestStatus.ERROR);
    }
  };

  const deleteDrill = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Delete this drill permanently?')) {
        setDrills(prev => {
            const next = prev.filter(d => d.id !== id);
            if (currentDrill.id === id) {
                setCurrentDrill(INITIAL_DRILLS[0]);
            }
            return next;
        });
    }
  };

  const addNoteToSequence = (string: number, fret: number) => {
    setDraftDrill(prev => {
         const openNotesIdx = [4, 11, 7, 2, 9, 4];
         const noteIdx = (openNotesIdx[string - 1] + fret) % 12;
         const noteName = NOTE_NAMES[noteIdx];
         const newNotes = [...(prev.notes || []), { string, fret, note: noteName }];
         return { ...prev, notes: newNotes };
    });
  };
  
  const undoLastNote = () => {
      setDraftDrill(prev => ({
          ...prev, notes: (prev.notes || []).slice(0, -1)
      }));
  };

  const clearSequence = () => {
      setDraftDrill(prev => ({ ...prev, notes: [] }));
  };

  const saveDraftDrill = () => {
    if (!draftDrill.title.trim()) {
        alert("Please enter a title");
        return;
    }
    if (!draftDrill.notes || draftDrill.notes.length === 0) {
        alert("Please add at least one note");
        return;
    }

    const newDrill: Drill = {
        id: `custom-${Date.now()}`,
        title: draftDrill.title,
        description: draftDrill.description || 'Custom user drill',
        suggestedBpm: draftDrill.bpm,
        notes: draftDrill.notes
    };

    setDrills(prev => [...prev, newDrill]);
    setCurrentDrill(newDrill);
    setIsCreatorMode(false);
    setDraftDrill({ title: '', description: '', bpm: 80, notes: [] });
  };

  return (
    <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
            {!isCreatorMode ? (
                <div className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700 animate-fade-in">
                    <div className="flex flex-col sm:flex-row justify-between items-start mb-6 gap-4">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <h2 className="text-3xl font-bold text-white">{currentDrill.title}</h2>
                                {currentDrill.id.startsWith('custom-') && (
                                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full uppercase font-bold tracking-tighter">User</span>
                                )}
                                {currentDrill.id.startsWith('ai-gen-') && (
                                    <span className="text-[10px] bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full uppercase font-bold tracking-tighter">AI</span>
                                )}
                            </div>
                            <p className="text-gray-400 text-lg leading-relaxed">{currentDrill.description}</p>
                        </div>
                        <div className="flex space-x-2">
                             <button 
                                onClick={() => setIsCreatorMode(true)}
                                className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition text-sm whitespace-nowrap border border-gray-600"
                             >
                                + New Drill
                            </button>
                            <button 
                                onClick={randomizeDrill}
                                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition text-sm whitespace-nowrap"
                            >
                                Random Drill
                            </button>
                        </div>
                    </div>

                    <div className="mt-8 relative">
                        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                            <h3 className="text-gray-500 text-sm font-bold uppercase tracking-wider">Tablature</h3>
                            
                            <div className="flex items-center gap-4 bg-gray-900/50 p-2 rounded-xl border border-gray-700">
                                <div className="flex items-center gap-2 px-2 border-r border-gray-700 mr-2">
                                    <span className="text-xs text-gray-500 font-bold uppercase">Speed</span>
                                    <input 
                                        type="number" 
                                        value={playbackBpm}
                                        onChange={(e) => setPlaybackBpm(Math.max(20, Math.min(300, parseInt(e.target.value) || 60)))}
                                        className="w-16 bg-gray-800 border border-gray-600 text-white text-sm rounded p-1 text-center font-bold focus:ring-1 focus:ring-emerald-500 outline-none"
                                    />
                                    <span className="text-[10px] text-gray-500 font-bold">BPM</span>
                                </div>
                                <button 
                                    onClick={playDrill}
                                    className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold text-sm transition-all shadow-md active:scale-95 ${
                                        isPlaybackActive 
                                        ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/20' 
                                        : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20'
                                    }`}
                                >
                                    {isPlaybackActive ? (
                                        <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg> Stop</>
                                    ) : (
                                        <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg> Play Drill</>
                                    )}
                                </button>
                            </div>
                        </div>
                        <Tablature 
                          notes={currentDrill.notes || []} 
                          className={`${isPlaybackActive ? 'ring-2 ring-emerald-500 ring-opacity-50' : ''}`} 
                        />
                        {isPlaybackActive && (
                            <div className="mt-2 text-center text-xs text-emerald-400 font-mono animate-pulse">
                                Playing at {playbackBpm} BPM...
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700 animate-fade-in">
                    <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
                        <h2 className="text-2xl font-bold text-emerald-400">Create Custom Drill</h2>
                        <button onClick={() => setIsCreatorMode(false)} className="text-gray-400 hover:text-white">Cancel</button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div>
                            <label className="block text-gray-400 text-sm mb-1 font-bold">Drill Title</label>
                            <input 
                                type="text"
                                className="w-full bg-gray-900 border border-gray-600 rounded p-2 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                                placeholder="e.g. My Warmup Routine"
                                value={draftDrill.title}
                                onChange={e => setDraftDrill({...draftDrill, title: e.target.value})}
                            />
                        </div>
                        <div>
                             <label className="block text-gray-400 text-sm mb-1 font-bold">Default BPM</label>
                             <input 
                                type="number"
                                className="w-full bg-gray-900 border border-gray-600 rounded p-2 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                                value={draftDrill.bpm}
                                onChange={e => setDraftDrill({...draftDrill, bpm: parseInt(e.target.value) || 60})}
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-gray-400 text-sm mb-1 font-bold">Description (Optional)</label>
                            <input 
                                type="text"
                                className="w-full bg-gray-900 border border-gray-600 rounded p-2 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                                placeholder="Notes about this drill..."
                                value={draftDrill.description}
                                onChange={e => setDraftDrill({...draftDrill, description: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="mb-4">
                        <div className="flex justify-between items-end mb-2">
                            <p className="text-sm text-gray-400">Tap fretboard to add notes to sequence:</p>
                            <div className="space-x-2">
                                <button onClick={undoLastNote} className="text-xs bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded transition disabled:opacity-30" disabled={!draftDrill.notes || draftDrill.notes.length === 0}>Undo</button>
                                <button onClick={clearSequence} className="text-xs bg-red-900/50 hover:bg-red-800 text-red-200 px-2 py-1 rounded transition disabled:opacity-30" disabled={!draftDrill.notes || draftDrill.notes.length === 0}>Clear</button>
                            </div>
                        </div>
                        <Fretboard 
                            highlightedNotes={draftDrill.notes && draftDrill.notes.length > 0 ? [draftDrill.notes[draftDrill.notes.length - 1]] : []} 
                            onNoteClick={addNoteToSequence}
                            className="border-2 border-emerald-500/30 mb-4"
                        />
                        <p className="text-xs text-gray-500 mb-1 font-bold uppercase tracking-widest">Preview Sequence</p>
                        <Tablature notes={draftDrill.notes || []} />
                    </div>

                    <div className="flex justify-end mt-6">
                        <button onClick={saveDraftDrill} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg transition-all active:scale-95">Save Drill</button>
                    </div>
                </div>
            )}

            {!isCreatorMode && (
                <div className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700">
                     <h3 className="text-xl font-bold text-purple-400 mb-4 flex items-center">
                        <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        AI Smart Coach
                     </h3>
                     <div className="flex flex-col sm:flex-row gap-4">
                        <input 
                            type="text" 
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                            placeholder="e.g. 'Advanced legato lick in A minor'"
                            className="flex-1 bg-gray-900 border border-gray-600 text-white rounded-lg p-3 focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                        <button
                            onClick={handleAiGenerate}
                            disabled={status === AIRequestStatus.LOADING}
                            className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center whitespace-nowrap"
                        >
                            {status === AIRequestStatus.LOADING ? 'Generating...' : 'Generate Drill'}
                        </button>
                     </div>
                </div>
            )}
        </div>
        
        <div className="lg:col-span-1">
             <div className="sticky top-6 space-y-6">
                <div className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700">
                    <Metronome />
                     <div className="mt-4 text-center text-gray-500 text-sm">
                        {isCreatorMode ? (
                            <span>Target: <span className="text-emerald-400 font-bold">{draftDrill.bpm} BPM</span></span>
                        ) : (
                            <span>Suggested: <span className="text-white font-bold">{currentDrill.suggestedBpm || 60} BPM</span></span>
                        )}
                     </div>
                </div>

                <div className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700 flex flex-col max-h-[600px]">
                    <h3 className="text-xl font-bold text-gray-300 mb-4 flex justify-between items-center">
                        Drill Library
                        <span className="text-xs bg-gray-700 text-gray-400 py-1 px-2 rounded-full">{drills.length}</span>
                    </h3>
                    <div className="overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                        {drills.map((drill, idx) => {
                            const isCustom = drill.id.startsWith('custom-') || drill.id.startsWith('ai-gen-');
                            return (
                                <div key={drill.id || idx} className="group relative">
                                    <button
                                        onClick={() => {
                                            setCurrentDrill(drill);
                                            setIsCreatorMode(false);
                                            stopPlayback();
                                        }}
                                        className={`w-full text-left p-3 rounded-lg transition-all border flex flex-col ${
                                            currentDrill.id === drill.id && !isCreatorMode
                                            ? 'bg-emerald-900/30 border-emerald-500/50 text-emerald-100 shadow-sm'
                                            : 'bg-gray-900/50 border-gray-700 text-gray-400 hover:bg-gray-700 hover:text-gray-200 shadow-sm'
                                        }`}
                                    >
                                        <div className="flex justify-between items-start w-full">
                                            <span className="font-semibold text-sm truncate pr-6">{drill.title}</span>
                                            {isCustom && (
                                                <div className="flex items-center">
                                                     <button 
                                                        onClick={(e) => deleteDrill(e, drill.id)}
                                                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity absolute right-2 top-2"
                                                        title="Delete Drill"
                                                     >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                     </button>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-[10px] font-mono opacity-60">{drill.suggestedBpm} BPM</span>
                                            <span className="text-[10px] font-mono opacity-60">•</span>
                                            <span className="text-[10px] font-mono opacity-60">{(drill.notes || []).length} notes</span>
                                        </div>
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Training Tips */}
                <div className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700">
                    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Practice Tips</h3>
                    <ul className="text-xs text-gray-400 space-y-3">
                        <li className="flex gap-2">
                            <span className="text-emerald-500 font-bold">1.</span>
                            Start at 50% speed until you have zero mistakes.
                        </li>
                        <li className="flex gap-2">
                            <span className="text-emerald-500 font-bold">2.</span>
                            Focus on "economy of motion"—keep fingers close to frets.
                        </li>
                        <li className="flex gap-2">
                            <span className="text-emerald-500 font-bold">3.</span>
                            Use the AI Smart Coach to generate specific variations.
                        </li>
                    </ul>
                </div>
             </div>
        </div>
    </div>
  );
};

export default DrillTrainer;