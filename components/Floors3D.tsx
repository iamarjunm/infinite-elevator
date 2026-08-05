'use client';
import React, { useRef, useState, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, createPortal } from '@react-three/fiber';
import { Stars, Html, Cloud, Float, Sparkles, Sky, Text } from '@react-three/drei';

export function CyberpunkLobby() {
  return (
    <group position={[0, 0, -2.2]}>
      <mesh position={[0, -0.05, -25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#09090b" roughness={0.2} metalness={0.8} />
      </mesh>
      {Array.from({ length: 40 }).map((_, i) => (
        <mesh key={i} position={[(Math.random() - 0.5) * 100, 10, -5 - Math.random() * 100]}>
          <boxGeometry args={[2, 20, 2]} />
          <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />
        </mesh>
      ))}
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 10, -10]} intensity={20} color="#06b6d4" distance={50} />
      <pointLight position={[20, 10, -30]} intensity={20} color="#ec4899" distance={50} />
      <pointLight position={[-20, 10, -30]} intensity={20} color="#8b5cf6" distance={50} />
    </group>
  );
}

export function ExecutiveSuite() {
  return (
    <group position={[0, 0, -2.2]}>
      {/* Floor - marble */}
      <mesh position={[0, -0.05, -15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 30]} />
        <meshStandardMaterial color="#ffffff" metalness={0.2} roughness={0.1} />
      </mesh>
      {/* Desk */}
      <mesh position={[0, 1.5, -20]}>
        <boxGeometry args={[10, 3, 4]} />
        <meshStandardMaterial color="#451a03" metalness={0.1} roughness={0.8} />
      </mesh>
      {/* Golden decorations */}
      <mesh position={[-8, 5, -20]}>
        <cylinderGeometry args={[0.5, 0.5, 10]} />
        <meshStandardMaterial color="#fbbf24" metalness={1} roughness={0.2} />
      </mesh>
      <mesh position={[8, 5, -20]}>
        <cylinderGeometry args={[0.5, 0.5, 10]} />
        <meshStandardMaterial color="#fbbf24" metalness={1} roughness={0.2} />
      </mesh>
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 8, -15]} intensity={10} color="#fef3c7" distance={50} />
    </group>
  );
}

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
        
        // Mains hum (50/60Hz)
        osc1 = ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.value = 60;
        
        // Higher harmonic for fluorescent buzz
        osc2 = ctx.createOscillator();
        osc2.type = 'sawtooth';
        osc2.frequency.value = 120;
        
        // White noise for static
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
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
      // Frantic, unnatural flailing walking cycle
      leftLegRef.current.rotation.x = Math.sin(t * walkSpeed) * 0.8;
      rightLegRef.current.rotation.x = Math.sin(t * walkSpeed + Math.PI) * 0.8;
      leftArmRef.current.rotation.x = Math.sin(t * walkSpeed + Math.PI) * 1.2;
      rightArmRef.current.rotation.x = Math.sin(t * walkSpeed) * 1.2;
      
      bodyRef.current.rotation.z = Math.sin(t * walkSpeed * 0.5) * 0.2;
      bodyRef.current.position.y = 4.5 + Math.abs(Math.sin(t * walkSpeed)) * 0.3;
      
      // Weird twitching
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
    
    let shouldTrigger = false;
    let speed = 4;
    
    if (timeAlive > 30) speed = 12;
    if (timeAlive > 60) speed = 25;
    
    if (dist <= 4.0 && !triggerRef.current) {
      shouldTrigger = true;
    }
    
    if (shouldTrigger) {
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
      
      // If we are looking, it moves slightly slower, but still chases
      if (!isLooking || timeAlive > 40) {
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
      <group ref={ref} position={[0, -9.8, -40]}>
        {/* Classic "Bacteria" tall spindly entity */}
        
        {/* Main Body */}
        <mesh ref={bodyRef} position={[0, 4.5, 0]}>
          <cylinderGeometry args={[0.15, 0.1, 4, 8]} />
          <meshStandardMaterial color="#050505" roughness={1} />
          
          {/* Head */}
          <mesh position={[0, 2.2, 0]} rotation={[0.2, 0, 0]}>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshStandardMaterial color="#000000" roughness={1} />
          </mesh>
          
          {/* Wire-like tangles around head */}
          {Array.from({length: 10}).map((_, i) => (
             <mesh key={i} position={[(Math.random()-0.5)*0.5, 2.2 + (Math.random()-0.5)*0.5, (Math.random()-0.5)*0.5]} rotation={[Math.random()*Math.PI, Math.random()*Math.PI, 0]}>
               <cylinderGeometry args={[0.02, 0.02, 1, 4]} />
               <meshStandardMaterial color="#000000" />
             </mesh>
          ))}
          
          {/* Arms attached to body */}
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
        
        {/* Legs pivot from lower body (approx y=2.5) */}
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
              {`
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
              `}
            </style>
            <div className="classic-jumpscare" />
          </div>
        </Html>
      )}
    </>
  );
}

