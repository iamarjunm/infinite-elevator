const fs = require('fs');

let code = fs.readFileSync('components/Floors3D.tsx', 'utf8');

const regex = /const t = state\.clock\.elapsedTime;\n\s*faceRef\.current\.position\.x = \(Math\.random\(\) - 0\.5\) \* 0\.5;\n\s*faceRef\.current\.position\.y = \(Math\.random\(\) - 0\.5\) \* 0\.5;\n\s*faceRef\.current\.position\.z \+= delta \* 2; \/\/ Move towards camera\n\s*faceRef\.current\.scale\.setScalar\(1 \+ t \* 0\.1\);/m;

if (code.match(regex)) {
  const replacement = `faceRef.current.position.x = (Math.random() - 0.5) * 0.5;
      faceRef.current.position.y = (Math.random() - 0.5) * 0.5;
      faceRef.current.position.z += delta * 5; // Move towards camera
      faceRef.current.scale.addScalar(delta * 0.5);`;
  code = code.replace(regex, replacement);
  fs.writeFileSync('components/Floors3D.tsx', code);
  console.log("Fixed scale issue");
} else {
  console.log("Could not find regex");
}
