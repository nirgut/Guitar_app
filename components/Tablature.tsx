import React, { useRef, useEffect } from 'react';
import { NotePosition } from '../types';

interface TablatureProps {
  notes?: NotePosition[];
  className?: string;
}

const Tablature: React.FC<TablatureProps> = ({ notes = [], className = '' }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (scrollRef.current && notes) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [notes?.length]);

  const getStringLabel = (num: number) => {
    switch(num) {
      case 1: return 'e';
      case 2: return 'B';
      case 3: return 'G';
      case 4: return 'D';
      case 5: return 'A';
      case 6: return 'E';
      default: return '';
    }
  };

  return (
    <div 
        ref={scrollRef}
        className={`overflow-x-auto bg-gray-900 p-4 rounded-lg border border-gray-700 shadow-inner ${className}`}
    >
      <div className="relative min-w-max py-2">
         {[1, 2, 3, 4, 5, 6].map(stringNum => (
           <div key={stringNum} className="relative h-8 flex items-center">
              <div className="absolute left-8 right-0 h-px bg-gray-600 top-1/2 transform -translate-y-1/2"></div>
              
              <div className="absolute left-0 w-8 text-gray-500 font-mono text-sm font-bold select-none sticky left-0 bg-gray-900 z-20">
                {getStringLabel(stringNum)}
              </div>

              <div className="flex pl-8">
                 {(notes || []).map((note, idx) => (
                    <div key={idx} className="w-10 flex justify-center items-center relative z-10 shrink-0"> 
                       {note.string === stringNum ? (
                          <div className="bg-gray-900 px-1 text-emerald-400 font-bold font-mono text-lg leading-none transform transition-transform duration-200 hover:scale-125 cursor-default">
                            {note.fret}
                          </div>
                       ) : (
                           <span className="opacity-0">-</span>
                       )}
                    </div>
                 ))}
                 <div className="w-10"></div>
              </div>
           </div>
         ))}
      </div>
    </div>
  );
};

export default Tablature;