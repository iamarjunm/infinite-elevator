'use client';
import React, { useEffect, useState } from 'react';

const Floor82 = () => (
  <div className="w-full h-full bg-orange-100 flex flex-col items-center justify-center p-8 text-center text-orange-900 font-serif">
    <h1 className="text-5xl md:text-7xl font-bold mb-8 tracking-widest uppercase border-b-4 border-orange-900 pb-4">Schola Cattus</h1>
    <div className="w-64 h-64 object-cover rounded-full border-8 border-orange-900 shadow-2xl mb-8 bg-black"></div>
    <p className="text-3xl italic max-w-2xl">"Meowus maximus in domo est. Purrfectio requirit tempus."</p>
    <p className="mt-4 text-xl opacity-75">- Ancient Feline Proverb</p>
  </div>
);

const Floor391 = () => (
  <div className="w-full h-full bg-zinc-900 flex items-center justify-center text-white p-8">
    <div className="rotate-180 transform flex flex-col items-center text-center">
      <h1 className="text-6xl font-black mb-6 text-purple-400">sdrawkcaB dlroW</h1>
      <p className="text-2xl max-w-xl text-zinc-400">.esnes sekam gnihtyreve erehw ,193 roolF ot emocleW .nwod edispu si gnihtyrevE</p>
      <div className="mt-12 flex gap-4">
        <div className="w-24 h-24 bg-blue-500 rounded-full animate-bounce"></div>
        <div className="w-24 h-24 bg-red-500 rounded-lg animate-spin"></div>
      </div>
    </div>
  </div>
);

const Floor2301 = () => (
  <div className="w-full h-full bg-black flex flex-col items-center justify-center p-8 relative overflow-hidden">
    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,white_1px,transparent_1px)] bg-[length:24px_24px]"></div>
    <div className="z-10 text-center flex flex-col items-center">
      <div className="w-32 h-32 border-4 border-emerald-500 rounded-full flex items-center justify-center mb-8 shadow-[0_0_50px_rgba(16,185,129,0.5)]">
        <span className="text-emerald-500 text-6xl">?</span>
      </div>
      <h1 className="text-5xl font-mono text-emerald-500 mb-6 tracking-[0.2em] uppercase">Undiscovered Sector</h1>
      <p className="text-emerald-500/70 text-xl font-mono max-w-lg">Nobody has found this floor yet. You are the first. The void welcomes you.</p>
    </div>
  </div>
);

const Floor1 = () => (
  <div className="w-full h-full bg-sky-100 flex flex-col items-center justify-center p-8 text-sky-900">
    <h1 className="text-6xl font-black mb-4 uppercase">Lobby</h1>
    <p className="text-2xl">Welcome to the Infinite Elevator.</p>
  </div>
);

const Floor42 = () => (
  <div className="w-full h-full bg-indigo-900 flex items-center justify-center text-white">
    <h1 className="text-8xl font-black opacity-20 hover:opacity-100 transition-opacity duration-1000">42</h1>
  </div>
);

const Floor99 = () => (
  <div className="w-full h-full bg-red-600 flex items-center justify-center text-white font-mono">
    <div className="text-center animate-pulse">
      <h1 className="text-7xl font-bold mb-4">CONTAINMENT BREACH</h1>
      <p className="text-2xl">Return to elevator immediately.</p>
    </div>
  </div>
);

const Floor777 = () => (
  <div className="w-full h-full bg-yellow-400 flex flex-col items-center justify-center text-yellow-900">
    <h1 className="text-8xl font-black mb-4">JACKPOT</h1>
    <div className="flex gap-4 text-6xl">
      <span>🍒</span><span>🍒</span><span>🍒</span>
    </div>
  </div>
);

