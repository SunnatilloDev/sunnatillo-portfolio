"use client";
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { useGLTF } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { useOsScreen } from "./os-screen";
import { themeStore, type Theme } from "./scene-bus";

const URL = "/models/macbook.opt.glb"; // meshopt + webp, 10.6MB → 0.7MB

export function Macbook(props: ThreeElements["group"]) {
  const { scene } = useGLTF(URL);
  const screenTex = useOsScreen();
  const theme = useSyncExternalStore(
    themeStore.sub,
    themeStore.get,
    () => "light" as Theme,
  );
  const origColors = useRef(new Map<THREE.Material, THREE.Color>());

  // The display material — identified from the GLB (carries the 2048x1024 wallpaper).
  // GLTFLoader preserves material.name, so match on it directly.
  const SCREEN_MAT = "sfCQkHOWyrsLmor";
  const screenMat = useMemo(() => {
    let mat: THREE.MeshStandardMaterial | undefined;
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        const m = mesh.material as THREE.MeshStandardMaterial;
        if (m?.name === SCREEN_MAT) mat = m;
      }
    });
    return mat;
  }, [scene]);

  useEffect(() => {
    if (!screenMat) return;
    screenMat.map = screenTex;
    screenMat.emissiveMap = screenTex;
    screenMat.emissive = new THREE.Color(0xffffff);
    screenMat.emissiveIntensity = 0.85;
    screenMat.roughness = 0.4;
    screenMat.metalness = 0;
    screenMat.needsUpdate = true;
  }, [screenMat, screenTex]);

  // Space-black in dark mode: darken every body material (never the display).
  useEffect(() => {
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (!mat?.color || mat.name === SCREEN_MAT) return;
      if (!origColors.current.has(mat)) origColors.current.set(mat, mat.color.clone());
      const orig = origColors.current.get(mat)!;
      if (theme === "dark") mat.color.copy(orig).multiplyScalar(0.24);
      else mat.color.copy(orig);
    });
  }, [theme, scene]);

  return (
    <group {...props}>
      <primitive object={scene} />
    </group>
  );
}

useGLTF.preload(URL);
