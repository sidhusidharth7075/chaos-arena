import { useCallback, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { CapsuleCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';

type PlayerProps = {
  keys: MutableRefObject<Set<string>>;
  cameraTarget: MutableRefObject<THREE.Vector3>;
};

export function Player({ keys, cameraTarget }: PlayerProps) {
  const body = useRef<RapierRigidBody>(null);
  const visual = useRef<THREE.Group>(null);
  const grounded = useRef(false);
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const cameraForward = useRef(new THREE.Vector3());
  const cameraRight = useRef(new THREE.Vector3());

  useFrame(({ camera }, delta) => {
    const rigid = body.current;
    if (!rigid) return;

    const position = rigid.translation();
    cameraTarget.current.set(position.x, position.y + 0.7, position.z);
    const currentVelocity = rigid.linvel();
    const speed = keys.current.has('shift') ? 6.5 : 5.5;

    camera.getWorldDirection(cameraForward.current);
    cameraForward.current.y = 0;
    cameraForward.current.normalize();
    cameraRight.current.crossVectors(cameraForward.current, camera.up).normalize();

    direction.current.set(0, 0, 0);
    if (keys.current.has('w')) direction.current.add(cameraForward.current);
    if (keys.current.has('s')) direction.current.sub(cameraForward.current);
    if (keys.current.has('d')) direction.current.add(cameraRight.current);
    if (keys.current.has('a')) direction.current.sub(cameraRight.current);
    direction.current.normalize();

    const targetX = direction.current.x * speed;
    const targetZ = direction.current.z * speed;
    const blend = 1 - Math.exp(-12 * Math.min(delta, 0.05));
    velocity.current.set(
      THREE.MathUtils.lerp(currentVelocity.x, targetX, blend),
      currentVelocity.y,
      THREE.MathUtils.lerp(currentVelocity.z, targetZ, blend),
    );

    // Consume the jump press only once the character is grounded.
    if (keys.current.has(' ') && grounded.current) {
      velocity.current.y = 7.2;
      grounded.current = false;
      keys.current.delete(' ');
    }
    rigid.setLinvel(velocity.current, true);

    if (visual.current && direction.current.lengthSq() > 0.01) {
      const targetRotation = Math.atan2(direction.current.x, direction.current.z);
      visual.current.rotation.y = THREE.MathUtils.lerp(
        visual.current.rotation.y,
        targetRotation,
        1 - Math.exp(-14 * Math.min(delta, 0.05)),
      );
    }

    if (position.y < -12) {
      rigid.setTranslation({ x: 0, y: 3, z: 5 }, true);
      rigid.setLinvel({ x: 0, y: 0, z: 0 }, true);
      grounded.current = false;
    }
  });

  return (
    <RigidBody
      ref={body}
      colliders={false}
      ccd
      canSleep={false}
      position={[0, 2, 5]}
      enabledRotations={[false, false, false]}
      linearDamping={1.2}
      angularDamping={5}
      onCollisionEnter={({ manifold }) => {
        // Only floor-like contacts can ground the character. Side contacts must not.
        const normal = manifold.normal();
        if (Math.abs(normal.y) > 0.55) grounded.current = true;
      }}
    >
      <CapsuleCollider args={[0.48, 0.38]} friction={0.18} restitution={0} />
      <group ref={visual}>
        <mesh castShadow position={[0, 0.05, 0]}>
          <capsuleGeometry args={[0.48, 0.72, 6, 12]} />
          <meshStandardMaterial color="#ffbd59" roughness={0.72} />
        </mesh>
        <mesh castShadow position={[-0.14, 0.72, 0.32]}>
          <sphereGeometry args={[0.105, 16, 16]} />
          <meshStandardMaterial color="#202033" />
        </mesh>
        <mesh castShadow position={[0.14, 0.72, 0.32]}>
          <sphereGeometry args={[0.105, 16, 16]} />
          <meshStandardMaterial color="#202033" />
        </mesh>
        <mesh position={[0, 0.5, 0.405]}>
          <torusGeometry args={[0.105, 0.025, 8, 20, Math.PI]} />
          <meshStandardMaterial color="#713b42" />
        </mesh>
        <mesh castShadow position={[-0.45, 0.0, 0]}>
          <sphereGeometry args={[0.2, 12, 10]} />
          <meshStandardMaterial color="#f3a849" />
        </mesh>
        <mesh castShadow position={[0.45, 0.0, 0]}>
          <sphereGeometry args={[0.2, 12, 10]} />
          <meshStandardMaterial color="#f3a849" />
        </mesh>
      </group>
    </RigidBody>
  );
}

export function usePlayerInput() {
  const keys = useRef(new Set<string>());

  const onKeyDown = useCallback((event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
    keys.current.add(key);
  }, []);

  const onKeyUp = useCallback((event: KeyboardEvent) => {
    keys.current.delete(event.key.toLowerCase());
  }, []);

  return { keys, onKeyDown, onKeyUp };
}