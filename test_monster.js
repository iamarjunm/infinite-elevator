// let's write a script to simulate the math
const THREE = require('three');
const camera = new THREE.PerspectiveCamera();
camera.position.set(0, 1.9, 1);
camera.lookAt(0, 1.9, -1); // looking forward (-z)

const monster = new THREE.Group();
monster.position.set(0, 0, -80);

const dirToPlayer = new THREE.Vector3().subVectors(monster.position, camera.position).normalize();
const playerLookDir = new THREE.Vector3();
camera.getWorldDirection(playerLookDir);
const dot = dirToPlayer.dot(playerLookDir);
const isLooking = dot > 0.5;

console.log("dirToPlayer:", dirToPlayer);
console.log("playerLookDir:", playerLookDir);
console.log("dot:", dot);
console.log("isLooking:", isLooking);
