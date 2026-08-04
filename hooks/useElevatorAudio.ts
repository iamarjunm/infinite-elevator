'use client';

import { useEffect, useRef } from 'react';

export function useElevatorAudio(isMoving: boolean, doorState: 'open' | 'closed', floorId: number | string) {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const humOscillatorRef = useRef<OscillatorNode | null>(null);
  const humGainRef = useRef<GainNode | null>(null);
  const announcedFloorRef = useRef<string | number | null>(null);

  useEffect(() => {
    // Initialize Audio Context on first interaction
    const initAudio = () => {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
    };
    
    document.addEventListener('click', initAudio, { once: true });
    return () => { document.removeEventListener('click', initAudio); };
  }, []);

  // Handle Hum
  useEffect(() => {
    if (!audioCtxRef.current) return;
    
    if (isMoving) {
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      // Create low hum
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(55, ctx.currentTime); // Low frequency hum
      
      // Add a bit of rumble
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(56.5, ctx.currentTime);
      
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 1); // Fade in
      
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc2.start();
      
      humOscillatorRef.current = osc;
      humGainRef.current = gain;
      
    } else {
      if (humGainRef.current && audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        humGainRef.current.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5); // Fade out
        
        setTimeout(() => {
          if (humOscillatorRef.current) {
            try { humOscillatorRef.current.stop(); } catch (e) {}
          }
        }, 500);
      }
    }
  }, [isMoving]);

  // Handle Ding
  useEffect(() => {
    if (doorState === 'open' && !isMoving && audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 note
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 1); // Slight pitch drop
      
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.5);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 1.5);
      
      // Voice synthesis
      if ('speechSynthesis' in window && announcedFloorRef.current !== floorId) {
        announcedFloorRef.current = floorId;
        setTimeout(() => {
          // Cancel any ongoing speech
          window.speechSynthesis.cancel();
          
          let text = `Floor ${floorId}`;
          if (floorId === 1) text = "Floor 1, Lobby";
          else if (floorId === 8) text = "Floor 8, Executive Suite";
          else if (floorId === 420) text = "Floor 420, Botanical Gardens";
          else if (floorId === 666) text = "Floor 666, Inferno";
          else if (floorId === 2301) text = "Floor 2301, Undiscovered Sector";
          
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.rate = 0.9;
          utterance.pitch = 1.2;
          utterance.volume = 0.8;
          
          // Try to find a female English voice
          const voices = window.speechSynthesis.getVoices();
          const femaleVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Google UK English Female')));
          if (femaleVoice) {
            utterance.voice = femaleVoice;
          }
          
          window.speechSynthesis.speak(utterance);
        }, 600); // Slight delay after ding
      }
    }
  }, [doorState, isMoving, floorId]);
}
