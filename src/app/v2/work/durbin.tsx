"use client";

// Chapter 04: Durbin, "from the inside". The one chapter about people. His prints laid on a
// dark ground with notes written next to them and arrows drawn in as you scroll, ending on
// the team photo. Then, on paper: the two systems he owned, the migration, and the honest
// cost of learning a domain from zero.
import Image from "next/image";
import { Fragment, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { MotionConfig, motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import { projects, selected } from "@/lib/content";
import { Fill, GRAIN, NextLink, Opener, Sheet, T, Visit, enter, label, useP, useReduce, type ChapterMeta } from "../kit";
import { Facts } from "./facts";

const P = projects[3];
const DUR = selected.durbin;
const PH = DUR.photos;
const HAND = { fontFamily: "var(--font-hand)" };

const META: ChapterMeta = {
  n: 4,
  id: "durbin",
  name: P.title,
  kicker: [
    P.role,
    P.team,
    P.when,
    <a key="l" href={DUR.href} target="_blank" rel="noreferrer" aria-label="Visit durbin.uz, opens in a new tab" className="text-[var(--ink)] underline decoration-[var(--acc)] decoration-2 underline-offset-4">
      {new URL(DUR.href).host} ↗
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
type Pt = [number, number];
type Side = "above" | "aboveL" | "aboveR" | "below" | "belowL" | "belowR" | "left" | "right";
type Note = {
  s: Pt; // where the note sits and the arrow starts
  c: [Pt, Pt, Pt]; // the arrow: two control points, then the tip
  side: Side; // which side of `s` the writing goes
  lines: ReactNode[];
  r?: number; // tilt, degrees
  big?: boolean;
};
type PrintDef = {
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
  drift: 2,
  sizes: LAND,
  notes: [{ m: { s: [70, -12], c: [[73, 8], [88, 24], [92, 58]], side: "above", lines: ["the red mug.", "present for every", "serious commit"], r: -3 } }],
};
const DESK_POV: PrintDef = {
  ph: PH.deskPov,
  alt: "My hands on the keyboard, a laptop and an external monitor full of code, and the same red mug.",
  cap: "Two screens, one payroll module.",
  tilt: 1.4,
  drift: -2,
  tape: true,
  sizes: LAND,
  notes: [{ m: { s: [86, 112], c: [[88, 92], [72, 70], [61, 52]], side: "below", lines: ["same mug.", "told you."], r: 2 } }],
};
const LOBBY: PrintDef = {
  ph: PH.lobby,
  alt: "My laptop open on my lap in a bright lobby, a phone in my other hand.",
  cap: "Even the lobby was an office.",
  tilt: -1.2,
  drift: 3,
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
  drift: -3,
  sizes: PORT,
  notes: [{ m: { s: [14, 110], c: [[-12, 104], [-17, 68], [3, 57]], side: "below", lines: ["a colleague,", "mid-escape from the frame"], r: 2 } }],
};
const LOGIN: PrintDef = {
  ph: PH.login,
  alt: "A MacBook on my lap showing Durbin's own login screen.",
  cap: "Logging in to what we built.",
  tilt: -1.5,
  drift: 2,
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
  drift: 1.5,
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
      m: { s: [50, -44], c: [[49, -24], [52, 4], [50, 23]], side: "above", lines: ["we argued about everything.", aside("still my favourite arguments.")], r: 1.5 },
      d: { s: [105, 3], c: [[95, 0], [66, 4], [54, 21]], side: "right", lines: ["we argued", "about everything.", aside("still my favourite"), aside("arguments.")], r: 1.5 },
    },
    {
      // back row, hoodie
      m: { s: [95, -6], c: [[92, 6], [80, 15], [72, 26]], side: "aboveR", lines: ["my best friend.", "why I never", "burned out", aside("we talked so much,"), aside("the team nearly did")], r: 2 },
      d: { s: [105, 37], c: [[96, 40], [82, 36], [72, 30]], side: "right", lines: ["my best friend.", "the reason I", "never burned out.", aside("we talked so much,"), aside("the team nearly did")], r: 2 },
    },
    {
      // seated, right
      m: { s: [96, 133], c: [[99, 112], [97, 80], [87, 60]], side: "belowR", lines: ["our PM.", "in charge of the playlist", aside("it grew on me. mostly.")], r: -2 },
      d: { s: [105, 72], c: [[97, 78], [90, 72], [86, 58]], side: "right", lines: ["our PM.", "in charge of", "the office playlist.", aside("it grew on me. mostly.")], r: -2 },
    },
    {
      // seated, left
      m: { s: [4, 152], c: [[-2, 128], [0, 84], [15, 62]], side: "belowL", lines: ["the team comedian.", "our standups were", "actual stand-up"], r: 2 },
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

function Print({ d, className = "" }: { d: PrintDef; className?: string }) {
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

      <div className="relative mx-auto max-w-[1320px] px-5 pt-[14vh] pb-[22vh] md:px-12 md:pb-[30vh]">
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
        <div className="mt-[16vh] md:mt-[22vh] md:flex md:items-start md:justify-between md:px-[6%]">
          <Print d={DESK_SIDE} className="w-[86%] md:w-[clamp(290px,28vw,390px)]" />
          <Print d={DESK_POV} className="mt-[13vh] ml-auto w-[86%] md:mt-[24vh] md:ml-0 md:w-[clamp(290px,28vw,390px)]" />
        </div>

        {/* the laptop goes everywhere */}
        <div className="mt-[16vh] md:mt-[20vh] md:flex md:items-start md:justify-between md:px-[12%]">
          <Print d={LOBBY} className="w-[72%] md:w-[clamp(240px,23vw,330px)]" />
          <Print d={SELFIE} className="mt-[16vh] ml-auto w-[72%] md:mt-[34vh] md:ml-0 md:w-[clamp(240px,23vw,330px)]" />
        </div>

        <Print d={LOGIN} className="mt-[16vh] w-[72%] md:mt-[26vh] md:ml-[30%] md:w-[clamp(240px,23vw,330px)]" />

        {/* the finale: the people */}
        <h3 ref={finale} className={`mt-[18vh] md:mt-[22vh] ${T.headline} text-white/45 md:ml-[8%]`}>
          <Fill p={fp} at={[0.05, 0.45]}>
            And the people
          </Fill>
          <br />
          <Fill p={fp} at={[0.25, 0.65]}>
            I built it with.
          </Fill>
        </h3>
        <Print d={TEAM} className="mt-[64vw] mb-[40vw] w-full md:mt-[14vh] md:mb-0 md:ml-[28%] md:w-[min(50vw,680px)]" />
      </div>
    </div>
  );
}

/* ── What I owned: four systems, two of them mine ─────────────────── */

const SYSTEMS: { name: string; mine: boolean; items: string[] }[] = [
  { name: "CRM", mine: true, items: ["Leads", "Lead statistics"] },
  { name: "HR", mine: true, items: ["Attendance", "Payroll for teachers and staff", "Employee management"] },
  { name: "Finance", mine: false, items: [] },
  { name: "Marketing", mine: false, items: [] },
];

function Systems() {
  const ref = useRef<HTMLElement>(null);
  const p = useRP(ref, ["start 0.8", "end 0.6"]);
  const mig = useRef<HTMLDivElement>(null);
  const mp = useRP(mig, ["start 0.9", "start 0.5"]);
  const strike = useTransform(mp, [0.2, 0.5], [0, 1]);
  const draw = useTransform(mp, [0.45, 0.85], [0, 1]);
  const head = useTransform(mp, [0.82, 0.92], [0, 1]);
  return (
    <section ref={ref} aria-labelledby="durbin-owned" className="px-5 pt-[18vh] pb-[12vh] md:px-12">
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

      <ul className="mt-[8vh] grid grid-cols-2 md:grid-cols-4">
        {SYSTEMS.map((s, i) => (
          <motion.li
            key={s.name}
            {...enter}
            transition={{ ...enter.transition, delay: i * 0.08 }}
            className="border-t border-[var(--ink)]/12 pt-6 pr-4 pb-10 md:pb-0"
          >
            <p className={`text-[clamp(1.9rem,4vw,4.6rem)] leading-[.9] font-semibold tracking-[-0.05em] ${s.mine ? "text-[var(--ink)]" : "text-[var(--ink)]/20"}`}>{s.name}</p>
            <p className={`mt-4 flex items-center gap-2 ${T.label} ${s.mine ? "text-[color-mix(in_oklab,var(--acc2)_55%,var(--ink))]" : "text-[var(--ink)]/70"}`}>
              {s.mine && <i aria-hidden className="size-1.5 rounded-full bg-[var(--acc)]" />}
              {s.mine ? "Mine" : "The team's"}
            </p>
            {s.items.length > 0 && (
              <ul className={`mt-3 space-y-1 ${T.body} text-[var(--ink)]/75`}>
                {s.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
          </motion.li>
        ))}
      </ul>
      <p className={`mt-6 ${T.meta} text-[var(--ink)]/70 md:mt-10`}>I also shaped much of the platform&apos;s design.</p>

      <div ref={mig} className="mt-[12vh] border-t border-[var(--ink)]/12 pt-6">
        <p className={label}>The migration</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-[clamp(14px,2vw,28px)] gap-y-4 text-[clamp(2.4rem,5vw,5.2rem)] leading-none font-semibold tracking-[-0.045em]">
          <span className="relative text-[var(--mute)]">
            Scala
            <motion.i aria-hidden style={{ scaleX: strike }} className="absolute inset-x-[-2%] top-[54%] h-[3px] origin-left rounded-full bg-[var(--ink)]/45" />
          </span>
          <svg aria-hidden viewBox="0 0 80 28" className="w-[1.3em]" fill="none" stroke="var(--acc2)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <motion.path d="M3 16 C 20 8, 44 21, 72 14" style={{ pathLength: draw }} />
            <motion.path d="M62 6 L73 14 L63 22" style={{ pathLength: head }} />
          </svg>
          <span className="text-[var(--ink)]">NestJS</span>
          <span className="inline-flex items-center gap-2 self-center rounded-full bg-[var(--acc)]/25 px-3 py-1.5 text-[12px] font-semibold tracking-normal text-[var(--ink)]">
            <span aria-hidden className="relative size-1.5">
              <span className="absolute inset-0 rounded-full bg-[var(--acc2)] motion-safe:animate-ping" style={{ animationDuration: "2s" }} />
              <span className="absolute inset-0 rounded-full bg-[var(--acc2)]" />
            </span>
            Migrating
          </span>
        </div>
        <p className={`mt-6 max-w-[46ch] ${T.body} text-[var(--ink)]/75`}>All while it stays live. You don&apos;t get to take a school offline.</p>
      </div>
    </section>
  );
}

/* ── Learn the domain first ────────────────────────────────────────── */

const LEARNED = ["How a school tracks attendance", "How teachers and staff get paid", "How it manages its people"];

function Tick({ p, i, children }: { p: MotionValue<number>; i: number; children: string }) {
  const a = 0.2 + i * 0.18;
  const s = useTransform(p, [a, a + 0.1], [0, 1]);
  const o = useTransform(p, [a, a + 0.1], [0.35, 1]);
  return (
    <li className="flex items-center gap-4 border-b border-[var(--ink)]/12 py-4 text-[clamp(1.1rem,1.5vw,1.4rem)] font-medium">
      <span aria-hidden className="relative size-7 shrink-0 rounded-full border border-[var(--ink)]/25">
        <motion.svg style={{ scale: s }} viewBox="0 0 28 28" className="absolute -inset-px rounded-full bg-[var(--acc)]">
          <path d="M8.5 14.5l3.6 3.6 7.4-7.6" fill="none" stroke="var(--night)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </span>
      <motion.span style={{ opacity: o }}>{children}</motion.span>
    </li>
  );
}

function LearnFirst() {
  const top = useRef<HTMLDivElement>(null);
  const p = useRP(top, ["start 0.85", "end 0.5"]);
  const pill = useTransform(p, [0.4, 0.6], ["inset(0% 100% 0% 0% round 999px)", "inset(0% 0% 0% 0% round 999px)"]);
  const sub = useTransform(p, [0.65, 0.85], [0, 1]);
  const subY = useTransform(p, [0.65, 0.85], [16, 0]);
  const list = useRef<HTMLUListElement>(null);
  const lp = useRP(list, ["start 0.85", "end 0.55"]);
  const end = useRef<HTMLParagraphElement>(null);
  const ep = useRP(end, ["start 0.85", "end 0.5"]);
  const PILL = "inline-block rounded-full px-[0.22em] pb-[0.04em] leading-[1.02]";
  return (
    <section aria-labelledby="durbin-learn" className="px-5 pt-[10vh] pb-[6vh] md:px-12">
      <div ref={top} className="text-center">
        <h3 id="durbin-learn" className={`mx-auto w-fit ${T.headline} text-[var(--mute)]`}>
          <Fill p={p} at={[0.05, 0.3]}>
            I had to
          </Fill>
          <br />
          <span className="relative inline-block">
            <span className={PILL}>learn</span>
            <motion.span aria-hidden style={{ clipPath: pill }} className={`absolute inset-0 bg-[var(--acc)] text-[var(--paper)] ${PILL}`}>
              learn
            </motion.span>
          </span>{" "}
          <Fill p={p} at={[0.15, 0.4]}>
            the domain
          </Fill>
          <br />
          <Fill p={p} at={[0.25, 0.5]}>
            before the code
          </Fill>
        </h3>
        <motion.p style={{ opacity: sub, y: subY }} className={`mt-6 ${T.lead} text-[var(--ink)]`}>
          so I learned it properly
        </motion.p>
      </div>

      <div className="mx-auto mt-[12vh] grid max-w-[1100px] gap-12 md:grid-cols-[1fr_1.2fr] md:gap-16">
        <div>
          <p className={label}>Before I could build it, I had to learn</p>
          <ul ref={list} className="mt-3 border-t border-[var(--ink)]/12">
            {LEARNED.map((t, i) => (
              <Tick key={t} p={lp} i={i}>
                {t}
              </Tick>
            ))}
          </ul>
        </div>
        <motion.p {...enter} className={`max-w-[52ch] self-end ${T.body} text-[var(--ink)]/75 md:text-[17px]`}>
          The hard part wasn&apos;t the code, it was the domain. I had never built HR software, so I learned how a school really runs its people and its money, then
          shipped it piece by piece.
        </motion.p>
      </div>

      <p ref={end} className={`mt-[16vh] max-w-[20ch] ${T.headline} text-[var(--mute)]`}>
        {"The module that came out the other side was the one that".split(" ").map((w, i) => (
          <Fragment key={i}>
            <Fill p={ep} at={[0.03 + i * 0.04, 0.2 + i * 0.04]}>
              {w}
            </Fill>{" "}
          </Fragment>
        ))}
        <span className="whitespace-nowrap text-[var(--amber)]">stood out</span>
      </p>

      <div className="mt-[10vh] flex flex-col items-start gap-6 pb-[4vh] md:flex-row md:items-center md:justify-between">
        <p className={`max-w-[56ch] ${T.body} text-[var(--ink)]/75`}>
          Durbin taught me to walk into a domain I don&apos;t understand, learn it properly, and ship something people depend on daily.
        </p>
        <Visit href={DUR.href} />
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
        <motion.p {...enter} className={`-mt-[2vh] max-w-[38ch] px-5 pb-[14vh] md:ml-[42%] md:px-0 md:pr-12 ${T.lead} text-[var(--ink)]`}>
          Durbin is one platform for private schools: CRM, HR, finance and marketing, with an AI layer on top. Dozens of schools and {P.unit} run on it every day.
        </motion.p>
        <PhotoStory />
        <Systems />
        <LearnFirst />
        <NextLink href="#more">{"There's more"}</NextLink>
      </Sheet>
    </MotionConfig>
  );
}

