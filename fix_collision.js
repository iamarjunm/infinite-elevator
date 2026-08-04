const fs = require('fs');
let code = fs.readFileSync('components/Player.tsx', 'utf8');

const replacement = `
    if (inElevator) {
      if (nextPos.x < -1.5 || nextPos.x > 1.5) allowMove = false;
      if (nextPos.z > 2) allowMove = false;
      if (doorState === 'closed' && nextPos.z < -1.8) allowMove = false;
    } else {
      if (doorState === 'closed' && nextPos.z > -2.5) allowMove = false;
      
      // Basic wall collision
      if (moveVector.lengthSq() > 0.0001) {
        const dir = moveVector.clone().normalize();
        const ray = new THREE.Raycaster(camera.position, dir, 0, moveVector.length() + 0.5);
        const hits = ray.intersectObjects(scene.children, true);
        const wallHits = hits.filter(hit => hit.object.geometry && hit.object.geometry.type === 'BoxGeometry');
        if (wallHits.length > 0) {
          // If we hit a wall straight on, stop
          allowMove = false;
          
          // Allow sliding by trying just X or just Z
          const dirX = new THREE.Vector3(dir.x, 0, 0).normalize();
          if (dirX.lengthSq() > 0) {
            const rayX = new THREE.Raycaster(camera.position, dirX, 0, Math.abs(moveVector.x) + 0.5);
            if (!rayX.intersectObjects(scene.children, true).some(hit => hit.object.geometry && hit.object.geometry.type === 'BoxGeometry')) {
               camera.position.x += moveVector.x;
            }
          }
          
          const dirZ = new THREE.Vector3(0, 0, dir.z).normalize();
          if (dirZ.lengthSq() > 0) {
            const rayZ = new THREE.Raycaster(camera.position, dirZ, 0, Math.abs(moveVector.z) + 0.5);
            if (!rayZ.intersectObjects(scene.children, true).some(hit => hit.object.geometry && hit.object.geometry.type === 'BoxGeometry')) {
               camera.position.z += moveVector.z;
            }
          }
        }
      }
    }
`;

code = code.replace(/if \(inElevator\) \{[\s\S]*?\} else \{[\s\S]*?\}/m, replacement.trim());
fs.writeFileSync('components/Player.tsx', code);
console.log("Collision updated");
