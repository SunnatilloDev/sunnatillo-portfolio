"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Slow-drifting dust motes for depth/atmosphere. Volume scales with the machine.
export function Dust({ r, still }: { r: number; still: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const n = 170;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 9 * r;
      pos[i * 3 + 1] = (Math.random() - 0.2) * 5 * r;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 7 * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [r]);

  useFrame((state) => {
    if (!ref.current || still) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = t * 0.02;
    ref.current.position.y = Math.sin(t * 0.18) * 0.06 * r;
  });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial
        size={0.016 * r}
        color="#2547FF"
        transparent
        opacity={0.28}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}
