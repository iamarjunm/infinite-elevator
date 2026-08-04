const fs = require('fs');
let code = fs.readFileSync('components/Player.tsx', 'utf8');

// replace SpotLight back with spotLight and target
const replacement = `  const targetRef = useRef<THREE.Object3D>(null);
  
  // Create a target object that will always be in front of the camera
  const [lightTarget] = useState(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0, 0, -1);
    return obj;
  });

  return (
    <group ref={lightGroup}>
      <primitive object={lightTarget} />
      {flashlightOn && (
        <>
          <spotLight
            position={[0, 0, 0]}
            angle={Math.PI / 6}
            penumbra={0.3}
            intensity={2}
            distance={50}
            decay={2}
            color="#ffffff"
            castShadow
            target={lightTarget}
          />
          <pointLight position={[0, 0, 0]} intensity={0.5} distance={3} decay={2} color="#ffffff" />
        </>
      )}
    </group>
  );
`;

const matchStart = code.indexOf('return (');
const matchEnd = code.lastIndexOf(');') + 2;

code = code.substring(0, matchStart) + replacement + code.substring(matchEnd);
fs.writeFileSync('components/Player.tsx', code);
