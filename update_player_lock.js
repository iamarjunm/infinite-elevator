const fs = require('fs');
let code = fs.readFileSync('components/Player.tsx', 'utf8');

code = code.replace(
  "const [flashlightOn, setFlashlightOn] = useState(false);",
  "const [flashlightOn, setFlashlightOn] = useState(false);\n  const [isLocked, setIsLocked] = useState(false);"
);

// Add event listeners for lock
code = code.replace(
  "window.addEventListener('trigger-death', handleDeath);",
  "window.addEventListener('trigger-death', handleDeath);\n    window.addEventListener('lock-movement', (e) => setIsLocked(e.detail.locked));"
);
code = code.replace(
  "window.removeEventListener('trigger-death', handleDeath);",
  "window.removeEventListener('trigger-death', handleDeath);\n      window.removeEventListener('lock-movement', (e) => setIsLocked(e.detail.locked));"
);

// Use isLocked in movement logic
code = code.replace(
  "if (inElevator && isMoving) {",
  "if ((inElevator && isMoving) || isLocked) {"
);

fs.writeFileSync('components/Player.tsx', code);
console.log("Player updated with lock-movement");
