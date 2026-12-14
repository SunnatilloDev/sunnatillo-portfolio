"use client";

// /v2, warm edition. Studied from juanmora.co (notes/juanmora.md): a lamp-lit
// photo of the person, giant type that swings between condensed and wide,
// words that fill as you read, soft shapes drifting at their own speeds.
// Lenis (in page.tsx) makes the scroll glide.
import {
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import type Lenis from "lenis";
import {
  easeInOut,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  otherWork,
  profile,
  projects,
  toolkit,
  type Tech,
} from "@/lib/content";
import {
  siClaude,
  siLaravel,
  siLeaflet,
  siMongodb,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPrisma,
  siReact,
  siTailwindcss,
  siThreedotjs,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";
import { Brand, Fill, GRAIN, Letters, ProjectIcon, SHORT, T, label, useMedia, useP, useReduce } from "./kit";
import { printPosters } from "./posters";
import { toggleLights, useLights } from "./lights";
import { HeroRoom, Tea, useDodge } from "./hero-room";
import { ClockTouch, WallClock } from "./wall-clock";
import { HIRE_HREF, HIRE_PILL, HireLabel } from "./hire";

// Photos: drop them in public/me/ (see notes/juanmora.md for the shot list).
// Until then the gradient under each one paints an empty lamp-lit room.
const ROOM =
  "radial-gradient(38% 46% at 80% 28%, color-mix(in srgb, var(--acc) 75%, transparent), transparent 70%), radial-gradient(80% 90% at 35% 65%, #4a3a30, #1f1713 78%)";
const ROOM_LIT =
  "radial-gradient(55% 60% at 78% 30%, color-mix(in srgb, var(--acc) 90%, transparent), transparent 75%), radial-gradient(90% 100% at 40% 60%, #8a6c56, #4a382d 80%)";
// Photos of me in public/me/ (AI-generated from my face, then cut out with macOS Vision).
// CSS backgrounds don't lazy-load, so they are only set once their section is a screen away;
// until then the lamp-lit gradient under each one shows.
const photo = (near: boolean, src: string, fallback = "") => ({
  backgroundImage: near ? (fallback ? `url(${src}), ${fallback}` : `url(${src})`) : fallback || "none",
});

function useNear(ref: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "100% 0px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [ref]);
  return near;
}

// The reel's posters are drawn at the size they show (a thumbnail), when the page is idle,
// and handed to <img> as blobs: the JPEG encode runs off the main thread.
export function usePosters() {
  const [urls, setUrls] = useState<string[]>([]);
  useEffect(() => {
    let dead = false;
    let made: string[] = [];
    const font =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--font-dm")
        .trim() || "sans-serif";
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200));
    idle(() =>
      printPosters(font, 0.4)
        .then((cv) => Promise.all(cv.map((c) => new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.82)))))
        .then((bs) => {
          made = bs.map((b) => (b ? URL.createObjectURL(b) : ""));
          if (dead) made.forEach(URL.revokeObjectURL);
          else setUrls(made);
        }),
    );
    return () => {
      dead = true;
      made.forEach(URL.revokeObjectURL);
    };
  }, []);
  return urls;
}

/* ── Hero ─────────────────────────────────────────────────────────── */

// The name follows the mouse like juanmora.co's: width passes from one word to the other
// and the window between them swaps its picture every quarter of the screen.
// ponytail: his is a 60-frame Lottie; Archivo's width axis does it live.
function useMouseX() {
  const mx = useMotionValue(0.5);
  useEffect(() => {
    const f = (e: PointerEvent) =>
      e.pointerType === "mouse" && mx.set(e.clientX / innerWidth);
    addEventListener("pointermove", f);
    return () => removeEventListener("pointermove", f);
  }, [mx]);
  // keeps up with the hand: most of the way in ~80ms, a small lively overshoot, settled in ~0.4s
  return useSpring(mx, { stiffness: 520, damping: 30, mass: 0.6 });
}

function Reel({ posters, m }: { posters: string[]; m: MotionValue<number> }) {
  const [k, setK] = useState(1);
  useMotionValueEvent(m, "change", (v) => setK(Math.min(3, Math.floor(v * 4))));
  return (
    <span
      className="rise relative -top-[0.3em] mx-[0.06em] inline-block h-[1em] min-w-[1.6em] flex-1 overflow-hidden rounded-[0.08em] bg-[var(--acc)] align-middle"
      style={{ animationDelay: "2.2s" }}
    >
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={`absolute inset-0 flex gap-[0.04em] p-[0.05em] ${i === k ? "" : "invisible"}`}
        >
          {[0, 1, 2].map((j) => {
            const u = posters[(i * 2 + j) % Math.max(1, posters.length)];
            return (
              u && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={j}
                  src={u}
                  alt=""
                  className="h-full min-w-0 flex-1 rounded-[0.04em] object-cover object-top"
                />
              )
            );
          })}
        </span>
      ))}
    </span>
  );
}

// Three AI agents he works with, as keychains hung from "AI agents": a steel split ring goes
// through a hole in a letter, a couple of links, then a thick glossy charm with the logo. The
// ring crosses in front of the stroke on one side and behind it on the other: threaded.
// Official logo files, untouched (public/logos). Each keychain is a little pendulum: it sways in
// a breeze, and a mouse brushing past swings it.
// x: where the ring sits across the letter; y: its top, in em from the top of the line.
// Measured from Momo Trust Display: round the bottom of the a's bowl, the e, and the s.
const RING = 0.3;
const CHARMS = [
  { line: 1, at: 3, k: "claude", t: "Claude", x: 0.512, y: 0.638 },
  { line: 1, at: 5, k: "openai", t: "ChatGPT", x: 0.512, y: 0.655 },
  { line: 1, at: 8, k: "cursor", t: "Cursor", x: 0.515, y: 0.663 },
];
// Soft-cornered display face for "building with AI agents" (one weight, 400). Loaded in layout.tsx.
const MOMO = "'Momo Trust Display', var(--font-dm)";
const ROLE = ["Full-stack", "engineer"];
const LINES = ["Building with", "AI agents"];

