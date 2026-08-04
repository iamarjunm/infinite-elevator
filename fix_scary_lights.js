const fs = require('fs');
let code = fs.readFileSync('components/Floors3D.tsx', 'utf8');

const regex = /function ScaryLights\(\) \{[\s\S]*?return <group>[\s\S]*?<\/group>;\n\}/;

const properScaryLights = `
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
`;

code = code.replace(regex, properScaryLights.trim());
fs.writeFileSync('components/Floors3D.tsx', code);
console.log("Fixed ScaryLights");
