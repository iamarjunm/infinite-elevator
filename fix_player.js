const fs = require('fs');
let code = fs.readFileSync('components/Player.tsx', 'utf8');

// Add sprint to state
code = code.replace(
  "const [movement, setMovement] = useState({ forward: false, backward: false, left: false, right: false, jump: false });",
  "const [movement, setMovement] = useState({ forward: false, backward: false, left: false, right: false, jump: false, sprint: false });"
);

// Add ShiftLeft handler
code = code.replace(
  "case 'KeyF': setFlashlightOn(prev => !prev); break;\n      }",
  "case 'KeyF': setFlashlightOn(prev => !prev); break;\n        case 'ShiftLeft': setMovement(m => ({ ...m, sprint: true })); break;\n      }"
);

code = code.replace(
  "case 'Space': setMovement(m => ({ ...m, jump: false })); break;\n      }",
  "case 'Space': setMovement(m => ({ ...m, jump: false })); break;\n        case 'ShiftLeft': setMovement(m => ({ ...m, sprint: false })); break;\n      }"
);

// Add speed logic
code = code.replace(
  "const speed = 20.0;",
  "const speed = movement.sprint ? 45.0 : 20.0;"
);

// Better flashlight
code = code.replace(
  /<spotLight[^>]*\/>/m,
  `<spotLight
            position={[0, 0, 0]}
            angle={Math.PI / 4}
            penumbra={0.8}
            intensity={100}
            distance={80}
            decay={2}
            color="#ffffff"
            castShadow
            target={lightTarget}
          />`
);

fs.writeFileSync('components/Player.tsx', code);
console.log("Player.tsx updated");