const Floor404 = () => (
  <div className="w-full h-full bg-blue-700 flex flex-col items-start justify-center p-20 font-mono text-white">
    <h1 className="text-6xl mb-8 bg-white text-blue-700 px-4 inline-block">ERROR 404</h1>
    <p className="text-2xl mb-4">A fatal exception 0E has occurred at 0028:C0011E36.</p>
    <p className="text-2xl mb-12">* Press any key to continue (just kidding, you can't).</p>
    <div className="w-4 h-8 bg-white animate-pulse"></div>
  </div>
);

const Floor888 = () => (
  <div className="w-full h-full bg-pink-100 flex items-center justify-center">
    <div className="grid grid-cols-3 gap-4">
      {Array.from({length: 9}).map((_, i) => (
        <div key={i} className="w-24 h-24 bg-pink-300 rounded-full animate-bounce" style={{animationDelay: `${i * 0.1}s`}}></div>
      ))}
    </div>
  </div>
);

const Floor1999 = () => (
  <div className="w-full h-full bg-black overflow-hidden relative">
    <div className="absolute inset-0 text-green-500 font-mono text-sm leading-none opacity-50 whitespace-pre overflow-hidden flex flex-col">
       {Array.from({length: 50}).map((_, i) => (
         <div key={i} className="animate-marquee whitespace-nowrap" style={{animationDelay: `${Math.random() * 2}s`, animationDuration: `${5 + Math.random() * 10}s`}}>
           {Array.from({length: 100}).map(() => String.fromCharCode(33 + Math.random() * 93)).join('')}
         </div>
       ))}
    </div>
    <div className="absolute inset-0 flex items-center justify-center z-10">
      <h1 className="text-6xl text-white font-bold bg-black/80 px-8 py-4 border border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.5)]">THE MATRIX</h1>
    </div>
  </div>
);

const Floor13 = () => (
  <div className="w-full h-full bg-zinc-950 flex flex-col items-center justify-center p-8 text-zinc-500 font-serif overflow-hidden relative">
    <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(0,0,0,0.5)_10px,rgba(0,0,0,0.5)_20px)] opacity-20"></div>
    <h1 className="text-8xl md:text-9xl font-black mb-4 z-10 text-zinc-800 drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">13</h1>
    <p className="text-2xl z-10 text-center tracking-widest uppercase">The Floor That Doesn't Exist</p>
    <div className="mt-12 text-zinc-700 animate-pulse">Watch your step...</div>
  </div>
);

const Floor8 = () => (
  <div className="w-full h-full bg-emerald-900 flex flex-col items-center justify-center p-8 text-emerald-100 font-serif text-center relative">
    <div className="absolute inset-0 bg-emerald-950/50 backdrop-blur-sm z-0"></div>
    <div className="z-10 flex flex-col items-center">
      <h1 className="text-6xl md:text-8xl font-bold mb-6 tracking-widest border-b border-emerald-400/30 pb-4">Executive Suite</h1>
      <p className="text-2xl italic opacity-80 max-w-lg mb-12">"Prosperity through synergy and vertical integration."</p>
      <div className="w-full h-[1px] bg-emerald-500/50 w-64"></div>
    </div>
  </div>
);

const Floor101 = () => (
  <div className="w-full h-full bg-zinc-100 flex flex-col items-center justify-center p-8 text-zinc-900 text-center">
    <h1 className="text-6xl md:text-8xl font-black mb-4 tracking-tighter uppercase">Room 101</h1>
    <p className="text-2xl opacity-60 font-mono">You know what is in Room 101, Winston.</p>
    <div className="mt-12 w-32 h-32 bg-black rounded-full shadow-[0_0_50px_rgba(0,0,0,0.5)] flex items-center justify-center text-white">
      <div className="w-16 h-16 bg-red-600 rounded-full animate-ping"></div>
    </div>
  </div>
);

const Floor420 = () => (
  <div className="w-full h-full bg-gradient-to-b from-green-900 to-green-600 flex flex-col items-center justify-center p-8 text-green-100 font-sans relative overflow-hidden">
    <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_center,white_1px,transparent_5px)] bg-[length:30px_30px]"></div>
    <h1 className="text-9xl font-black mb-4 z-10 drop-shadow-[0_0_20px_rgba(0,0,0,0.5)] text-green-200">420</h1>
    <p className="text-4xl z-10 font-bold uppercase tracking-[0.3em] opacity-80">Botanical Gardens</p>
  </div>
);

const Floor666 = () => (
  <div className="w-full h-full bg-red-950 flex flex-col items-center justify-center p-8 text-red-500 font-serif relative overflow-hidden">
    <div className="absolute inset-0 bg-red-900/10 z-0 mix-blend-overlay"></div>
    <div className="z-10 flex flex-col items-center text-center">
      <h1 className="text-7xl md:text-9xl font-black mb-6 tracking-widest drop-shadow-[0_0_10px_rgba(255,0,0,0.8)] uppercase">Inferno</h1>
      <p className="text-3xl italic opacity-70">"Abandon all hope, ye who enter here."</p>
      <div className="mt-12 w-full max-w-md h-[2px] bg-gradient-to-r from-transparent via-red-600 to-transparent"></div>
    </div>
  </div>
);

export const floors = [
  { id: 1, component: Floor1 },
  { id: 8, component: Floor8 },
  { id: 13, component: Floor13 },
  { id: 42, component: Floor42 },
  { id: 82, component: Floor82 },
  { id: 99, component: Floor99 },
  { id: 101, component: Floor101 },
  { id: 391, component: Floor391 },
  { id: 404, component: Floor404 },
  { id: 420, component: Floor420 },
  { id: 666, component: Floor666 },
  { id: 777, component: Floor777 },
  { id: 888, component: Floor888 },
  { id: 1999, component: Floor1999 },
  { id: 2301, component: Floor2301 },
];