function BackroomsStairsSlide() {
  return (
    <group position={[0, -5, -20]}>
      {/* Hole border in First Floor */}
      <mesh position={[0, 5, 0]}>
         <boxGeometry args={[4.2, 0.1, 4.2]} />
         <meshStandardMaterial color="#a09060" roughness={0.8} />
      </mesh>
      
      {/* Slide Ramp */}
      <mesh position={[1, 0, 0]} rotation={[-0.8, 0, 0]}>
        <boxGeometry args={[1.2, 0.2, 14]} />
        <meshStandardMaterial color="#c2b280" roughness={0.7} />
      </mesh>
      <mesh position={[0.35, 0.5, 0]} rotation={[-0.8, 0, 0]}>
        <boxGeometry args={[0.1, 0.8, 14]} />
        <meshStandardMaterial color="#c2b280" roughness={0.7} />
      </mesh>
      <mesh position={[1.65, 0.5, 0]} rotation={[-0.8, 0, 0]}>
        <boxGeometry args={[0.1, 0.8, 14]} />
        <meshStandardMaterial color="#c2b280" roughness={0.7} />
      </mesh>
      
      {/* Stairs */}
      {Array.from({ length: 20 }).map((_, i) => (
        <mesh key={i} position={[-1, 4.5 - i * 0.5, 4.5 - i * 0.5]}>
          <boxGeometry args={[1.5, 0.5, 0.5]} />
          <meshStandardMaterial color="#908050" roughness={0.9} />
        </mesh>
      ))}
    </group>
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

export function Backrooms() {
  // Static structured rooms for the first floor
  const firstFloorRooms = [
    // Main hallway from elevator
    { pos: [4, 2, -10], args: [0.5, 4, 20] },
    { pos: [-4, 2, -10], args: [0.5, 4, 20] },
    // Room 1 (Right)
    { pos: [10, 2, -15], args: [12, 4, 0.5] },
    { pos: [10, 2, -5], args: [12, 4, 0.5] },
    { pos: [16, 2, -10], args: [0.5, 4, 10] },
    // Room 2 (Left)
    { pos: [-10, 2, -15], args: [12, 4, 0.5] },
    { pos: [-10, 2, -5], args: [12, 4, 0.5] },
    { pos: [-16, 2, -10], args: [0.5, 4, 10] },
    // Back wall blocking forward except for the stair hole
    { pos: [-10, 2, -22], args: [16, 4, 0.5] },
    { pos: [10, 2, -22], args: [16, 4, 0.5] },
    // Corridors stretching out
    { pos: [0, 2, -25], args: [16, 4, 0.5] },
    { pos: [0, 2, -35], args: [16, 4, 0.5] },
    { pos: [8, 2, -30], args: [0.5, 4, 10] },
    { pos: [-8, 2, -30], args: [0.5, 4, 10] },
  ];

  // Concrete pillars for the basement
  const basementPillars = [];
  for (let x = -40; x <= 40; x += 15) {
    for (let z = -20; z >= -100; z -= 15) {
      if (x !== 0 || z !== -20) { // Keep stair landing clear
        basementPillars.push({ pos: [x, -7.5, z] });
      }
    }
  }

  return (
    <group position={[0, 0, -2.2]}>
      <BackroomsAudio />
      <ClassicBackroomsMonster />
      
      {/* 
        FIRST FLOOR (y=0 to y=4) 
      */}
      {/* First Floor Ground (with a hole for stairs at 0, 0, -20) */}
      <mesh position={[0, -0.05, -10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[100, 20]} />
        <meshStandardMaterial color="#c2b280" roughness={1} metalness={0} />
      </mesh>
      <mesh position={[-27, -0.05, -20]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 4]} />
        <meshStandardMaterial color="#c2b280" roughness={1} metalness={0} />
      </mesh>
      <mesh position={[27, -0.05, -20]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 4]} />
        <meshStandardMaterial color="#c2b280" roughness={1} metalness={0} />
      </mesh>
      <mesh position={[0, -0.05, -60]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[100, 76]} />
        <meshStandardMaterial color="#c2b280" roughness={1} metalness={0} />
      </mesh>
      
      {/* First Floor Ceiling */}
      <mesh position={[0, 4, -50]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#e5e5e5" roughness={0.9} />
      </mesh>

      {/* First Floor Rooms/Walls */}
      {firstFloorRooms.map((w, i) => (
        <mesh key={`ff-wall-${i}`} position={w.pos as [number, number, number]}>
          <boxGeometry args={w.args as [number, number, number]} />
          <meshStandardMaterial color="#d9c791" roughness={1} />
        </mesh>
      ))}

      {/* First Floor Lights */}
      <FlickeringLight position={[0, 3.8, -5]} intensity={1.5} />
      <FlickeringLight position={[10, 3.8, -10]} intensity={1.5} />
      <FlickeringLight position={[-10, 3.8, -10]} intensity={1.5} />
      <FlickeringLight position={[0, 3.8, -30]} intensity={1.0} />
      <ambientLight intensity={0.2} color="#fef08a" />
      
      {/* 
        STAIRS & SLIDE
      */}
      <BackroomsStairsSlide />

      {/* 
        BASEMENT (y=-10 to y=-5) 
      */}
      {/* Basement Floor (Dark Concrete) */}
      <mesh position={[0, -10, -60]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[150, 120]} />
        <meshStandardMaterial color="#111111" roughness={0.9} metalness={0.1} />
      </mesh>
      
      {/* Basement Ceiling */}
      <mesh position={[0, -5, -60]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[150, 120]} />
        <meshStandardMaterial color="#0a0a0a" roughness={1} />
      </mesh>
      
      {/* Basement Walls (Outer Bounds) */}
      <mesh position={[0, -7.5, -120]}>
        <boxGeometry args={[150, 5, 1]} />
        <meshStandardMaterial color="#111111" roughness={0.9} />
      </mesh>
      <mesh position={[0, -7.5, 0]}>
        <boxGeometry args={[150, 5, 1]} />
        <meshStandardMaterial color="#111111" roughness={0.9} />
      </mesh>
      <mesh position={[-75, -7.5, -60]}>
        <boxGeometry args={[1, 5, 120]} />
        <meshStandardMaterial color="#111111" roughness={0.9} />
      </mesh>
      <mesh position={[75, -7.5, -60]}>
        <boxGeometry args={[1, 5, 120]} />
        <meshStandardMaterial color="#111111" roughness={0.9} />
      </mesh>

      {/* Basement Pillars */}
      {basementPillars.map((p, i) => (
        <mesh key={`pillar-${i}`} position={p.pos as [number, number, number]}>
          <boxGeometry args={[2, 5, 2]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
        </mesh>
      ))}

      {/* Very faint, spooky basement lights */}
      <FlickeringLight position={[0, -5.2, -25]} color="#ffffff" intensity={0.5} distance={15} />
      <FlickeringLight position={[-20, -5.2, -60]} color="#ffffff" intensity={0.2} distance={20} />
      <FlickeringLight position={[20, -5.2, -80]} color="#ffffff" intensity={0.2} distance={20} />
    </group>
  );
}

export function CosmicSpace() {
  return (
    <group position={[0, 0, -2.2]}>
      <mesh position={[0, -0.05, -25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#000" />
      </mesh>
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <Float speed={2} rotationIntensity={1} floatIntensity={2}>
        <mesh position={[0, 15, -30]}>
          <sphereGeometry args={[10, 64, 64]} />
          <meshStandardMaterial color="#4f46e5" emissive="#312e81" emissiveIntensity={0.5} wireframe />
        </mesh>
      </Float>
      {Array.from({ length: 15 }).map((_, i) => (
        <Float key={i} speed={1 + Math.random()} rotationIntensity={2} floatIntensity={2} position={[(Math.random() - 0.5) * 100, 10 + Math.random() * 20, -10 - Math.random() * 100]}>
          <mesh>
             <dodecahedronGeometry args={[2 + Math.random() * 4]} />
             <meshStandardMaterial color="#ffffff" emissive="#ffffff" wireframe />
          </mesh>
        </Float>
      ))}
      <ambientLight intensity={0.1} />
      <pointLight position={[0, 15, -30]} intensity={20} color="#fff" distance={100} />
    </group>
  );
}

export function Underwater() {
  return (
    <group position={[0, 0, -2.2]}>
      <mesh position={[0, -0.05, -25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.8} />
      </mesh>
      <mesh position={[0, 20, -50]}>
        <boxGeometry args={[200, 40, 200]} />
        <meshStandardMaterial color="#0ea5e9" transparent opacity={0.2} depthWrite={false} side={THREE.BackSide} />
      </mesh>
      <ambientLight color="#0369a1" intensity={2} />
      <Sparkles count={1000} scale={100} size={5} speed={3} color="#bae6fd" position={[0, 10, -50]} opacity={0.8} />
      <pointLight position={[0, 20, -20]} intensity={10} color="#38bdf8" distance={100} />
      {Array.from({ length: 40 }).map((_, i) => (
        <Float key={i} speed={3} rotationIntensity={2} floatIntensity={2} position={[(Math.random() - 0.5) * 100, 2 + Math.random() * 20, -5 - Math.random() * 100]}>
          <mesh rotation={[0, Math.random() * Math.PI, 0]}>
            <coneGeometry args={[0.5, 2, 4]} />
            <meshStandardMaterial color="#38bdf8" />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function playJumpscareSound() {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'square';
    osc3.type = 'sawtooth';
    
    osc1.frequency.setValueAtTime(100, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
    
    osc2.frequency.setValueAtTime(150, ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
    
    osc3.frequency.setValueAtTime(50, ctx.currentTime); // sub bass

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1000, ctx.currentTime);
    filter.Q.value = 0.5;
    
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(5, ctx.currentTime + 0.05); // Loud
    masterGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.5);
    
    osc1.connect(masterGain);
    osc2.connect(masterGain);
    osc3.connect(masterGain);
    noise.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);
    
    osc1.start();
    osc2.start();
    osc3.start();
    noise.start();
    
    setTimeout(() => {
      osc1.stop();
      osc2.stop();
      osc3.stop();
      noise.stop();
    }, 1500);
  } catch (e) {
    console.error("Audio failed", e);
  }
}


function ScaryLights() {
  const groupRef = useRef<THREE.Group>(null);
  const lights = useMemo(() => Array.from({length: 15}).map(() => ({
    pos: new THREE.Vector3((Math.random()-0.5)*120, 3, -10 - Math.random()*120),
    color: Math.random() > 0.8 ? '#ff0000' : '#444444',
    intensity: Math.random() * 2 + 1,
    offset: Math.random() * 100
  })), []);
  
  useFrame((state) => {
    if (groupRef.current) {
       groupRef.current.children.forEach((light: any, i) => {
         const l = lights[i];
         if (light && light.intensity !== undefined) {
           light.intensity = l.intensity + Math.sin(state.clock.elapsedTime * 5 + l.offset) * 0.5;
         }
       });
    }
  });

  return <group ref={groupRef}>
    {lights.map((l, i) => (
       <pointLight key={i} position={l.pos} color={l.color} distance={15} />
    ))}
  </group>;
}

function JumpscareMonster() {
  const ref = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const [screamed, setScreamed] = useState(false);
  const [vanished, setVanished] = useState(false);
  const triggerRef = useRef(false);
  const spawnTime = useRef(0);
  const screamTimer = useRef(0);
  
  const heartbeatAudioCtx = useRef<AudioContext | null>(null);
  const heartbeatOsc = useRef<OscillatorNode | null>(null);
  const heartbeatGain = useRef<GainNode | null>(null);
  
  useEffect(() => {
    spawnTime.current = Date.now();
    const handleReset = () => {
       setVanished(true);
       if (heartbeatAudioCtx.current) {
         try { heartbeatAudioCtx.current.close(); } catch(e) {}
         heartbeatAudioCtx.current = null;
       }
    };
    window.addEventListener('trigger-death', handleReset);
    return () => window.removeEventListener('trigger-death', handleReset);
  }, []);
  
  useFrame((state, delta) => {
    if (!ref.current || vanished) return;
    
    const monsterWorldPos = new THREE.Vector3();
    ref.current.getWorldPosition(monsterWorldPos);
    
    if (screamed) {
      screamTimer.current += delta;
      
      const pullDir = new THREE.Vector3().subVectors(monsterWorldPos, camera.position).normalize();
      // Pull player in fast
      camera.position.add(pullDir.multiplyScalar(delta * 12));
      
      // Intense camera shake
      camera.position.x += (Math.random() - 0.5) * 0.8;
      camera.position.y += (Math.random() - 0.5) * 0.8;
      camera.position.z += (Math.random() - 0.5) * 0.8;
      
      camera.lookAt(monsterWorldPos.x, monsterWorldPos.y + 2, monsterWorldPos.z);
      
      if (headRef.current) {
         headRef.current.scale.setScalar(1 + Math.random() * 0.8);
         headRef.current.position.y = 3.5 + Math.random() * 1.0;
         headRef.current.rotation.z = (Math.random() - 0.5) * 1.0;
      }
      return;
    }
    
    const dist = camera.position.distanceTo(monsterWorldPos);
    const timeAlive = (Date.now() - spawnTime.current) / 1000;
    
    // Heartbeat logic
    if (dist < 40 && !screamed) {
      if (!heartbeatAudioCtx.current) {
        try {
          const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioContext) {
            heartbeatAudioCtx.current = new AudioContext();
            heartbeatOsc.current = heartbeatAudioCtx.current.createOscillator();
            heartbeatGain.current = heartbeatAudioCtx.current.createGain();
            
            heartbeatOsc.current.type = 'sine';
            heartbeatOsc.current.frequency.value = 50; 
            
            heartbeatOsc.current.connect(heartbeatGain.current);
            heartbeatGain.current.connect(heartbeatAudioCtx.current.destination);
            heartbeatOsc.current.start();
          }
        } catch(e) {}
      }
      
      if (heartbeatGain.current && heartbeatAudioCtx.current) {
         // Speed up heartbeat as it gets closer
         const heartRate = 2 + (40 - dist) * 0.3;
         const beat = Math.pow(Math.abs(Math.sin(state.clock.elapsedTime * heartRate)), 4);
         const vol = Math.max(0, 1 - (dist / 40)) * beat * 2.0; // louder
         heartbeatGain.current.gain.setValueAtTime(vol, heartbeatAudioCtx.current.currentTime);
      }
    }
    
    let shouldTrigger = false;
    let speed = 6;
    
    if (timeAlive > 60) {
       speed = 30; // 60 seconds is enough to trigger nightmare mode
       if (dist > 20 && Math.random() < 0.05) {
           const dir = new THREE.Vector3();
           camera.getWorldDirection(dir);
           // teleport slightly behind player's view
           dir.applyAxisAngle(new THREE.Vector3(0,1,0), Math.PI * (0.8 + Math.random()*0.4));
           
           const targetWorldPos = camera.position.clone().add(dir.multiplyScalar(10));
           if (ref.current.parent) {
             ref.current.parent.worldToLocal(targetWorldPos);
           }
           ref.current.position.copy(targetWorldPos);
           ref.current.position.y = 0;
       }
    }
    
    if (dist <= 4.0 && !triggerRef.current) {
      shouldTrigger = true;
    }
    
    if (shouldTrigger) {
      triggerRef.current = true;
      setScreamed(true);
      window.dispatchEvent(new CustomEvent('lock-movement', { detail: { locked: true } }));
      
      if (heartbeatAudioCtx.current) {
        try { heartbeatAudioCtx.current.close(); } catch(e) {}
        heartbeatAudioCtx.current = null;
      }
      
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
          const ctx = new AudioContext();
          
          // Horrifying screech
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(1000, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 1.5);
          
          const osc2 = ctx.createOscillator();
          osc2.type = 'square';
          osc2.frequency.setValueAtTime(300, ctx.currentTime);
          osc2.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 1.5);
          
          const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
          const output = noiseBuffer.getChannelData(0);
          for (let i = 0; i < noiseBuffer.length; i++) {
            output[i] = Math.random() * 2 - 1;
          }
          const noiseSrc = ctx.createBufferSource();
          noiseSrc.buffer = noiseBuffer;
          
          gain.gain.setValueAtTime(2, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.5);
          
          osc.connect(gain);
          osc2.connect(gain);
          noiseSrc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start();
          osc2.start();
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
      const isLooking = dot < -0.6; 
      
      const moveDirLocal = dirToPlayerWorld.clone();
      if (ref.current.parent) {
         moveDirLocal.transformDirection(ref.current.parent.matrixWorld.clone().invert());
      }
      
      if (!isLooking || timeAlive > 60) {
        ref.current.position.add(moveDirLocal.multiplyScalar(delta * speed));
      } else {
        ref.current.position.add(moveDirLocal.multiplyScalar(delta * 0.5)); 
        ref.current.position.x += (Math.random() - 0.5) * 0.1;
        ref.current.position.z += (Math.random() - 0.5) * 0.1;
      }
      
      const lookPos = camera.position.clone();
      if (ref.current.parent) {
         ref.current.parent.worldToLocal(lookPos);
      }
      lookPos.y = ref.current.position.y + 3.5;
      ref.current.lookAt(lookPos);
      
      if (isLooking && timeAlive <= 60) {
        ref.current.position.y = -0.5 + Math.sin(state.clock.elapsedTime * 4) * 0.3;
      } else {
        ref.current.position.y = -0.5 + Math.abs(Math.sin(state.clock.elapsedTime * 15)) * 0.8;
      }
      
      if (headRef.current) {
        headRef.current.position.x = Math.sin(state.clock.elapsedTime * (isLooking ? 5 : 20)) * (isLooking ? 0.05 : 0.3);
        headRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 10) * 0.2;
      }
    }
  });

  if (vanished) return null;

  return (
    <>
      <group ref={ref} position={[0, 0, -30]}>
        {/* Scary tall twisted entity */}
        <mesh position={[0, 2, 0]} rotation={[0,0,Math.PI/16]}>
          <cylinderGeometry args={[0.3, 0.6, 5, 8]} />
          <meshStandardMaterial color="#000000" roughness={1} />
        </mesh>
        
        {/* Creepy long arms */}
        <mesh position={[-0.9, 2.5, 0.5]} rotation={[Math.PI/3, 0, Math.PI/6]}>
           <cylinderGeometry args={[0.05, 0.02, 4, 4]} />
           <meshStandardMaterial color="#000000" />
        </mesh>
        <mesh position={[0.9, 2.5, 0.5]} rotation={[Math.PI/3, 0, -Math.PI/6]}>
           <cylinderGeometry args={[0.05, 0.02, 4, 4]} />
           <meshStandardMaterial color="#000000" />
        </mesh>

        <group ref={headRef} position={[0, 4.5, 0]}>
          {/* Distorted Head */}
          <mesh>
            <sphereGeometry args={[0.4, 16, 16]} />
            <meshStandardMaterial color="#020202" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
             <coneGeometry args={[0.3, 1, 8]} />
             <meshStandardMaterial color="#000000" />
          </mesh>
          
          {/* Glowing Eyes */}
          <mesh position={[-0.15, 0.1, 0.3]}>
             <sphereGeometry args={[0.06, 8, 8]} />
             <meshBasicMaterial color="#ff0000" />
          </mesh>
          <mesh position={[0.15, 0.1, 0.3]}>
             <sphereGeometry args={[0.06, 8, 8]} />
             <meshBasicMaterial color="#ff0000" />
          </mesh>
          
          {/* If screamed, show huge jagged teeth and open mouth */}
          {screamed && (
            <group position={[0, -0.2, 0.3]}>
              <mesh>
                <boxGeometry args={[0.6, 1.0, 0.2]} />
                <meshBasicMaterial color="#000000" />
              </mesh>
              {Array.from({length: 30}).map((_, i) => (
                <mesh key={i} position={[(Math.random()-0.5)*0.5, (Math.random()-0.5)*0.9, 0.1]} rotation={[0, 0, Math.random()*Math.PI]}>
                   <coneGeometry args={[0.03, 0.2, 4]} />
                   <meshBasicMaterial color="#ffffff" />
                </mesh>
              ))}
              <pointLight color="#ff0000" intensity={10} distance={10} />
            </group>
          )}
        </group>
        
        {/* Dark aura */}
        <Sparkles count={300} scale={5} size={60} speed={10} color="#000000" position={[0, 2.5, 0]} opacity={1} />
      </group>

      {/* Terrifying overlay */}
      {screamed && (
        <Html fullscreen zIndexRange={[100, 100]}>
          <div style={{
            position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh',
            pointerEvents: 'none',
            zIndex: 9999,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            mixBlendMode: 'screen',
            overflow: 'hidden'
          }}>
            <style>
              {`
                .horror-overlay {
                  position: absolute;
                  top: 0; left: 0; width: 100%; height: 100%;
                  background: radial-gradient(circle, transparent 5%, #ff0000 100%);
                  box-shadow: inset 0 0 300px 100px #aa0000;
                  animation: horror-glitch 0.03s infinite;
                  opacity: 0.95;
                }
                .jumpscare-face {
                   position: absolute;
                   width: 120vmin; height: 120vmin;
                   background-image: radial-gradient(circle at 25% 40%, #000 12%, transparent 18%),
                                     radial-gradient(circle at 75% 40%, #000 12%, transparent 18%),
                                     linear-gradient(to bottom, transparent 55%, #000 60%, #000 85%, transparent 90%);
                   background-color: #fff;
                   border-radius: 40% 40% 10% 10%;
                   animation: face-shake 0.05s infinite;
                   mix-blend-mode: multiply;
                   box-shadow: 0 0 150px #fff;
                   filter: contrast(600%) sepia(100%) hue-rotate(280deg) saturate(2000%);
                }
                @keyframes horror-glitch {
                  0% { transform: translate(15px, 15px) scale(1.1); backdrop-filter: invert(1) hue-rotate(90deg) blur(5px); }
                  25% { transform: translate(-20px, -10px) scale(1.2); backdrop-filter: invert(0) hue-rotate(180deg) blur(2px); }
                  50% { transform: translate(-15px, 20px) scale(1.15); backdrop-filter: contrast(8) blur(10px); }
                  75% { transform: translate(20px, -20px) scale(1.3); backdrop-filter: sepia(1) saturate(10) hue-rotate(-50deg) blur(0px); }
                  100% { transform: translate(15px, 15px) scale(1.1); backdrop-filter: invert(1) hue-rotate(90deg) blur(5px); }
                }
                @keyframes face-shake {
                   0% { transform: scale(1.5) translate(30px, 30px) rotate(8deg); }
                   50% { transform: scale(1.9) translate(-30px, -30px) rotate(-8deg); }
                   100% { transform: scale(1.7) translate(15px, -45px) rotate(3deg); }
                }
              `}
            </style>
            <div className="horror-overlay" />
            <div className="jumpscare-face">
               {/* Teeth wrapper */}
               <div style={{position: 'absolute', top: '60%', left: '10%', right: '10%', height: '25%', background: 'transparent', overflow: 'hidden', display: 'flex', flexWrap: 'wrap'}}>
                  {Array.from({length: 100}).map((_, i) => (
                    <div key={i} style={{width: '3vmin', height: '15vmin', backgroundColor: '#fff', margin: '-1.5vmin', clipPath: 'polygon(50% 100%, 0 0, 100% 0)', transform: `rotate(${Math.random()*80-40}deg)`}} />
                  ))}
               </div>
            </div>
          </div>
        </Html>
      )}
    </>
  );
}

export function ContainmentBreach() {
  const lightRef = useRef<THREE.PointLight>(null);

  useEffect(() => {
    let ctx = null;
    let osc = null;
    let gain = null;
    let lfo = null;
    
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContext) {
        ctx = new AudioContext();
        osc = ctx.createOscillator();
        gain = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(30, ctx.currentTime);
        
        lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.5;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 5;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        
        gain.gain.setValueAtTime(0.01, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 5);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start();
        lfo.start();
      }
    } catch(e) {}
    
    return () => {
      if (gain && ctx) {
        try {
          gain.gain.cancelScheduledValues(ctx.currentTime);
          gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
        } catch(e) {}
        setTimeout(() => {
          try { if (osc) osc.stop(); } catch(e) {}
          try { if (lfo) lfo.stop(); } catch(e) {}
          try { if (ctx) ctx.close(); } catch(e) {}
        }, 1000);
      }
    };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (lightRef.current) {
      lightRef.current.intensity = Math.random() > 0.95 ? 0 : (5 + Math.sin(t * 30) * 2);
    }
  });

  return (
    <group position={[0, 0, -2.2]}>
      {/* Very dark metallic floor */}
      <mesh position={[0, -0.05, -40]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#050505" roughness={0.9} />
      </mesh>
      
      {/* Ceiling to block sky */}
      <mesh position={[0, 5, -40]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#020202" roughness={1} />
      </mesh>

      {/* The Maze */}
      <group>
        <mesh key={'block-'+0} position={[-76, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+1} position={[-72, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+2} position={[-68, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+3} position={[-64, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+4} position={[-60, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+5} position={[-56, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+6} position={[-52, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+7} position={[-48, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+8} position={[-44, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+9} position={[-40, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+10} position={[-36, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+11} position={[-32, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+12} position={[-28, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+13} position={[-24, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+14} position={[-20, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+15} position={[-16, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+16} position={[-12, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+17} position={[-8, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+18} position={[-4, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+19} position={[0, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+20} position={[4, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+21} position={[8, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+22} position={[12, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+23} position={[16, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+24} position={[20, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+25} position={[24, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+26} position={[28, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+27} position={[32, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+28} position={[36, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+29} position={[40, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+30} position={[44, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+31} position={[48, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+32} position={[52, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+33} position={[56, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+34} position={[60, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+35} position={[64, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+36} position={[68, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+37} position={[72, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+38} position={[76, 2.5, -76]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+39} position={[-76, 2.5, -72]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+40} position={[-36, 2.5, -72]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+41} position={[4, 2.5, -72]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+42} position={[44, 2.5, -72]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+43} position={[76, 2.5, -72]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+44} position={[-76, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+45} position={[-68, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+46} position={[-64, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+47} position={[-60, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+48} position={[-56, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+49} position={[-52, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+50} position={[-48, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+51} position={[-44, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+52} position={[-36, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+53} position={[-28, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+54} position={[-24, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+55} position={[-20, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+56} position={[-16, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+57} position={[-12, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+58} position={[-8, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+59} position={[-4, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+60} position={[4, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+61} position={[12, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+62} position={[16, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+63} position={[20, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+64} position={[24, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+65} position={[28, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+66} position={[32, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+67} position={[36, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+68} position={[44, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+69} position={[52, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+70} position={[56, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+71} position={[60, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+72} position={[64, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+73} position={[68, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+74} position={[76, 2.5, -68]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+75} position={[-76, 2.5, -64]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+76} position={[-68, 2.5, -64]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+77} position={[-44, 2.5, -64]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+78} position={[-28, 2.5, -64]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+79} position={[-4, 2.5, -64]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+80} position={[12, 2.5, -64]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+81} position={[36, 2.5, -64]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+82} position={[52, 2.5, -64]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+83} position={[68, 2.5, -64]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+84} position={[76, 2.5, -64]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+85} position={[-76, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+86} position={[-68, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+87} position={[-60, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+88} position={[-56, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+89} position={[-52, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+90} position={[-44, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+91} position={[-40, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+92} position={[-36, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+93} position={[-32, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+94} position={[-28, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+95} position={[-20, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+96} position={[-16, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+97} position={[-12, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+98} position={[-4, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+99} position={[0, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+100} position={[4, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+101} position={[8, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+102} position={[12, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+103} position={[20, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+104} position={[24, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+105} position={[28, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+106} position={[36, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+107} position={[40, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+108} position={[44, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+109} position={[48, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+110} position={[52, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+111} position={[60, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+112} position={[68, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+113} position={[76, 2.5, -60]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+114} position={[-76, 2.5, -56]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+115} position={[-60, 2.5, -56]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+116} position={[-20, 2.5, -56]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+117} position={[20, 2.5, -56]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+118} position={[60, 2.5, -56]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+119} position={[76, 2.5, -56]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+120} position={[-76, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+121} position={[-72, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+122} position={[-68, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+123} position={[-64, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+124} position={[-60, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+125} position={[-52, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+126} position={[-48, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+127} position={[-44, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+128} position={[-40, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+129} position={[-36, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+130} position={[-32, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+131} position={[-28, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+132} position={[-24, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+133} position={[-20, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+134} position={[-12, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+135} position={[-8, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+136} position={[-4, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+137} position={[0, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+138} position={[4, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+139} position={[8, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+140} position={[12, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+141} position={[16, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+142} position={[20, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+143} position={[28, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+144} position={[32, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+145} position={[36, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+146} position={[40, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+147} position={[44, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+148} position={[48, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+149} position={[52, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+150} position={[56, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+151} position={[60, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+152} position={[68, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+153} position={[72, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+154} position={[76, 2.5, -52]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+155} position={[-76, 2.5, -48]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+156} position={[-36, 2.5, -48]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+157} position={[-12, 2.5, -48]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+158} position={[12, 2.5, -48]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+159} position={[36, 2.5, -48]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+160} position={[76, 2.5, -48]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+161} position={[-76, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+162} position={[-68, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+163} position={[-64, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+164} position={[-60, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+165} position={[-56, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+166} position={[-52, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+167} position={[-48, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+168} position={[-44, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+169} position={[-36, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+170} position={[-28, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+171} position={[-24, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+172} position={[-20, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+173} position={[-16, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+174} position={[-12, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+175} position={[-4, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+176} position={[0, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+177} position={[4, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+178} position={[12, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+179} position={[16, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+180} position={[20, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+181} position={[24, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+182} position={[28, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+183} position={[36, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+184} position={[44, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+185} position={[48, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+186} position={[52, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+187} position={[56, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+188} position={[60, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+189} position={[64, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+190} position={[68, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+191} position={[76, 2.5, -44]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+192} position={[-76, 2.5, -40]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+193} position={[-68, 2.5, -40]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+194} position={[-44, 2.5, -40]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+195} position={[-28, 2.5, -40]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+196} position={[28, 2.5, -40]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+197} position={[44, 2.5, -40]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+198} position={[68, 2.5, -40]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+199} position={[76, 2.5, -40]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+200} position={[-76, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+201} position={[-68, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+202} position={[-60, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+203} position={[-56, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+204} position={[-52, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+205} position={[-44, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+206} position={[-40, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+207} position={[-36, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+208} position={[-32, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+209} position={[-28, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+210} position={[-20, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+211} position={[-16, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+212} position={[-12, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+213} position={[-8, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+214} position={[-4, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+215} position={[0, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+216} position={[4, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+217} position={[8, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+218} position={[12, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+219} position={[16, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+220} position={[20, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+221} position={[28, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+222} position={[32, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+223} position={[36, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+224} position={[40, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+225} position={[44, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+226} position={[52, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+227} position={[56, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+228} position={[60, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+229} position={[68, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+230} position={[76, 2.5, -36]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+231} position={[-76, 2.5, -32]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+232} position={[-60, 2.5, -32]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+233} position={[-20, 2.5, -32]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+234} position={[20, 2.5, -32]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+235} position={[60, 2.5, -32]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+236} position={[76, 2.5, -32]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+237} position={[-76, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+238} position={[-72, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+239} position={[-68, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+240} position={[-64, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+241} position={[-60, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+242} position={[-52, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+243} position={[-48, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+244} position={[-44, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+245} position={[-40, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+246} position={[-36, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+247} position={[-32, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+248} position={[-28, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+249} position={[-24, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+250} position={[-20, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+251} position={[-12, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+252} position={[-8, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+253} position={[-4, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+254} position={[0, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+255} position={[4, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+256} position={[8, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+257} position={[12, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+258} position={[16, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+259} position={[20, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+260} position={[28, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+261} position={[32, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+262} position={[36, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+263} position={[40, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+264} position={[44, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+265} position={[48, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+266} position={[52, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+267} position={[56, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+268} position={[60, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+269} position={[68, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+270} position={[72, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+271} position={[76, 2.5, -28]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+272} position={[-76, 2.5, -24]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+273} position={[-36, 2.5, -24]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+274} position={[-12, 2.5, -24]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+275} position={[12, 2.5, -24]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+276} position={[36, 2.5, -24]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+277} position={[76, 2.5, -24]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+278} position={[-76, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+279} position={[-68, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+280} position={[-64, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+281} position={[-60, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+282} position={[-56, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+283} position={[-52, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+284} position={[-48, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+285} position={[-44, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+286} position={[-36, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+287} position={[-28, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+288} position={[-24, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+289} position={[-20, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+290} position={[-16, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+291} position={[-12, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+292} position={[-4, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+293} position={[0, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+294} position={[4, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+295} position={[12, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+296} position={[16, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+297} position={[20, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+298} position={[24, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+299} position={[28, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+300} position={[36, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+301} position={[44, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+302} position={[48, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+303} position={[52, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+304} position={[56, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+305} position={[60, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+306} position={[64, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+307} position={[68, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+308} position={[76, 2.5, -20]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+309} position={[-76, 2.5, -16]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+310} position={[-68, 2.5, -16]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+311} position={[-44, 2.5, -16]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+312} position={[-28, 2.5, -16]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+313} position={[-4, 2.5, -16]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+314} position={[4, 2.5, -16]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+315} position={[28, 2.5, -16]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+316} position={[44, 2.5, -16]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+317} position={[68, 2.5, -16]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+318} position={[76, 2.5, -16]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+319} position={[-76, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+320} position={[-68, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+321} position={[-60, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+322} position={[-56, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+323} position={[-52, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+324} position={[-44, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+325} position={[-40, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+326} position={[-36, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+327} position={[-32, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+328} position={[-28, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+329} position={[-20, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+330} position={[-16, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+331} position={[-12, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+332} position={[-4, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+333} position={[4, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+334} position={[12, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+335} position={[16, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+336} position={[20, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+337} position={[28, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+338} position={[32, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+339} position={[36, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+340} position={[40, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+341} position={[44, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+342} position={[52, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+343} position={[56, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+344} position={[60, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+345} position={[68, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+346} position={[76, 2.5, -12]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+347} position={[-76, 2.5, -8]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+348} position={[-60, 2.5, -8]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+349} position={[-20, 2.5, -8]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+350} position={[20, 2.5, -8]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+351} position={[60, 2.5, -8]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+352} position={[76, 2.5, -8]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+353} position={[-76, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+354} position={[-72, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+355} position={[-68, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+356} position={[-64, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+357} position={[-60, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+358} position={[-56, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+359} position={[-52, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+360} position={[-48, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+361} position={[-44, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+362} position={[-40, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+363} position={[-36, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+364} position={[-32, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+365} position={[-28, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+366} position={[-24, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+367} position={[-20, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+368} position={[-16, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+369} position={[-12, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+370} position={[-8, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+371} position={[-4, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+372} position={[4, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+373} position={[8, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+374} position={[12, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+375} position={[16, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+376} position={[20, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+377} position={[24, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+378} position={[28, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+379} position={[32, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+380} position={[36, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+381} position={[40, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+382} position={[44, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+383} position={[48, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+384} position={[52, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+385} position={[56, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+386} position={[60, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+387} position={[64, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+388} position={[68, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+389} position={[72, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
          <mesh key={'block-'+390} position={[76, 2.5, -4]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />
   </mesh>
      </group>
      
      {/* Red Lights */}
      <group>
        <group key={'light-'+0} position={[-52, 4.8, -72]}>
     <pointLight color="#ff0000" intensity={2} distance={8} decay={2} />
     <mesh position={[0, 0, 0]}>
       <sphereGeometry args={[0.1, 8, 8]} />
       <meshBasicMaterial color="#ff0000" />
     </mesh>
   </group>
          <group key={'light-'+1} position={[-52, 4.8, -56]}>
     <pointLight color="#ff0000" intensity={2} distance={8} decay={2} />
     <mesh position={[0, 0, 0]}>
       <sphereGeometry args={[0.1, 8, 8]} />
       <meshBasicMaterial color="#ff0000" />
     </mesh>
   </group>
          <group key={'light-'+2} position={[12, 4.8, -56]}>
     <pointLight color="#ff0000" intensity={2} distance={8} decay={2} />
     <mesh position={[0, 0, 0]}>
       <sphereGeometry args={[0.1, 8, 8]} />
       <meshBasicMaterial color="#ff0000" />
     </mesh>
   </group>
          <group key={'light-'+3} position={[-56, 4.8, -40]}>
     <pointLight color="#ff0000" intensity={2} distance={8} decay={2} />
     <mesh position={[0, 0, 0]}>
       <sphereGeometry args={[0.1, 8, 8]} />
       <meshBasicMaterial color="#ff0000" />
     </mesh>
   </group>
          <group key={'light-'+4} position={[48, 4.8, -32]}>
     <pointLight color="#ff0000" intensity={2} distance={8} decay={2} />
     <mesh position={[0, 0, 0]}>
       <sphereGeometry args={[0.1, 8, 8]} />
       <meshBasicMaterial color="#ff0000" />
     </mesh>
   </group>
          <group key={'light-'+5} position={[-52, 4.8, -24]}>
     <pointLight color="#ff0000" intensity={2} distance={8} decay={2} />
     <mesh position={[0, 0, 0]}>
       <sphereGeometry args={[0.1, 8, 8]} />
       <meshBasicMaterial color="#ff0000" />
     </mesh>
   </group>
          <group key={'light-'+6} position={[-32, 4.8, -8]}>
     <pointLight color="#ff0000" intensity={2} distance={8} decay={2} />
     <mesh position={[0, 0, 0]}>
       <sphereGeometry args={[0.1, 8, 8]} />
       <meshBasicMaterial color="#ff0000" />
     </mesh>
   </group>
      </group>
      
      {/* Blood Splatters */}
      <group>
        <mesh key={'blood-'+0} position={[56.056444786575284, -0.04, -63.1124879114843]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
          <mesh key={'blood-'+1} position={[56.56538385059022, -0.04, -59.10356431130647]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
          <mesh key={'blood-'+2} position={[-27.174569410011145, -0.04, -55.49926713574001]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
          <mesh key={'blood-'+3} position={[12.241605929402162, -0.04, -55.092012723164984]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
          <mesh key={'blood-'+4} position={[35.35632473908535, -0.04, -56.4042328392149]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
          <mesh key={'blood-'+5} position={[8.137085184753754, -0.04, -47.92188207414548]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
          <mesh key={'blood-'+6} position={[-3.781190510423665, -0.04, -31.062878875012178]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
          <mesh key={'blood-'+7} position={[24.542577906051097, -0.04, -31.711001017606254]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
          <mesh key={'blood-'+8} position={[27.267304006709054, -0.04, -32.922889099382104]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
          <mesh key={'blood-'+9} position={[19.66713917120439, -0.04, -24.396342499186666]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
          <mesh key={'blood-'+10} position={[7.317359969715579, -0.04, -20.980043076596665]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
          <mesh key={'blood-'+11} position={[11.954595163590213, -0.04, -15.48651868755355]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
          <mesh key={'blood-'+12} position={[31.607884636405657, -0.04, -15.323025142011119]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
          <mesh key={'blood-'+13} position={[-31.37761608813073, -0.04, -8.602433163737501]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
          <mesh key={'blood-'+14} position={[0.7250035121311678, -0.04, -4.693551829934838]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>
      </group>
      
      {/* Dim red alarm light near entrance */}
      <pointLight position={[0, 4, -4]} color="#ff0000" intensity={2} distance={15} />

      {/* Dim flickering light deeper in */}
      <pointLight ref={lightRef} position={[0, 4, -15]} color="#ffaa00" intensity={5} distance={15} />

      {/* Jumpscare Monster placed deep in the maze */}
      <ScaryLights />
      <JumpscareMonster />
    </group>
  );
}

export function Room101() {
  const [active, setActive] = useState(false);
  const chairRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();

  useFrame((state, delta) => {
    if (chairRef.current) {
      if (active) {
        chairRef.current.rotation.y += delta * 10;
        chairRef.current.position.y = 1 + Math.sin(state.clock.elapsedTime * 20) * 0.5;
      } else {
        const lookPos = camera.position.clone();
        lookPos.y = chairRef.current.position.y;
        chairRef.current.lookAt(lookPos);
      }
    }
  });

  return (
    <group position={[0, 0, -2.2]}>
      <mesh position={[0, -0.05, -25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color={active ? "#ff0000" : "#ffffff"} roughness={1} />
      </mesh>
      {/* The Chair */}
      <mesh 
        ref={chairRef}
        position={[0, 1, -15]} 
        onClick={(e) => {
          e.stopPropagation();
          setActive(!active);
          if (!active) {
            playJumpscareSound();
          }
        }}
        userData={{ onClick: () => {
          setActive(!active);
          if (!active) playJumpscareSound();
        }}}
      >
        <boxGeometry args={[1.5, 2, 1.5]} />
        <meshStandardMaterial color={active ? "#000000" : "#dc2626"} />
      </mesh>
      <ambientLight intensity={active ? 0 : 1} color="#ffffff" />
      <pointLight position={[0, 10, -15]} intensity={active ? 20 : 5} color={active ? "#ff0000" : "#ffffff"} distance={30} />
    </group>
  );
}

export function InvertedWorld() {
  return (
    <group position={[0, 5, -2.2]} rotation={[0, 0, Math.PI]}>
      {/* The world extends upwards in local space (which is downwards in global space) */}
      <mesh position={[0, -0.05, -25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#4c1d95" roughness={0.5} />
      </mesh>
      {/* Furniture stuck to the ceiling */}
      <mesh position={[0, 2, -10]}>
        <boxGeometry args={[4, 4, 4]} />
        <meshStandardMaterial color="#fcd34d" />
      </mesh>
      {Array.from({ length: 40 }).map((_, i) => (
        <mesh key={i} position={[(Math.random() - 0.5) * 100, 5 + Math.random() * 20, -10 - Math.random() * 100]}>
          <boxGeometry args={[4, 10, 4]} />
          <meshStandardMaterial color="#8b5cf6" />
        </mesh>
      ))}
      <ambientLight intensity={0.5} color="#c4b5fd" />
      <pointLight position={[0, 10, -20]} intensity={10} color="#a78bfa" distance={100} />
    </group>
  );
}

export function GlitchWorld() {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame(() => {
    if (groupRef.current) {
       groupRef.current.position.x = (Math.random() - 0.5) * 0.5;
       groupRef.current.position.y = (Math.random() - 0.5) * 0.5;
       if (Math.random() > 0.95) {
         groupRef.current.scale.set(1 + (Math.random()-0.5)*0.5, 1 + (Math.random()-0.5)*0.5, 1 + (Math.random()-0.5)*0.5);
       }
    }
  });

  return (
    <group position={[0, 0, -2.2]}>
      {/* Void floor */}
      <mesh position={[0, -0.05, -100]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[400, 400]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      
      <group ref={groupRef}>
        {Array.from({ length: 400 }).map((_, i) => (
          <mesh key={i} position={[(Math.random() - 0.5) * 300, -20 + Math.random() * 150, -10 - Math.random() * 300]} rotation={[Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI]}>
            <boxGeometry args={[Math.random() * 30, Math.random() * 5, Math.random() * 5]} />
            <meshBasicMaterial 
              color={['#ff0000', '#00ff00', '#0000ff', '#ffffff', '#000000', '#ffff00'][Math.floor(Math.random() * 6)]} 
              wireframe={Math.random() > 0.6} 
              transparent 
              opacity={Math.random()} 
            />
          </mesh>
        ))}
      </group>
      
      <Float speed={10} rotationIntensity={0} floatIntensity={5}>
        <group position={[0, 20, -50]}>
          <Text fontSize={30} color="#ffffff"  outlineWidth={2} outlineColor="#000000" anchorX="center" anchorY="middle">
            4 0 4
          </Text>
          <Text position={[1, 0, -0.1]} fontSize={30} color="#00ff00"  anchorX="center" anchorY="middle">
            4 0 4
          </Text>
          <Text position={[-1, 0, -0.1]} fontSize={30} color="#0000ff"  anchorX="center" anchorY="middle">
            4 0 4
          </Text>
        </group>
      </Float>
    </group>
  );
}

export function MagicalForest() {
  return (
    <group position={[0, 0, -2.2]}>
      <mesh position={[0, -0.05, -25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#022c22" roughness={1} />
      </mesh>
      {Array.from({ length: 50 }).map((_, i) => (
        <group key={i} position={[(Math.random() - 0.5) * 150, 0, -5 - Math.random() * 150]} scale={0.5 + Math.random() * 2}>
          <mesh position={[0, 2, 0]}>
            <cylinderGeometry args={[0.5, 1, 4]} />
            <meshStandardMaterial color="#831843" />
          </mesh>
          <mesh position={[0, 4.5, 0]}>
            <sphereGeometry args={[2.5, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={0.5} transparent opacity={0.9} />
          </mesh>
        </group>
      ))}
      <ambientLight intensity={0.1} color="#064e3b" />
      <Sparkles count={1000} scale={100} size={6} speed={0.4} color="#ec4899" position={[0, 10, -50]} opacity={0.5} />
      <pointLight position={[0, 10, -20]} intensity={5} color="#ec4899" distance={50} />
    </group>
  );
}

export function Hellscape() {
  const lavaRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (lavaRef.current) {
      lavaRef.current.position.y = -2 + Math.sin(state.clock.elapsedTime * 0.5) * 0.5;
    }
  });

  return (
    <group position={[0, 0, -2.2]}>
      {/* Obsidian Walkway */}
      <mesh position={[0, -0.05, -50]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 150]} />
        <meshStandardMaterial color="#0a0505" roughness={0.7} metalness={0.8} />
      </mesh>
      
      {/* Huge Lava Lake */}
      <mesh ref={lavaRef} position={[0, -2, -100]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[500, 500]} />
        <meshStandardMaterial color="#ff2200" emissive="#ff1100" emissiveIntensity={3} roughness={1} />
      </mesh>
      
      {/* Floating Obsidian Monoliths */}
      {Array.from({ length: 150 }).map((_, i) => {
         const x = (Math.random() - 0.5) * 300;
         // Keep the center walkway clear
         if (Math.abs(x) < 15) return null;
         return (
          <Float key={i} speed={0.5 + Math.random()} rotationIntensity={0.2} floatIntensity={2} position={[x, -10 + Math.random() * 80, -20 - Math.random() * 300]}>
            <mesh rotation={[Math.random() * Math.PI, Math.random() * Math.PI, 0]}>
              <octahedronGeometry args={[5 + Math.random() * 25, 0]} />
              <meshStandardMaterial color="#050000" roughness={0.4} metalness={0.9} />
            </mesh>
          </Float>
         );
      })}
      
      {/* Rain of Fire */}
      <Sparkles count={4000} scale={400} size={25} speed={4} color="#ffaa00" position={[0, 30, -150]} opacity={1} />
      
      <ambientLight color="#ff0000" intensity={0.2} />
      <pointLight position={[0, 10, -50]} color="#ff2200" intensity={200} distance={300} />
      <pointLight position={[0, 50, -200]} color="#ff5500" intensity={500} distance={500} />
    </group>
  );
}

export function CasinoJackpot() {
  const [spin, setSpin] = useState(false);
  const [symbols, setSymbols] = useState(['7', '7', '7']);
  const [coins, setCoins] = useState(false);
  
  const handleSpin = () => {
    if (spin) return;
    setSpin(true);
    setCoins(false);
    
    let ticks = 0;
    const interval = setInterval(() => {
      setSymbols([
        ['🍒', '🔔', '7', '💎', '🍋'][Math.floor(Math.random() * 5)],
        ['🍒', '🔔', '7', '💎', '🍋'][Math.floor(Math.random() * 5)],
        ['🍒', '🔔', '7', '💎', '🍋'][Math.floor(Math.random() * 5)],
      ]);
      ticks++;
      if (ticks > 20) {
        clearInterval(interval);
        setSpin(false);
        if (Math.random() > 0.5) { // 50% chance to win for fun
          setSymbols(['7', '7', '7']);
          setCoins(true);
        }
      }
    }, 100);
  };

  return (
    <group position={[0, 0, -2.2]}>
      <mesh position={[0, -0.05, -25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#710101" roughness={0.2} metalness={0.5} />
      </mesh>
      
      <ambientLight intensity={0.5} color="#fef08a" />
      <pointLight position={[0, 15, -15]} intensity={20} color="#eab308" distance={50} />
      
      <Sparkles count={2000} scale={100} size={8} speed={5} color="#eab308" position={[0, 15, -25]} opacity={1} />
      
      {/* Gold pillars */}
      <mesh position={[-10, 10, -15]}>
        <cylinderGeometry args={[2, 2, 20]} />
        <meshStandardMaterial color="#eab308" metalness={1} roughness={0.1} />
      </mesh>
      <mesh position={[10, 10, -15]}>
        <cylinderGeometry args={[2, 2, 20]} />
        <meshStandardMaterial color="#eab308" metalness={1} roughness={0.1} />
      </mesh>
      
      {/* Slot Machine */}
      <group position={[0, 0, -10]}>
        <mesh position={[0, 2, 0]}>
          <boxGeometry args={[3, 4, 2]} />
          <meshStandardMaterial color="#b45309" metalness={0.8} roughness={0.2} />
        </mesh>
        
        {/* Screen */}
        <mesh position={[0, 2.5, 1.01]}>
          <planeGeometry args={[2.5, 1]} />
          <meshBasicMaterial color="#000000" />
        </mesh>
        
        {/* Symbols */}
        <Text position={[-0.8, 2.5, 1.02]} fontSize={0.6} color="#ffffff">
          {symbols[0]}
        </Text>
        <Text position={[0, 2.5, 1.02]} fontSize={0.6} color="#ffffff">
          {symbols[1]}
        </Text>
        <Text position={[0.8, 2.5, 1.02]} fontSize={0.6} color="#ffffff">
          {symbols[2]}
        </Text>
        
        {/* Lever */}
        <mesh 
          position={[1.8, 2, 0]} 
          onClick={(e) => { e.stopPropagation(); handleSpin(); }}
          userData={{ onClick: handleSpin }}
        >
          <cylinderGeometry args={[0.1, 0.1, 2]} />
          <meshStandardMaterial color="#94a3b8" metalness={1} />
        </mesh>
        <mesh 
          position={[1.8, 3, 0]} 
          onClick={(e) => { e.stopPropagation(); handleSpin(); }}
          userData={{ onClick: handleSpin }}
        >
          <sphereGeometry args={[0.3]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        
        {/* Payout */}
        {coins && (
          <Sparkles count={100} scale={3} size={20} speed={2} color="#eab308" position={[0, 0, 1.5]} />
        )}
      </group>

      <Text position={[0, 8, -20]} fontSize={5} color="#eab308" >
        JACKPOT
      </Text>
    </group>
  );
}

export function Vaporwave() {
  return (
    <group position={[0, 0, -2.2]}>
      <mesh position={[0, -0.05, -25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <gridHelper args={[200, 100, '#ec4899', '#ec4899']} position={[0, -0.04, -25]} />
      {/* Sun */}
      <mesh position={[0, 30, -100]}>
        <circleGeometry args={[40, 64]} />
        <meshBasicMaterial color="#fcd34d" />
      </mesh>
      {Array.from({ length: 20 }).map((_, i) => (
        <mesh key={i} position={[-20 - Math.random() * 50, 0, -10 - Math.random() * 80]}>
          <coneGeometry args={[10, 40 + Math.random() * 30, 4]} />
          <meshStandardMaterial color="#1e1b4b" emissive="#000" wireframe />
        </mesh>
      ))}
      {Array.from({ length: 20 }).map((_, i) => (
        <mesh key={i} position={[20 + Math.random() * 50, 0, -10 - Math.random() * 80]}>
          <coneGeometry args={[10, 40 + Math.random() * 30, 4]} />
          <meshStandardMaterial color="#1e1b4b" emissive="#000" wireframe />
        </mesh>
      ))}
      <ambientLight color="#fbcfe8" intensity={0.5} />
      <pointLight position={[0, 30, -90]} color="#ec4899" intensity={10} distance={150} />
      <pointLight position={[0, 10, -20]} color="#06b6d4" intensity={5} distance={50} />
    </group>
  );
}

function MovingMatrixText({ position, speed }: any) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.position.y -= speed * delta;
      if (ref.current.position.y < -10) ref.current.position.y = 50;
    }
  });
  return (
    <Text
      ref={ref}
      position={position}
      color="#22c55e"
      fontSize={1 + Math.random()}
      rotation={[0, Math.PI, 0]}
    >
      {Math.random().toString(36).substring(2, 8)}
    </Text>
  );
}

export function Matrix() {
  return (
    <group position={[0, 0, -2.2]}>
      <mesh position={[0, -0.05, -25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#000" />
      </mesh>
      {Array.from({ length: 150 }).map((_, i) => (
        <MovingMatrixText 
          key={i} 
          position={[(Math.random() - 0.5) * 100, Math.random() * 50, -5 - Math.random() * 100]}
          speed={5 + Math.random() * 20}
        />
      ))}
      <ambientLight color="#22c55e" intensity={1} />
      <pointLight position={[0, 20, -20]} color="#22c55e" intensity={5} distance={100} />
    </group>
  );
}

export function Nexus() {
  const ringsRef = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (ringsRef.current) {
      ringsRef.current.rotation.x += delta * 0.1;
      ringsRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group position={[0, 0, -2.2]}>
      {/* The ground is an infinite reflective mirror-like plane */}
      <mesh position={[0, -0.05, -200]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1000, 1000]} />
        <meshStandardMaterial color="#050510" roughness={0.0} metalness={1.0} />
      </mesh>
      
      {/* Huge sky and stars */}
      <Stars radius={300} depth={100} count={20000} factor={6} saturation={1} fade speed={2} />
      
      {/* Epic Central Structure */}
      <Float speed={1} rotationIntensity={0.5} floatIntensity={2} position={[0, 60, -200]}>
        <group>
          {/* Core Energy Sphere */}
          <mesh>
             <sphereGeometry args={[20, 32, 32]} />
             <meshStandardMaterial color="#ffffff" emissive="#00ffff" emissiveIntensity={5} />
          </mesh>
          <mesh>
            <sphereGeometry args={[25, 64, 64]} />
            <meshStandardMaterial color="#00ffff" emissive="#0088ff" emissiveIntensity={2} wireframe />
          </mesh>
          
          <group ref={ringsRef}>
            {/* Spinning Rings */}
            <mesh rotation={[Math.PI / 3, 0, 0]}>
              <torusGeometry args={[50, 2, 32, 100]} />
              <meshStandardMaterial color="#ff00ff" emissive="#ff00ff" emissiveIntensity={2} metalness={1} roughness={0} />
            </mesh>
            <mesh rotation={[-Math.PI / 4, Math.PI / 4, 0]}>
              <torusGeometry args={[65, 1, 32, 100]} />
              <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={2} metalness={1} roughness={0} />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, Math.PI / 6]}>
              <torusGeometry args={[80, 3, 32, 100]} />
              <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1} metalness={1} roughness={0} />
            </mesh>
          </group>
        </group>
      </Float>

      {/* Floating Monoliths */}
      {Array.from({ length: 40 }).map((_, i) => (
        <Float key={i} speed={0.5 + Math.random()} rotationIntensity={0.2} floatIntensity={5} position={[(Math.random() - 0.5) * 500, 20 + Math.random() * 150, -50 - Math.random() * 400]}>
          <mesh rotation={[Math.random() * Math.PI, Math.random() * Math.PI, 0]}>
            <octahedronGeometry args={[10 + Math.random() * 30]} />
            <meshStandardMaterial color="#0a0a0a" metalness={1} roughness={0.1} emissive="#ff00ff" emissiveIntensity={0.1} wireframe={Math.random() > 0.8} />
          </mesh>
        </Float>
      ))}

      {/* Ground crystals / spires */}
      {Array.from({ length: 100 }).map((_, i) => (
        <mesh key={i} position={[(Math.random() - 0.5) * 400, 0, -20 - Math.random() * 400]} rotation={[0, Math.random() * Math.PI, 0]}>
          <cylinderGeometry args={[0, 2 + Math.random() * 5, 20 + Math.random() * 60, 6]} />
          <meshStandardMaterial color="#00ffff" emissive="#0088ff" emissiveIntensity={1} transparent opacity={0.6} />
        </mesh>
      ))}

      {/* Lighting */}
      <ambientLight intensity={0.2} color="#000033" />
      <pointLight position={[0, 60, -200]} intensity={200} color="#00ffff" distance={1000} />
      <pointLight position={[0, 60, -200]} intensity={100} color="#ff00ff" distance={500} />
      
      {/* Atmospheric Particles */}
      <Sparkles count={5000} scale={600} size={15} speed={2} color="#00ffff" position={[0, 50, -200]} opacity={0.5} />
      <Sparkles count={3000} scale={400} size={25} speed={1} color="#ff00ff" position={[0, 30, -150]} opacity={0.8} />
      <Sparkles count={1000} scale={200} size={40} speed={0.5} color="#ffffff" position={[0, 60, -200]} opacity={1} />
      
      <Text position={[0, 180, -200]} fontSize={25} color="#ffffff" outlineWidth={1} outlineColor="#ff00ff" anchorX="center" anchorY="middle">
        N E X U S   O F   E T E R N I T Y
      </Text>
    </group>
  );
}

export const floors3D: Record<number, React.FC> = {
  1: CyberpunkLobby,
  8: ExecutiveSuite,
  13: Backrooms,
  42: CosmicSpace,
  82: Underwater,
  99: ContainmentBreach,
  101: Room101,
  391: InvertedWorld,
  404: GlitchWorld,
  420: MagicalForest,
  666: Hellscape,
  777: CasinoJackpot,
  888: Vaporwave,
  1999: Matrix,
  2301: Nexus,
};
