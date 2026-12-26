"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { BookControls, Scene } from "./world-canvas";

const WorldCanvas = dynamic(() => import("./world-canvas"), { ssr: false });

class Fallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

const query = "(prefers-reduced-motion: reduce)";
function subscribe(change: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

/** 3D background. A CSS gradient shows underneath if WebGL is unavailable. */
export function Backdrop({ world, progress, fov = 46, controls }: { world: Scene; progress?: { current: number }; fov?: number; controls?: BookControls }) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const still = useReducedMotion();

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={host} className={"backdrop backdrop-" + world} aria-hidden="true">
      <Fallback><WorldCanvas key={world} scene={world} fov={fov} controls={controls} progress={progress} still={still} paused={!visible} /></Fallback>
    </div>
  );
}
