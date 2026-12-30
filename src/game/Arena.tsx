import { useEffect, useRef, type ComponentRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, OrbitControls, Sky, Stars } from '@react-three/drei';
import { CuboidCollider, Physics, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { Player, usePlayerInput } from './Player';

function MovingObstacle({ position, color }: { position: [number, number, number]; color: string }) {
  const body = useRef<RapierRigidBody>(null);

  useFrame(({ clock }) => {
    const rigid = body.current;
    if (!rigid) return;
    const nextY = position[1] + Math.sin(clock.elapsedTime * 1.7 + position[0]) * 0.45;
    const current = rigid.translation();
    rigid.setNextKinematicTranslation({ x: current.x, y: nextY, z: current.z });
  });

  return (
    <RigidBody ref={body} type="kinematicPosition" colliders={false} position={position}>
      <CuboidCollider args={[1.05, 0.325, 0.7]} friction={0.18} restitution={0} />
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.65, 1.4]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
    </RigidBody>
  );
}

function Course() {
  const tiles: Array<[number, number, number, string]> = [
    [-4, 1.2, -2, '#ff6c8b'], [0, 1.6, -5, '#ffd166'], [4, 1.1, -8, '#6adcc5'],
    [-2, 1.7, -11, '#8f85ff'], [3, 1.3, -14, '#ff9d55'],
  ];
  return (
    <>
      <RigidBody type="fixed" colliders={false} position={[0, -0.5, -3]}>
        <CuboidCollider args={[9, 0.5, 15]} friction={0.25} restitution={0} />
        <mesh receiveShadow>
          <boxGeometry args={[18, 1, 30]} />
          <meshStandardMaterial color="#4c5c9a" roughness={0.9} />
        </mesh>
      </RigidBody>
      {tiles.map(([x, y, z, color], index) => (
        <MovingObstacle key={index} position={[x, y, z]} color={color} />
      ))}
      <RigidBody type="fixed" colliders={false} position={[0, 0.5, -17]}>
        <CuboidCollider args={[5, 0.5, 1.5]} friction={0.25} restitution={0} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[10, 1, 3]} />
          <meshStandardMaterial color="#75dfab" />
        </mesh>
      </RigidBody>
      <mesh position={[0, 1.3, -17]}>
        <torusGeometry args={[2.1, 0.18, 12, 48]} />
        <meshStandardMaterial color="#fff0a6" emissive="#d48a30" emissiveIntensity={0.25} />
      </mesh>
      {[-9, 9].map((x) => (
        <RigidBody key={x} type="fixed" colliders={false} position={[x, 3, -3]}>
          <CuboidCollider args={[0.25, 3, 16]} friction={0.25} restitution={0} />
          <mesh castShadow>
            <boxGeometry args={[0.5, 6, 32]} />
            <meshStandardMaterial color="#303e73" />
          </mesh>
        </RigidBody>
      ))}
    </>
  );
}

function Scene() {
  const { keys, onKeyDown, onKeyUp } = usePlayerInput();
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const cameraTarget = useRef(new THREE.Vector3(0, 1, 5));

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [onKeyDown, onKeyUp]);

  useFrame((_, delta) => {
    if (!controls.current) return;
    controls.current.target.lerp(cameraTarget.current, 1 - Math.exp(-7 * delta));
    controls.current.update();
  });

  return (
    <>
      <Sky distance={450000} sunPosition={[5, 4, -3]} inclination={0.52} azimuth={0.25} />
      <Stars radius={90} depth={35} count={900} factor={2} fade speed={0.5} />
      <ambientLight intensity={1.15} />
      <directionalLight castShadow position={[8, 14, 7]} intensity={2.1} shadow-mapSize={[1024, 1024]} />
      <Environment preset="sunset" />
      <Physics gravity={[0, -19.81, 0]} timeStep={1 / 60}>
        <Course />
        <Player keys={keys} cameraTarget={cameraTarget} />
      </Physics>
      <OrbitControls
        ref={controls}
        makeDefault
        target={[0, 1, 5]}
        minDistance={5}
        maxDistance={12}
        maxPolarAngle={Math.PI / 2.05}
        minPolarAngle={0.18}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
      />
    </>
  );
}

export function Arena() {
  return (
    <Canvas shadows camera={{ position: [0, 5, 11], fov: 55 }} dpr={[1, 1.6]}>
      <color attach="background" args={['#9bdcf4']} />
      <fog attach="fog" args={['#b8e8f5', 24, 65]} />
      <Scene />
    </Canvas>
  );
}