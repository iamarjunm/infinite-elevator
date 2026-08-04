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
  
  // Scary heartbeat audio context
  const heartbeatAudioCtx = useRef<AudioContext | null>(null);
  const heartbeatOsc = useRef<OscillatorNode | null>(null);
  const heartbeatGain = useRef<GainNode | null>(null);
  
  useEffect(() => {
    spawnTime.current = Date.now();
    const handleReset = () => {
       setVanished(true); // reset if player dies
       if (heartbeatAudioCtx.current) {
         try { heartbeatAudioCtx.current.close(); } catch(e) {}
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
      // JUMPSCARE LOGIC: Lock movement and violently pull player
      const pullDir = new THREE.Vector3().subVectors(monsterWorldPos, camera.position).normalize();
      camera.position.add(pullDir.multiplyScalar(delta * 8)); // Faster pull
      
      // Extreme Camera shake
      camera.position.x += (Math.random() - 0.5) * 0.4;
      camera.position.y += (Math.random() - 0.5) * 0.4;
      camera.position.z += (Math.random() - 0.5) * 0.4;
      
      // Force look at monster
      camera.lookAt(monsterWorldPos.x, monsterWorldPos.y + 2, monsterWorldPos.z);
      
      // Monster opens mouth or transforms
      if (headRef.current) {
         headRef.current.scale.setScalar(1 + Math.random() * 0.5);
         headRef.current.position.y = 2.5 + Math.random() * 0.5;
         headRef.current.rotation.z = (Math.random() - 0.5) * 0.5;
      }
      return;
    }
    
    const dist = camera.position.distanceTo(monsterWorldPos);
    const timeAlive = (Date.now() - spawnTime.current) / 1000;
    
    // Heartbeat logic
    if (dist < 30 && !screamed) {
      if (!heartbeatAudioCtx.current) {
        try {
          const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioContext) {
            heartbeatAudioCtx.current = new AudioContext();
            heartbeatOsc.current = heartbeatAudioCtx.current.createOscillator();
            heartbeatGain.current = heartbeatAudioCtx.current.createGain();
            
            heartbeatOsc.current.type = 'sine';
            heartbeatOsc.current.frequency.value = 40; // low frequency thump
            
            heartbeatOsc.current.connect(heartbeatGain.current);
            heartbeatGain.current.connect(heartbeatAudioCtx.current.destination);
            heartbeatOsc.current.start();
          }
        } catch(e) {}
      }
      
      if (heartbeatGain.current && heartbeatAudioCtx.current) {
         // modulate volume based on distance and a heartbeat pattern
         const beat = Math.abs(Math.sin(state.clock.elapsedTime * (4 + (30-dist)*0.1)));
         const vol = Math.max(0, 1 - (dist / 30)) * beat * 0.5;
         heartbeatGain.current.gain.setValueAtTime(vol, heartbeatAudioCtx.current.currentTime);
      }
    }
    
    // Trigger if close OR if 90 seconds have passed (teleport close and charge!)
    let shouldTrigger = false;
    let speed = 4.5;
    
    if (timeAlive > 90) {
       speed = 25; // terrifyingly fast
       // If far, teleport closer to player out of sight
       if (dist > 15 && Math.random() < 0.01) {
           const dir = new THREE.Vector3().copy(camera.position).normalize();
           // teleport behind
           dir.applyAxisAngle(new THREE.Vector3(0,1,0), Math.PI);
           ref.current.position.copy(camera.position).add(dir.multiplyScalar(8));
           ref.current.position.y = 0;
       }
    }
    
    if (dist <= 3.0 && !triggerRef.current) {
      shouldTrigger = true;
    }
    
    if (shouldTrigger) {
      triggerRef.current = true;
      setScreamed(true);
      window.dispatchEvent(new CustomEvent('lock-movement', { detail: { locked: true } }));
      
      if (heartbeatAudioCtx.current) {
        try { heartbeatAudioCtx.current.close(); } catch(e) {}
      }
      
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          // Horrifying screech
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(800, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 1.5);
          
          const osc2 = ctx.createOscillator();
          osc2.type = 'square';
          osc2.frequency.setValueAtTime(400, ctx.currentTime);
          osc2.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + 1.5);
          
          const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
          const output = noiseBuffer.getChannelData(0);
          for (let i = 0; i < noiseBuffer.length; i++) {
            output[i] = Math.random() * 2 - 1;
          }
          const noiseSrc = ctx.createBufferSource();
          noiseSrc.buffer = noiseBuffer;
          
          gain.gain.setValueAtTime(1, ctx.currentTime);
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
      }, 1500); // Shorter, more impactful jumpscare
    }
    
    if (!triggerRef.current) {
      const dirToPlayer = new THREE.Vector3().subVectors(camera.position, monsterWorldPos);
      dirToPlayer.y = 0;
      dirToPlayer.normalize();
      
      const playerLookDir = new THREE.Vector3();
      camera.getWorldDirection(playerLookDir);
      const dot = dirToPlayer.dot(playerLookDir);
      const isLooking = dot < -0.5; // Player is looking at monster
      
      if (!isLooking || timeAlive > 90) {
        ref.current.position.add(dirToPlayer.multiplyScalar(delta * speed));
      } else {
        // move slowly when watched, twitching
        ref.current.position.add(dirToPlayer.multiplyScalar(delta * 0.5)); 
        ref.current.position.x += (Math.random() - 0.5) * 0.05;
        ref.current.position.z += (Math.random() - 0.5) * 0.05;
      }
      
      const lookPos = camera.position.clone();
      lookPos.y = ref.current.position.y + 2.5;
      ref.current.lookAt(lookPos);
      
      // Floating / erratic animation
      if (isLooking && timeAlive <= 90) {
        ref.current.position.y = -0.5 + Math.sin(state.clock.elapsedTime * 4) * 0.3;
      } else {
        // sprint animation
        ref.current.position.y = -0.5 + Math.abs(Math.sin(state.clock.elapsedTime * 15)) * 0.5;
      }
      
      if (headRef.current) {
        headRef.current.position.x = Math.sin(state.clock.elapsedTime * (isLooking ? 5 : 20)) * (isLooking ? 0.05 : 0.2);
        headRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 10) * 0.1;
      }
    }
  });

  if (vanished) return null;

  return (
    <>
      <group ref={ref} position={[0, 0, -40]}>
        {/* Scary tall twisted entity */}
        <mesh position={[0, 1.5, 0]} rotation={[0,0,Math.PI/16]}>
          <cylinderGeometry args={[0.2, 0.5, 4.5, 8]} />
          <meshStandardMaterial color="#000000" roughness={1} />
        </mesh>
        
        {/* Creepy long arms */}
        <mesh position={[-0.8, 2.0, 0.5]} rotation={[Math.PI/3, 0, Math.PI/6]}>
           <cylinderGeometry args={[0.02, 0.01, 3.5, 4]} />
           <meshStandardMaterial color="#000000" />
        </mesh>
        <mesh position={[0.8, 2.0, 0.5]} rotation={[Math.PI/3, 0, -Math.PI/6]}>
           <cylinderGeometry args={[0.02, 0.01, 3.5, 4]} />
           <meshStandardMaterial color="#000000" />
        </mesh>

        <group ref={headRef} position={[0, 3.8, 0]}>
          {/* Distorted Head */}
          <mesh>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshStandardMaterial color="#050505" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
             <coneGeometry args={[0.25, 0.8, 8]} />
             <meshStandardMaterial color="#000000" />
          </mesh>
          
          {/* Glowing Eyes */}
          <mesh position={[-0.1, 0.1, 0.25]}>
             <sphereGeometry args={[0.03, 8, 8]} />
             <meshBasicMaterial color="#ff0000" />
          </mesh>
          <mesh position={[0.1, 0.1, 0.25]}>
             <sphereGeometry args={[0.03, 8, 8]} />
             <meshBasicMaterial color="#ff0000" />
          </mesh>
          
          {/* If screamed, show huge jagged teeth and open mouth */}
          {screamed && (
            <group position={[0, -0.2, 0.2]}>
              <mesh>
                <boxGeometry args={[0.5, 0.8, 0.2]} />
                <meshBasicMaterial color="#000000" />
              </mesh>
              {Array.from({length: 20}).map((_, i) => (
                <mesh key={i} position={[(Math.random()-0.5)*0.4, (Math.random()-0.5)*0.7, 0.1]} rotation={[0, 0, Math.random()*Math.PI]}>
                   <coneGeometry args={[0.02, 0.15, 4]} />
                   <meshBasicMaterial color="#ffffff" />
                </mesh>
              ))}
              <pointLight color="#ff0000" intensity={5} distance={5} />
            </group>
          )}
        </group>
        
        {/* Dark aura */}
        <Sparkles count={200} scale={4} size={50} speed={8} color="#110000" position={[0, 2, 0]} opacity={0.9} />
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
                  background: radial-gradient(circle, transparent 10%, #f00 100%);
                  box-shadow: inset 0 0 200px 50px #f00;
                  animation: horror-glitch 0.05s infinite;
                  opacity: 0.9;
                }
                .jumpscare-face {
                   position: absolute;
                   width: 100vmin; height: 100vmin;
                   background-image: radial-gradient(circle at 30% 40%, #000 10%, transparent 15%),
                                     radial-gradient(circle at 70% 40%, #000 10%, transparent 15%),
                                     linear-gradient(to bottom, transparent 60%, #000 65%, #000 80%, transparent 85%);
                   background-color: #fff;
                   border-radius: 40% 40% 10% 10%;
                   animation: face-shake 0.1s infinite;
                   mix-blend-mode: multiply;
                   box-shadow: 0 0 100px #fff;
                   filter: contrast(500%) sepia(100%) hue-rotate(300deg) saturate(1000%);
                }
                @keyframes horror-glitch {
                  0% { transform: translate(10px, 10px) scale(1.1); backdrop-filter: invert(1) hue-rotate(90deg) blur(5px); }
                  25% { transform: translate(-15px, -5px) scale(1.2); backdrop-filter: invert(0) hue-rotate(180deg) blur(2px); }
                  50% { transform: translate(-10px, 15px) scale(1.15); backdrop-filter: contrast(5) blur(10px); }
                  75% { transform: translate(15px, -15px) scale(1.3); backdrop-filter: sepia(1) saturate(10) hue-rotate(-50deg) blur(0px); }
                  100% { transform: translate(10px, 10px) scale(1.1); backdrop-filter: invert(1) hue-rotate(90deg) blur(5px); }
                }
                @keyframes face-shake {
                   0% { transform: scale(1.5) translate(20px, 20px) rotate(5deg); }
                   50% { transform: scale(1.8) translate(-20px, -20px) rotate(-5deg); }
                   100% { transform: scale(1.6) translate(10px, -30px) rotate(2deg); }
                }
              \`}
            </style>
            <div className="horror-overlay" />
            <div className="jumpscare-face">
               {/* Teeth wrapper */}
               <div style={{position: 'absolute', top: '65%', left: '10%', right: '10%', height: '15%', background: 'transparent', overflow: 'hidden', display: 'flex', flexWrap: 'wrap'}}>
                  {Array.from({length: 60}).map((_, i) => (
                    <div key={i} style={{width: '2vmin', height: '10vmin', backgroundColor: '#fff', margin: '-1vmin', clipPath: 'polygon(50% 100%, 0 0, 100% 0)', transform: \`rotate(\${Math.random()*60-30}deg)\`}} />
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
  console.log("Updated monster to be truly terrifying");
} else {
  console.log("Could not find bounds");
}
