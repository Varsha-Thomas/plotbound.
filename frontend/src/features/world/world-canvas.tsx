"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

export type Scene = "intro" | "pride" | "wuthering";

const palette: Record<Scene, { sky: string; fog: [number, number] }> = {
  intro: { sky: "#e6e0ff", fog: [10, 30] },
  pride: { sky: "#1d140f", fog: [9, 30] },
  wuthering: { sky: "#0c1218", fog: [7, 28] },
};

/** Repeatable pseudo-random numbers, so a scene looks the same on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function Rig({ progress, still }: { progress?: { current: number }; still: boolean }) {
  useFrame(({ camera, pointer }) => {
    const p = progress?.current ?? 0;
    const x = still ? 0 : pointer.x * 0.5;
    const y = still ? 0 : pointer.y * 0.25;
    camera.position.x += (x + Math.sin(p * Math.PI) * 1.6 - camera.position.x) * 0.04;
    camera.position.y += (1.6 + y + p * 0.8 - camera.position.y) * 0.04;
    camera.position.z += (8 - p * 2.5 - camera.position.z) * 0.04;
    camera.lookAt(0, 1.3, 0);
  });
  return null;
}

type Drift = "float" | "fall" | "rain";

/** One instanced mesh for dust, pages, petals or rain. */
function Particles({ count, drift, color, size, seed, still, opacity = 1 }: {
  count: number; drift: Drift; color: string; size: [number, number]; seed: number; still: boolean; opacity?: number;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const items = useMemo(() => {
    const random = seeded(seed);
    return Array.from({ length: count }, () => ({
      x: (random() - 0.5) * 16, y: random() * 8 - 1, z: (random() - 0.6) * 12,
      spin: random() * Math.PI * 2, speed: 0.4 + random(),
    }));
  }, [count, seed]);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = still ? 0 : clock.elapsedTime;
    items.forEach((item, i) => {
      const fall = drift === "rain" ? 7 : drift === "fall" ? 0.45 : -0.08;
      const y = ((((item.y - t * fall * item.speed + 1) % 8) + 8) % 8) - 1;
      const sway = drift === "rain" ? 0 : Math.sin(t * 0.4 * item.speed + item.spin) * 0.35;
      dummy.position.set(item.x + sway, y, item.z);
      if (drift === "rain") dummy.rotation.set(0, 0, 0.12);
      else dummy.rotation.set(t * 0.3 * item.speed + item.spin, item.spin, Math.sin(t * item.speed + item.spin));
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <planeGeometry args={size} />
      <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
    </instancedMesh>
  );
}

export type BookControls = { open: boolean; flips: number };

type Cut = { points: [number, number][]; color: string; z?: number };

/** A flat paper cut-out, drawn from its base line upwards. */
function Paper({ points, color, z = 0 }: Cut) {
  const shape = useMemo(() => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), [points]);
  return (
    <mesh position={[0, 0, z]}>
      <shapeGeometry args={[shape]} />
      <meshBasicMaterial color={color} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}

const box = (x: number, y: number, width: number, height: number): [number, number][] =>
  [[x, y], [x + width, y], [x + width, y + height], [x, y + height]];

/** Left page: a columned country house. Right page: a gabled house on a hill, with a bare tree. */
const HOUSE: Cut[] = [
  { points: box(-0.66, 0, 1.32, 0.66), color: "#d9d2f7" },
  { points: [[-0.74, 0.66], [0, 1.04], [0.74, 0.66]], color: "#ffffff", z: 0.004 },
  ...[-0.55, -0.33, 0.25, 0.47].map((x) => ({ points: box(x, 0.04, 0.08, 0.6), color: "#ffffff", z: 0.008 })),
  { points: [[-0.12, 0], [0.12, 0], [0.12, 0.34], [0, 0.46], [-0.12, 0.34]], color: "#6c5ce7", z: 0.012 },
];
const HEIGHTS: Cut[] = [
  { points: [[-0.72, 0], [0.72, 0], [0.45, 0.22], [-0.3, 0.26]], color: "#aaa2d0", z: 0.012 },
  { points: [[-0.3, 0.12], [-0.3, 0.72], [-0.13, 0.95], [0.04, 0.72], [0.04, 0.82], [0.3, 1.12], [0.52, 0.86], [0.52, 0.12]], color: "#3a3550" },
  { points: box(0.4, 0.9, 0.08, 0.24), color: "#3a3550" },
  ...([[-0.2, 0.42], [0.17, 0.6], [0.34, 0.36]] as const).map(([x, y]) => ({ points: box(x, y, 0.09, 0.14), color: "#f2c879", z: 0.008 })),
  { points: [[-0.6, 0.14], [-0.54, 0.14], [-0.55, 0.45], [-0.4, 0.62], [-0.56, 0.52], [-0.56, 0.7], [-0.6, 0.55], [-0.74, 0.68], [-0.61, 0.46]], color: "#201d2b", z: 0.016 },
];

/** The reader can drag to turn it, tap to flip a page and close it. */
function Tome({ still, controls }: { still: boolean; controls: BookControls }) {
  const group = useRef<THREE.Group>(null);
  const halves = useRef<(THREE.Group | null)[]>([]);
  const leaf = useRef<THREE.Group>(null);
  const popups = useRef<(THREE.Group | null)[]>([]);
  const turn = useRef({ done: 0, progress: 1 });
  const drag = useRef({ x: 0, y: 0, spin: 0, tilt: 0, active: false });
  const narrow = useThree((state) => state.viewport.aspect < 0.95);
  const invalidate = useThree((state) => state.invalidate);
  const element = useThree((state) => state.gl.domElement);

  useEffect(() => {
    const down = (event: PointerEvent) => {
      Object.assign(drag.current, { x: event.clientX, y: event.clientY, active: true });
      element.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      const d = drag.current;
      if (!d.active) return;
      d.spin += (event.clientX - d.x) * 0.01;
      d.tilt = THREE.MathUtils.clamp(d.tilt + (event.clientY - d.y) * 0.006, -0.8, 0.8);
      d.x = event.clientX;
      d.y = event.clientY;
      invalidate();
    };
    const up = () => { drag.current.active = false; };
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    return () => {
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
    };
  }, [element, invalidate]);

  useEffect(() => { invalidate(); }, [controls, invalidate]);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const t = still ? 0 : clock.elapsedTime;
    group.current.position.y = 1.4 + Math.sin(t * 0.7) * 0.12;
    group.current.rotation.y = -0.5 + Math.sin(t * 0.25) * 0.15 + drag.current.spin;
    // Open, the book leans back like it is on a table so the paper scenes stand up.
    const lean = controls.open ? -1.12 : 0.55;
    const base = still ? lean : THREE.MathUtils.damp(group.current.userData.lean ?? lean, lean, 4, delta);
    group.current.userData.lean = base;
    group.current.rotation.x = base + drag.current.tilt;
    // Closed: the two halves fold up like a real cover.
    halves.current.forEach((half, i) => {
      if (!half) return;
      const side = i === 0 ? -1 : 1;
      const target = controls.open ? -side * 0.22 : -side * 1.5;
      half.rotation.y = still ? target : THREE.MathUtils.damp(half.rotation.y, target, 6, delta);
    });
    if (turn.current.done !== controls.flips) turn.current = { done: controls.flips, progress: still ? 1 : 0 };
    turn.current.progress = Math.min(1, turn.current.progress + delta * 1.6);
    if (leaf.current) {
      leaf.current.visible = controls.open && turn.current.progress < 1;
      leaf.current.rotation.y = -0.22 - turn.current.progress * (Math.PI - 0.44);
    }
    // The scenes fold flat while a page passes over, then stand up again one after the other.
    popups.current.forEach((popup, i) => {
      if (!popup) return;
      const up = controls.open && turn.current.progress > 0.7;
      const target = up ? Math.PI / 2 : 0;
      popup.rotation.x = still ? (controls.open ? Math.PI / 2 : 0) : THREE.MathUtils.damp(popup.rotation.x, target, up ? 4 - i * 1.4 : 12, delta);
      popup.visible = popup.rotation.x > 0.06;
    });
  });

  return (
    <group ref={group} position={[0, 1.4, 0]} rotation={[0.55, -0.5, 0.08]} scale={narrow ? 0.75 : 1}>
      {[-1, 1].map((side, index) => (
        <group key={side} ref={(node) => { halves.current[index] = node; }} rotation={[0, -side * 0.22, 0]}>
          <mesh position={[side * 0.95, -0.02, -0.09]}>
            <boxGeometry args={[1.95, 2.6, 0.1]} />
            <meshStandardMaterial color="#ff7a59" roughness={0.5} />
          </mesh>
          <mesh position={[side * 0.9, 0, 0.05]}>
            <boxGeometry args={[1.78, 2.42, 0.12]} />
            <meshStandardMaterial color="#fffaf0" roughness={0.9} />
          </mesh>
          {Array.from({ length: 11 }, (_, line) => (
            <mesh key={line} position={[side * 0.9, 0.85 - line * 0.17, 0.125]}>
              <planeGeometry args={[line === 10 ? 0.7 : 1.35, 0.028]} />
              <meshBasicMaterial color="#8b7cf6" />
            </mesh>
          ))}
        </group>
      ))}
      {[HOUSE, HEIGHTS].map((cuts, index) => (
        <group key={index} ref={(node) => { popups.current[index] = node; }} position={[index === 0 ? -0.9 : 0.9, -0.3, 0.14]} scale={1.2} visible={false}>
          {cuts.map((cut, i) => <Paper key={i} {...cut} />)}
        </group>
      ))}
      <group ref={leaf} visible={false} position={[0, 0, 0.14]}>
        <mesh position={[0.9, 0, 0]}>
          <planeGeometry args={[1.76, 2.4]} />
          <meshStandardMaterial color="#fffdf6" side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

function Column({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.8, 0.2, 0.8]} /><meshStandardMaterial color="#cdbb9a" /></mesh>
      <mesh position={[0, 2.2, 0]}><cylinderGeometry args={[0.24, 0.3, 4, 16]} /><meshStandardMaterial color="#d9c9a8" roughness={0.7} /></mesh>
      <mesh position={[0, 4.3, 0]}><boxGeometry args={[0.75, 0.2, 0.75]} /><meshStandardMaterial color="#cdbb9a" /></mesh>
    </group>
  );
}

