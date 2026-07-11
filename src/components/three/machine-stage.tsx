"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { Environment, Lightformer, Center, Html, ContactShadows } from "@react-three/drei";
import { EffectComposer, Bloom, Noise, Vignette } from "@react-three/postprocessing";
import { Macbook } from "./macbook";
import { Desk } from "./desk";
import { Dust } from "./dust";
import { bus, os, APPS, workProject, themeStore, type Theme } from "./scene-bus";
import { projects } from "@/lib/content";

const BASE_ROT = -Math.PI * 0.12; // model faces the hero camera
const LAMBDA = 4; // camera damp — higher = snappier
const TIMES = APPS.map((_, i) => i / (APPS.length - 1)); // [0,.25,.5,.75,1]

type KF = {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  offsetX: number; // horizontal view-offset fraction (−ve = model right)
};

// Camera keyframes per beat, expressed relative to measured anchors:
// C = model center, S = screen world pos, R = bounding radius.
function buildKeyframes(R: number, C: THREE.Vector3, S: THREE.Vector3): KF[] {
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const deck = C.clone().add(v(0, -0.28 * R, 0.5 * R)); // the MacBook's own keyboard deck
  return [
    // 0 hero — 3/4 beauty, model bleeding right
    { pos: C.clone().add(v(0.8 * R, 0.5 * R, 2.5 * R)), target: C.clone().add(v(0, 0.15 * R, 0)), fov: 32, offsetX: -0.16 },
    // 1 work — dive toward the screen, model shifted left (window right)
    { pos: S.clone().add(v(0.05 * R, 0.12 * R, 1.2 * R)), target: S.clone(), fov: 38, offsetX: 0.18 },
    // 2 keymap — crane down over the MacBook's own keyboard deck
    { pos: deck.clone().add(v(0.28 * R, 1.15 * R, 1.15 * R)), target: deck.clone(), fov: 38, offsetX: 0.12 },
    // 3 about — side elevation, model right (window left)
    { pos: C.clone().add(v(2.5 * R, 0.4 * R, 0.7 * R)), target: C.clone().add(v(0, 0.05 * R, 0)), fov: 30, offsetX: -0.16 },
    // 4 contact — head-on beauty, centered
    { pos: C.clone().add(v(0, 0.18 * R, 2.6 * R)), target: S.clone(), fov: 30, offsetX: 0 },
  ];
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function sample(kf: KF[], p: number, wide: boolean, out: KF): KF {
  if (!wide) {
    // mobile: static, centered, slightly pulled back
    out.pos.copy(kf[0].pos);
    out.target.copy(kf[0].target);
    out.fov = kf[0].fov + 6;
    out.offsetX = 0;
    return out;
  }
  let i = 0;
  while (i < TIMES.length - 1 && p >= TIMES[i + 1]) i++;
  const a = kf[i];
  const b = kf[Math.min(i + 1, kf.length - 1)];
  const span = TIMES[Math.min(i + 1, TIMES.length - 1)] - TIMES[i] || 1;
  const t = easeInOut(Math.min(1, Math.max(0, (p - TIMES[i]) / span)));
  out.pos.lerpVectors(a.pos, b.pos, t);
  out.target.lerpVectors(a.target, b.target, t);
  out.fov = a.fov + (b.fov - a.fov) * t;
  out.offsetX = a.offsetX + (b.offsetX - a.offsetX) * t;
  return out;
}

function dampV3(cur: THREE.Vector3, tgt: THREE.Vector3, l: number, dt: number) {
  cur.x = THREE.MathUtils.damp(cur.x, tgt.x, l, dt);
  cur.y = THREE.MathUtils.damp(cur.y, tgt.y, l, dt);
  cur.z = THREE.MathUtils.damp(cur.z, tgt.z, l, dt);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(prefers-reduced-motion: reduce)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function CameraController({
  groupRef,
  reduced,
  onGround,
}: {
  groupRef: React.RefObject<THREE.Group | null>;
  reduced: boolean;
  onGround: (y: number, r: number) => void;
}) {
  const { camera, size } = useThree();
  const kf = useRef<KF[] | null>(null);
  const cur = useRef<KF>({ pos: new THREE.Vector3(), target: new THREE.Vector3(), fov: 32, offsetX: 0 });
  const tmp = useRef<KF>({ pos: new THREE.Vector3(), target: new THREE.Vector3(), fov: 32, offsetX: 0 });
  const ready = useRef(false);

  useFrame((_, dt) => {
    const g = groupRef.current;
    if (!g) return;
    if (!ready.current) {
      const box = new THREE.Box3().setFromObject(g);
      if (box.isEmpty()) return;
      const sph = new THREE.Sphere();
      box.getBoundingSphere(sph);
      const R = sph.radius;
      const C = sph.center.clone();
      const S = C.clone();
      g.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh && (m.material as THREE.Material)?.name === "sfCQkHOWyrsLmor") {
          o.getWorldPosition(S);
        }
      });
      kf.current = buildKeyframes(R, C, S);
      const k0 = kf.current[0];
      cur.current.pos.copy(k0.pos);
      cur.current.target.copy(k0.target);
      cur.current.fov = k0.fov;
      cur.current.offsetX = k0.offsetX;
      onGround(C.y - R * 0.9, R);
      ready.current = true;
    }

    const wide = size.width >= 768;
    const s = sample(kf.current!, reduced ? 0 : bus.progress, wide, tmp.current);

    // idle breathing only near the hero beat
    const idle = reduced ? 0 : Math.sin(performance.now() * 0.0004) * 0.04 * (1 - Math.min(1, bus.progress * 4));
    g.rotation.y = BASE_ROT + idle;

    const l = reduced ? 999 : LAMBDA;
    dampV3(cur.current.pos, s.pos, l, dt);
    dampV3(cur.current.target, s.target, l, dt);
    cur.current.fov = THREE.MathUtils.damp(cur.current.fov, s.fov, l, dt);
    cur.current.offsetX = THREE.MathUtils.damp(cur.current.offsetX, s.offsetX, l, dt);

    const cam = camera as THREE.PerspectiveCamera;
    cam.position.copy(cur.current.pos);
    cam.fov = cur.current.fov;
    cam.lookAt(cur.current.target);
    const ox = cur.current.offsetX;
    if (Math.abs(ox) > 0.002) {
      cam.setViewOffset(size.width, size.height, ox * size.width, 0, size.width, size.height);
    } else {
      if (cam.view?.enabled) cam.clearViewOffset();
      cam.updateProjectionMatrix();
    }
  });
  return null;
}

