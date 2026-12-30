import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

const MAZE = [
  '###############',
  '#.....#.......#',
  '#.###.#.#####.#',
  '#...#...#...#.#',
  '###.#####.#.#.#',
  '#...#.....#.#.#',
  '#.###.#####.#.#',
  '#.#...#.....#.#',
  '#.#.###.###.#.#',
  '#.#.....#...#.#',
  '#.#####.#.###.#',
  '#.....#.#.....#',
  '#####.#.#####.#',
  '#.............#',
  '###############',
];

const CELL = 1.15;
const SIZE = MAZE.length;
const START = { row: 1, col: 1 };
const KEY = { row: 1, col: 13 };
const EXIT = { row: 13, col: 13 };

function world(row: number, col: number) {
  return { x: (col - (SIZE - 1) / 2) * CELL, z: (row - (SIZE - 1) / 2) * CELL };
}

function isWall(row: number, col: number) {
  return row < 0 || col < 0 || row >= SIZE || col >= SIZE || MAZE[row][col] === '#';
}

function MazeCamera() {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(0, 19, 0.001);
    camera.up.set(0, 0, -1);
    camera.lookAt(0, 0, 0);
  }, [camera]);
  return null;
}

function MazeWalls() {
  const walls = useMemo(() => {
    const result: Array<{ x: number; z: number; row: number; col: number }> = [];
    MAZE.forEach((line, row) => [...line].forEach((cell, col) => {
      if (cell === '#') {
        const p = world(row, col);
        result.push({ ...p, row, col });
      }
    }));
    return result;
  }, []);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.16, 0]} receiveShadow>
        <planeGeometry args={[SIZE * CELL, SIZE * CELL]} />
        <meshStandardMaterial color="#273454" roughness={0.92} />
      </mesh>
      {walls.map((wall) => (
        <group key={wall.row + '-' + wall.col} position={[wall.x, 0.62, wall.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[CELL * 0.96, 1.35, CELL * 0.96]} />
            <meshStandardMaterial color="#53658e" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.685, 0]}>
            <boxGeometry args={[CELL * 0.96, 0.055, CELL * 0.96]} />
            <meshStandardMaterial color="#91a8d7" emissive="#263b68" emissiveIntensity={0.22} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: SIZE + 1 }, (_, i) => (
        <group key={'grid-' + i}>
          <mesh position={[(i - SIZE / 2) * CELL, -0.145, 0]}>
            <boxGeometry args={[0.018, 0.012, SIZE * CELL]} />
            <meshBasicMaterial color="#53658e" transparent opacity={0.32} />
          </mesh>
          <mesh position={[0, -0.145, (i - SIZE / 2) * CELL]}>
            <boxGeometry args={[SIZE * CELL, 0.012, 0.018]} />
            <meshBasicMaterial color="#53658e" transparent opacity={0.32} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function MazePlayer({ position }: { position: React.MutableRefObject<THREE.Vector3> }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, position.current.x, 18, delta);
    group.current.position.z = THREE.MathUtils.damp(group.current.position.z, position.current.z, 18, delta);
  });
  return (
    <group ref={group} position={[world(START.row, START.col).x, 0.08, world(START.row, START.col).z]}>
      <mesh castShadow position={[0, 0.32, 0]}>
        <sphereGeometry args={[0.37, 20, 16]} />
        <meshStandardMaterial color="#ffbd59" roughness={0.68} />
      </mesh>
      <mesh castShadow position={[-0.13, 0.56, 0.13]}>
        <sphereGeometry args={[0.075, 12, 10]} />
        <meshStandardMaterial color="#24243a" />
      </mesh>
      <mesh castShadow position={[0.13, 0.56, 0.13]}>
        <sphereGeometry args={[0.075, 12, 10]} />
        <meshStandardMaterial color="#24243a" />
      </mesh>
      <mesh position={[0, 0.48, 0.27]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.075, 0.018, 7, 14, Math.PI]} />
        <meshStandardMaterial color="#9b4c4b" />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.43, 0.43, 0.09, 24]} />
        <meshStandardMaterial color="#d77d48" />
      </mesh>
    </group>
  );
}

function KeyPickup({ active }: { active: boolean }) {
  const p = world(KEY.row, KEY.col);
  if (!active) return null;
  return (
    <Float speed={2.8} rotationIntensity={0.5} floatIntensity={0.3}>
      <group position={[p.x, 0.48, p.z]}>
        <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.23, 0.075, 10, 24]} />
          <meshStandardMaterial color="#ffe36e" metalness={0.65} roughness={0.25} emissive="#a87518" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0.28, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.12, 0.42, 0.12]} />
          <meshStandardMaterial color="#ffe36e" metalness={0.6} />
        </mesh>
        <Sparkles count={12} scale={1.1} size={2.5} color="#ffe36e" />
      </group>
    </Float>
  );
}

function ExitGate({ unlocked }: { unlocked: boolean }) {
  const p = world(EXIT.row, EXIT.col);
  return (
    <group position={[p.x, 0.18, p.z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.27, 0.43, 32]} />
        <meshStandardMaterial color={unlocked ? '#8cffbd' : '#ff7398'} emissive={unlocked ? '#2bba79' : '#a32d55'} emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.12, 24]} />
        <meshStandardMaterial color={unlocked ? '#83f4b4' : '#ed6b91'} emissive={unlocked ? '#37bd80' : '#a32d55'} emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
}