function Ballroom({ still }: { still: boolean }) {
  return (
    <group>
      {[-1, 1].flatMap((side) => [0, 1, 2].map((i) => <Column key={`${side}${i}`} x={side * (3.6 + i * 0.25)} z={-i * 3} />))}
      {[0, -3, -6].map((z) => (
        <mesh key={z} position={[0, 4.35, z]}><torusGeometry args={[3.7, 0.11, 8, 48, Math.PI]} /><meshStandardMaterial color="#cdbb9a" /></mesh>
      ))}
      {/* Tall windows onto the evening garden */}
      {[-2.2, 0, 2.2].map((x) => (
        <group key={x} position={[x, 2.3, -8.5]}>
          <mesh><planeGeometry args={[1.3, 3.4]} /><meshBasicMaterial color="#c98e5a" fog={false} transparent opacity={0.55} /></mesh>
          <mesh position={[0, 1.7, 0]}><circleGeometry args={[0.65, 24, 0, Math.PI]} /><meshBasicMaterial color="#c98e5a" fog={false} transparent opacity={0.55} /></mesh>
          <mesh position={[0, 0, 0.02]}><planeGeometry args={[0.07, 3.4]} /><meshBasicMaterial color="#2a1c12" /></mesh>
          <mesh position={[0, 0.3, 0.02]}><planeGeometry args={[1.3, 0.07]} /><meshBasicMaterial color="#2a1c12" /></mesh>
        </group>
      ))}
      {/* Chandelier */}
      <group position={[0, 4.4, -2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1, 0.04, 8, 40]} /><meshStandardMaterial color="#c9a35c" metalness={0.8} roughness={0.3} /></mesh>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <mesh key={i} position={[Math.cos(a), 0.18, Math.sin(a)]}><sphereGeometry args={[0.055, 8, 8]} /><meshBasicMaterial color="#ffd99a" /></mesh>;
        })}
        <pointLight color="#ffc77d" intensity={28} distance={14} />
      </group>
      {[-2.7, 2.7].map((x) => (
        <group key={x} position={[x, 0, 0.5]}>
          <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.28, 0.2, 0.6, 12]} /><meshStandardMaterial color="#8d6f4e" /></mesh>
          <mesh position={[0, 1.15, 0]}><coneGeometry args={[0.42, 1.3, 14]} /><meshStandardMaterial color="#4b5b39" roughness={1} /></mesh>
        </group>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#4a3326" roughness={0.35} metalness={0.2} /></mesh>
      <Particles count={70} drift="fall" color="#e7b9a8" size={[0.07, 0.05]} seed={7} still={still} />
    </group>
  );
}

