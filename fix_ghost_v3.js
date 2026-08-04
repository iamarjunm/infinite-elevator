const fs = require('fs');
let code = fs.readFileSync('components/Floors3D.tsx', 'utf8');

const match = code.indexOf('function JumpscareMonster() {');
const endMatch = code.indexOf('export function ContainmentBreach() {');

if (match !== -1 && endMatch !== -1) {
  const replacement = `function JumpscareMonster() {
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
              {\`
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
              \`}
            </style>
            <div className="horror-overlay" />
            <div className="jumpscare-face">
               {/* Teeth wrapper */}
               <div style={{position: 'absolute', top: '60%', left: '10%', right: '10%', height: '25%', background: 'transparent', overflow: 'hidden', display: 'flex', flexWrap: 'wrap'}}>
                  {Array.from({length: 100}).map((_, i) => (
                    <div key={i} style={{width: '3vmin', height: '15vmin', backgroundColor: '#fff', margin: '-1.5vmin', clipPath: 'polygon(50% 100%, 0 0, 100% 0)', transform: \`rotate(\${Math.random()*80-40}deg)\`}} />
                  ))}
               </div>
            </div>
          </div>
        </Html>
      )}
    </>
  );
}`;
  code = code.substring(0, match) + replacement + '\n\n' + code.substring(endMatch);
  fs.writeFileSync('components/Floors3D.tsx', code);
  console.log("Updated monster with intense sound and jumpscare");
} else {
  console.log("Could not find bounds");
}
