const fs = require('fs');
let code = fs.readFileSync('components/Floors3D.tsx', 'utf8');

const regex = /const moveDir = new THREE\.Vector3\(\)\.subVectors\(camera\.position, monsterWorldPos\)\.normalize\(\);\s+moveDir\.y = 0;/;
if (code.match(regex)) {
  const replacement = `const moveDir = new THREE.Vector3().subVectors(camera.position, monsterWorldPos);
      moveDir.y = 0;
      moveDir.normalize();`;
  code = code.replace(regex, replacement);
  fs.writeFileSync('components/Floors3D.tsx', code);
  console.log("Fixed math");
} else {
  console.log("Not found");
}
