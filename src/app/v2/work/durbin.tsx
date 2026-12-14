"use client";

// Chapter 04: Durbin, "from the inside". The one chapter about people. His prints laid on a
// dark ground with notes written next to them and arrows drawn in as you scroll, ending on
// the team photo. Then, on paper: the platform drawn as one slab, the two systems he owned,
// what he had to learn first, and the migration under it all.
import Image from "next/image";
import { Fragment, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { MotionConfig, motion, useInView, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import { projects, selected } from "@/lib/content";
import { EASE, Fill, GRAIN, NextLink, Opener, Out, PAPER_SHADOW, ProjectIcon, Sheet, T, Visit, enter, label, useP, useReduce, type ChapterMeta } from "../kit";
import { Facts } from "./facts";

const P = projects[3];
const DUR = selected.durbin;
const PH = DUR.photos;
const HAND = { fontFamily: "var(--font-hand)" };

export const META: ChapterMeta = {
  n: 4,
  id: "durbin",
  name: P.title,
  kicker: [
    P.role,
    P.team,
    P.when,
    <a key="l" href={DUR.href} target="_blank" rel="noreferrer" aria-label="Visit durbin.uz, opens in a new tab" className="text-[var(--ink)] underline decoration-[var(--acc)] decoration-2 underline-offset-4">
      {new URL(DUR.href).host} <Out />
    </a>,
  ].filter(Boolean),
};

// Scroll progress that is simply "done" when motion is reduced: words settled, arrows drawn.
function useRP(ref: RefObject<HTMLElement | null>, offset: Parameters<typeof useP>[1]) {
  const p = useP(ref, offset);
  const done = useMotionValue(1);
  return useReduce() ? done : p;
}

function useSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState<[number, number] | null>(null);
  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setSize([el.offsetWidth, el.offsetHeight]));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/* ── The annotated prints ──────────────────────────────────────────── */

// Points are % of the photo (not the mat), so an arrow can leave the print and come back in.
export type Pt = [number, number];
type Side = "above" | "aboveL" | "aboveR" | "below" | "belowL" | "belowR" | "left" | "right";
type Note = {
  s: Pt; // where the note sits and the arrow starts
  c: [Pt, Pt, Pt]; // the arrow: two control points, then the tip
  side: Side; // which side of `s` the writing goes
  lines: ReactNode[];
  r?: number; // tilt, degrees
  big?: boolean;
};
export type PrintDef = {
  ph: { src: string; w: number; h: number };
  alt: string;
  cap: string;
  capR?: boolean; // caption on the right of the mat, away from an arrow crossing it
  tilt: number;
  drift: number; // vh, the print floats this much either way while it passes
  tape?: boolean;
  sizes: string;
  notes: { m: Note; d?: Note }[]; // m everywhere, d replaces it from md up
};

const PLACE: Record<Side, string> = {
  above: "translate(-50%,calc(-100% - 6px))",
  aboveL: "translate(-14px,calc(-100% - 6px))",
  aboveR: "translate(calc(-100% + 14px),calc(-100% - 6px))",
  below: "translate(-50%,6px)",
  belowL: "translate(-14px,6px)",
  belowR: "translate(calc(-100% + 14px),6px)",
  left: "translate(calc(-100% - 10px),-50%)",
  right: "translate(10px,-50%)",
};
const ALIGN: Record<Side, string> = { above: "text-center", aboveL: "text-left", aboveR: "text-right", below: "text-center", belowL: "text-left", belowR: "text-right", left: "text-right", right: "text-left" };

const aside = (t: string) => (
  <span key={t} className="text-[0.8em] font-medium text-[var(--acc)]/80">
    {t}
  </span>
);

const LAND = "(min-width:768px) 380px, 86vw";
const PORT = "(min-width:768px) 330px, 72vw";
const me = PH.team.me as Pt;
const ceo = PH.team.ceo as Pt;

const DESK_SIDE: PrintDef = {
  ph: PH.deskSide,
  alt: "Me at my desk at Durbin, seen from the side: a laptop full of code, a red mug and a world map mousepad.",
  cap: "My desk at Durbin.",
  tilt: -1.8,
  drift: 1,
  sizes: LAND,
  notes: [{ m: { s: [70, -12], c: [[73, 8], [88, 24], [92, 58]], side: "above", lines: ["the red mug.", "present for every", "serious commit"], r: -3 } }],
};
const DESK_POV: PrintDef = {
  ph: PH.deskPov,
  alt: "My hands on the keyboard, a laptop and an external monitor full of code, and the same red mug.",
  cap: "Two screens, one payroll module.",
  tilt: 1.4,
  drift: -1,
  tape: true,
  sizes: LAND,
  notes: [{ m: { s: [86, 112], c: [[88, 92], [72, 70], [61, 52]], side: "below", lines: ["same mug.", "told you."], r: 2 } }],
};
const LOBBY: PrintDef = {
  ph: PH.lobby,
  alt: "My laptop open on my lap in a bright lobby, a phone in my other hand.",
  cap: "Even the lobby was an office.",
  tilt: -1.2,
  drift: 1.5,
  sizes: PORT,
  notes: [
    {
      m: { s: [84, 109], c: [[88, 96], [84, 80], [79, 63]], side: "below", lines: ["multitasking,", "allegedly"], r: -2 },
      d: { s: [114, 44], c: [[103, 37], [90, 44], [80, 56]], side: "right", lines: ["multitasking,", "allegedly"], r: -3 },
    },
  ],
};
const SELFIE: PrintDef = {
  ph: PH.selfie,
  alt: "A selfie on a city street, a colleague in sunglasses half in the frame.",
  cap: "Out of the office, briefly.",
  capR: true,
  tilt: 2,
  drift: -1.5,
  sizes: PORT,
  notes: [{ m: { s: [14, 110], c: [[-12, 104], [-17, 68], [3, 57]], side: "below", lines: ["a colleague,", "mid-escape from the frame"], r: 2 } }],
};
const LOGIN: PrintDef = {
  ph: PH.login,
  alt: "A MacBook on my lap showing Durbin's own login screen.",
  cap: "Logging in to what we built.",
  tilt: -1.5,
  drift: 1,
  tape: true,
  sizes: PORT,
  notes: [
    {
      m: { s: [86, 109], c: [[92, 88], [81, 64], [65, 50]], side: "below", lines: ["checking it still works.", "it does."], r: -2 },
      d: { s: [113, 34], c: [[103, 26], [80, 30], [64, 41]], side: "right", lines: ["checking it still works.", "it does."], r: -3 },
    },
  ],
};
const TEAM: PrintDef = {
  ph: PH.team,
  alt: "The Durbin team in the meeting room. I'm standing at the back on the far left, next to a colleague I loved debating with and my best friend in the hoodie. Seated: the team comedian, our CEO in the centre and our PM on the right.",
  cap: "The Durbin team.",
  tilt: 0.6,
  drift: 0.75,
  tape: true,
  sizes: "(min-width:768px) 680px, 92vw",
  notes: [
    {
      m: { s: [5, -6], c: [[12, 6], [21, 17], [me[0] - 4, me[1] - 3]], side: "aboveL", lines: ["me, back when", "I was bald", aside("(jk, buzz cut)")], r: -2, big: true },
      d: { s: [-5, 21], c: [[5, 12], [17, 19], [me[0] - 5, me[1] - 2]], side: "left", lines: ["me, back when", "I was bald", aside("(jk, buzz cut)")], r: -3, big: true },
    },
    {
      m: { s: [ceo[0] + 8, 113], c: [[ceo[0] + 15, 101], [ceo[0] + 6, 86], [ceo[0] + 1, ceo[1] + 17]], side: "below", lines: ["our CEO.", "front and centre,", "as it should be"], r: -1.5, big: true },
      d: { s: [ceo[0] + 8, 113], c: [[ceo[0] + 15, 101], [ceo[0] + 6, 86], [ceo[0] + 1, ceo[1] + 17]], side: "below", lines: ["our CEO.", "front and centre, as it should be"], r: -1.5, big: true },
    },
    // ponytail: face points measured by eye on team.jpg; move them with the photo if it is ever re-cropped
    {
      // back row, middle
      m: { s: [50, -48], c: [[49, -26], [52, 4], [50, 23]], side: "above", lines: ["we argued about everything.", aside("still my favourite arguments.")], r: 1.5 },
      d: { s: [105, 3], c: [[95, 0], [66, 4], [54, 21]], side: "right", lines: ["we argued", "about everything.", aside("still my favourite"), aside("arguments.")], r: 1.5 },
    },
    {
      // back row, hoodie
      m: { s: [95, -6], c: [[92, 6], [80, 15], [72, 26]], side: "aboveR", lines: ["my best friend.", "why I never", "burned out", aside("we talked so much,"), aside("the team nearly did")], r: 2 },
      d: { s: [105, 37], c: [[96, 40], [82, 36], [72, 30]], side: "right", lines: ["my best friend.", "the reason I", "never burned out.", aside("we talked so much,"), aside("the team nearly did")], r: 2 },
    },
    {
      // seated, right
      m: { s: [96, 146], c: [[99, 122], [97, 80], [87, 60]], side: "belowR", lines: ["our PM.", "in charge of", "the playlist", aside("it grew on me. mostly.")], r: -2 },
      d: { s: [105, 72], c: [[97, 78], [90, 72], [86, 58]], side: "right", lines: ["our PM.", "in charge of", "the office playlist.", aside("it grew on me. mostly.")], r: -2 },
    },
    {
      // seated, left
      m: { s: [4, 146], c: [[-2, 124], [0, 84], [15, 62]], side: "belowL", lines: ["the team comedian.", "our standups were", "actual stand-up"], r: 2 },
      d: { s: [-5, 66], c: [[3, 73], [11, 70], [16, 61]], side: "left", lines: ["the team comedian.", "our standups were", "actual stand-up"], r: -2 },
    },
  ],
};

const f = ([x, y]: Pt, w: number, h: number) => `${((x * w) / 100).toFixed(1)},${((y * h) / 100).toFixed(1)}`;

// A pen arrow: the stroke draws first, then an open head, one barb a touch longer like a real hand.
function Arrow({ n, size, p, className }: { n: Note; size: [number, number]; p: MotionValue<number>; className: string }) {
  const [w, h] = size;
  const shaft = useTransform(p, [0.22, 0.62], [0, 1]);
  const tip = useTransform(p, [0.6, 0.7], [0, 1]);
  const shown = useTransform(shaft, (v) => (v > 0.002 ? 1 : 0));
  const tipShown = useTransform(tip, (v) => (v > 0.002 ? 1 : 0));
  const [c2, e] = [n.c[1], n.c[2]].map(([x, y]) => [(x * w) / 100, (y * h) / 100]);
  const a = Math.atan2(e[1] - c2[1], e[0] - c2[0]);
  const barb = (da: number, len: number) => `${(e[0] - len * Math.cos(a + da)).toFixed(1)},${(e[1] - len * Math.sin(a + da)).toFixed(1)}`;
  const stroke = { fill: "none", stroke: "var(--acc)", strokeWidth: n.big ? 2.8 : 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg aria-hidden width={w} height={h} className={`pointer-events-none absolute inset-0 overflow-visible [filter:drop-shadow(0_1px_1.5px_rgb(0_0_0/.5))] ${className}`}>
      <motion.path d={`M${f(n.s, w, h)} C${f(n.c[0], w, h)} ${f(n.c[1], w, h)} ${f(n.c[2], w, h)}`} style={{ pathLength: shaft, opacity: shown }} {...stroke} />
      <motion.path d={`M${barb(0.5, 14)} L${e[0].toFixed(1)},${e[1].toFixed(1)} L${barb(-0.42, 11)}`} style={{ pathLength: tip, opacity: tipShown }} {...stroke} />
    </svg>
  );
}

// The handwriting: it wipes in left to right, like it's being written.
function Writing({ n, p, className }: { n: Note; p: MotionValue<number>; className: string }) {
  const clip = useTransform(p, [0.08, 0.3], ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"]);
  return (
    <div
      className={`pointer-events-none absolute z-10 whitespace-nowrap ${ALIGN[n.side]} ${className}`}
      style={{ left: `${n.s[0]}%`, top: `${n.s[1]}%`, transform: `${PLACE[n.side]} rotate(${n.r ?? 0}deg)` }}
    >
      <motion.p style={{ ...HAND, clipPath: clip }} className={`px-1 py-0.5 leading-[1.02] font-bold text-[var(--acc)] ${n.big ? "text-[clamp(1.5rem,2.2vw,2.3rem)]" : "text-[clamp(1.3rem,1.75vw,1.8rem)]"}`}>
        {n.lines.map((l, i) => (
          <Fragment key={i}>
            {i > 0 && <br />}
            {l}
          </Fragment>
        ))}
      </motion.p>
    </div>
  );
}

export function Print({ d, className = "" }: { d: PrintDef; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const size = useSize(box);
  const reduce = useReduce();
  const p = useRP(ref, ["start 0.85", "center 0.5"]);
  const pass = useP(ref, ["start end", "end start"]);
  const y = useTransform(pass, [0, 1], [`${d.drift}vh`, `${-d.drift}vh`]);
  const notes = d.notes.flatMap(({ m, d: wide }) =>
    wide
      ? [
          { n: m, cls: "md:hidden" },
          { n: wide, cls: "hidden md:block" },
        ]
      : [{ n: m, cls: "" }],
  );
  return (
    <motion.div ref={ref} style={{ y: reduce ? 0 : y }} className={`relative ${className}`}>
      <motion.figure
        {...enter}
        style={{ rotate: d.tilt }}
        className="relative rounded-[6px] bg-[var(--sheet)] p-[clamp(6px,0.6vw,10px)] pb-[clamp(30px,2.5vw,40px)] shadow-[0_40px_80px_-30px_rgb(0_0_0/.7)]"
      >
        {d.tape && (
          <span
            aria-hidden
            className="absolute -top-3 left-1/2 z-20 h-6 w-[max(64px,22%)] -translate-x-1/2 rotate-[-3deg] bg-[color-mix(in_srgb,var(--acc)_42%,transparent)] mix-blend-screen"
          />
        )}
        <div ref={box} className="relative" style={{ aspectRatio: `${d.ph.w} / ${d.ph.h}` }}>
          <div className="absolute inset-0 overflow-hidden rounded-[3px] bg-[var(--night)]">
            <Image src={d.ph.src} alt={d.alt} fill sizes={d.sizes} className="object-cover" />
            <div aria-hidden className="absolute inset-0 opacity-25 mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
            <div aria-hidden className="absolute inset-0 bg-[var(--acc)] opacity-20 mix-blend-soft-light" />
          </div>
          {notes.map(({ n, cls }, i) => (
            <Fragment key={i}>
              {size && <Arrow n={n} size={size} p={p} className={cls} />}
              <Writing n={n} p={p} className={cls} />
            </Fragment>
          ))}
        </div>
        <figcaption className={`absolute inset-x-[clamp(8px,0.8vw,12px)] bottom-[clamp(8px,0.75vw,12px)] text-[12px] leading-none font-medium text-[var(--ink)]/80 ${d.capR ? "text-right" : ""}`}>
          {d.cap}
        </figcaption>
      </motion.figure>
    </motion.div>
  );
}

function PhotoStory() {
  const intro = useRef<HTMLDivElement>(null);
  const ip = useRP(intro, ["start 0.8", "start 0.25"]);
  const finale = useRef<HTMLHeadingElement>(null);
  const fp = useRP(finale, ["start 0.85", "start 0.35"]);
  // lights off the sheet is night too, so the room sinks a step deeper (desk) to keep its edge
  return (
    <div data-dark className="relative mx-2 overflow-x-clip rounded-[clamp(20px,2.4vw,36px)] bg-[var(--night)] text-white md:mx-3 [[data-theme=dark]_&]:bg-[var(--desk)]">
      {/* the room: one lamp in the top right, film grain over everything */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        <div className="absolute inset-0 bg-[radial-gradient(min(1000px,140vw)_560px_at_88%_0%,color-mix(in_srgb,var(--acc2)_26%,transparent),transparent_70%)]" />
        <div className="absolute inset-0 opacity-[.08] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
      </div>

      <div className="relative mx-auto max-w-[1320px] px-5 pt-[8vh] pb-[12vh] md:px-12 md:pb-[18vh]">
        <div ref={intro}>
          <p className={`${T.label} text-white/55`}>Durbin, from the inside</p>
          <h3 className={`mt-5 ${T.headline} text-white/45`}>
            <Fill p={ip} at={[0.05, 0.4]}>
              Six months of it,
            </Fill>
            <br />
            <Fill p={ip} at={[0.25, 0.6]}>
              in a few photos.
            </Fill>
          </h3>
          <motion.p {...enter} style={HAND} className="mt-6 rotate-[-2deg] text-[clamp(1.5rem,2.2vw,2.2rem)] leading-none font-bold text-[var(--acc)] md:ml-[34%]">
            notes by the guy in most of them
          </motion.p>
        </div>

        {/* the desk, twice */}
        <div className="mt-32 md:mt-[max(11vh,8.5rem)] md:flex md:items-start md:justify-between md:px-[6%]">
          <Print d={DESK_SIDE} className="w-[86%] md:w-[clamp(290px,28vw,390px)]" />
          <Print d={DESK_POV} className="mt-[8vh] ml-auto w-[86%] md:mt-[12vh] md:ml-0 md:w-[clamp(290px,28vw,390px)]" />
        </div>

        {/* the laptop goes everywhere */}
        <div className="mt-28 md:mt-[10vh] md:flex md:items-start md:justify-between md:px-[12%]">
          <Print d={LOBBY} className="w-[72%] md:w-[clamp(240px,23vw,330px)]" />
          <Print d={SELFIE} className="mt-28 ml-auto w-[72%] md:mt-[17vh] md:ml-0 md:w-[clamp(240px,23vw,330px)]" />
        </div>

        <Print d={LOGIN} className="mt-28 w-[72%] md:mt-[13vh] md:ml-[22%] md:w-[clamp(240px,23vw,330px)]" />

        {/* the finale: the people */}
        <h3 ref={finale} className={`mt-[9vh] md:mt-[11vh] ${T.headline} text-white/45 md:ml-[8%]`}>
          <Fill p={fp} at={[0.05, 0.45]}>
            And the people
          </Fill>
          <br />
          <Fill p={fp} at={[0.25, 0.65]}>
            I built it with.
          </Fill>
        </h3>
        <Print d={TEAM} className="mt-[56vw] mb-[46vw] w-full md:mt-[8vh] md:mb-0 md:ml-[28%] md:w-[min(50vw,680px)]" />
      </div>
    </div>
  );
}

/* ── The platform: four systems in one slab, two of them mine ──────── */

const SYSTEMS: { name: string; mine: boolean; items: string[] }[] = [
  { name: "CRM", mine: true, items: ["Leads", "Lead statistics"] },
  { name: "HR", mine: true, items: ["Attendance", "Payroll for teachers and staff", "Employee management"] },
  { name: "Finance", mine: false, items: [] },
  { name: "Marketing", mine: false, items: [] },
];

// HRHub's rubber-stamp ink, the same family and size: the chapter's only stamp. A step darker (lighter, lights off): it sits on HR's saffron fill.
const STAMP = "color-mix(in srgb,var(--acc2) 48%,var(--ink))";
// small saffron type on the slab (Mine, AI layer): darkened to 4.5:1. Literal: Tailwind reads it.
const MINE_INK = "text-[color-mix(in_oklab,var(--acc2)_55%,var(--ink))]";

function Check({ on, t }: { on: boolean; t: object }) {
  return (
    <span aria-hidden className="relative mt-px size-5 shrink-0 rounded-full border border-[var(--ink)]/25">
      <motion.svg initial={{ scale: 0 }} animate={on ? { scale: 1 } : undefined} transition={t} viewBox="0 0 28 28" className="absolute -inset-px rounded-full bg-[var(--acc)]">
        <path d="M8.5 14.5l3.6 3.6 7.4-7.6" fill="none" stroke="var(--night)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </motion.svg>
    </span>
  );
}

function Platform() {
  const head = useRef<HTMLDivElement>(null);
  const p = useRP(head, ["start 0.85", "end 0.55"]);
  const base = useRef<HTMLDivElement>(null);
  const reduce = useReduce();
  // the slab is drawn from the start. One clock, once half the foundation is up (the whole slab is in view on desktop,
  // HR's list on a phone), marks it: the strike, the ticks, the note, the stamp
  const on = useInView(base, { once: true, amount: 0.5 }) || reduce;
  const t = (delay: number, duration = 0.6) => (reduce ? { duration: 0 } : { duration, ease: EASE, delay });
  // round caps leave a dot at pathLength 0, so the pen strokes fade in as they draw
  const pen = (delay: number, duration: number) => ({ initial: { pathLength: 0, opacity: 0 }, animate: on ? { pathLength: 1, opacity: 1 } : undefined, transition: t(delay, duration) });
  const body = "text-[14px] leading-snug text-[var(--ink)]/80 md:text-[15px]";
  return (
    <section aria-labelledby="durbin-owned" className="px-5 pt-[12vh] md:px-12">
      <div ref={head}>
        <p className={label}>What I owned</p>
        <h3 id="durbin-owned" className={`mt-5 ${T.headline} text-[var(--mute)]`}>
          <Fill p={p} at={[0, 0.3]}>
            Four systems
          </Fill>{" "}
          <Fill p={p} at={[0.08, 0.38]}>
            in one.
          </Fill>
          <br />
          <Fill p={p} at={[0.15, 0.45]}>
            Two were mine.
          </Fill>
        </h3>
      </div>

      {/* the platform, drawn as one slab: name plate, AI layer, the four modules, the foundation under them */}
      <div className={`mt-[6vh] rounded-[clamp(16px,1.8vw,26px)] bg-[var(--sheet)] p-2.5 md:p-4 ${PAPER_SHADOW}`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1.5 pt-1 pb-3 md:px-2 md:pb-4">
          <ProjectIcon id="durbin" className="size-7" />
          <span className="text-[17px] font-semibold tracking-[-0.02em]">Durbin</span>
          <span className={`${T.meta} text-[var(--ink)]/70 md:ml-auto`}>I also shaped much of the platform&apos;s design.</span>
        </div>

        <p className={`rounded-[10px] border border-dashed border-[color-mix(in_srgb,var(--acc2)_70%,transparent)] bg-[var(--acc)]/10 py-2 text-center ${T.label} ${MINE_INK}`}>AI layer</p>

        {/* under lg: CRM and the team's two stack on the left, HR runs down the right */}
        <ul className="mt-2 grid grid-cols-[.9fr_1.1fr] gap-2 lg:grid-cols-[1fr_1.5fr_1fr_1fr]">
          {SYSTEMS.map((s) => (
            <li
              key={s.name}
              className={`relative flex flex-col rounded-[10px] p-3 md:p-5 ${s.name === "HR" ? "row-span-3 lg:row-span-1" : ""} ${
                s.mine ? "bg-[var(--acc)]/25 [[data-theme=dark]_&]:bg-[color-mix(in_srgb,var(--acc)_22%,var(--sheet))]" : "border border-dashed border-[var(--ink)]/20 lg:self-start"
              }`}
            >
              <p className={`w-fit text-[clamp(1.4rem,2.6vw,2.6rem)] leading-[.9] font-semibold tracking-[-0.05em] ${s.mine ? "" : "text-[var(--ink)]/70"}`}>{s.name}</p>
              {/* lg: top right of HR. Under lg it closes the box, so HR's "Mine" lines up with CRM's */}
              {s.name === "HR" && (
                <motion.span
                  initial={{ opacity: 0, scale: 1.4 }}
                  animate={on ? { opacity: 1, scale: 1 } : undefined}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 18, delay: 2.2 }}
                  style={{ rotate: -8, color: STAMP, borderColor: STAMP }}
                  className="order-last mt-5 mr-1 self-end rounded-[4px] border-2 px-2.5 py-1 text-center text-[11px] leading-tight font-bold tracking-[0.12em] uppercase mix-blend-multiply lg:absolute lg:top-5 lg:right-5 lg:m-0 [[data-theme=dark]_&]:mix-blend-normal"
                >
                  The one that
                  <br />
                  stood out
                </motion.span>
              )}
              <p className={`mt-2.5 flex w-fit items-center gap-2 ${T.label} ${s.mine ? MINE_INK : "text-[var(--ink)]/70"}`}>
                {s.mine && <i aria-hidden className="size-1.5 rounded-full bg-[var(--acc2)]" />}
                {s.mine ? "Mine" : "The team's"}
              </p>
              {s.name === "CRM" && (
                <ul className={`mt-4 space-y-1.5 ${body}`}>
                  {s.items.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              )}
              {s.name === "HR" && (
                // the three things he had to learn before writing any of it: ticked off, then the note says so
                <div className="mt-4 flex flex-wrap items-end gap-x-2 gap-y-1">
                  <ul className={`space-y-2 ${body}`}>
                    {s.items.map((x, k) => (
                      <li key={x} className="flex items-start gap-2.5">
                        <Check on={on} t={t(0.9 + k * 0.25, 0.4)} />
                        {x}
                      </li>
                    ))}
                  </ul>
                  <div className="ml-auto flex items-start">
                    <svg aria-hidden viewBox="0 0 40 34" className="mt-1 w-7 shrink-0 md:w-9" fill="none" stroke="var(--amber)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <motion.path d="M37 30 C 22 30, 10 22, 5 5" {...pen(1.65, 0.45)} />
                      <motion.path d="M1 12 L5 4 L11 10" {...pen(2.05, 0.15)} />
                    </svg>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={on ? { opacity: 1 } : undefined}
                      transition={t(1.65)}
                      style={HAND}
                      className="rotate-[-3deg] pt-3 text-[clamp(1.2rem,1.5vw,1.45rem)] leading-[1.02] font-bold text-[var(--amber)]"
                    >
                      had to learn
                      <br />
                      all of this
                      <br />
                      before the code
                    </motion.p>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>

        {/* the foundation: the backend it all stands on, rebuilt under live schools */}
        <div ref={base} className="mt-2 rounded-[10px] bg-[var(--desk)] px-3.5 py-4 md:px-6 md:py-5">
          <p className={label}>The migration</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-[clamp(10px,1.4vw,20px)] gap-y-2 text-[clamp(1.7rem,3vw,3rem)] leading-none font-semibold tracking-[-0.045em]">
            <span className="relative text-[var(--mute)]">
              Scala
              <motion.i aria-hidden initial={{ scaleX: 0 }} animate={on ? { scaleX: 1 } : undefined} transition={t(0.1, 0.4)} className="absolute inset-x-[-2%] top-[54%] h-[3px] origin-left rounded-full bg-[var(--ink)]/45" />
            </span>
            <svg aria-hidden viewBox="0 0 80 28" className="w-[1.3em]" fill="none" stroke="var(--acc2)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <motion.path d="M3 16 C 20 8, 44 21, 72 14" {...pen(0.4, 0.45)} />
              <motion.path d="M62 6 L73 14 L63 22" {...pen(0.8, 0.15)} />
            </svg>
            <span>NestJS</span>
            <span className="inline-flex items-center gap-2 self-center rounded-full bg-[var(--acc)]/25 px-3 py-1.5 text-[12px] font-semibold tracking-normal [[data-theme=dark]_&]:bg-[var(--acc)]/30">
              <span aria-hidden className="relative size-1.5">
                <span className="absolute inset-0 rounded-full bg-[var(--acc2)] motion-safe:animate-ping" style={{ animationDuration: "2s" }} />
                <span className="absolute inset-0 rounded-full bg-[var(--acc2)]" />
              </span>
              Migrating
            </span>
          </div>
          {/* the sentence on its own line, left: on desktop the READ pill rides the right edge */}
          <p className={`mt-3 max-w-[40ch] text-balance ${body}`}>All while it stays live. You don&apos;t get to take a school offline.</p>
        </div>
      </div>

      {/* the chapter's last row: the lesson, the site, the way on (the next sheet overlaps 6vh, hence the padding;
          xl: room for the READ pill, which parks 3rem above this row) */}
      <div className="mt-[6vh] flex flex-wrap items-center gap-x-6 gap-y-4 pb-[14vh] xl:mt-28">
        <motion.p {...enter} className={`max-w-[46ch] ${T.body} text-[var(--ink)]/75 md:text-[17px]`}>
          Durbin taught me to walk into a domain I don&apos;t understand, learn it properly, and ship something people depend on daily.
        </motion.p>
        <Visit href={DUR.href} />
        <NextLink href="/#more">{"There's more"}</NextLink>
      </div>
    </section>
  );
}

/* ── The chapter ───────────────────────────────────────────────────── */

export function DurbinChapter() {
  return (
    <MotionConfig reducedMotion="user">
      <Sheet meta={META} facts={<Facts meta={META} />}>
        <Opener
          meta={META}
          headline={(p) =>
            "I joined a team of ten and learned how a school runs".split(" ").map((w, i) => (
              <Fragment key={i}>
                {i > 0 && " "}
                <Fill p={p} at={[0.08 + i * 0.05, 0.3 + i * 0.05]}>
                  {w}
                </Fill>
              </Fragment>
            ))
          }
        />
        <motion.p {...enter} className={`-mt-[2vh] max-w-[38ch] px-5 pb-[6vh] md:ml-[42%] md:px-0 md:pr-12 ${T.lead} text-[var(--ink)]`}>
          Durbin is one platform for private schools: CRM, HR, finance and marketing, with an AI layer on top. Dozens of schools and {P.unit} run on it every day.
        </motion.p>
        <PhotoStory />
        <Platform />
      </Sheet>
    </MotionConfig>
  );
}

