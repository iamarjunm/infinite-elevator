const fs = require('fs');
let code = fs.readFileSync('components/Player.tsx', 'utf8');
if (code.includes('const { camera, scene } = useThree();')) {
  console.log("Already has scene");
} else {
  code = code.replace('const { camera } = useThree();', 'const { camera, scene } = useThree();');
  fs.writeFileSync('components/Player.tsx', code);
  console.log("Added scene");
}
