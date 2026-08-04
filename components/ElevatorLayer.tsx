'use client';

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Elevator3D } from './Elevator3D';

export default function ElevatorLayer({ doorState, isMoving, floorId, onLocationChange, floors, currentIndex, handleMove, displayedFloor }: any) {
  return (
    <div id="canvas-container" className={`w-full h-full absolute inset-0 z-10 pointer-events-auto`}>
      <Canvas camera={{ position: [0, 1.5, 1], fov: 75 }} gl={{ alpha: true }}>
        <React.Suspense fallback={null}>
          <Elevator3D doorState={doorState} isMoving={isMoving} floorId={floorId} onLocationChange={onLocationChange} floors={floors} currentIndex={currentIndex} handleMove={handleMove} displayedFloor={displayedFloor} />
        </React.Suspense>
      </Canvas>
    </div>
  );
}
