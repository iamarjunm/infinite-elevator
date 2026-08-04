const fs = require('fs');

const maze = [
  "111111111111111111111111111111111111111",
  "100000000010000000001000000000100000001",
  "101111111010111111101011111110101111101",
  "101000001000100000100010000010001000101",
  "101011101111101110111110111011111010101",
  "100010000000001000000000100000000010001",
  "111110111111111011111111101111111110111",
  "100000000010000010000010000010000000001",
  "101111111010111110111011111010111111101",
  "101000001000100000000000001000100000101",
  "101011101111101111111111101111101110101",
  "100010000000001000000000100000000010001",
  "111110111111111011111111101111111110111",
  "100000000010000010000010000010000000001",
  "101111111010111110111011111010111111101",
  "101000001000100000101000001000100000101",
  "101011101111101110101011101111101110101",
  "100010000000001000000000100000000010001",
  "111111111111111111101111111111111111111"
];

// The elevator opens at x=0, z=-2.4. So the opening should be at the bottom center.
// Bottom row is index 18. Center is index 19 (length 39).
// Row 18, Col 19 is '0' in our array.

// Calculate positions for each '1'
let blocks = [];
for (let r = 0; r < maze.length; r++) {
  for (let c = 0; c < maze[r].length; c++) {
    if (maze[r][c] === '1') {
      // Scale: 4 units per block
      // Center column (19) should be at x = 0
      // Bottom row (18) should be at z = -4
      let x = (c - 19) * 4;
      let z = (r - 18) * 4 - 4; 
      blocks.push({x, z});
    }
  }
}

// Convert blocks to React elements
let blockElements = blocks.map((b, i) => 
  `<mesh key={${i}} position={[${b.x}, 2.5, ${b.z}]} castShadow receiveShadow>
     <boxGeometry args={[4, 5, 4]} />
     <meshStandardMaterial color="#1a1a1c" roughness={0.9} />
   </mesh>`
).join('\n          ');

const replacement = `export function ContainmentBreach() {
  return (
    <group>
      {/* Very dark metallic floor */}
      <mesh position={[0, -0.05, -40]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#0a0a0c" roughness={0.9} />
      </mesh>
      
      {/* Ceiling to block sky */}
      <mesh position={[0, 5, -40]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#050505" roughness={1} />
      </mesh>

      {/* The Maze */}
      <group>
        ${blockElements}
      </group>
      
      {/* Jumpscare Monster placed deep in the maze */}
      <JumpscareMonster />
    </group>
  );
}`;

let code = fs.readFileSync('components/Floors3D.tsx', 'utf8');
const match = code.indexOf('export function ContainmentBreach() {');
const endMatch = code.indexOf('export function Room101() {');

if (match !== -1 && endMatch !== -1) {
  code = code.substring(0, match) + replacement + '\n\n' + code.substring(endMatch);
  fs.writeFileSync('components/Floors3D.tsx', code);
  console.log("Maze injected");
} else {
  console.log("Could not find bounds");
}

