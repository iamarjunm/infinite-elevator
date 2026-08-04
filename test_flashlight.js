const fs = require('fs');
let code = fs.readFileSync('components/Player.tsx', 'utf8');
code = code.replace(
  /<spotLight\s*position=\{\[0, 0, 0\]\}\s*angle=\{Math.PI \/ 8\}\s*penumbra=\{0.5\}\s*intensity=\{40\}\s*distance=\{80\}\s*decay=\{2\}\s*color="#ffffff"\s*castShadow\s*>\s*<object3D attach="target" position=\{\[0, 0, -1\]\} \/>\s*<\/spotLight>/m,
  `<SpotLight
            position={[0, 0, 0]}
            angle={Math.PI / 8}
            penumbra={0.8}
            intensity={2}
            distance={50}
            decay={2}
            color="#ffffff"
            castShadow
          />`
);
// We also need to import SpotLight from drei if not present
if (!code.includes('SpotLight')) {
  code = code.replace("import { PointerLockControls } from '@react-three/drei';", "import { PointerLockControls, SpotLight } from '@react-three/drei';");
}
fs.writeFileSync('components/Player.tsx', code);
