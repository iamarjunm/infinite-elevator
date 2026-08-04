const fs = require('fs');
let code = fs.readFileSync('app/page.tsx', 'utf8');
const regex = /const handleDeath = \(\) => \{[\s\S]*?setTimeout/m;
if (code.match(regex)) {
  const replacement = `const handleDeath = () => {
      setDoorState('closed');
      // Do not reset floor
      setTimeout`;
  code = code.replace(regex, replacement);
  fs.writeFileSync('app/page.tsx', code);
  console.log('Fixed page.tsx');
} else {
  console.log('Could not find regex in page.tsx');
}