function Tree({ x, z, lean }: { x: number; z: number; lean: number }) {
  const branches: [number, number, number][] = [[1.1, 0.9, 1], [1.5, -0.7, 0.8], [1.9, 1.1, 0.7], [2.1, -0.2, 0.6]];
  return (
    <group position={[x, 0, z]} rotation={[0, 0, lean]}>
      <mesh position={[0, 1, 0]}><cylinderGeometry args={[0.05, 0.16, 2, 6]} /><meshStandardMaterial color="#10100e" /></mesh>
      {branches.map(([y, angle, length]) => (
        <group key={y} position={[0, y, 0]} rotation={[0, 0, angle]}>
          <mesh position={[0, length / 2, 0]}><cylinderGeometry args={[0.012, 0.05, length, 5]} /><meshStandardMaterial color="#10100e" /></mesh>
        </group>
      ))}
    </group>
  );
}

function Moor({ still }: { still: boolean }) {
  const lightning = useRef<THREE.DirectionalLight>(null);
  const ground = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(50, 40, 90, 70);
    const points = geometry.attributes.position;
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i), y = points.getY(i);
      const near = Math.min(1, Math.abs(x) / 5);
      points.setZ(i, (Math.sin(x * 0.55) * Math.cos(y * 0.4) * 0.7 + Math.sin(x * 1.7 + y) * 0.12) * near);
    }
    geometry.computeVertexNormals();
    return geometry;
  }, []);

  // One soft, slow swell of light; deliberately not a rapid flash.
  useFrame(({ clock }) => {
    if (!lightning.current) return;
    const phase = clock.elapsedTime % 11;
    lightning.current.intensity = !still && phase < 1.2 ? Math.sin((phase / 1.2) * Math.PI) * 1.6 : 0;
  });

  return (
    <group>
      <directionalLight ref={lightning} position={[-4, 6, -6]} color="#bcd4ff" intensity={0} />
      <directionalLight position={[5, 7, 2]} color="#8fa9c9" intensity={1.1} />
      <mesh geometry={ground} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -6]}><meshStandardMaterial color="#2c3428" roughness={1} /></mesh>
      <mesh position={[-4.2, 5.2, -12]}><circleGeometry args={[0.8, 32]} /><meshBasicMaterial color="#d8e2ea" fog={false} /></mesh>
      <group position={[1.6, 0.2, -6]}>
        {([[0, 1, 2.6, 2], [-1.9, 0.75, 1.4, 1.5], [1.75, 0.85, 1.1, 1.7]] as const).map(([x, y, width, height]) => (
          <group key={x} position={[x, y, 0]}>
            <mesh><boxGeometry args={[width, height, 1.4]} /><meshStandardMaterial color="#262a2c" /></mesh>
            <mesh position={[0, height / 2 + 0.35, 0]} rotation={[0, Math.PI / 4, 0]} scale={[width * 0.72, 0.7, 1]}><coneGeometry args={[1, 1, 4]} /><meshStandardMaterial color="#15181a" /></mesh>
            <mesh position={[width * 0.3, height / 2 + 0.55, 0]}><boxGeometry args={[0.18, 0.7, 0.18]} /><meshStandardMaterial color="#1c1f21" /></mesh>
          </group>
        ))}
        {([[-0.6, 1.3], [0.55, 0.75], [-1.9, 0.75]] as const).map(([x, y]) => (
          <mesh key={x + y} position={[x, y, 0.72]}><planeGeometry args={[0.24, 0.36]} /><meshBasicMaterial color="#f0b45c" fog={false} /></mesh>
        ))}
        <pointLight position={[0, 1, 1.4]} color="#f0a54c" intensity={5} distance={6} />
      </group>
      <Tree x={-3.4} z={-2} lean={-0.22} />
      <Tree x={-5.2} z={-5} lean={-0.3} />
      <Tree x={5} z={-3.5} lean={-0.18} />
      <Particles count={420} drift="rain" color="#a9c0d6" size={[0.006, 0.28]} seed={11} still={still} opacity={0.35} />
      <Particles count={50} drift="float" color="#8a9aa6" size={[0.04, 0.02]} seed={3} still={still} opacity={0.5} />
    </group>
  );
}

