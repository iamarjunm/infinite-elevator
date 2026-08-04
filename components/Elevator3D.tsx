'use client';
import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls, Text } from '@react-three/drei';
import { Player } from './Player';
import { floors3D } from './Floors3D';

export function Elevator3D({ doorState, isMoving, floorId, onLocationChange, floors, currentIndex, handleMove, displayedFloor }: any) {
  const leftDoorRef = useRef<THREE.Mesh>(null);
  const rightDoorRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const { camera, scene } = useThree();
  
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (document.pointerLockElement) {
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
        const intersects = raycaster.intersectObjects(scene.children, true);
        if (intersects.length > 0) {
          const first = intersects[0].object;
          if (first.userData && first.userData.onClick) {
             first.userData.onClick();
          }
        }
      }
    };
    window.addEventListener('mousedown', handleClick);
    return () => window.removeEventListener('mousedown', handleClick);
  }, [camera, scene]);
  
  useFrame((state, delta) => {
    // Always aim raycaster from the center when pointer is locked
    if (document.pointerLockElement) {
      state.pointer.set(0, 0);
      state.raycaster.setFromCamera(state.pointer, state.camera);
    }
    
    // Door animation
    if (leftDoorRef.current && rightDoorRef.current) {
      const targetX = doorState === 'open' ? -2.0 : -1.1;
      leftDoorRef.current.position.x = THREE.MathUtils.lerp(leftDoorRef.current.position.x, targetX, delta * 3);
      rightDoorRef.current.position.x = THREE.MathUtils.lerp(rightDoorRef.current.position.x, Math.abs(targetX), delta * 3);
    }
    
    // Rumble effect
    if (isMoving && groupRef.current) {
      groupRef.current.position.y = (Math.random() - 0.5) * 0.05;
    } else if (groupRef.current) {
      groupRef.current.position.y = 0;
    }
  });

  const CurrentFloor = floors3D[floorId] || floors3D[1];

  return (
    <>
      <Player doorState={doorState} isMoving={isMoving} onLocationChange={onLocationChange} />
      <PointerLockControls selector="#canvas-container" />
      
      {(!isMoving || doorState === 'open') && <CurrentFloor />}

      <group ref={groupRef}>
        {/* Elevator Walls - Silver/Metallic */}
        {/* Left Wall */}
        <mesh position={[-2.2, 2.5, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[4.5, 5.1]} />
          <meshStandardMaterial color="#b0b5ba" metalness={0.7} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        {/* Right Wall */}
        <mesh position={[2.2, 2.5, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[4.5, 5.1]} />
          <meshStandardMaterial color="#b0b5ba" metalness={0.7} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        {/* Back Wall */}
        <mesh position={[0, 2.5, 2.2]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[4.5, 5.1]} />
          <meshStandardMaterial color="#b0b5ba" metalness={0.7} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        
        {/* 3D Elevator Control Panel on the right wall */}
        <group position={[2.18, 2.5, 0]} rotation={[0, -Math.PI / 2, 0]}>
          {/* Panel Base */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1.5, 2.5, 0.05]} />
            <meshStandardMaterial color="#3f3f46" metalness={0.8} roughness={0.2} />
          </mesh>
          
          {/* Brand */}
          <Text position={[0, 1.1, 0.03]} fontSize={0.08} color="#d4d4d8" anchorX="center" anchorY="middle">
            SCHINDLER
          </Text>

          {/* Display */}
          <mesh position={[0, 0.8, 0.03]}>
            <planeGeometry args={[1.2, 0.4]} />
            <meshBasicMaterial color="#000000" />
          </mesh>
          <Text position={[0, 0.8, 0.04]} fontSize={0.3} color="#ef4444" anchorX="center" anchorY="middle">
            {displayedFloor.toString()}
          </Text>

          {/* Up / Down Buttons */}
          <group position={[-0.4, 0.4, 0.03]}>
            <mesh 
              onClick={(e) => { e.stopPropagation(); handleMove(currentIndex + 1); }} 
              userData={{ onClick: () => handleMove(currentIndex + 1) }}
              onPointerOver={(e) => (document.body.style.cursor = 'pointer')}
              onPointerOut={(e) => (document.body.style.cursor = 'auto')}
            >
              <boxGeometry args={[0.3, 0.2, 0.04]} />
              <meshStandardMaterial color={currentIndex >= floors.length - 1 || isMoving ? "#3f3f46" : "#52525b"} />
            </mesh>
            <Text position={[0, 0, 0.03]} fontSize={0.15} color="#ffffff" anchorX="center" anchorY="middle">
              ▲
            </Text>
          </group>

          <group position={[0.4, 0.4, 0.03]}>
            <mesh 
              onClick={(e) => { e.stopPropagation(); handleMove(currentIndex - 1); }}
              userData={{ onClick: () => handleMove(currentIndex - 1) }}
              onPointerOver={(e) => (document.body.style.cursor = 'pointer')}
              onPointerOut={(e) => (document.body.style.cursor = 'auto')}
            >
              <boxGeometry args={[0.3, 0.2, 0.04]} />
              <meshStandardMaterial color={currentIndex <= 0 || isMoving ? "#3f3f46" : "#52525b"} />
            </mesh>
            <Text position={[0, 0, 0.03]} fontSize={0.15} color="#ffffff" anchorX="center" anchorY="middle">
              ▼
            </Text>
          </group>

          {/* Floor Buttons Grid */}
          <group position={[0, -0.1, 0.03]}>
            {floors.map((floor: any, idx: number) => {
              const col = idx % 3;
              const row = Math.floor(idx / 3);
              const x = (col - 1) * 0.4;
              const y = -row * 0.22 + 0.3;
              const isActive = currentIndex === idx;
              return (
                <group key={floor.id} position={[x, y, 0]}>
                  <mesh 
                    onClick={(e) => { e.stopPropagation(); handleMove(idx); }}
                    userData={{ onClick: () => handleMove(idx) }}
                    onPointerOver={(e) => (document.body.style.cursor = 'pointer')}
                    onPointerOut={(e) => (document.body.style.cursor = 'auto')}
                    rotation={[Math.PI / 2, 0, 0]}
                  >
                    <cylinderGeometry args={[0.08, 0.08, 0.04, 32]} />
                    <meshStandardMaterial color={isActive ? "#fbbf24" : "#a1a1aa"} emissive={isActive ? "#fbbf24" : "#000000"} emissiveIntensity={isActive ? 0.5 : 0} />
                  </mesh>
                  <Text position={[0, 0, 0.021]} fontSize={0.08} color={isActive ? "#000000" : "#000000"} anchorX="center" anchorY="middle">
                    {floor.id.toString()}
                  </Text>
                </group>
              );
            })}
          </group>
          
          {/* Alarm Button */}
          <group position={[0, -1.0, 0.03]}>
            <mesh 
              onPointerOver={(e) => (document.body.style.cursor = 'pointer')}
              onPointerOut={(e) => (document.body.style.cursor = 'auto')}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.12, 0.12, 0.04, 32]} />
              <meshStandardMaterial color="#ef4444" />
            </mesh>
            <Text position={[0, 0, 0.03]} fontSize={0.12} color="#ffffff" anchorX="center" anchorY="middle">
              🔔
            </Text>
          </group>
        </group>

        {/* Floor */}
        <mesh position={[0, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.5, 4.5]} />
          <meshBasicMaterial color="#333333" side={THREE.DoubleSide} />
        </mesh>
        
        {/* Ceiling */}
        <mesh position={[0, 5.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.5, 4.5]} />
          <meshStandardMaterial color="#b0b5ba" metalness={0.7} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>

        {/* Ceiling Light Panel */}
        <mesh position={[0, 5.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3, 3]} />
          <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
        </mesh>

        
        <pointLight position={[0, 4, 0]} intensity={0.5} color="#ffffff" distance={6} decay={2} />
        <rectAreaLight width={3} height={3} color="#ffffff" intensity={1} position={[0, 4.9, 0]} rotation={[-Math.PI / 2, 0, 0]} />

        {/* Doors at Front (z = -2.2) */}
        <group position={[0, 0, -2.2]}>
          {/* Door Frame (Top, Left, Right to cover edges) */}
          <mesh position={[0, 4.9, 0]}>
             <boxGeometry args={[4.4, 0.2, 0.2]} />
             <meshStandardMaterial color="#80858a" metalness={0.9} roughness={0.1} />
          </mesh>
          <mesh position={[-2.1, 2.5, 0]}>
             <boxGeometry args={[0.2, 5, 0.2]} />
             <meshStandardMaterial color="#80858a" metalness={0.9} roughness={0.1} />
          </mesh>
          <mesh position={[2.1, 2.5, 0]}>
             <boxGeometry args={[0.2, 5, 0.2]} />
             <meshStandardMaterial color="#80858a" metalness={0.9} roughness={0.1} />
          </mesh>

          {/* Left Door */}
          <mesh ref={leftDoorRef} position={[-1.1, 2.5, 0]}>
            <boxGeometry args={[2.2, 5, 0.1]} />
            <meshStandardMaterial color="#90959a" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Right Door */}
          <mesh ref={rightDoorRef} position={[1.1, 2.5, 0]}>
            <boxGeometry args={[2.2, 5, 0.1]} />
            <meshStandardMaterial color="#90959a" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>

        {/* Rails (handrails) */}
        <mesh position={[-2.15, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 4.4]} />
          <meshStandardMaterial color="#dddddd" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[2.15, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 4.4]} />
          <meshStandardMaterial color="#dddddd" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0, 1.0, 2.15]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 4.2]} />
          <meshStandardMaterial color="#dddddd" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>
    </>
  );
}