// Postprocessing — off on mobile / reduced-motion. Bloom lifts only the bright
// screen emissive ("powered on"); DoF racks focus to whatever the camera looks at.
function Effects({ reduced }: { reduced: boolean }) {
  const { size } = useThree();
  if (reduced || size.width < 768) return null;
  return (
    <EffectComposer multisampling={0}>
      <Bloom luminanceThreshold={0.82} luminanceSmoothing={0.2} intensity={0.55} radius={0.7} mipmapBlur />
      <Vignette offset={0.28} darkness={0.38} />
      <Noise opacity={0.012} premultiply />
    </EffectComposer>
  );
}

function Model({ groupRef }: { groupRef: React.RefObject<THREE.Group | null> }) {
  return (
    <Center>
      <group ref={groupRef} rotation={[0, BASE_ROT, 0]}>
        <Macbook />
      </group>
    </Center>
  );
}

// Drives scroll → bus.progress + active app. Beats are anchored to the ACTUAL
// section scroll positions (not uniform slices), so the tall, sticky-pinned Work
// section HOLDS the camera on its beat while the projects cycle, then releases.
function ScrollDriver() {
  useEffect(() => {
    let trigger: { kill: () => void } | null = null;
    let cancelled = false;
    (async () => {
      const gsapMod = await import("gsap");
      const gsap = gsapMod.gsap ?? gsapMod.default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const n = APPS.length;

      // Per-beat scroll anchors [start,end]. Each is a single point except Work,
      // whose range spans its sticky-pin travel — the camera holds across it.
      let anchors: { start: number; end: number }[] = [];
      const topOf = (id: string) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
      };
      const measure = () => {
        const vh = window.innerHeight;
        const work = document.getElementById("work");
        const workTop = topOf("work");
        const workPin = Math.max(0, (work?.offsetHeight ?? vh) - vh);
        anchors = [
          { start: 0, end: 0 },
          { start: workTop, end: workTop + workPin },
          { start: topOf("toolkit"), end: topOf("toolkit") },
          { start: topOf("about"), end: topOf("about") },
          { start: topOf("contact"), end: topOf("contact") },
        ];
      };

      // Fractional beat: holds at i within an anchor's [start,end], lerps between.
      const beatFloat = (y: number) => {
        if (!anchors.length) return 0;
        if (y <= anchors[0].end) return 0;
        for (let i = 0; i < n - 1; i++) {
          const a = anchors[i];
          const b = anchors[i + 1];
          if (y >= a.start && y <= a.end) return i;
          if (y > a.end && y < b.start) return i + (y - a.end) / (b.start - a.end);
        }
        return n - 1;
      };

      trigger = ScrollTrigger.create({
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        onRefresh: measure,
        onUpdate: () => {
          const y = window.scrollY;
          const bf = beatFloat(y);
          bus.progress = bf / (n - 1);
          const beat = Math.round(bf);
          bus.beat = beat;
          if (!bus.booted) return;
          os.set(APPS[beat]);
          // projects cycle across the pinned Work range (both the DOM card and the
          // on-screen browser follow the same index)
          const w = anchors[1];
          if (w && w.end > w.start && y >= w.start && y <= w.end) {
            const zone = (y - w.start) / (w.end - w.start);
            const idx = Math.min(projects.length - 1, Math.max(0, Math.floor(zone * projects.length)));
            workProject.set(idx);
          }
        },
      });
      measure();
      ScrollTrigger.refresh();
    })();
    return () => {
      cancelled = true;
      trigger?.kill();
    };
  }, []);
  return null;
}

