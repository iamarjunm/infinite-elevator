const fs = require('fs');

let code = fs.readFileSync('components/Floors3D.tsx', 'utf8');

const regex = /function JumpscareMonster\(\) \{[\s\S]*?\}  \}\n\}\n/m;
const match = code.indexOf('function JumpscareMonster() {');
const endMatch = code.indexOf('export function ContainmentBreach() {');

if (match !== -1 && endMatch !== -1) {
  const replacement = `function JumpscareMonster() {
  const ref = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const [screamed, setScreamed] = useState(false);
  const [vanished, setVanished] = useState(false);
  const triggerRef = useRef(false);
  const faceRef = useRef<THREE.Group>(null);
  
  useEffect(() => {
    const handleReset = () => {
      setScreamed(false);
      setVanished(false);
      triggerRef.current = false;
      if (ref.current) {
        ref.current.position.set(0, 0, -40); // Spawn in the maze
      }
    };
    window.addEventListener('trigger-death', handleReset);
    return () => window.removeEventListener('trigger-death', handleReset);
  }, []);
  
  useFrame((state, delta) => {
    if (screamed && faceRef.current) {
      // Violent shaking and getting closer
      const t = state.clock.elapsedTime;
      faceRef.current.position.x = (Math.random() - 0.5) * 0.5;
      faceRef.current.position.y = (Math.random() - 0.5) * 0.5;
      faceRef.current.position.z += delta * 2; // Move towards camera
      faceRef.current.scale.setScalar(1 + t * 0.1);
    }
  
    if (!ref.current || vanished) return;
    
    const monsterWorldPos = new THREE.Vector3();
    if (state.clock.elapsedTime < 0.5) return;
    ref.current.updateMatrixWorld(true);
    ref.current.getWorldPosition(monsterWorldPos);
    
    const dist = camera.position.distanceTo(monsterWorldPos);
    
    if (dist <= 4.0 && !triggerRef.current) {
      triggerRef.current = true;
      setScreamed(true);
      
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(50, ctx.currentTime);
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
        window.dispatchEvent(new Event('trigger-death'));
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
        ref.current.position.add(moveDir.multiplyScalar(delta * 8));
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
          <mesh position={[0, 2, 0]}>
            <cylinderGeometry args={[0.3, 0.8, 4, 16]} />
            <meshStandardMaterial color="#050505" roughness={1} />
          </mesh>
          
          <group position={[0, 4.5, 0]}>
            <mesh>
              <sphereGeometry args={[0.5, 32, 32]} />
              <meshStandardMaterial color="#050505" roughness={1} />
            </mesh>
            
            <mesh position={[-0.2, 0.1, 0.42]}>
               <sphereGeometry args={[0.08, 16, 16]} />
               <meshBasicMaterial color="#ff0000" />
            </mesh>
            <mesh position={[0.2, 0.1, 0.42]}>
               <sphereGeometry args={[0.08, 16, 16]} />
               <meshBasicMaterial color="#ff0000" />
            </mesh>
          </group>
          
          <Sparkles count={50} scale={3} size={20} speed={4} color="#000000" position={[0, 2, 0]} opacity={0.8} />
        </group>
      ) : (
        createPortal(
          <group ref={faceRef} position={[0, 0, -5]}>
            <group>
              <mesh position={[0, 0, 0]}>
                <planeGeometry args={[20, 20]} />
                <meshBasicMaterial color="#000000" depthTest={false} transparent opacity={0.9} />
              </mesh>
              
              <mesh position={[0, 0, 0.2]}>
                 <sphereGeometry args={[2, 32, 32]} />
                 <meshBasicMaterial color="#050505" depthTest={false} />
              </mesh>
              
              {/* Huge glowing eyes */}
              <mesh position={[-0.6, 0.4, 1.8]}>
                 <sphereGeometry args={[0.4, 16, 16]} />
                 <meshBasicMaterial color="#ff0000" depthTest={false} />
              </mesh>
              <mesh position={[0.6, 0.4, 1.8]}>
                 <sphereGeometry args={[0.4, 16, 16]} />
                 <meshBasicMaterial color="#ff0000" depthTest={false} />
              </mesh>
              
              {/* Tiny white pupils for extra creepiness */}
              <mesh position={[-0.6, 0.4, 2.1]}>
                 <sphereGeometry args={[0.05, 8, 8]} />
                 <meshBasicMaterial color="#ffffff" depthTest={false} />
              </mesh>
              <mesh position={[0.6, 0.4, 2.1]}>
                 <sphereGeometry args={[0.05, 8, 8]} />
                 <meshBasicMaterial color="#ffffff" depthTest={false} />
              </mesh>
              
              {/* Giant Maw */}
              <mesh position={[0, -1.0, 1.5]} scale={[1, 3, 1]}>
                 <sphereGeometry args={[0.8, 16, 16]} />
                 <meshBasicMaterial color="#000000" depthTest={false} />
              </mesh>
              
              {/* Many sharp teeth */}
              {Array.from({ length: 60 }).map((_, i) => (
                <mesh key={i} position={[(Math.random() - 0.5) * 1.5, -0.2 - Math.random() * 1.8, 1.9]} rotation={[(Math.random()-0.5), (Math.random()-0.5), (Math.random()-0.5)]}>
                   <coneGeometry args={[0.04, 0.5, 4]} />
                   <meshBasicMaterial color="#aa0000" depthTest={false} />
                </mesh>
              ))}
            </group>
          </group>,
          camera
        )
      )}
    </>
  );
}
`;
  code = code.substring(0, match) + replacement + '\n' + code.substring(endMatch);
  fs.writeFileSync('components/Floors3D.tsx', code);
  console.log("Updated JumpscareMonster");
} else {
  console.log("Could not find bounds");
}
