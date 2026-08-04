const fs = require('fs');
let code = fs.readFileSync('components/Floors3D.tsx', 'utf8');

const scaryLightsComp = `
function ScaryLights() {
  const lights = useMemo(() => Array.from({length: 15}).map(() => ({
    pos: new THREE.Vector3((Math.random()-0.5)*120, 3, -10 - Math.random()*120),
    color: Math.random() > 0.8 ? '#ff0000' : '#444444',
    intensity: Math.random() * 2 + 1,
    offset: Math.random() * 100
  })), []);
  
  useFrame((state) => {
    // Add some flicker
  });

  return <group>
    {lights.map((l, i) => (
       <pointLight key={i} position={l.pos} color={l.color} intensity={l.intensity + Math.sin(Date.now()*0.005 + l.offset)} distance={15} />
    ))}
  </group>;
}
`;

// Insert the component before JumpscareMonster
if (!code.includes('function ScaryLights()')) {
  code = code.replace('function JumpscareMonster() {', scaryLightsComp + '\nfunction JumpscareMonster() {');
}

// Insert <ScaryLights /> inside ContainmentBreach before <JumpscareMonster />
if (!code.includes('<ScaryLights />')) {
  code = code.replace('<JumpscareMonster />', '<ScaryLights />\n      <JumpscareMonster />');
}

fs.writeFileSync('components/Floors3D.tsx', code);
console.log("Added ScaryLights");