export default function WorldCanvas({ scene, fov, progress, still, paused, controls = { open: true, flips: 0 } }: {
  scene: Scene; fov: number; controls?: BookControls; progress?: { current: number }; still: boolean; paused: boolean;
}) {
  const { sky, fog } = palette[scene];
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={paused ? "never" : still ? "demand" : "always"}
      camera={{ position: [0, 1.6, 8], fov }}
      eventSource={typeof document === "undefined" ? undefined : document.body}
      eventPrefix="client"
    >
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, fog[0], fog[1]]} />
      <ambientLight intensity={scene === "wuthering" ? 0.7 : 0.9} />
      <directionalLight position={[3, 5, 6]} intensity={scene === "wuthering" ? 0.5 : 1.3} color="#ffe6c2" />
      <Rig progress={progress} still={still} />
      {scene === "intro" && (
        <>
          <Tome still={still} controls={controls} />
          <Particles count={34} drift="float" color="#ff7a59" size={[0.2, 0.28]} seed={21} still={still} opacity={0.6} />
          <Particles count={220} drift="float" color="#6c5ce7" size={[0.05, 0.05]} seed={5} still={still} opacity={0.6} />
        </>
      )}
      {scene === "pride" && <Ballroom still={still} />}
      {scene === "wuthering" && <Moor still={still} />}
    </Canvas>
  );
}
