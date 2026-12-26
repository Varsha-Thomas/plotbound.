"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

export type Drag = { x: number; y: number; spin: number; tilt: number; active: boolean };

/** Lets the reader drag the book to turn and tilt it. */
export function useDragSpin() {
  const drag = useRef<Drag>({ x: 0, y: 0, spin: 0, tilt: 0, active: false });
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

  return drag;
}
