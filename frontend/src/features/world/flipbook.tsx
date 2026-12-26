"use client";

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Drag } from "./use-drag-spin";

/** Width of the open book in scene units. */
const WIDTH = 4.7;

/** The Blender-made flip book: pages turn, two worlds pop up and the letters rise. */
export function Flipbook({ still, flips, drag }: { still: boolean; flips: number; drag: RefObject<Drag> }) {
  const { scene, animations } = useLoader(GLTFLoader, "/models/flipbook.glb");
  const group = useRef<THREE.Group>(null);
  const narrow = useThree((state) => state.viewport.aspect < 0.95);
  const invalidate = useThree((state) => state.invalidate);
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene]);
  const fit = useMemo(() => {
    // Measure the cover, not the floating pieces, so the book sits centred.
    const box = new THREE.Box3();
    scene.updateMatrixWorld(true);
    scene.traverse((node) => { if (node.name.startsWith("Cover")) box.expandByObject(node); });
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    return { scale: size.x ? WIDTH / size.x : 1, centre };
  }, [scene]);

  // The model was lit for dusk; lift the paper and deepen the letters for the pale hero background.
  useEffect(() => {
    scene.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      for (const material of [node.material].flat() as THREE.MeshStandardMaterial[]) {
        const { r, g, b } = material.color;
        if (node.name.startsWith("Letter")) {
          material.color.set("#5a45d6");
          material.emissive.set("#2c1f8a");
        } else if (r > 0.6 && g > 0.55 && b > 0.4) {
          material.emissive.copy(material.color).multiplyScalar(0.18);
        }
      }
    });
    invalidate();
  }, [scene, invalidate]);

  // Plays on arrival, and again each time the reader asks to turn the pages.
  useEffect(() => {
    mixer.stopAllAction();
    for (const clip of animations) {
      const action = mixer.clipAction(clip);
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.play();
    }
    // With reduced motion, show the finished spread straight away.
    mixer.update(still ? Math.max(...animations.map((clip) => clip.duration)) : 0);
    invalidate();
  }, [mixer, animations, still, flips, invalidate]);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    if (!still) mixer.update(Math.min(delta, 0.05));
    const t = still ? 0 : clock.elapsedTime;
    group.current.position.y = 0.95 + Math.sin(t * 0.7) * 0.08;
    group.current.rotation.y = Math.sin(t * 0.25) * 0.12 + drag.current.spin;
    group.current.rotation.x = 0.5 + drag.current.tilt;
  });

  return (
    <group ref={group} scale={fit.scale * (narrow ? 0.75 : 1)}>
      <primitive object={scene} position={[-fit.centre.x, -fit.centre.y, -fit.centre.z]} />
    </group>
  );
}
