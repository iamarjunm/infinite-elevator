const fs = require('fs');
let code = fs.readFileSync('components/Floors3D.tsx', 'utf8');

const maze = [
  "111111111111111111111111111111111111111",
  "100000200010000000001000000000100000001",
  "101111111010111111101011111110101111101",
  "101000001000100000100010000010001000101",
  "101011101111101110111110111011111010101",
  "100010200000001000000020100000000010001",
  "111110111111111011111111101111111110111",
  "100000000010000010000010000010000000001",
  "101111111010111110111011111010111111101",
  "101002001000100000000000001000100000101",
  "101011101111101111111111101111101110101",
  "100010000000001000000000100000020010001",
  "111110111111111011111111101111111110111",
  "100000200010000010000010000010000000001",
  "101111111010111110111011111010111111101",
  "101000001000100000101000001000100000101",
  "101011101111101110101011101111101110101",
  "100010000002001000000000100000000010001",
  "111111111111111111101111111111111111111"
];

let blocks = [];
let lights = [];
let blood = [];

for (let r = 0; r < maze.length; r++) {
  for (let c = 0; c < maze[r].length; c++) {
    if (maze[r][c] === '1') {
      let x = (c - 19) * 4;
      let z = (r - 18) * 4 - 4; 
      blocks.push({x, z});
    } else if (maze[r][c] === '2') {
      let x = (c - 19) * 4;
      let z = (r - 18) * 4 - 4; 
      lights.push({x, z});
      if (Math.random() > 0.5) {
        blood.push({x, z});
      }
    } else if (maze[r][c] === '0' && Math.random() > 0.95) {
      let x = (c - 19) * 4;
      let z = (r - 18) * 4 - 4; 
      blood.push({x, z});
    }
  }
}

let blockElements = blocks.map((b, i) => 
  `<mesh key={'block-'+${i}} position={[${b.x}, 2.5, ${b.z}]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#0f0f10" roughness={0.9} metalness={0.2} />
   </mesh>`
).join('\n          ');

let lightElements = lights.map((b, i) => 
  `<group key={'light-'+${i}} position={[${b.x}, 4.8, ${b.z}]}>
     <pointLight color="#ff0000" intensity={2} distance={8} decay={2} />
     <mesh position={[0, 0, 0]}>
       <sphereGeometry args={[0.1, 8, 8]} />
       <meshBasicMaterial color="#ff0000" />
     </mesh>
   </group>`
).join('\n          ');

let bloodElements = blood.map((b, i) => 
  `<mesh key={'blood-'+${i}} position={[${b.x + Math.random()*2 - 1}, -0.04, ${b.z + Math.random()*2 - 1}]} rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}>
     <planeGeometry args={[1 + Math.random() * 2, 1 + Math.random() * 2]} />
     <meshBasicMaterial color="#550000" transparent opacity={0.6 + Math.random()*0.3} depthWrite={false} />
   </mesh>`
).join('\n          ');


const replacement = `export function ContainmentBreach() {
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
        ${blockElements}
      </group>
      
      {/* Red Lights */}
      <group>
        ${lightElements}
      </group>
      
      {/* Blood Splatters */}
      <group>
        ${bloodElements}
      </group>
      
      {/* Dim red alarm light near entrance */}
      <pointLight position={[0, 4, -4]} color="#ff0000" intensity={2} distance={15} />

      {/* Dim flickering light deeper in */}
      <pointLight ref={lightRef} position={[0, 4, -15]} color="#ffaa00" intensity={5} distance={15} />

      {/* Jumpscare Monster placed deep in the maze */}
      <JumpscareMonster />
    </group>
  );
}`;

const match = code.indexOf('export function ContainmentBreach() {');
const endMatch = code.indexOf('export function Room101() {');

if (match !== -1 && endMatch !== -1) {
  code = code.substring(0, match) + replacement + '\n\n' + code.substring(endMatch);
  fs.writeFileSync('components/Floors3D.tsx', code);
  console.log("Maze injected again with blood and lights");
} else {
  console.log("Could not find bounds");
}
