"use client";

// The hero photo in two layers: the room, and me at the desk cut out of it (Apple Vision masks, one shape for
// both photos; the wall and desk behind me filled in from their own edges, so a small shift never shows a hole).
// The cut-out leans away from the mouse, the piyola steams, and a cursor that gets close to it earns a warning.
// Phones crop the tea out and have no mouse, so they keep the single still.
import { AnimatePresence, motion, useMotionValue, useSpring, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useReduce } from "./kit";

const BOWL = { x: 18.8, y: 83.4, w: 11 }; // the piyola's rim: centre and width, % of the photo
const ME_TOP = "top-[16.667%]"; // the cut-out starts at the top of my hair
const GIF = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const set = (n: string) => `/me/hero/${n}-1920.webp 1920w, /me/hero/${n}-2880.webp 2880w`;

export type Dodge = { x: MotionValue<number>; y: MotionValue<number> };

// how far the cut-out runs from the cursor: up to 16px sideways and 4px up or down, on a quick soft spring
// (more vertical and the desk's back edge shows twice against the room behind it)
export function useDodge(): Dodge {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  useEffect(() => {
    const f = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set((0.5 - e.clientX / innerWidth) * 32);
      y.set((0.5 - e.clientY / innerHeight) * 8);
    };
    addEventListener("pointermove", f);
    return () => removeEventListener("pointermove", f);
  }, [x, y]);
  const spring = { stiffness: 160, damping: 17, mass: 0.8 };
  return { x: useSpring(x, spring), y: useSpring(y, spring) };
}

// The room (md and up: the plate with me taken out; phones: the whole still) and me on top. data-hero and
// data-night are what layout.tsx's loader decodes before it lifts. Lights off, .night fades in and .day out.
export function HeroRoom({ dodge }: { dodge: Dodge }) {
  const reduce = useReduce();
  const phone = "(max-width: 767px) 330vw, 100vw";
  return (
    <>
      <picture>
        <source media="(min-width: 768px)" srcSet={set("still-plate")} sizes="100vw" />
        <img data-hero src="/me/hero/still-1920.webp" srcSet={set("still")} sizes={phone} alt="" fetchPriority="high" decoding="async" className="absolute inset-0 size-full" />
      </picture>
      <picture>
        <source media="(min-width: 768px)" srcSet={set("night-plate")} sizes="100vw" />
        <img data-night src="/me/hero/night-1920.webp" srcSet={set("night")} sizes={phone} alt="" loading="lazy" fetchPriority="low" decoding="async" className="night absolute inset-0 size-full" />
      </picture>
      <motion.div style={reduce ? undefined : dodge} className={`absolute inset-x-0 bottom-0 ${ME_TOP} max-md:hidden`}>
        {/* ponytail: a 1px gif for phones keeps them from fetching cut-outs they never show (display:none still fetches) */}
        <picture>
          <source media="(max-width: 767px)" srcSet={GIF} />
          <img data-hero src="/me/hero/still-me-1920.webp" srcSet={set("still-me")} sizes="100vw" alt="" fetchPriority="high" decoding="async" className="day absolute inset-0 size-full" />
        </picture>
        <picture>
          <source media="(max-width: 767px)" srcSet={GIF} />
          <img data-night src="/me/hero/night-me-1920.webp" srcSet={set("night-me")} sizes="100vw" alt="" loading="lazy" fetchPriority="low" decoding="async" className="night absolute inset-0 size-full" />
        </picture>
      </motion.div>
    </>
  );
}

