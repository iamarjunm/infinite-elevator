'use client';

import { useThree, useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export function Player({ doorState, isMoving, onLocationChange }: { doorState: string, isMoving?: boolean, onLocationChange?: (inElevator: boolean) => void }) {
  const { camera, scene } = useThree();
  const [movement, setMovement] = useState({ forward: false, backward: false, left: false, right: false, jump: false, sprint: false });
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const lightGroup = useRef<THREE.Group>(null);
  const prevInElevator = useRef(true);

  const gravity = 30;
  const jumpSpeed = 10;
  const playerHeight = 1.9;

  const [lightTarget] = useState(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0, 0, -1);
    return obj;
  });

  useEffect(() => {
    camera.position.set(0, 1.9, 1); // Starting position inside elevator
    
    const handleKeyDown = (e: KeyboardEvent) => {
      switch(e.code) {
        case 'KeyW':
        case 'ArrowUp': setMovement(m => ({ ...m, forward: true })); break;
        case 'KeyS':
        case 'ArrowDown': setMovement(m => ({ ...m, backward: true })); break;
        case 'KeyA':
        case 'ArrowLeft': setMovement(m => ({ ...m, left: true })); break;
        case 'KeyD':
        case 'ArrowRight': setMovement(m => ({ ...m, right: true })); break;
        case 'Space': setMovement(m => ({ ...m, jump: true })); break;
        case 'KeyF': setFlashlightOn(prev => !prev); break;
        case 'ShiftLeft': setMovement(m => ({ ...m, sprint: true })); break;
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      switch(e.code) {
        case 'KeyW':
        case 'ArrowUp': setMovement(m => ({ ...m, forward: false })); break;
        case 'KeyS':
        case 'ArrowDown': setMovement(m => ({ ...m, backward: false })); break;
        case 'KeyA':
        case 'ArrowLeft': setMovement(m => ({ ...m, left: false })); break;
        case 'KeyD':
        case 'ArrowRight': setMovement(m => ({ ...m, right: false })); break;
        case 'Space': setMovement(m => ({ ...m, jump: false })); break;
        case 'ShiftLeft': setMovement(m => ({ ...m, sprint: false })); break;
      }
    };

    const handleDeath = () => {
      camera.position.set(0, 1.9, 1);
      velocity.current.set(0, 0, 0);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('trigger-death', handleDeath);
    window.addEventListener('lock-movement', (e) => setIsLocked(e.detail.locked));
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('trigger-death', handleDeath);
      window.removeEventListener('lock-movement', (e) => setIsLocked(e.detail.locked));
    };
  }, [camera]);

  useFrame((state, delta) => {
    // Determine if player is in the elevator bounds (roughly x: -1.5 to 1.5, z: -2 to 2)
    const inElevator = camera.position.z > -2.2 && Math.abs(camera.position.x) < 2;
    
    if (inElevator !== prevInElevator.current) {
      prevInElevator.current = inElevator;
      if (onLocationChange) onLocationChange(inElevator);
    }

    if ((inElevator && isMoving) || isLocked) {
      // Don't allow movement while elevator is moving
      return;
    }

    velocity.current.x -= velocity.current.x * 10.0 * delta;
    velocity.current.z -= velocity.current.z * 10.0 * delta;
    velocity.current.y -= gravity * delta; 

    direction.current.z = Number(movement.forward) - Number(movement.backward);
    direction.current.x = Number(movement.right) - Number(movement.left);
    direction.current.normalize();

    const speed = movement.sprint ? 45.0 : 20.0;
    if (movement.forward || movement.backward) velocity.current.z -= direction.current.z * speed * delta;
    if (movement.left || movement.right) velocity.current.x -= direction.current.x * speed * delta;

    // Jumping
    if (movement.jump && camera.position.y <= playerHeight) {
      velocity.current.y = jumpSpeed;
    }

    // Apply movement relative to camera rotation
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    right.y = 0;
    right.normalize();

    const moveVector = new THREE.Vector3()
      .addScaledVector(forward, -velocity.current.z * delta)
      .addScaledVector(right, -velocity.current.x * delta);
    
    // Collision checking against elevator walls and closed doors
    const nextPos = camera.position.clone().add(moveVector);
    let allowMove = true;
    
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

    if (allowMove) {
      camera.position.add(moveVector);
    }
    
    camera.position.y += velocity.current.y * delta;

    if (camera.position.y < playerHeight) {
      velocity.current.y = 0;
      camera.position.y = playerHeight;
    }

    if (lightGroup.current) {
      lightGroup.current.position.copy(camera.position);
      lightGroup.current.quaternion.copy(camera.quaternion);
    }
  });

  return (
    <group ref={lightGroup}>
      <primitive object={lightTarget} />
      {flashlightOn && (
        <>
          <spotLight
            position={[0, 0, 0]}
            angle={Math.PI / 4}
            penumbra={0.8}
            intensity={100}
            distance={80}
            decay={2}
            color="#ffffff"
            castShadow
            target={lightTarget}
          />
          <pointLight position={[0, 0, 0]} intensity={0.5} distance={3} decay={2} color="#ffffff" />
        </>
      )}
    </group>
  );
}
