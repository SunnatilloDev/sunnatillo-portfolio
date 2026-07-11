"use client";
import { useMemo } from "react";
import type { ThreeElements } from "@react-three/fiber";

// Procedural snake plant — a light pot + fanned tapered blades. Scaled by r.
// (AI image→3D was the plan, but the generation workspace is out of credits.)
const GREENS = ["#3f7d4f", "#4a8a5a", "#356b45", "#54996a"];

export function Plant({
  r,
  dark = false,
  ...props
}: { r: number; dark?: boolean } & ThreeElements["group"]) {
  const blades = useMemo(() => {
    const n = 11;
    return Array.from({ length: n }, (_, i) => {
      const angle = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      const tilt = 0.12 + Math.random() * 0.32;
      const h = (0.7 + Math.random() * 0.4) * r;
      return { angle, tilt, h, color: GREENS[i % GREENS.length] };
    });
  }, [r]);

  const potH = 0.26 * r;
  const soilY = potH;

  return (
    <group {...props}>
      {/* pot */}
      <mesh position={[0, potH / 2, 0]} castShadow>
        <cylinderGeometry args={[0.19 * r, 0.15 * r, potH, 28]} />
        <meshStandardMaterial color={dark ? "#2b2c30" : "#dcdce1"} roughness={0.9} />
      </mesh>
      {/* rim */}
      <mesh position={[0, potH, 0]}>
        <cylinderGeometry args={[0.2 * r, 0.19 * r, 0.03 * r, 28]} />
        <meshStandardMaterial color={dark ? "#25262a" : "#cfcfd5"} roughness={0.85} />
      </mesh>
      {/* soil */}
      <mesh position={[0, soilY - 0.01 * r, 0]}>
        <cylinderGeometry args={[0.17 * r, 0.17 * r, 0.03 * r, 28]} />
        <meshStandardMaterial color="#2a2320" roughness={1} />
      </mesh>
      {/* blades */}
      {blades.map((b, i) => (
        <group key={i} position={[0, soilY, 0]} rotation={[0, b.angle, b.tilt]}>
          <mesh position={[0, b.h / 2, 0]} scale={[1, 1, 0.32]} castShadow>
            <cylinderGeometry args={[0.004 * r, 0.055 * r, b.h, 6]} />
            <meshStandardMaterial color={b.color} roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
