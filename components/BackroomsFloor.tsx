'use client';
import React, { useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';

function BackroomsAudio() {
  useEffect(() => {
    let ctx: AudioContext | null = null;
    let gain: GainNode | null = null;
    let osc1: OscillatorNode | null = null;
    let osc2: OscillatorNode | null = null;
    let noise: AudioBufferSourceNode | null = null;
    
    try {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (AC) {
        ctx = new AC();
        gain = ctx.createGain();
        
        osc1 = ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.value = 60;
        
        osc2 = ctx.createOscillator();
        osc2.type = 'sawtooth';
        osc2.frequency.value = 120;
        
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        
        noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        
        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.value = 1000;
        noise.connect(noiseFilter);
        
        const noiseGain = ctx.createGain();
        noiseGain.gain.value = 0.02;
        noiseFilter.connect(noiseGain);
        
        const osc1Gain = ctx.createGain();
        osc1Gain.gain.value = 0.15;
        osc1.connect(osc1Gain);
        
        const osc2Gain = ctx.createGain();
        osc2Gain.gain.value = 0.05;
        osc2.connect(osc2Gain);
        
        noiseGain.connect(gain);
        osc1Gain.connect(gain);
        osc2Gain.connect(gain);
        
        gain.connect(ctx.destination);
        gain.gain.value = 0;
        gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 2);
        
        osc1.start();
        osc2.start();
        noise.start();
      }
    } catch(e) {}
    
    return () => {
      if (ctx) {
        try {
          if (gain) gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
          setTimeout(() => {
            try { if (osc1) osc1.stop(); } catch(e) {}
            try { if (osc2) osc2.stop(); } catch(e) {}
            try { if (noise) noise.stop(); } catch(e) {}
            try { if (ctx) ctx.close(); } catch(e) {}
          }, 1000);
        } catch(e) {}
      }
    };
  }, []);
  
  return null;
}

