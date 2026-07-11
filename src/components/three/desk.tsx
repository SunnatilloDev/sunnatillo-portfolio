"use client";
import { RoundedBox } from "@react-three/drei";
import { Plant } from "./plant";

// Procedural, palette-matched desk + props scaled by the machine radius r.
// Theme-aware so the whole workstation darkens in dark mode (no bright props).
export function Desk({ r, rot, dark }: { r: number; rot: number; dark: boolean }) {
  const pad = dark ? "#242529" : "#c4c6cd";
  const ceramic = dark ? "#3a3b40" : "#f3f3f5";
  const book = dark ? "#2c2d33" : "#2547ff";

  return (
    <group>
      {/* deskpad — grounds the whole workstation */}
      <group position={[0, 0, 0.35 * r]} rotation={[0, rot, 0]}>
        <RoundedBox args={[3.7 * r, 0.03 * r, 2.1 * r]} radius={0.05 * r} smoothness={4} position={[0, -0.035 * r, 0]}>
          <meshStandardMaterial color={pad} roughness={0.96} metalness={0} />
        </RoundedBox>
      </group>

      {/* snake plant — far back-left, peeks into frame without crossing the copy */}
      <Plant r={r} dark={dark} position={[1.75 * r, 0, -0.7 * r]} />

      {/* coffee mug — front right */}
      <group position={[1.2 * r, 0, 1.15 * r]} rotation={[0, rot, 0]}>
        <mesh position={[0, 0.14 * r, 0]} castShadow>
          <cylinderGeometry args={[0.14 * r, 0.125 * r, 0.28 * r, 40]} />
          <meshStandardMaterial color={ceramic} roughness={0.5} />
        </mesh>
        <mesh position={[0.16 * r, 0.16 * r, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <torusGeometry args={[0.085 * r, 0.024 * r, 14, 28, Math.PI]} />
          <meshStandardMaterial color={ceramic} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.275 * r, 0]}>
          <cylinderGeometry args={[0.12 * r, 0.12 * r, 0.012 * r, 40]} />
          <meshStandardMaterial color="#3b2a1e" roughness={0.25} />
        </mesh>
      </group>

      {/* mousepad + mouse — right */}
      <group position={[1.45 * r, 0, 0.15 * r]} rotation={[0, rot, 0]}>
        <RoundedBox args={[1.0 * r, 0.02 * r, 0.72 * r]} radius={0.05 * r} smoothness={4} position={[0, 0.01 * r, 0]}>
          <meshStandardMaterial color="#1c1e23" roughness={0.92} />
        </RoundedBox>
        <mesh position={[0, 0.08 * r, 0.02 * r]} scale={[0.5, 0.34, 0.82]}>
          <sphereGeometry args={[0.23 * r, 28, 18]} />
          <meshStandardMaterial color="#2b2d33" roughness={0.35} />
        </mesh>
      </group>

      {/* notebook + pen — left */}
      <group position={[-1.45 * r, 0, 0.65 * r]} rotation={[0, rot + 0.28, 0]}>
        <RoundedBox args={[0.8 * r, 0.08 * r, 1.05 * r]} radius={0.02 * r} smoothness={4} position={[0, 0.04 * r, 0]}>
          <meshStandardMaterial color={book} roughness={0.55} />
        </RoundedBox>
        {/* elastic band */}
        <mesh position={[0.28 * r, 0.045 * r, 0]}>
          <boxGeometry args={[0.03 * r, 0.085 * r, 1.06 * r]} />
          <meshStandardMaterial color="#16181b" roughness={0.6} />
        </mesh>
        <mesh position={[-0.1 * r, 0.11 * r, 0]} rotation={[0, 0.1, Math.PI / 2]}>
          <cylinderGeometry args={[0.016 * r, 0.016 * r, 0.75 * r, 16]} />
          <meshStandardMaterial color="#0f1013" roughness={0.3} metalness={0.3} />
        </mesh>
      </group>

      {/* phone — front left, faint screen glow */}
      <group position={[-0.85 * r, 0, 1.3 * r]} rotation={[0, rot - 0.22, 0]}>
        <RoundedBox args={[0.44 * r, 0.03 * r, 0.9 * r]} radius={0.07 * r} smoothness={4} position={[0, 0.016 * r, 0]}>
          <meshStandardMaterial color="#0e0f12" roughness={0.3} metalness={0.25} />
        </RoundedBox>
        {/* screen protrudes above the body (no coplanar faces = no z-fight) */}
        <RoundedBox args={[0.38 * r, 0.04 * r, 0.82 * r]} radius={0.05 * r} smoothness={4} position={[0, 0.016 * r, 0]}>
          <meshStandardMaterial color="#15161a" roughness={0.15} emissive="#2a2c33" emissiveIntensity={0.25} />
        </RoundedBox>
      </group>
    </group>
  );
}
