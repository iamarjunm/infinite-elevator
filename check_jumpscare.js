const THREE = require('three');
const ref = new THREE.Group();
ref.position.set(0, 0, -80);
const parent = new THREE.Group();
parent.position.set(0, 0, -2.2);
parent.add(ref);

const monsterWorldPos = new THREE.Vector3();
ref.getWorldPosition(monsterWorldPos);
console.log("Before update:", monsterWorldPos);

parent.updateMatrixWorld(true);
ref.getWorldPosition(monsterWorldPos);
console.log("After update:", monsterWorldPos);