function ClassicBackroomsMonster() {
  const ref = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  
  const { camera } = useThree();
  const [screamed, setScreamed] = useState(false);
  const [vanished, setVanished] = useState(false);
  const triggerRef = useRef(false);
  const spawnTime = useRef(0);
  
  useEffect(() => {
    spawnTime.current = Date.now();
    const handleReset = () => setVanished(true);
    window.addEventListener('trigger-death', handleReset);
    return () => window.removeEventListener('trigger-death', handleReset);
  }, []);

  useFrame((state, delta) => {
    if (!ref.current || vanished) return;
    
    const monsterWorldPos = new THREE.Vector3();
    ref.current.getWorldPosition(monsterWorldPos);
    
    // Walking animation
    const t = state.clock.elapsedTime;
    const walkSpeed = screamed ? 20 : (Date.now() - spawnTime.current > 30000 ? 15 : 5);
    
    if (leftLegRef.current && rightLegRef.current && leftArmRef.current && rightArmRef.current && bodyRef.current) {
      leftLegRef.current.rotation.x = Math.sin(t * walkSpeed) * 0.8;
      rightLegRef.current.rotation.x = Math.sin(t * walkSpeed + Math.PI) * 0.8;
      leftArmRef.current.rotation.x = Math.sin(t * walkSpeed + Math.PI) * 1.2;
      rightArmRef.current.rotation.x = Math.sin(t * walkSpeed) * 1.2;
      
      bodyRef.current.rotation.z = Math.sin(t * walkSpeed * 0.5) * 0.2;
      bodyRef.current.position.y = 4.5 + Math.abs(Math.sin(t * walkSpeed)) * 0.3;
      ref.current.rotation.z = Math.sin(t * 30) * 0.05;
    }
    
    if (screamed) {
      const pullDir = new THREE.Vector3().subVectors(monsterWorldPos, camera.position).normalize();
      camera.position.add(pullDir.multiplyScalar(delta * 20));
      camera.position.x += (Math.random() - 0.5) * 1.0;
      camera.position.y += (Math.random() - 0.5) * 1.0;
      camera.position.z += (Math.random() - 0.5) * 1.0;
      camera.lookAt(monsterWorldPos);
      return;
    }
    
    const dist = camera.position.distanceTo(monsterWorldPos);
    const timeAlive = (Date.now() - spawnTime.current) / 1000;
    
    let speed = 4;
    if (timeAlive > 20) speed = 10;
    if (timeAlive > 40) speed = 20;
    
    if (dist <= 4.0 && !triggerRef.current) {
      triggerRef.current = true;
      setScreamed(true);
      window.dispatchEvent(new CustomEvent('lock-movement', { detail: { locked: true } }));
      
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(200, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 1.5);
          
          const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
          const output = noiseBuffer.getChannelData(0);
          for (let i = 0; i < noiseBuffer.length; i++) output[i] = Math.random() * 2 - 1;
          const noiseSrc = ctx.createBufferSource();
          noiseSrc.buffer = noiseBuffer;
          
          gain.gain.setValueAtTime(4, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.5);
          
          osc.connect(gain);
          noiseSrc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start();
          noiseSrc.start();
        }
      } catch (e) {}
      
      setTimeout(() => {
        setVanished(true);
        window.dispatchEvent(new CustomEvent('lock-movement', { detail: { locked: false } }));
        window.dispatchEvent(new CustomEvent('trigger-death'));
      }, 1500);
    }
    
    if (!triggerRef.current) {
      const dirToPlayerWorld = new THREE.Vector3().subVectors(camera.position, monsterWorldPos);
      dirToPlayerWorld.y = 0;
      dirToPlayerWorld.normalize();
      
      const playerLookDir = new THREE.Vector3();
      camera.getWorldDirection(playerLookDir);
      playerLookDir.y = 0;
      playerLookDir.normalize();
      
      const dot = dirToPlayerWorld.dot(playerLookDir);
      const isLooking = dot < -0.5; 
      
      const moveDirLocal = dirToPlayerWorld.clone();
      if (ref.current.parent) {
         moveDirLocal.transformDirection(ref.current.parent.matrixWorld.clone().invert());
      }
      
      if (!isLooking || timeAlive > 30) {
        ref.current.position.add(moveDirLocal.multiplyScalar(delta * speed));
      } else {
        ref.current.position.add(moveDirLocal.multiplyScalar(delta * speed * 0.3)); 
      }
      
      const lookPos = camera.position.clone();
      if (ref.current.parent) {
         ref.current.parent.worldToLocal(lookPos);
      }
      lookPos.y = ref.current.position.y + 4.5;
      ref.current.lookAt(lookPos);
    }
  });

  if (vanished) return null;

  return (
    <>
      <group ref={ref} position={[0, 0, -40]}>
        <mesh ref={bodyRef} position={[0, 4.5, 0]}>
          <cylinderGeometry args={[0.15, 0.1, 4, 8]} />
          <meshStandardMaterial color="#050505" roughness={1} />
          
          <mesh position={[0, 2.2, 0]} rotation={[0.2, 0, 0]}>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshStandardMaterial color="#000000" roughness={1} />
          </mesh>
          
          {Array.from({length: 10}).map((_, i) => (
             <mesh key={i} position={[(Math.random()-0.5)*0.5, 2.2 + (Math.random()-0.5)*0.5, (Math.random()-0.5)*0.5]} rotation={[Math.random()*Math.PI, Math.random()*Math.PI, 0]}>
               <cylinderGeometry args={[0.02, 0.02, 1, 4]} />
               <meshStandardMaterial color="#000000" />
             </mesh>
          ))}
          
          <group position={[-0.3, 1.5, 0]}>
            <mesh ref={leftArmRef} position={[0, -1.5, 0]}>
              <cylinderGeometry args={[0.08, 0.04, 3.5, 8]} />
              <meshStandardMaterial color="#050505" />
            </mesh>
          </group>
          
          <group position={[0.3, 1.5, 0]}>
            <mesh ref={rightArmRef} position={[0, -1.5, 0]}>
              <cylinderGeometry args={[0.08, 0.04, 3.5, 8]} />
              <meshStandardMaterial color="#050505" />
            </mesh>
          </group>
        </mesh>
        
        <group position={[-0.2, 2.5, 0]}>
          <mesh ref={leftLegRef} position={[0, -1.25, 0]}>
            <cylinderGeometry args={[0.09, 0.05, 3.5, 8]} />
            <meshStandardMaterial color="#050505" />
          </mesh>
        </group>
        
        <group position={[0.2, 2.5, 0]}>
          <mesh ref={rightLegRef} position={[0, -1.25, 0]}>
            <cylinderGeometry args={[0.09, 0.05, 3.5, 8]} />
            <meshStandardMaterial color="#050505" />
          </mesh>
        </group>
      </group>

      {screamed && (
        <Html fullscreen zIndexRange={[100, 100]}>
          <div style={{
            position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh',
            pointerEvents: 'none',
            zIndex: 9999,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            background: '#000',
            mixBlendMode: 'difference',
            overflow: 'hidden'
          }}>
            <style>
              {\`
                .classic-jumpscare {
                   width: 100vw; height: 100vh;
                   background-image: repeating-linear-gradient(0deg, transparent, transparent 2px, #000 2px, #000 4px);
                   background-size: 100% 4px;
                   animation: classic-glitch 0.05s infinite;
                   opacity: 0.8;
                }
                @keyframes classic-glitch {
                  0% { transform: translate(10px, 5px) scale(1.05); filter: contrast(500%) sepia(100%) hue-rotate(-50deg); }
                  50% { transform: translate(-10px, -5px) scale(1.1); filter: invert(1) contrast(300%); }
                  100% { transform: translate(5px, 10px) scale(1.05); filter: contrast(500%) sepia(100%) hue-rotate(50deg); }
                }
              \`}
            </style>
            <div className="classic-jumpscare" />
          </div>
        </Html>
      )}
    </>
  );
}

function FlickeringLight({ position, color = "#fef08a", distance = 25, intensity = 1 }: any) {
  const lightRef = useRef<THREE.PointLight>(null);
  const [offset] = useState(() => Math.random() * 100);
  
  useFrame((state) => {
    if (lightRef.current) {
      const flicker = Math.random() > 0.95 ? Math.random() * (intensity * 0.5) : intensity;
      const wave = Math.sin(state.clock.elapsedTime * 10 + offset) * (intensity * 0.2);
      lightRef.current.intensity = flicker + wave;
    }
  });

  return <pointLight ref={lightRef} position={position} color={color} distance={distance} />;
}

export function BackroomsFloor() {
  const [mazeData] = useState(() => {
    const walls = [];
    const lights = [];
    
    // Seeded random for consistent crazy layout
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const cellSize = 10;
    const cols = 20;
    const rows = 30;

    // Build a massive structured maze (cells of 10x10)
    for (let c = -cols; c <= cols; c++) {
      for (let r = -2; r >= -rows; r--) { // Starts a bit away from elevator
        const x = c * cellSize;
        const z = r * cellSize;
        
        // Define if this area is a "dark zone" (lights broken)
        const isDarkZone = (rand() > 0.7);

        // Randomly place walls inside this cell
        if (rand() > 0.4) {
           const isHorizontal = rand() > 0.5;
           walls.push({
             pos: [x, 2, z],
             rot: [0, isHorizontal ? Math.PI / 2 : 0, 0],
             args: [cellSize * 1.5, 4, 0.5]
           });
        }
        
        // Sometimes place a light (if not dark zone)
        if (!isDarkZone && rand() > 0.5) {
           lights.push({ pos: [x, 3.8, z], intensity: 1.5 });
        }
      }
    }
    
    // Close off the area directly behind the elevator so they can't fall backwards endlessly
    walls.push({ pos: [0, 2, 5], rot: [0, Math.PI / 2, 0], args: [20, 4, 0.5] });

    return { walls, lights };
  });

  return (
    <group position={[0, 0, -2.2]}>
      <BackroomsAudio />
      <ClassicBackroomsMonster />
      
      {/* Endless Flat Floor */}
      <mesh position={[0, -0.05, -150]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial color="#c2b280" roughness={1} metalness={0} />
      </mesh>
      
      {/* Endless Ceiling */}
      <mesh position={[0, 4, -150]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial color="#e5e5e5" roughness={0.9} />
      </mesh>

      {/* Massive Maze Walls */}
      {mazeData.walls.map((w, i) => (
        <mesh key={`w-${i}`} position={w.pos as [number, number, number]} rotation={w.rot as [number, number, number]}>
          <boxGeometry args={w.args as [number, number, number]} />
          <meshStandardMaterial color="#d9c791" roughness={1} />
        </mesh>
      ))}

      {/* Corridor near elevator to ensure smooth start */}
      <mesh position={[-4, 2, -5]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.5, 4, 15]} />
        <meshStandardMaterial color="#d9c791" roughness={1} />
      </mesh>
      <mesh position={[4, 2, -5]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.5, 4, 15]} />
        <meshStandardMaterial color="#d9c791" roughness={1} />
      </mesh>
      
      {/* Lights */}
      {mazeData.lights.map((l, i) => (
        <FlickeringLight key={`l-${i}`} position={l.pos as [number, number, number]} intensity={l.intensity} />
      ))}
      <ambientLight intensity={0.1} color="#fef08a" />
    </group>
  );
}