// A steel split ring. Drawn twice per keychain: the whole ring behind the letter, and its left
// half again in front of it, so it crosses over the stroke on one side and under it on the other.
const Ring = ({ id, front }: { id: string; front?: boolean }) => (
  <svg
    aria-hidden
    viewBox="0 0 40 40"
    className="relative z-10 block overflow-visible drop-shadow-[0_1.5px_1.5px_rgb(20_10_0/.5)]"
    style={{
      width: `${RING}em`,
      height: `${RING}em`,
      clipPath: front ? "inset(-10% 50% -10% -10%)" : undefined,
    }}
  >
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset=".3" stopColor="#b9bcc2" />
        <stop offset=".55" stopColor="#6d7078" />
        <stop offset=".8" stopColor="#cfd2d7" />
        <stop offset="1" stopColor="#8b8e95" />
      </linearGradient>
    </defs>
    {/* dark edge under the steel, so the ring holds its shape on the light wall too */}
    <circle
      cx="20"
      cy="20"
      r="16.5"
      fill="none"
      stroke="#4a4d54"
      strokeWidth="4.8"
    />
    <circle
      cx="20"
      cy="20"
      r="16.5"
      fill="none"
      stroke={`url(#${id})`}
      strokeWidth="3.2"
    />
    {/* the second coil of the split ring */}
    <path
      d="M6 27 A16.5 16.5 0 0 0 31 33"
      fill="none"
      stroke="#4a4d54"
      strokeWidth="3.6"
      transform="translate(1.5 -1.2)"
    />
    <path
      d="M6 27 A16.5 16.5 0 0 0 31 33"
      fill="none"
      stroke={`url(#${id})`}
      strokeWidth="2.2"
      transform="translate(1.5 -1.2)"
    />
  </svg>
);

