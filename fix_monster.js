const fs = require('fs');
let code = fs.readFileSync('components/Floors3D.tsx', 'utf8');

const replacement = `function JumpscareMonster() {
  const ref = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const [screamed, setScreamed] = useState(false);
  const [vanished, setVanished] = useState(false);
  const triggerRef = useRef(false);
  const spawnTime = useRef(0);
  
  useEffect(() => {
    spawnTime.current = Date.now();
    const handleReset = () => {
       setVanished(true); // reset if player dies
    };
    window.addEventListener('trigger-death', handleReset);
    return () => window.removeEventListener('trigger-death', handleReset);
  }, []);
  
  useFrame((state, delta) => {
    if (!ref.current || vanished) return;
    
    const monsterWorldPos = new THREE.Vector3();
    ref.current.getWorldPosition(monsterWorldPos);
    
    if (screamed) {
      // Lock movement and pull player towards monster
      const pullDir = new THREE.Vector3().subVectors(monsterWorldPos, camera.position).normalize();
      camera.position.add(pullDir.multiplyScalar(delta * 4));
      
      // Camera shake
      camera.position.x += (Math.random() - 0.5) * 0.1;
      camera.position.y += (Math.random() - 0.5) * 0.1;
      camera.position.z += (Math.random() - 0.5) * 0.1;
      
      // Force look at monster
      camera.lookAt(monsterWorldPos.x, monsterWorldPos.y + 2, monsterWorldPos.z);
      
      // Monster opens mouth or transforms
      if (headRef.current) {
         headRef.current.scale.setScalar(1 + Math.random() * 0.2);
         headRef.current.position.y = 2.5 + Math.random() * 0.2;
      }
      return;
    }
    
    const dist = camera.position.distanceTo(monsterWorldPos);
    const timeAlive = (Date.now() - spawnTime.current) / 1000;
    
    // Trigger if close OR if 90 seconds have passed (1.5 min)
    let shouldTrigger = false;
    let speed = 4;
    
    if (timeAlive > 90) {
       speed = 15; // move very fast if time is up
    }
    
    if (dist <= 6.0 && !triggerRef.current) {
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
          osc.frequency.setValueAtTime(100, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 3.0);
          
          const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
          const output = noiseBuffer.getChannelData(0);
          for (let i = 0; i < noiseBuffer.length; i++) {
            output[i] = Math.random() * 2 - 1;
          }
          const noiseSrc = ctx.createBufferSource();
          noiseSrc.buffer = noiseBuffer;
          
          gain.gain.setValueAtTime(1, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 3.0);
          
          osc.connect(gain);
          noiseSrc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start();
          noiseSrc.start();
          osc.stop(ctx.currentTime + 3.0);
          noiseSrc.stop(ctx.currentTime + 3.0);
        }
      } catch (e) {}
      
      setTimeout(() => {
        setVanished(true);
        window.dispatchEvent(new CustomEvent('lock-movement', { detail: { locked: false } }));
        window.dispatchEvent(new CustomEvent('trigger-death'));
      }, 2500);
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
        ref.current.position.add(dirToPlayer.multiplyScalar(delta * 0.2)); // move slowly when watched
      }
      
      const lookPos = camera.position.clone();
      lookPos.y = ref.current.position.y + 2.5;
      ref.current.lookAt(lookPos);
      
      // Floating animation
      ref.current.position.y = -0.5 + Math.sin(state.clock.elapsedTime * 4) * 0.3;
      
      if (headRef.current) {
        headRef.current.position.x = Math.sin(state.clock.elapsedTime * 10) * 0.05;
      }
    }
  });

  if (vanished) return null;

  return (
    <>
      <group ref={ref} position={[0, 0, -40]}>
        {/* Scary tall entity */}
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.3, 0.1, 4, 16]} />
          <meshStandardMaterial color="#000000" roughness={1} />
        </mesh>
        
        {/* Creepy arms */}
        <mesh position={[-0.5, 2.0, 0.5]} rotation={[Math.PI/4, 0, Math.PI/4]}>
           <cylinderGeometry args={[0.05, 0.01, 2, 8]} />
           <meshStandardMaterial color="#000000" />
        </mesh>
        <mesh position={[0.5, 2.0, 0.5]} rotation={[Math.PI/4, 0, -Math.PI/4]}>
           <cylinderGeometry args={[0.05, 0.01, 2, 8]} />
           <meshStandardMaterial color="#000000" />
        </mesh>

        <group ref={headRef} position={[0, 3.5, 0]}>
          {/* Distorted Head */}
          <mesh>
            <sphereGeometry args={[0.4, 32, 32]} />
            <meshStandardMaterial color="#000000" roughness={0.8} />
          </mesh>
          
          {/* Glowing Eyes */}
          <mesh position={[-0.15, 0.1, 0.35]}>
             <sphereGeometry args={[0.05, 16, 16]} />
             <meshBasicMaterial color="#ff0000" />
          </mesh>
          <mesh position={[0.15, 0.1, 0.35]}>
             <sphereGeometry args={[0.05, 16, 16]} />
             <meshBasicMaterial color="#ff0000" />
          </mesh>
          
          {/* If screamed, show huge jagged teeth */}
          {screamed && (
            <group position={[0, -0.2, 0.35]}>
              <mesh>
                <boxGeometry args={[0.4, 0.5, 0.2]} />
                <meshBasicMaterial color="#000000" />
              </mesh>
              {Array.from({length: 10}).map((_, i) => (
                <mesh key={i} position={[(Math.random()-0.5)*0.3, (Math.random()-0.5)*0.4, 0.1]} rotation={[0, 0, Math.random()]}>
                   <coneGeometry args={[0.02, 0.1, 4]} />
                   <meshBasicMaterial color="#ffffff" />
                </mesh>
              ))}
              <pointLight color="#ff0000" intensity={2} distance={2} />
            </group>
          )}
        </group>
        
        {/* Dark aura */}
        <Sparkles count={150} scale={3} size={40} speed={6} color="#000000" position={[0, 2, 0]} opacity={0.9} />
      </group>

      {/* Chromatic aberration and red tint overlay */}
      {screamed && (
        <Html fullscreen zIndexRange={[100, 100]}>
          <div style={{
            position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh',
            pointerEvents: 'none',
            zIndex: 9999,
            display: 'flex',
            mixBlendMode: 'screen'
          }}>
            <style>
              {\`
                .glitch-overlay {
                  position: absolute;
                  top: 0; left: 0; width: 100%; height: 100%;
                  background: radial-gradient(circle, transparent 20%, #a00 100%);
                  box-shadow: inset 0 0 100px #f00;
                  animation: glitch 0.1s infinite;
                  opacity: 0.7;
                }
                @keyframes glitch {
                  0% { backdrop-filter: hue-rotate(90deg) blur(2px); transform: translate(5px, 5px); }
                  25% { backdrop-filter: invert(1) blur(4px); transform: translate(-5px, -5px); }
                  50% { backdrop-filter: contrast(3) blur(2px); transform: translate(5px, -5px); }
                  75% { backdrop-filter: sepia(1) hue-rotate(-50deg) blur(5px); transform: translate(-5px, 5px); }
                  100% { backdrop-filter: hue-rotate(90deg) blur(2px); transform: translate(5px, 5px); }
                }
              \`}
            </style>
            <div className="glitch-overlay" />
          </div>
        </Html>
      )}
    </>
  );
}`;

const match = code.indexOf('function JumpscareMonster() {');
const endMatch = code.indexOf('export function ContainmentBreach() {');

if (match !== -1 && endMatch !== -1) {
  code = code.substring(0, match) + replacement + '\n\n' + code.substring(endMatch);
  fs.writeFileSync('components/Floors3D.tsx', code);
  console.log("Updated monster to 3D entity with camera pull and CSS chromatic aberration");
} else {
  console.log("Could not find bounds");
}