// Over the name, in a copy of the photo's box that moves with it: the steam off the piyola, and the warning.
export function Tea({ dodge }: { dodge: Dodge }) {
  const reduce = useReduce();
  const bowl = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState(false);
  useEffect(() => {
    let last = false;
    const f = (e: PointerEvent) => {
      const r = bowl.current?.getBoundingClientRect();
      if (!r || e.pointerType !== "mouse") return;
      const near = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < Math.max(r.width, 120);
      if (near !== last) setHot((last = near));
    };
    addEventListener("pointermove", f);
    return () => removeEventListener("pointermove", f);
  }, []);
  return (
    <motion.div style={reduce ? undefined : dodge} className="absolute inset-0">
      <div
        ref={bowl}
        style={{ left: `${BOWL.x - BOWL.w / 2}%`, width: `${BOWL.w}%`, top: `${BOWL.y - 3}%`, height: "9%" }}
        className="absolute"
      >
        {!reduce && <Steam hot={hot} />}
      </div>
      <AnimatePresence>
        {hot && (
          <motion.div
            aria-hidden
            initial={{ opacity: 0, scale: 0.6, rotate: -14 }}
            animate={{ opacity: 1, scale: 1, rotate: -5 }}
            exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 520, damping: 16 }}
            style={{ left: `${BOWL.x + BOWL.w / 2 + 1}%`, top: `${BOWL.y - 1}%`, fontFamily: "var(--font-hand)" }}
            className="absolute flex origin-left items-start gap-1 text-[clamp(1.3rem,1.75vw,1.8rem)] leading-none font-bold whitespace-nowrap text-[var(--acc)] [text-shadow:0_1px_2px_rgb(20_10_4/.5),0_1px_12px_rgb(20_10_4/.7)]"
          >
            <svg width="40" height="30" viewBox="0 0 40 30" className="mt-2 shrink-0 overflow-visible" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M38 6C26 4 12 10 4 24" />
              <path d="M3 14 4 24l9-4" />
            </svg>
            {"don't touch, it is hot!"}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// Steam: a few thin ribbons that leave the tea's surface, curl as they rise, lean toward the window and thin
// out. Each ribbon is a stroked line whose sway travels upward, with brighter bands drifting up it, so it
// reads as rising, not waving. Ribbons fade in and out and are reborn with new shapes. Lights off it is
// dimmer (only the laptop lights it). Hot (cursor close) there are more ribbons, never brighter ones.
// Runs only while the hero is on screen.
function Steam({ hot }: { hot: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stir = useRef(false);
  stir.current = hot;
  useEffect(() => {
    const cv = ref.current!;
    const cx = cv.getContext("2d")!;
    type Wisp = { x: number; ph: number; f: number; v: number; tall: number; lean: number; age: number; life: number };
    const born = (): Wisp => ({
      x: 0.44 + Math.random() * 0.12,
      ph: Math.random() * 6.28,
      f: 1.1 + Math.random() * 0.8,
      v: 1.6 + Math.random() * 1.2,
      tall: 0.65 + Math.random() * 0.35,
      lean: 0.05 + Math.random() * 0.08,
      age: 0,
      life: 3 + Math.random() * 3,
    });
    let wisps = [born(), born(), born()];
    let raf = 0;
    let on = false;
    let t0 = 0;
    let w = 0;
    let h = 0;
    const size = () => {
      const d = Math.min(devicePixelRatio, 2);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * d;
      cv.height = h * d;
      cx.setTransform(d, 0, 0, d, 0, 0);
      cx.lineCap = "round";
    };
    const N = 28;
    const frame = (t: number) => {
      const dt = Math.min((t - (t0 || t)) / 1000, 0.05);
      t0 = t;
      const s = t / 1000;
      const dark = document.documentElement.dataset.theme === "dark";
      const [r, g, b, base] = dark ? [226, 230, 238, 0.2] : [246, 238, 226, 0.38];
      const want = stir.current ? 6 : 3;
      if (wisps.length < want) wisps.push(born());
      cx.clearRect(0, 0, w, h);
      wisps = wisps.map((p) => ((p.age += dt) < p.life ? p : wisps.length > want ? null : born())).filter((p): p is Wisp => !!p);
      for (const p of wisps) {
        const life = Math.min(p.age / 0.8, 1, (p.life - p.age) / 1.2); // fade in, fade out
        let px = 0;
        let py = 0;
        for (let i = 0; i <= N; i++) {
          const k = i / N; // 0 on the tea, 1 at the top of this ribbon
          const y = h * (1 - k * p.tall);
          const sway = Math.sin(k * p.f * 6.28 - s * p.v + p.ph) * (0.01 + 0.06 * k);
          const x = w * (p.x + sway - p.lean * k * k); // the window is to the left
          if (i) {
            const band = 0.55 + 0.45 * Math.sin(k * 9 - s * 2.6 + p.ph * 2); // brighter bands drifting up
            const a = base * life * band * Math.min(k * 10, 1) * (1 - k) ** 1.4;
            cx.strokeStyle = `rgba(${r},${g},${b},${a})`;
            cx.lineWidth = w * (0.01 + 0.05 * k);
            cx.beginPath();
            cx.moveTo(px, py);
            cx.lineTo(x, y);
            cx.stroke();
          }
          px = x;
          py = y;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    const go = (v: boolean) => {
      if (v === on) return;
      on = v;
      t0 = 0;
      if (v) raf = requestAnimationFrame(frame);
      else cancelAnimationFrame(raf);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    // ponytail: on screen means the canvas touches the viewport, so a portrait tablet that crops the
    // piyola out still draws it; small, and rare
    const io = new IntersectionObserver(([e]) => go(e.isIntersecting));
    io.observe(cv);
    return () => {
      go(false);
      ro.disconnect();
      io.disconnect();
    };
  }, []);
  // the canvas stands on the tea's surface and reaches up through the name: 3 bowls wide, 3 bowl-heights tall
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute bottom-[66%] left-[-100%] h-[300%] w-[300%] blur-[3px]" />;
}