function MazeScene({ onKeyFound, onEscape, resetToken }: { onKeyFound: () => void; onEscape: () => void; resetToken: number }) {
  const { camera } = useThree();
  const keys = useRef(new Set<string>());
  const position = useRef(new THREE.Vector3(world(START.row, START.col).x, 0, world(START.row, START.col).z));
  const [hasKey, setHasKey] = useState(false);
  const [escaped, setEscaped] = useState(false);
  const onKeyFoundRef = useRef(onKeyFound);
  const onEscapeRef = useRef(onEscape);
  onKeyFoundRef.current = onKeyFound;
  onEscapeRef.current = onEscape;

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
      if (key === 'r') {
        const start = world(START.row, START.col);
        position.current.set(start.x, 0, start.z);
        setHasKey(false);
        setEscaped(false);
        keys.current.clear();
        return;
      }
      keys.current.add(key);
    };
    const up = (event: KeyboardEvent) => keys.current.delete(event.key.toLowerCase());
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    const start = world(START.row, START.col);
    position.current.set(start.x, 0, start.z);
    setHasKey(false);
    setEscaped(false);
    keys.current.clear();
  }, [resetToken]);

  useFrame((_, delta) => {
    if (escaped) return;
    const speed = 3.8;
    let dx = 0;
    let dz = 0;
    if (keys.current.has('w') || keys.current.has('arrowup')) dz -= 1;
    if (keys.current.has('s') || keys.current.has('arrowdown')) dz += 1;
    if (keys.current.has('a') || keys.current.has('arrowleft')) dx -= 1;
    if (keys.current.has('d') || keys.current.has('arrowright')) dx += 1;
    const length = Math.hypot(dx, dz);
    if (length > 0) {
      dx = (dx / length) * speed * Math.min(delta, 0.05);
      dz = (dz / length) * speed * Math.min(delta, 0.05);
      const nextX = position.current.x + dx;
      const nextZ = position.current.z + dz;
      const col = Math.round(nextX / CELL + (SIZE - 1) / 2);
      const row = Math.round(nextZ / CELL + (SIZE - 1) / 2);
      const p = world(row, col);
      const withinCellX = Math.abs(nextX - p.x) < CELL * 0.32;
      const withinCellZ = Math.abs(nextZ - p.z) < CELL * 0.32;
      if (!isWall(row, col) && withinCellX && withinCellZ) {
        position.current.x = nextX;
        position.current.z = nextZ;
      } else {
        // Axis-separated sliding keeps the player from snagging on wall corners.
        const colOnly = Math.round(nextX / CELL + (SIZE - 1) / 2);
        const rowOnly = Math.round(position.current.z / CELL + (SIZE - 1) / 2);
        if (!isWall(rowOnly, colOnly) && Math.abs(nextX - world(rowOnly, colOnly).x) < CELL * 0.32) position.current.x = nextX;
        const rowOnlyZ = Math.round(nextZ / CELL + (SIZE - 1) / 2);
        const colOnlyX = Math.round(position.current.x / CELL + (SIZE - 1) / 2);
        if (!isWall(rowOnlyZ, colOnlyX) && Math.abs(nextZ - world(rowOnlyZ, colOnlyX).z) < CELL * 0.32) position.current.z = nextZ;
      }
    }

    const row = Math.round(position.current.z / CELL + (SIZE - 1) / 2);
    const col = Math.round(position.current.x / CELL + (SIZE - 1) / 2);
    if (!hasKey && row === KEY.row && col === KEY.col) {
      setHasKey(true);
      onKeyFoundRef.current();
    }
    if (hasKey && row === EXIT.row && col === EXIT.col) {
      setEscaped(true);
      onEscapeRef.current();
    }
  });

  useEffect(() => {
    camera.position.set(0, 19, 0.001);
    camera.up.set(0, 0, -1);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return (
    <>
      <ambientLight intensity={1.55} />
      <directionalLight position={[-5, 12, 5]} intensity={2.2} castShadow />
      <MazeCamera />
      <MazeWalls />
      <KeyPickup active={!hasKey} />
      <ExitGate unlocked={hasKey} />
      <MazePlayer position={position} />
    </>
  );
}

export function Arena() {
  const [hasKey, setHasKey] = useState(false);
  const [escaped, setEscaped] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const handleReset = useCallback(() => {
    setHasKey(false);
    setEscaped(false);
    setResetToken((value) => value + 1);
  }, []);

  return (
    <div className="maze-game">
      <Canvas orthographic camera={{ position: [0, 19, 0.001], zoom: 43, near: 0.1, far: 100 }} dpr={[1, 1.5]} shadows>
        <color attach="background" args={['#151f39']} />
        <MazeScene onKeyFound={() => setHasKey(true)} onEscape={() => setEscaped(true)} resetToken={resetToken} />
      </Canvas>
      <div className="maze-hud">
        <div className="maze-objective"><span className="maze-objective-dot" /> {hasKey ? 'KEY FOUND · FIND THE EXIT' : 'FIND THE GOLDEN KEY'}</div>
        <div className="maze-status">{hasKey ? '🔑 KEY UNLOCKED' : '🔒 EXIT LOCKED'}</div>
      </div>
      {escaped && (
        <div className="maze-win">
          <div className="maze-win-card">
            <span className="maze-win-kicker">MAZE CLEARED</span>
            <h3>YOU ESCAPED!</h3>
            <p>You found the key and made it out. Ready for another run?</p>
            <button className="primary-button" onClick={handleReset}>PLAY AGAIN ↻</button>
          </div>
        </div>
      )}
      <button className="maze-reset" onClick={handleReset}>↻ RESTART MAZE</button>
    </div>
  );
}