function BootLoader() {
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-ink/10 border-t-accent" />
        <span className="label whitespace-nowrap">booting…</span>
      </div>
    </Html>
  );
}

export function MachineStage() {
  const reduced = usePrefersReducedMotion();
  const dark =
    useSyncExternalStore(themeStore.sub, themeStore.get, () => "light" as Theme) ===
    "dark";
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const groupRef = useRef<THREE.Group>(null);
  const [ground, setGround] = useState<{ y: number; r: number } | null>(null);

  return (
    <>
      <div className="fixed inset-0 z-[1]">
        {!mounted ? (
          <div className="flex h-full items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-ink/10 border-t-accent" />
              <span className="label">booting…</span>
            </div>
          </div>
        ) : (
          <Canvas
            camera={{ position: [0.6, 0.6, 5], fov: 32, near: 0.1, far: 2000 }}
            dpr={[1, 1.75]}
            gl={{ antialias: true, logarithmicDepthBuffer: true, alpha: true }}
            style={{ background: "transparent" }}
          >
            {/* transparent — the machine renders over the DOM grid; empty areas
                show it through. The bg color comes from the page (theme-aware). */}
            <ambientLight intensity={0.7} />
            <directionalLight position={[4, 6, 5]} intensity={1.4} />
            <CameraController groupRef={groupRef} reduced={reduced} onGround={(y, r) => setGround({ y, r })} />
            <Suspense fallback={<BootLoader />}>
              <Model groupRef={groupRef} />
              {ground ? <Dust r={ground.r} still={reduced} /> : null}
              {ground ? (
                <group position={[0, ground.y, 0]}>
                  <Desk r={ground.r} rot={BASE_ROT} dark={dark} />
                  <ContactShadows
                    position={[0, 0.02 * ground.r, 0]}
                    opacity={0.3}
                    blur={2.6}
                    scale={ground.r * 4}
                    far={ground.r * 2}
                  />
                </group>
              ) : null}
            </Suspense>
            {/* self-contained studio env — no external HDRI fetch (CDN-proof) */}
            <Environment resolution={256}>
              <Lightformer intensity={3} rotation-x={Math.PI / 2} position={[0, 5, -2]} scale={[12, 12, 1]} />
              <Lightformer intensity={1.6} rotation-y={Math.PI / 2} position={[-6, 1, 0]} scale={[12, 3, 1]} color="#ffffff" />
              <Lightformer intensity={1.6} rotation-y={-Math.PI / 2} position={[6, 1, 0]} scale={[12, 3, 1]} color="#ffffff" />
              <Lightformer intensity={2} rotation-x={-Math.PI / 2} position={[0, -2, 0]} scale={[12, 12, 1]} color="#d7dce8" />
            </Environment>
            <Effects reduced={reduced} />
          </Canvas>
        )}
      </div>
      <ScrollDriver />
    </>
  );
}
