const fs = require('fs');
let code = fs.readFileSync('app/page.tsx', 'utf8');

const regex = /useElevatorAudio\(isMoving, doorState, displayedFloor\);/;
if (code.match(regex)) {
  const replacement = `useElevatorAudio(isMoving, doorState, displayedFloor);

  useEffect(() => {
    const handleDeath = () => {
      setDoorState('closed');
      setTargetIndex(0);
      setCurrentIndex(0);
      setDisplayedFloor(floors[0].id);
      setTimeout(() => {
        setDoorState('open');
      }, 1500);
    };
    window.addEventListener('trigger-death', handleDeath);
    return () => window.removeEventListener('trigger-death', handleDeath);
  }, []);
`;
  code = code.replace(regex, replacement);
  fs.writeFileSync('app/page.tsx', code);
  console.log("Fixed app/page.tsx");
} else {
  console.log("Could not find regex");
}
