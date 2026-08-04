import React from 'react';

export function Crosshair() {
  return (
    <div className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-white rounded-full mix-blend-difference -translate-x-1/2 -translate-y-1/2 pointer-events-none z-50 opacity-80 shadow-[0_0_2px_rgba(0,0,0,0.5)]" />
  );
}
