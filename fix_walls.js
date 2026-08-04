const fs = require('fs');
let code = fs.readFileSync('components/Floors3D.tsx', 'utf8');

code = code.replace(/<meshStandardMaterial color="#0f0f10" roughness=\{0.9\} metalness=\{0.2\} \/>/g, 
  "<meshStandardMaterial color=\"#0f0f10\" roughness={0.9} metalness={0.2} side={THREE.DoubleSide} />");

fs.writeFileSync('components/Floors3D.tsx', code);
console.log("Updated maze walls to DoubleSide");
