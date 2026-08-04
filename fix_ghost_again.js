const fs = require('fs');
let code = fs.readFileSync('components/Floors3D.tsx', 'utf8');

const match = code.indexOf('function JumpscareMonster() {');
const endMatch = code.indexOf('export function ContainmentBreach() {');

if (match !== -1 && endMatch !== -1) {
  const replacement = `function JumpscareMonster() {
  const ref = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const [screamed, setScreamed] = useState(false);
  const [vanished, setVanished] = useState(false);
  const triggerRef = useRef(false);
  
  useEffect(() => {
    const handleReset = () => {
      // no-op, jumpscare just vanishes and reloads in theory
    };
    window.addEventListener('trigger-death', handleReset);
    return () => window.removeEventListener('trigger-death', handleReset);
  }, []);
  
  useFrame((state, delta) => {
    if (!ref.current || vanished || screamed) return;
    
    const monsterWorldPos = new THREE.Vector3();
    if (state.clock.elapsedTime < 0.5) return;
    ref.current.updateMatrixWorld(true);
    ref.current.getWorldPosition(monsterWorldPos);
    
    const dist = camera.position.distanceTo(monsterWorldPos);
    
    if (dist <= 5.0 && !triggerRef.current) {
      triggerRef.current = true;
      setScreamed(true);
      
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(80, ctx.currentTime);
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
        window.dispatchEvent(new CustomEvent('trigger-death'));
      }, 3000);
    }
    
    if (!triggerRef.current) {
      const dirToPlayer = new THREE.Vector3().subVectors(monsterWorldPos, camera.position).normalize();
      const playerLookDir = new THREE.Vector3();
      camera.getWorldDirection(playerLookDir);
      
      const dot = dirToPlayer.dot(playerLookDir);
      const isLooking = dot > 0.5;
      
      const moveDir = new THREE.Vector3().subVectors(camera.position, monsterWorldPos);
      moveDir.y = 0;
      moveDir.normalize();
      
      if (ref.current.parent) {
         moveDir.transformDirection(ref.current.parent.matrixWorld.clone().invert());
      }
      
      if (!isLooking) {
        ref.current.position.add(moveDir.multiplyScalar(delta * 14)); // move faster when not looking
      } else {
        ref.current.position.add(moveDir.multiplyScalar(delta * 0.2));
      }
      
      const lookPos = camera.position.clone();
      if (ref.current.parent) {
         ref.current.parent.worldToLocal(lookPos);
      }
      lookPos.y = ref.current.position.y + 4.5;
      ref.current.lookAt(lookPos);
      
      ref.current.position.y = -0.05 + Math.sin(state.clock.elapsedTime * 3) * 0.2;
    }
  });

  if (vanished) return null;

  return (
    <>
      {!screamed ? (
        <group ref={ref} position={[0, 0, -40]}>
          {/* A creepy floating figure */}
          <mesh position={[0, 2.5, 0]}>
            <cylinderGeometry args={[0.2, 0.6, 5, 16]} />
            <meshStandardMaterial color="#020202" roughness={1} />
          </mesh>
          <mesh position={[0, 5.2, 0]}>
            <sphereGeometry args={[0.4, 32, 32]} />
            <meshStandardMaterial color="#020202" roughness={1} />
          </mesh>
          <mesh position={[-0.15, 5.2, 0.35]}>
             <sphereGeometry args={[0.06, 16, 16]} />
             <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.15, 5.2, 0.35]}>
             <sphereGeometry args={[0.06, 16, 16]} />
             <meshBasicMaterial color="#ffffff" />
          </mesh>
          <Sparkles count={100} scale={4} size={30} speed={4} color="#000000" position={[0, 2.5, 0]} opacity={0.8} />
        </group>
      ) : (
        <Html fullscreen zIndexRange={[100, 100]}>
          <div style={{
            position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh',
            backgroundColor: 'black',
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            overflow: 'hidden',
            pointerEvents: 'none',
            animation: 'shake 0.1s infinite',
            zIndex: 9999
          }}>
            <style>
              {\`
                @keyframes shake {
                  0% { transform: translate(10px, 10px) scale(1.1); filter: invert(0) sepia(1) hue-rotate(-50deg) saturate(10); }
                  25% { transform: translate(-10px, -10px) scale(1.2); filter: invert(1) hue-rotate(180deg); }
                  50% { transform: translate(-10px, 10px) scale(1.15); filter: contrast(5); }
                  75% { transform: translate(10px, -10px) scale(1.3); filter: brightness(2) sepia(1) saturate(20) hue-rotate(-50deg); }
                  100% { transform: translate(10px, 10px) scale(1.1); filter: invert(0); }
                }
              \`}
            </style>
            <div style={{
              position: 'relative', width: '80vmin', height: '80vmin',
              background: 'radial-gradient(circle, #000 30%, transparent 70%)',
            }}>
              {/* Massive Eyes */}
              <div style={{ position: 'absolute', top: '30%', left: '20%', width: '15vmin', height: '15vmin', backgroundColor: '#fff', borderRadius: '50%', boxShadow: '0 0 50px #fff' }}>
                <div style={{ position: 'absolute', top: '40%', left: '40%', width: '4vmin', height: '4vmin', backgroundColor: '#000', borderRadius: '50%' }} />
              </div>
              <div style={{ position: 'absolute', top: '30%', right: '20%', width: '15vmin', height: '15vmin', backgroundColor: '#fff', borderRadius: '50%', boxShadow: '0 0 50px #fff' }}>
                <div style={{ position: 'absolute', top: '40%', left: '40%', width: '4vmin', height: '4vmin', backgroundColor: '#000', borderRadius: '50%' }} />
              </div>
              
              {/* Massive jagged mouth */}
              <div style={{ position: 'absolute', bottom: '15%', left: '10%', right: '10%', height: '20vmin', backgroundColor: '#000', borderRadius: '50% 50% 10% 10%', display: 'flex', flexWrap: 'wrap', overflow: 'hidden', border: '5px solid #300', boxShadow: 'inset 0 0 50px #f00' }}>
                {Array.from({length: 40}).map((_, i) => (
                  <div key={i} style={{
                    width: '3vmin', height: '8vmin',
                    backgroundColor: '#fff',
                    clipPath: 'polygon(50% 100%, 0 0, 100% 0)',
                    margin: '-1vmin',
                    transform: \`rotate(\${Math.random() * 40 - 20}deg)\`
                  }} />
                ))}
              </div>
            </div>
            
            {/* Blood vignette overlay */}
            <div style={{
              position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
              boxShadow: 'inset 0 0 200px 50px #a00',
              mixBlendMode: 'multiply'
            }} />
          </div>
        </Html>
      )}
    </>
  );
}
`;
  code = code.substring(0, match) + replacement + '\n\n' + code.substring(endMatch);
  fs.writeFileSync('components/Floors3D.tsx', code);
  console.log("Updated JumpscareMonster HTML fullscreen overlay");
} else {
  console.log("Could not find bounds");
}