function Tagline() {
  const els = useRef<(HTMLSpanElement | null)[]>([]);
  const fronts = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => {
    const tags = els.current;
    const show = (i: number, t?: string) =>
      [tags[i], fronts.current[i]].forEach((el) => {
        if (!el) return;
        el.style.opacity = "1";
        if (t) el.style.transform = t;
      });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tags.forEach((_, i) => show(i));
      return;
    }
    const st = CHARMS.map((_, i) => ({
      a: i % 2 ? -45 : 45,
      w: 0,
      k: 30 / (0.75 + RING),
    }));
    let px = -1,
      py = -1,
      vx = 0,
      raf = 0,
      last = performance.now();
    // hung as soon as "AI agents" is most of the way up: follows the line's own rise animation,
    // so it is early with no loader and still in step when the loader holds the hero back
    let start = Infinity;
    const line = tags[0]?.closest<HTMLElement>(".rise");
    const risen = () => {
      const r = line?.getAnimations().find((x) => (x as CSSAnimation).animationName === "rise");
      if (!r || r.playState === "finished") return true;
      const t = r.effect?.getComputedTiming();
      return Number(r.currentTime ?? 0) >= Number(t?.delay ?? 0) + 450;
    };
    const move = (e: PointerEvent) => {
      if (px >= 0) vx = e.clientX - px;
      px = e.clientX;
      py = e.clientY;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    addEventListener("pointermove", move);
    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (start === Infinity && risen()) start = now;
      // the breeze stops 5 s after they're hung (nothing moves on its own for longer), then they settle
      const wind = now < start + 5000 ? 1 : 0;
      let moving = wind > 0;
      tags.forEach((el, i) => {
        if (!el || now < start + i * 140) return;
        const s = st[i];
        // ponytail: one rect read per charm per frame; fine for six
        const r = el.getBoundingClientRect();
        if (
          px >= r.left - 10 &&
          px <= r.right + 10 &&
          py >= r.top &&
          py <= r.bottom + 10
        )
          s.w += Math.max(-60, Math.min(60, vx)) * 4;
        const breeze = Math.sin(now / 1200 + i * 1.9) * 2 * wind;
        s.w += (-s.k * (s.a - breeze) - 1.2 * s.w) * dt;
        s.a += s.w * dt;
        show(i, `rotate(${s.a.toFixed(2)}deg)`);
        if (Math.abs(s.a) > 0.02 || Math.abs(s.w) > 0.02) moving = true;
      });
      vx *= 0.6;
      raf = moving || Math.abs(vx) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
    };
  }, []);

  // the letters are split around the keychains, so screen readers get the line whole, once
  // what I do comes first, in the same sentence: two short lines, so it stays clear of my hair
  return [
    <span key="sr" className="sr-only">Full-stack engineer. Building with AI agents (Claude, ChatGPT and Cursor)</span>,
    // on landscape desktops the role moves to the wall left of my head (Hero), so the sentence reads across me
    ...ROLE.map((text, i) => (
      <span key={text} aria-hidden className="rise block text-[1.75em] leading-[0.92] md:text-[1.45em] md:landscape:hidden" style={{ animationDelay: `${1.25 + i * 0.1}s` }}>
        {text}
      </span>
    )),
  ].concat(LINES.map((text, line) => (
    <span
      key={line}
      aria-hidden
      className={`rise relative block ${line ? "z-[1]" : "z-[2] mt-[0.45em] md:landscape:mt-0"}`}
      style={{ animationDelay: `${2.25 + line * 0.1}s` }}
    >
      {[...text].map((c, at) => {
        const n = CHARMS.findIndex((g) => g.line === line && g.at === at);
        const g = CHARMS[n];
        if (!g) return c;
        return (
          <span key={at} className="relative inline-block">
            <span className="relative z-[1]">{c}</span>
            <span
              ref={(el) => void (fronts.current[n] = el)}
              aria-hidden
              className="pointer-events-none absolute z-[2] origin-top -translate-x-1/2 opacity-0"
              style={{ left: `${g.x * 100}%`, top: `${g.y}em` }}
            >
              <Ring id={`ringf${n}`} front />
            </span>
            <span
              ref={(el) => void (els.current[n] = el)}
              aria-hidden
              title={g.t}
              className="absolute z-0 flex origin-top -translate-x-1/2 flex-col items-center opacity-0"
              style={{ left: `${g.x * 100}%`, top: `${g.y}em` }}
            >
              <Ring id={`ring${n}`} />
              {/* two links: one face-on, one edge-on */}
              <span className="relative z-10 -mt-[0.03em] h-[0.1em] w-[0.06em] rounded-full border-[max(1.5px,0.014em)] border-[#a3a6ad] shadow-[0_1px_1px_rgb(20_10_0/.4)]" />
              <span className="relative z-10 -mt-[0.02em] h-[0.09em] w-[max(2px,0.02em)] rounded-full bg-[linear-gradient(90deg,#7b7e85,#eef0f3,#8b8e95)] shadow-[0_1px_1px_rgb(20_10_0/.4)]" />
              {/* the charm: thick glossy acrylic, a metal eyelet at the top */}
              <span className="relative -mt-[0.06em] grid size-[max(1.05rem,0.5em)] place-items-center md:size-[max(1.4rem,0.5em)] rounded-[28%] bg-[linear-gradient(165deg,#ffffff,#eee7da)] p-[0.08em] pt-[0.11em] shadow-[0_0.04em_0_#d2c7b4,0_0.04em_0_1px_rgb(60_40_20/.18),0_14px_22px_-8px_rgb(40_20_0/.65)]">
                <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(170deg,rgb(255_255_255/.9),rgb(255_255_255/0)_38%)]" />
                <span className="absolute top-[0.025em] left-1/2 size-[max(6px,0.07em)] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#3a2c20_0_32%,#f4f5f7_38%,#9a9da3_68%,#dfe1e5_100%)] shadow-[0_1px_1px_rgb(20_10_0/.35)]" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/logos/${g.k}.svg`}
                  alt=""
                  className="size-full object-contain"
                  draggable={false}
                />
              </span>
            </span>
          </span>
        );
      })}
    </span>
  )));
}

// The photo's box: a 3:2 box that covers the hero the way object-cover would, focus at 50% 75%, low enough that
// the piyola and the teapot stay in frame under the name and the face stays clear of the header.
// So a % inside it is a fixed spot on the photo at every viewport: the switch on the wall, the piyola.
const ROOM_BOX = "absolute top-[75%] left-1/2 aspect-[3/2] w-[max(100cqw,150cqh)] -translate-x-1/2 -translate-y-[75%]";

// The real switch on the wall in the photo (x 28.2-30.9%, y 26.4-30.2%). Phones crop it out, so it is
// md and up; phones use the header's. The note by it shows once, until the first flip (page.tsx .hint).
function WallSwitch() {
  const off = useLights();
  return (
    <>
      <button
        type="button"
        aria-pressed={off}
        aria-label={off ? "Turn the lights on" : "Turn the lights off"}
        onClick={(e) => toggleLights(e.currentTarget)}
        className="pointer-events-auto absolute top-[26.4%] left-[28.2%] h-[3.8%] w-[2.7%] cursor-pointer rounded-[3px] outline-offset-4 focus-visible:outline-[var(--wall)]! before:absolute before:-inset-[35%] before:rounded-[40%] before:bg-[radial-gradient(closest-side,rgb(255_222_160/.34),rgb(255_222_160/.1)_45%,transparent_75%)] before:opacity-0 before:mix-blend-screen before:transition-opacity before:duration-300 before:content-[''] after:absolute after:top-1/2 after:left-1/2 after:size-[max(100%,44px)] after:-translate-1/2 after:content-[''] hover:before:opacity-100 focus-visible:before:opacity-100"
      />
      <div aria-hidden className="hint absolute top-[33.5%] right-[71.6%] flex flex-col items-end text-[var(--wall)]">
        <svg width="64" height="44" viewBox="0 0 64 44" className="overflow-visible" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 42C14 28 30 22 58 6" />
          <path d="M46.3 8.5 58 6l-4.3 9" />
        </svg>
        <p style={{ fontFamily: "var(--font-hand)" }} className="-mt-1 mr-8 -rotate-3 text-[clamp(1.3rem,1.75vw,1.8rem)] leading-none font-bold whitespace-nowrap">
          try the switch
        </p>
      </div>
    </>
  );
}

export function Hero({ posters }: { posters: string[] }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReduce();
  const p = useP(ref, ["start start", "end start"]);
  const y = useTransform(p, [0, 1], ["0%", "22%"]);
  const scale = useTransform(p, [0, 1], [1.06, 1.16]);
  const nameY = useTransform(p, [0, 1], ["0%", "-60%"]);
  const m = useMouseX();
  // the name breathes with the mouse: one word narrows as the other widens (Archivo's wdth axis, 62 to 125)
  const left = useMotionTemplate`'wdth' ${useTransform(m, [0, 1], [70, 122])}`;
  const right = useMotionTemplate`'wdth' ${useTransform(m, [0, 1], [122, 70])}`;
  const par = reduce ? { y: 0, scale: 1.06 } : { y, scale };
  const dodge = useDodge();
  const [clockOn, setClockOn] = useState(false);

  return (
    <section
      ref={ref}
      id="top"
      data-dark
      className="relative h-[100svh] min-h-[600px] overflow-hidden bg-[var(--night)] text-[var(--acc)]"
    >
      {/* the photo: me at the desk on an ordinary evening, graded like film. data-room flickers on a flip (lights.ts).
          The scroll zoom grows away from the tea corner; the two copies of the box below must share the origin */}
      <motion.div
        style={par}
        className="absolute inset-0 [container-type:size] [filter:contrast(1.08)_saturate(.9)] md:origin-[15%_85%]"
      >
        <div data-room className={ROOM_BOX}>
          <HeroRoom dodge={dodge} />
          <WallClock on={clockOn} />
        </div>
      </motion.div>
      {/* a light film grain over the photo */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-30 mix-blend-overlay"
        style={{ backgroundImage: GRAIN }}
      />
      {/* the grade: warmth that keeps the blacks, a lamp-coloured vignette and a fade into the night  */}
      {/* the saffron warmth stays on the room and fades out over the face, so skin keeps its own colour */}
      {/* lights off: barely any, so the night shot stays cool and screen-lit */}
      <div className="absolute inset-0 bg-[var(--acc)] opacity-40 mix-blend-soft-light transition-opacity duration-400 [html[data-theme=dark]_&]:opacity-10 [mask-image:radial-gradient(18%_26%_at_49%_37%,transparent_35%,black_100%)] max-md:[mask-image:radial-gradient(48%_18%_at_50%_33%,transparent_35%,black_100%)]" />
      {/* soft shade along the top, so the header reads over the bright wall */}
      <div className="absolute inset-x-0 top-0 h-[26%] bg-[linear-gradient(rgb(28_14_4/.72),transparent)]" />
      {/* and a little more over the bright wall in the top right corner, where the contact links sit */}
      <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(55%_120%_at_88%_0%,rgb(28_14_4/.55),transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(120%_95%_at_55%_38%,transparent_45%,color-mix(in_srgb,var(--acc2)_35%,var(--night))_100%)] opacity-80 mix-blend-multiply" />
      <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,color-mix(in_srgb,var(--night)_70%,transparent))]" />
      {/* the switch and its note, over the grade, in a copy of the photo's box that moves with it */}
      <motion.div style={par} className="pointer-events-none absolute inset-0 [container-type:size] max-md:hidden md:origin-[15%_85%]">
        <div className={ROOM_BOX}>
          <WallSwitch />
          <ClockTouch on={clockOn} set={setClockOn} />
        </div>
      </motion.div>

      {/* three sizes only: the name, this tagline (about half the name), and one small label size.
          The role opens the tagline. Where the wall clock hangs, the
          tagline sits just under it, placed in the photo's terms (the room box, scaled 1.06 from 15% 85%). Portrait tablets crop the tea out
          and have no room beside the head, so there it sits under the face and the name goes back down. */}
      <p
        style={{ fontFamily: MOMO }}
        className="absolute top-[54%] right-5 md:portrait:!top-[50%] text-right text-[1.2rem] leading-[0.92] font-normal tracking-[-0.015em] text-[var(--wall)] md:top-[19%] md:right-12 md:text-[2.7vw] md:portrait:text-[3.6vw] wall:!top-[calc(74.4svh-0.3525*max(66.667vw,100svh))]"
      >
        <Tagline />
      </p>
      {/* the sentence's first half, high on the window side (landscape desktops). White in difference blend:
          each letter inverts what is behind it, dark on the lace, light on the window. It stays put (no lean)
          and stops short of the light switch */}
      <p
        aria-hidden
        style={{ fontFamily: MOMO }}
        className="absolute top-[max(92px,8.5%)] left-10 hidden text-[5vw] leading-[0.92] font-normal tracking-[-0.015em] text-[#fbf1df] [text-shadow:0_1px_2px_rgb(40_20_0/.35),0_6px_28px_rgb(40_20_0/.45)] md:landscape:block"
      >
        {ROLE.map((text, i) => (
          <span key={text} className="rise block" style={{ animationDelay: `${1.25 + i * 0.1}s` }}>
            {text}
          </span>
        ))}
      </p>

      <motion.div
        style={{ y: reduce ? 0 : nameY }}
        className="absolute inset-x-4 bottom-5 md:inset-x-10 md:bottom-7"
      >
        {/* Hire me, on the left above the name. Where it flows into the bar (hire.tsx) this one only holds the place */}
        <a
          href={HIRE_HREF}
          data-hire
          className={`rise mb-[6vw] ml-[0.2vw] md:mb-[3.8vw] [html[data-hire=flow]_&]:invisible md:text-[17px] ${HIRE_PILL}`}
          style={{ animationDelay: "2.4s" }}
        >
          <HireLabel />
        </a>
        <h1
          aria-label={profile.name}
          style={{ fontFamily: "var(--font-archivo)" }}
          className="flex flex-wrap items-center justify-between text-[12.5vw] leading-[0.86] font-semibold tracking-[-0.035em] md:mb-[calc(25svh-max(5.556vw,8.333svh)-30px-5svh)] md:portrait:mb-0 md:flex-nowrap md:text-[7vw]"
        >
          <motion.span
            style={{ fontVariationSettings: left }}
            className="origin-bottom scale-y-[1.4] whitespace-nowrap"
          >
            <Letters text="Sunnatillo" delay={1.45} />
          </motion.span>
          <Reel posters={posters} m={m} />
          <motion.span
            style={{ fontVariationSettings: right }}
            className="origin-bottom scale-y-[1.4] whitespace-nowrap"
          >
            <Letters text="Ruzmetov" delay={1.6} />
          </motion.span>
        </h1>
        <p
          className="rise mt-4 flex items-center justify-between text-[14px] md:justify-end font-medium tracking-[-0.005em] md:text-[15px]"
          style={{ animationDelay: "2.5s" }}
        >
          <span className="opacity-70">{profile.location}, 2026</span>
        </p>
      </motion.div>
      {/* the piyola's steam and its warning, over the name, in a copy of the photo's box that moves with it */}
      <motion.div style={par} className="pointer-events-none absolute inset-0 [container-type:size] max-md:hidden md:origin-[15%_85%]">
        <div className={ROOM_BOX}>
          <Tea dodge={dodge} />
        </div>
      </motion.div>
    </section>
  );
}

/* ── Statement ────────────────────────────────────────────────────── */

function Statement() {
  const ref = useRef<HTMLElement>(null);
  const p = useP(ref, ["start 0.85", "end 0.35"]);
  const f = (i: number): [number, number] => [
    0.05 + i * 0.045,
    0.2 + i * 0.045,
  ];

  return (
    <section
      ref={ref}
      className="relative z-10 px-5 pt-[22vh] pb-[12vh] md:px-12"
    >
      <h2 className="mx-auto w-fit text-[clamp(2.9rem,10vw,11rem)] leading-[1.05] font-semibold tracking-[-0.045em] text-[var(--mute)]">
        <Fill p={p} at={f(0)}>
          2+
        </Fill>{" "}
        <Fill p={p} at={f(1)}>
          years
        </Fill>
        <br />
        <Fill p={p} at={f(2)}>
          making
        </Fill>{" "}
        <Fill p={p} at={f(3)}>
          ideas
        </Fill>
        <br />
        <span className="inline-block rounded-full bg-[var(--acc)] px-[0.22em] pb-[0.04em] leading-[1.02] text-[var(--paper)]">
          shi<span data-rope="p">p</span>
        </span>{" "}
        <Fill p={p} at={f(5)}>
          and
        </Fill>{" "}
        <span className="text-[var(--acc)]">
          sca<span data-rope="l">l</span>e
        </span>
        <br />
        <Fill p={p} at={f(7)}>
          to
        </Fill>{" "}
        <Fill p={p} at={f(8)}>
          real
        </Fill>{" "}
        <Fill p={p} at={f(9)}>
          users
        </Fill>
      </h2>
    </section>
  );
}

/* ── Soft shapes, each drifting at its own speed ──────────────────── */

type Shape = {
  k: "ball" | "pill" | "blob" | "tile" | "dot" | "bar";
  x: number;
  y: number;
  s: number;
  v: number;
  r?: number;
  icon?: "tri" | "plus" | "arrow";
  front?: true;
};
// Laid out like juanmora.co's shapes (their visible size, not the padded image box), measured on a 1440-wide screen (x, y, size in px there;
// v = how far each one floats up, in vw, while the section passes).
const SHAPES: Shape[] = [
  { k: "ball", x: -286, y: -159, s: 600, v: -2 },
  { k: "pill", x: 312, y: 237, s: 356, v: -5, r: -35 },
  { k: "blob", x: 960, y: -60, s: 580, v: -3, r: 8, icon: "tri" },
  { k: "ball", x: 518, y: 288, s: 490, v: -2.5 },
  { k: "ball", x: 1039, y: 407, s: 255, v: -6, icon: "plus", front: true },
  {
    k: "tile",
    x: 272,
    y: 497,
    s: 292,
    v: -5,
    r: -3,
    icon: "arrow",
    front: true,
  },
  { k: "dot", x: 275, y: 391, s: 61, v: -7 },
  { k: "bar", x: 884, y: 97, s: 72, v: -8, r: 28 },
  { k: "dot", x: 990, y: 503, s: 41, v: -7 },
];

const SOFT =
  "radial-gradient(130% 130% at 28% 24%, var(--s0) 0%, var(--s1) 26%, color-mix(in srgb, var(--acc) 50%, var(--s2)) 48%, var(--acc) 74%, var(--acc2) 100%)";
// lit: cream highlights. Lights off: the same shapes in warm shadow, the lamp still on their saffron side.
const SHADE =
  "[--s0:#fdfbf8] [--s1:#d9d3cd] [--s2:#cfc8c1] [[data-theme=dark]_&]:[--s0:#7d5b38] [[data-theme=dark]_&]:[--s1:#3a2a1d] [[data-theme=dark]_&]:[--s2:#3a2a1d]";

function ShapeEl({ s, p, still }: { s: Shape; p: MotionValue<number>; still: boolean }) {
  const y = useTransform(p, [0, 1], ["0vw", `${s.v}vw`]);
  const rot = useTransform(p, [0, 1], [s.r ?? 0, (s.r ?? 0) + s.v * 0.12]);
  const spark = s.k === "dot" || s.k === "bar";
  const radius = {
    ball: "50%",
    pill: "999px",
    blob: "42% 58% 46% 54% / 52% 44% 56% 48%",
    tile: "22%",
    dot: "50%",
    bar: "999px",
  }[s.k];
  return (
    <motion.div
      aria-hidden
      style={{
        y: still ? 0 : y,
        rotate: still ? (s.r ?? 0) : rot,
        left: `${s.x / 14.4}vw`,
        top: `${s.y / 14.4}vw`,
        width: `${s.s / 14.4}vw`,
        height: `${(s.s * (s.k === "pill" ? 0.46 : s.k === "bar" ? 0.42 : 1)) / 14.4}vw`,
        borderRadius: radius,
        background: spark ? "var(--spark)" : SOFT,
        boxShadow: spark
          ? "none"
          : "inset -1.4vw -1.8vw 3vw color-mix(in srgb, var(--acc) 55%, transparent), 0 3vw 6vw -2vw color-mix(in srgb, var(--acc2) 35%, transparent)",
      }}
      className={`absolute grid place-items-center ${s.front || spark ? "z-30" : ""}`}
    >
      {s.icon && (
        <svg
          viewBox="0 0 40 40"
          className="w-[38%] fill-none stroke-white/75 [[data-theme=dark]_&]:stroke-[rgb(255_236_200/.75)]"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {s.icon === "tri" && <path d="M20 8 34 31H6Z" />}
          {s.icon === "plus" && <path d="M20 8v24M8 20h24" />}
          {s.icon === "arrow" && <path d="M7 20h25M23 11l9 9-9 9" />}
        </svg>
      )}
    </motion.div>
  );
}

// ponytail: everything here is sized off the width (62.5vw = 100vh on a 16:10 screen) so shapes and ropes line up on any screen
function Shapes() {
  const ref = useRef<HTMLElement>(null);
  const p = useP(ref, ["start end", "end start"]);
  const still = useReduce();
  return (
    <section ref={ref} data-shapes aria-hidden className={`relative h-[62.5vw] ${SHADE}`}>
      {SHAPES.map((s, i) => (
        <ShapeEl key={i} s={s} p={p} still={still} />
      ))}
    </section>
  );
}

/* ── The ropes: the l of "scale" and the p of "ship" keep going ──────
   Shapes copied from juanmora.co's own rope animation (ll-scroll.json:
   line1.svg and line2.svg): one straight drop, then one or two long swoops.
   Each vertex is [x, y, in-handle x, y, out-handle x, y] on a 1440-wide
   canvas, y measured from the top of the shapes. The rope is shifted
   sideways so it starts at its letter's stem. */

type V = [number, number, number, number, number, number];
const ROPES: { from: "l" | "p"; end: number; v: V[] }[] = [
  {
    from: "l",
    end: 0.76,
    v: [
      [1066, -42, 0, -88, 0, 171],
      [1277, 363, -123, -81, 124, 81],
      [1647, 126, 33, 268, 0, 0],
    ],
  },
  {
    from: "p",
    end: 0.98,
    v: [
      [767, 36, 0, -25.5, 0, 49.5],
      [636, 420, 119, -36, -94.5, 28.5],
      [491, 235, -32, 137.5, 17, -71.5],
      [409, 206, 37, -63.5, -54.5, 94],
      [232, 185, -18, 85, 0, 0],
    ],
  },
];

const ropePath = (x0: number, y0: number, v: V[], k: number, top: number) => {
  const dx = x0 - v[0][0] * k;
  const P = (x: number, y: number) =>
    `${(dx + x * k).toFixed(1)},${(top + y * k).toFixed(1)}`;
  let d = `M${x0.toFixed(1)},${y0.toFixed(1)} L${P(v[0][0], v[0][1])}`;
  for (let i = 1; i < v.length; i++) {
    const [ax, ay, , , aox, aoy] = v[i - 1],
      [bx, by, bix, biy] = v[i];
    d += ` C${P(ax + aox, ay + aoy)} ${P(bx + bix, by + biy)} ${P(bx, by)}`;
  }
  return d;
};

type Geo = {
  w: number;
  h: number;
  stem: number;
  ropes: { d: string; top: number }[];
};

function useRopes(wrap: RefObject<HTMLDivElement | null>) {
  const [geo, setGeo] = useState<Geo | null>(null);
  useEffect(() => {
    const el = wrap.current!;
    const ctx = document.createElement("canvas").getContext("2d")!;
    const measure = () => {
      const W = el.getBoundingClientRect();
      const sh = el.querySelector<HTMLElement>("[data-shapes]")!;
      const top = sh.offsetTop;
      let stem = 0;
      const ropes = ROPES.map((r) => {
        const g = el.querySelector<HTMLElement>(`[data-rope=${r.from}]`)!;
        const cs = getComputedStyle(g);
        ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const m = ctx.measureText(r.from);
        const b = g.getBoundingClientRect();
        const baseline = b.top - W.top + m.fontBoundingBoxAscent; // inline box top = baseline - font ascent
        const inkL = b.left - W.left - m.actualBoundingBoxLeft;
        if (r.from === "l")
          stem = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
        const x =
          r.from === "l" ? inkL + stem / 2 : inkL + (stem || m.width * 0.2) / 2;
        // start a little inside the letter, so no hairline seam shows where they meet
        const y =
          (r.from === "l" ? baseline : baseline + m.actualBoundingBoxDescent) -
          stem * 0.6;
        return { d: ropePath(x, y, r.v, W.width / 1440, top), top: y };
      });
      setGeo({ w: W.width, h: el.offsetHeight, stem, ropes });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts.ready.then(measure);
    return () => ro.disconnect();
  }, [wrap]);
  return geo;
}

function Rope({
  d,
  top,
  stem,
  i,
  p,
  end,
}: {
  d: string;
  top: number;
  stem: number;
  i: number;
  p: MotionValue<number>;
  end: number;
}) {
  const draw = useTransform(p, [0, 1], [0, end], { ease: easeInOut });
  // the l starts in its own accent and cools to paper; the p is paper already
  return (
    <>
      <defs>
        <linearGradient
          id={`rope${i}`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="0"
          y1={top}
          y2={top + 520}
        >
          <stop offset="0" stopColor={i ? "var(--paper)" : "var(--acc)"} />
          <stop offset="1" stopColor="var(--paper)" />
        </linearGradient>
      </defs>
      <motion.path
        d={d}
        style={{ pathLength: draw }}
        fill="none"
        stroke={`url(#rope${i})`}
        strokeWidth={stem}
        strokeLinecap="butt"
      />
    </>
  );
}

// Statement and shapes share one layer so the ropes can run from the words into the shapes.
export function Story() {
  const ref = useRef<HTMLDivElement>(null);
  const geo = useRopes(ref);
  const p = useP(ref, ["start start", "end end"]);
  return (
    <div ref={ref} className="relative overflow-x-clip">
      <Statement />
      <Shapes />
      {geo && (
        <svg
          aria-hidden
          width={geo.w}
          height={geo.h}
          className="pointer-events-none absolute inset-0 z-20 overflow-visible"
          style={{
            filter:
              "drop-shadow(0 .35vw .45vw color-mix(in srgb, var(--acc2) 30%, transparent))",
          }}
        >
          {geo.ropes.map((r, i) => (
            <Rope
              key={i}
              i={i}
              d={r.d}
              top={r.top}
              stem={geo.stem}
              p={p}
              end={ROPES[i].end}
            />
          ))}
        </svg>
      )}
    </div>
  );
}

/* ── Stack: two rivers of names, then where each one shipped ─────── */

// Brand marks (simple-icons, CC0) in their own colours. The black ones (Next.js, Three.js) follow the
// text colour; React's and Tailwind's pale cyans are deepened so they still read on paper. Lights off, the two
// cyans go back to their own brand hex and Prisma's near-black mark follows the text, like Next.js.
const LOGOS: Record<string, SimpleIcon> = {
  typescript: siTypescript, react: siReact, nextdotjs: siNextdotjs, tailwindcss: siTailwindcss,
  nodedotjs: siNodedotjs, nestjs: siNestjs, laravel: siLaravel, postgresql: siPostgresql,
  mongodb: siMongodb, prisma: siPrisma, threedotjs: siThreedotjs, leaflet: siLeaflet, claude: siClaude,
};
const TONE: Record<string, string> = { nextdotjs: "currentColor", threedotjs: "currentColor", react: "var(--react)", tailwindcss: "var(--tw)", prisma: "var(--prisma)" };
const TONES = "[--react:#087EA4] [--tw:#0891B2] [--prisma:#2D3748] [[data-theme=dark]_&]:[--react:#61DAFB] [[data-theme=dark]_&]:[--tw:#06B6D4] [[data-theme=dark]_&]:[--prisma:currentColor]";
function Logo({ icon, className }: { icon: string; className: string }) {
  const s = LOGOS[icon];
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`shrink-0 ${className}`}>
      <path style={{ fill: TONE[icon] ?? `#${s.hex}` }} d={s.path} />
    </svg>
  );
}

// Which projects use a tech, read from their own stack lists ("Next.js 15" counts as Next.js).
// A Next.js app is a React app, so Next.js counts for React too.
const SHIPPED = [...projects, ...otherWork];
const IMPLIES: Record<string, string[]> = { React: ["Next.js"] };
const usedIn = (t: Tech) =>
  SHIPPED.filter((w) => w.stack.some((s) => [t.label, ...(IMPLIES[t.label] ?? [])].includes(s.replace(/ \d+$/, ""))));
const iconId = (title: string) => title.toLowerCase().replace(" ", "-"); // "AI Admin" is ai-admin
const and = new Intl.ListFormat("en");

function River({ p, dir }: { p: MotionValue<number>; dir: 1 | -1 }) {
  // ponytail: 4% of the (doubled) line over the whole pass: about half the scroll speed at 1440, a fifth at 390.
  // % of a 9vw line, so wider screens drift a little faster; px from the pass length would even it out. Tune here.
  const x = useTransform(p, [0, 1], dir > 0 ? ["0%", "-4%"] : ["-4%", "0%"]);
  const reduce = useReduce();
  // the second line starts at the backend half, so the two lines never show the same names
  const half = dir > 0 ? toolkit : [...toolkit.slice(6), ...toolkit.slice(0, 6)];
  const items = [...half, ...half];
  return (
    <motion.p
      aria-hidden
      style={{ x: reduce ? (dir > 0 ? "0%" : "-4%") : x }}
      className="flex w-max items-center gap-[0.5em] whitespace-nowrap"
    >
      {items.map((t, i) => (
        <span key={i} className="flex items-center gap-[0.2em]">
          <Logo icon={t.icon} className="size-[.7em] -translate-y-[.02em]" />
          <span className={i % 2 ? "font-medium" : "font-light"}>{t.label}</span>
        </span>
      ))}
    </motion.p>
  );
}

function Row({ t }: { t: Tech }) {
  const used = usedIn(t);
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-[var(--ink)]/10 py-3">
      <Logo icon={t.icon} className="size-6" />
      <span className="text-[clamp(1.2rem,1.5vw,1.45rem)] font-semibold tracking-[-0.02em]">{t.label}</span>
      {used.length ? (
        <span className="ml-auto flex items-center gap-1.5">
          <span className="sr-only">, used in {and.format(used.map((w) => w.title))}</span>
          {used.map((w) =>
            projects.includes(w) ? (
              <span key={w.id} title={w.title} className="flex">
                <ProjectIcon id={iconId(w.title)} className="size-6" />
              </span>
            ) : (
              <span key={w.id} aria-hidden className="rounded-full bg-[var(--ink)]/6 px-2.5 py-0.5 text-[12px] font-medium text-[var(--ink)]/75">
                {w.title}
              </span>
            ),
          )}
        </span>
      ) : (
        t.tag && <span className={`ml-auto ${T.meta} text-[var(--ink)]/70`}>{t.tag}</span>
      )}
    </li>
  );
}

const GROUPS = [
  ["frontend", "Frontend"],
  ["backend", "Backend and data"],
  ["tools", "Tools and AI"],
] as const;

export function Stack() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useP(ref, ["start end", "end start"]);
  return (
    <section id="stack" aria-labelledby="stack-h" className={`overflow-hidden bg-[var(--paper)] text-[var(--ink)] ${TONES}`}>
      <div ref={ref} className="py-[10vh] text-[clamp(3rem,9vw,9.5rem)] leading-[1] tracking-[-0.04em]">
        <River p={p} dir={1} />
        <div className="text-[var(--mute)]">
          <River p={p} dir={-1} />
        </div>
      </div>
      {/* the readable home of the stack: one list, grouped, each tech tied to the projects that list it */}
      <div className="mx-5 border-t border-[var(--ink)]/12 pt-[8vh] pb-[14vh] md:mx-12">
        <h2 id="stack-h" className={label}>The stack</h2>
        <p className={`mt-4 ${T.lead}`}>What I build with, and where it shipped.</p>
        <p aria-hidden className={`mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 ${T.meta} text-[var(--ink)]/70`}>
          {projects.map((w) => (
            <span key={w.id} className="inline-flex items-center gap-2">
              <ProjectIcon id={iconId(w.title)} className="size-5" />
              {w.title}
            </span>
          ))}
          <span className="text-[1.4rem] leading-none text-[var(--amber)]" style={{ fontFamily: "var(--font-hand)" }}>
            the four chapters above
          </span>
        </p>
        <div className="mt-[6vh] grid gap-x-12 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
          {GROUPS.map(([g, name]) => (
            <div key={g} className={`min-w-0 ${g === "backend" ? "md:row-span-2 xl:row-span-1" : ""}`}>
              <h3 className={`border-t-2 border-[var(--acc)] pt-3 ${label}`}>{name}</h3>
              <ul>
                {toolkit
                  .filter((t) => t.group === g)
                  .map((t) => (
                    <Row key={t.label} t={t} />
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── About: one photo three ways, the headline passes behind me ───── */

const REASONS = [
  "I own the whole thing: the schema, the API and the pixels.",
  "I ship fast with AI agents, and I don't ship junk.",
  "I learn your domain before I build for it.",
  "What I build is used by 5,000+ real people today.",
  "Fluent English, IELTS 7.0 certified: clear updates, nothing lost between us.",
];

function Reason({
  p,
  i,
  children,
}: {
  p: MotionValue<number>;
  i: number;
  children: string;
}) {
  // .065 apart: about 80px of scroll per reason on a phone, the last one lands at .74
  const a = 0.44 + i * 0.065;
  const opacity = useTransform(p, [a, a + 0.04], [0, 1]);
  const y = useTransform(p, [a, a + 0.04], [18, 0]);
  return (
    <motion.li
      style={{ opacity, y }}
      className="flex gap-4 border-b border-[var(--acc)]/20 py-3 md:py-4"
    >
      <span className="text-[var(--acc)]">✓</span>
      {children}
    </motion.li>
  );
}

export function About() {
  const ref = useRef<HTMLElement>(null);
  const near = useNear(ref);
  const reduce = useReduce();
  // too short for the pin (200% zoom, landscape phone): no pin, the end state in plain flow
  const short = useMedia(SHORT);
  const live = useP(ref, ["start start", "end end"]);
  const done = useMotionValue(1);
  const p = short ? done : live;
  // 250vh: 1.5 screens of pin; the column holds its end state from .74
  const l1 = useTransform(p, [0, 0.12], ["-45vw", "0vw"]);
  const l2 = useTransform(p, [0, 0.12], ["45vw", "0vw"]);
  const bigO = useTransform(p, [0.2, 0.28], [1, 0]);
  const bigBlur = useTransform(p, [0.2, 0.28], ["blur(0px)", "blur(18px)"]);
  const saveO = useTransform(p, [0.14, 0.2, 0.26, 0.32], [0, 1, 1, 0]); // leaves with the headline, never alone
  const lit = useTransform(p, [0.3, 0.55], [0, 1]);
  const colO = useTransform(p, [0.36, 0.42], [0, 1]);
  const colY = useTransform(p, [0.36, 0.42], [40, 0]);
  const colPE = useTransform(colO, (v) => (v < 0.02 ? "none" : "auto"));
  const zoom = useTransform(p, [0, 1], [1.12, 1]);

  // the résumé link stays in the tab order: focusing it before the column is out jumps to the pin's end
  const reveal = () => {
    const el = ref.current!;
    if (short || live.get() > 0.95) return;
    const y = el.getBoundingClientRect().top + scrollY + el.offsetHeight - innerHeight;
    const lenis = (window as { __lenis?: Lenis }).__lenis;
    if (lenis) lenis.scrollTo(y, { immediate: true });
    else scrollTo({ top: y, behavior: "instant" });
  };

  return (
    <section
      ref={ref}
      id="about"
      data-dark
      className={`relative bg-[var(--night)] text-[var(--acc)] ${short ? "" : "h-[250vh]"}`}
    >
      <div className={short ? "relative overflow-hidden" : "sticky top-0 h-[100svh] overflow-hidden"}>
        <motion.div style={{ scale: zoom }} className="absolute inset-0">
          <div
            className="absolute inset-0 bg-cover bg-[64%_center] md:bg-center"
            style={photo(near, "/me/about-dark.webp", ROOM)}
          />
          <motion.div
            style={{ opacity: lit, ...photo(near, "/me/about-lit.webp", ROOM_LIT) }}
            className="absolute inset-0 bg-cover bg-[64%_center] md:bg-center"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.35),transparent_55%)]" />
          <motion.h2
            style={{ opacity: bigO, filter: reduce ? "none" : bigBlur }}
            className="absolute inset-x-0 top-[24%] text-[clamp(4rem,13.5vw,15rem)] leading-[0.88] font-medium tracking-[-0.05em] whitespace-nowrap"
          >
            <motion.span style={{ x: reduce ? 0 : l1 }} className="block pl-[4vw]">
              Good code
            </motion.span>
            <motion.span style={{ x: reduce ? 0 : l2 }} className="block pl-[24vw]">
              takes time
            </motion.span>
          </motion.h2>
          <div
            className="absolute inset-0 bg-cover bg-[64%_center] md:bg-center"
            style={photo(near, "/me/about-cutout.webp")}
          />
          <div className="absolute inset-0 bg-[var(--acc)] opacity-30 mix-blend-soft-light" />
        </motion.div>

        <motion.p
          style={{ opacity: saveO }}
          className="absolute inset-x-0 top-[66%] text-center text-[clamp(1.4rem,2.4vw,2.4rem)] font-medium tracking-[-0.02em]"
        >
          and working with me saves it
        </motion.p>

        <motion.div
          style={{ opacity: colO }}
          className={`absolute inset-0 bg-black/55 ${short ? "" : "md:hidden"}`}
        />
        <motion.div
          style={{ opacity: colO, y: reduce ? 0 : colY, pointerEvents: colPE }}
          className={short ? "relative max-w-[620px] px-5 py-16 md:px-12" : "absolute top-[9%] left-5 max-w-[620px] pr-5 md:top-[14%] md:left-12"}
        >
          {/* the column fades in with the scroll; screen readers get it whole, at any scroll position */}
          <div className="sr-only">
            <p>Teams work with me because of my</p>
            <h2>speed and ownership</h2>
            <ul>
              {REASONS.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <div aria-hidden>
            <p className="text-[clamp(1.1rem,1.6vw,1.5rem)] font-medium">
              Teams work with me because of my
            </p>
            <p className="mt-2 text-[clamp(3rem,6.2vw,6.6rem)] leading-[0.92] font-medium tracking-[-0.045em]">
              speed +<br />
              ownership
            </p>
            <ul className="mt-5 border-t md:mt-8 border-[var(--acc)]/20 text-[clamp(1rem,1.25vw,1.15rem)] leading-snug font-medium text-[var(--acc)]">
              {REASONS.map((r, i) => (
                <Reason key={i} p={p} i={i}>
                  {r}
                </Reason>
              ))}
            </ul>
          </div>
          <a
            href={profile.cv}
            onFocus={reveal}
            className="mt-5 inline-flex md:mt-8 items-center gap-3 rounded-full bg-[var(--acc)]/15 py-1.5 pr-1.5 pl-5 text-[14px] font-medium backdrop-blur-md"
          >
            Read my résumé
            <span aria-hidden className="grid size-8 place-items-center rounded-full bg-[var(--acc)] text-[var(--night)]">
              →
            </span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}

/* ── The ask ──────────────────────────────────────────────────────── */

export function Contact() {
  return (
    <section
      id="contact"
      // lights off: the saffron wall goes dark and the card becomes the lamp. Its type is ink mixed with saffron,
      // so it turns warm cream by itself.
      className="bg-[var(--acc)] px-3 py-16 md:px-10 md:py-24 [[data-theme=dark]_&]:bg-[var(--paper)]"
    >
      <a
        href={`mailto:${profile.email}`}
        aria-label="Let's build something people actually use. Email me."
        className="group block rounded-[clamp(28px,3vw,48px)] border border-black/10 p-7 shadow-[inset_0_0_120px_rgba(255,255,255,.35)] md:p-14 [[data-theme=dark]_&]:border-[var(--acc)]/25 [[data-theme=dark]_&]:bg-[var(--sheet)] [[data-theme=dark]_&]:bg-[radial-gradient(90%_130%_at_0%_0%,rgb(255_200_97/.12),transparent_60%)] [[data-theme=dark]_&]:shadow-[inset_0_0_120px_rgb(255_200_97/.14),0_40px_80px_-40px_rgb(0_0_0/.8)]"
      >
        <h2 className="text-[clamp(2.6rem,5.8vw,6.4rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-[color-mix(in_srgb,var(--ink)_70%,var(--acc))]">
          Let&apos;s build
          <br />
          something people
          <br />
          actually use
        </h2>
        <p className="mt-4 text-[15px] font-medium text-[color-mix(in_srgb,var(--ink)_85%,var(--acc))]">
          From solo MVPs to platforms with thousands of users. In fluent English
          (IELTS 7.0) or Uzbek.
        </p>
        <div className="mt-14 flex items-center justify-between border-t border-black/10 pt-8 [[data-theme=dark]_&]:border-[var(--acc)]/20 text-[color-mix(in_srgb,var(--ink)_70%,var(--acc))]">
          <svg
            viewBox="0 0 48 32"
            className="w-12 fill-none stroke-current transition-transform duration-500 group-hover:translate-x-4"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 16h42M30 3l14 13-14 13" />
          </svg>
          <span className="text-[clamp(2.6rem,6vw,6.6rem)] leading-none font-semibold tracking-[-0.045em]">
            Let&apos;s talk
          </span>
        </div>
      </a>
    </section>
  );
}

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const near = useNear(ref);
  const reduce = useReduce();
  const p = useP(ref, ["start end", "end end"]);
  const y = useTransform(p, [0, 1], ["-25%", "0%"]);
  return (
    <footer
      ref={ref}
      data-dark
      className="relative h-[100svh] min-h-[560px] overflow-hidden bg-[var(--night)] text-[var(--acc)]"
    >
      <motion.div
        style={{ y: reduce ? 0 : y, ...photo(near, "/me/footer.webp", ROOM) }}
        className="absolute inset-0 bg-cover bg-center"
      />
      <div className="absolute inset-0 bg-[var(--acc)] opacity-30 mix-blend-soft-light" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(0,0,0,.6))]" />
      <div className="absolute top-[34%] right-5 text-right text-[13px] leading-[1.9] font-medium isolate [text-shadow:0_0_2px_rgb(23_19_17/.9),0_1px_14px_rgb(23_19_17/.85)] before:absolute before:-inset-x-12 before:-inset-y-10 before:-z-10 before:bg-[radial-gradient(closest-side,rgb(23_19_17/.72)_50%,transparent)] md:right-12 md:[text-shadow:none] md:before:hidden">
        {/* on phones the list sits on the light shirt: a soft night scrim keeps it readable */}
        <p className="mb-3 opacity-70">Website made using:</p>
        {[
          "Next.js",
          "Framer Motion",
          "Tailwind CSS",
          "Canvas 2D",
          "Claude Code",
        ].map((t) => (
          <p key={t}>{t}</p>
        ))}
      </div>
      <div className="absolute inset-x-4 bottom-5 md:inset-x-10 md:bottom-7">
        <p className="text-[clamp(3.6rem,15vw,17rem)] leading-[0.84] font-medium tracking-[-0.05em]">
          Sunnatillo
        </p>
        <p className="text-right text-[clamp(3.6rem,15vw,17rem)] leading-[0.84] font-medium tracking-[-0.05em]">
          Ruzmetov
        </p>
        <div className="mt-3 flex flex-wrap justify-between gap-3 text-[clamp(.9rem,1.3vw,1.3rem)] font-medium">
          <span>
            Full-stack Software Engineer{" "}
            <span className="opacity-60">2026</span>
          </span>
          <span className="flex gap-5">
            {profile.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                {...(s.href.startsWith("https://") && { target: "_blank", rel: "noreferrer" })}
                className="-my-3 inline-flex items-center gap-1.5 py-3 hover:opacity-70"
              >
                {s.label === "GitHub" && <Brand name="github" className="size-[1.1em]" />}
                {s.label}
              </a>
            ))}
            <span className="opacity-60">{profile.location}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
