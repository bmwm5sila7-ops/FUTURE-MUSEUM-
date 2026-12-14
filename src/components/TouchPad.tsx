import React from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';

interface TouchPadProps {
  onMove: (x: number, z: number) => void;
}

/**
 * Compact ergonomic directional control pad for walking smoothly
 * inside the 3D museum on phones, tablets, or mouse-only devices.
 */
export const TouchPad: React.FC<TouchPadProps> = ({ onMove }) => {
  const stop = () => onMove(0, 0);

  return (
    <div
      aria-label="Zal bo'ylab yurish tugmalari"
      className="fixed left-4 bottom-28 z-20 grid grid-cols-3 gap-1 p-1.5 bg-white/92 border border-slate-300 rounded-xl shadow-md select-none touch-none"
    >
      <div />
      <button
        type="button"
        aria-label="Oldinga yurish"
        onPointerDown={() => onMove(0, 1)}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        className="w-11 h-11 flex items-center justify-center rounded-lg bg-slate-100 active:bg-slate-900 active:text-white text-slate-800 border border-slate-200 transition-colors"
      >
        <ChevronUp size={18} />
      </button>
      <div />

      <button
        type="button"
        aria-label="Chapga yurish"
        onPointerDown={() => onMove(-1, 0)}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        className="w-11 h-11 flex items-center justify-center rounded-lg bg-slate-100 active:bg-slate-900 active:text-white text-slate-800 border border-slate-200 transition-colors"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        type="button"
        aria-label="Orqaga yurish"
        onPointerDown={() => onMove(0, -1)}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        className="w-11 h-11 flex items-center justify-center rounded-lg bg-slate-100 active:bg-slate-900 active:text-white text-slate-800 border border-slate-200 transition-colors"
      >
        <ChevronDown size={18} />
      </button>
      <button
        type="button"
        aria-label="O'ngga yurish"
        onPointerDown={() => onMove(1, 0)}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        className="w-11 h-11 flex items-center justify-center rounded-lg bg-slate-100 active:bg-slate-900 active:text-white text-slate-800 border border-slate-200 transition-colors"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
};
