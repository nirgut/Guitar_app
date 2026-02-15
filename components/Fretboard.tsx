import React from 'react';
import { NotePosition } from '../types';

interface FretboardProps {
  highlightedNotes?: NotePosition[];
  showNoteNames?: boolean;
  className?: string;
  onNoteClick?: (string: number, fret: number) => void;
}

const STRINGS = 6;
const FRETS = 15; // Show up to 15 frets for visibility

const Fretboard: React.FC<FretboardProps> = ({ 
  highlightedNotes = [], 
  showNoteNames = false, 
  className = '',
  onNoteClick
}) => {
  
  // Simple check if a position is highlighted
  const getHighlight = (stringNum: number, fretNum: number) => {
    return highlightedNotes.find(n => n.string === stringNum && n.fret === fretNum);
  };

  const stringY = (stringIndex: number) => 30 + (stringIndex * 35);

  // Markers (dots)
  const markers = [3, 5, 7, 9, 12, 15];

  return (
    <div className={`overflow-x-auto ${className} bg-gray-800 rounded-lg shadow-xl p-4 border border-gray-700`}>
      <div style={{ minWidth: '800px' }}>
        <svg width="100%" height="240" viewBox={`0 0 ${FRETS * 60 + 50} 240`}>
            {/* Fretboard Background */}
            <rect x="20" y="20" width={FRETS * 60} height="185" fill="#362c26" rx="4" />
            
            {/* Frets */}
            {Array.from({ length: FRETS + 1 }).map((_, i) => (
                <line 
                    key={`fret-${i}`} 
                    x1={20 + i * 60} 
                    y1="20" 
                    x2={20 + i * 60} 
                    y2="205" 
                    stroke="#9ca3af" 
                    strokeWidth={i === 0 ? 6 : 2} // Nut is thicker
                />
            ))}

            {/* Fret Markers (Dots) */}
            {markers.map(m => {
                const cx = 20 + (m * 60) - 30;
                if (m > FRETS) return null;
                const isDouble = m === 12;
                if (isDouble) {
                     return (
                         <g key={`marker-${m}`}>
                             <circle cx={cx} cy={stringY(1) + 17.5} r="6" fill="#888" opacity="0.6" />
                             <circle cx={cx} cy={stringY(3) + 17.5} r="6" fill="#888" opacity="0.6" />
                         </g>
                     )
                }
                return <circle key={`marker-${m}`} cx={cx} cy={112.5} r="6" fill="#888" opacity="0.6" />
            })}

            {/* Strings */}
            {Array.from({ length: STRINGS }).map((_, i) => {
                const stringNum = i + 1; // 1 to 6
                // String thickness
                const thickness = 1 + (i * 0.5);
                return (
                    <line 
                        key={`string-${i}`} 
                        x1="20" 
                        y1={stringY(i)} 
                        x2={20 + FRETS * 60} 
                        y2={stringY(i)} 
                        stroke="#e5e7eb" 
                        strokeWidth={thickness} 
                    />
                );
            })}

            {/* Highlighted Notes */}
            {highlightedNotes.map((note, idx) => {
                if (note.fret > FRETS) return null;
                // string 1 is top visually in my map, but normally 1 is bottom (high E).
                // Let's render: index 0 -> string 1 (High E) -> top
                const sIdx = note.string - 1; 
                const cx = note.fret === 0 ? 10 : 20 + (note.fret * 60) - 30;
                const cy = stringY(sIdx);
                
                return (
                    <g key={`note-${idx}`} className="pointer-events-none">
                        <circle cx={cx} cy={cy} r="12" fill="#ef4444" stroke="#fff" strokeWidth="2" />
                        {showNoteNames && note.note && (
                             <text x={cx} y={cy} dy="4" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">{note.note}</text>
                        )}
                        {!showNoteNames && (
                             <text x={cx} y={cy} dy="4" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">{note.fret}</text>
                        )}
                    </g>
                );
            })}

            {/* Interactive Layer */}
            {onNoteClick && Array.from({ length: STRINGS }).map((_, sIdx) => {
                const stringNum = sIdx + 1;
                const y = stringY(sIdx);
                
                return Array.from({ length: FRETS + 1 }).map((_, fIdx) => {
                    const fretNum = fIdx;
                    const x = fretNum === 0 ? 10 : 20 + (fretNum * 60) - 30;
                    
                    return (
                        <circle 
                            key={`target-${stringNum}-${fretNum}`}
                            cx={x}
                            cy={y}
                            r="18"
                            fill="transparent"
                            className="cursor-pointer hover:fill-white/10 transition-colors"
                            onClick={() => onNoteClick(stringNum, fretNum)}
                        />
                    );
                });
            })}
        </svg>
      </div>
    </div>
  );
};

export default Fretboard;