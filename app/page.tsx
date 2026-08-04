'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { floors } from '@/components/Floors';
import { ChevronUp, ChevronDown, Bell } from 'lucide-react';
import { useElevatorAudio } from '@/hooks/useElevatorAudio';
import { Crosshair } from '@/components/Crosshair';

const ElevatorLayer = dynamic(() => import('@/components/ElevatorLayer'), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-black flex items-center justify-center text-white">Loading Engine...</div>
});

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [targetIndex, setTargetIndex] = useState(0);
  const [doorState, setDoorState] = useState<'open' | 'closed'>('closed');
  const [isMoving, setIsMoving] = useState(false);
  const [displayedFloor, setDisplayedFloor] = useState(floors[0].id);
  const [inElevator, setInElevator] = useState(true);
  const [pointerLocked, setPointerLocked] = useState(false);

  useElevatorAudio(isMoving, doorState, displayedFloor);

  useEffect(() => {
    const handleDeath = () => {
      // Just keep them on the same floor, don't close doors or anything.
      // We can trigger a small screen flash or just let them stay.
    };
    window.addEventListener('trigger-death', handleDeath);
    return () => window.removeEventListener('trigger-death', handleDeath);
  }, []);


  useEffect(() => {
    setMounted(true);
    setTimeout(() => {
      setDoorState('open');
    }, 1000);

    const handlePointerLockChange = () => {
      setPointerLocked(document.pointerLockElement !== null);
    };

    document.addEventListener('pointerlockchange', handlePointerLockChange);
    return () => document.removeEventListener('pointerlockchange', handlePointerLockChange);
  }, []);

  const handleMove = (newIndex: number) => {
    if (newIndex === currentIndex || newIndex < 0 || newIndex >= floors.length || isMoving) return;
    
    setIsMoving(true);
    setTargetIndex(newIndex);
    setDoorState('closed');
    
    const indexDiff = Math.abs(newIndex - currentIndex);
    const timePerStep = 500; 
    const totalTravelTime = 3500 + (indexDiff * timePerStep);
    
    const direction = newIndex > currentIndex ? 1 : -1;
    
    setTimeout(() => {
      let passedSteps = 0;
      const intervalTime = totalTravelTime / indexDiff;
      
      const interval = setInterval(() => {
        passedSteps++;
        if (passedSteps < indexDiff) {
          const intermediateIndex = currentIndex + (direction * passedSteps);
          setDisplayedFloor(floors[intermediateIndex].id);
        } else {
          clearInterval(interval);
        }
      }, intervalTime);

      setTimeout(() => {
        clearInterval(interval);
        setDisplayedFloor(floors[newIndex].id);
        setCurrentIndex(newIndex);
        setTimeout(() => {
          setIsMoving(false);
          setDoorState('open');
        }, 500); 
      }, totalTravelTime);
      
    }, 1000); 
  };

  if (!mounted) return null;

  return (
    <main className="w-full h-screen relative bg-zinc-950 overflow-hidden flex font-sans select-none">
      
      {/* 3D World */}
      <ElevatorLayer 
        doorState={doorState} 
        isMoving={isMoving} 
        floorId={displayedFloor} 
        onLocationChange={setInElevator}
        floors={floors}
        currentIndex={currentIndex}
        handleMove={handleMove}
        displayedFloor={displayedFloor}
      />

      <Crosshair />

      {/* Instructional Overlay */}
      {(!pointerLocked && inElevator) && (
        <div className="absolute inset-x-0 bottom-12 z-50 flex justify-center pointer-events-none">
          <div className="bg-black/80 text-white px-6 py-3 rounded-full text-sm font-medium tracking-wide shadow-2xl border border-white/10 backdrop-blur-md">
            Click anywhere to interact • WASD to walk • Space to jump • F for flashlight
          </div>
        </div>
      )}
      
      {(!pointerLocked && !inElevator) && (
        <div className="absolute inset-x-0 bottom-12 z-50 flex justify-center pointer-events-none">
          <div className="bg-black/80 text-white px-6 py-3 rounded-full text-sm font-medium tracking-wide shadow-2xl border border-white/10 backdrop-blur-md">
            Click anywhere to walk • WASD to move • Space to jump • F for flashlight • Return to the elevator to travel
          </div>
        </div>
      )}

    </main>
  );
}
