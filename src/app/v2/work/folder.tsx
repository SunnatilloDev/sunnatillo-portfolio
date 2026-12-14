"use client";

// The projects folder between the Story and Selected work. Saffron card stock,
// lit from the top right, four index dividers that rise out of it as you scroll in.
// Each tab jumps to its chapter, the folder itself opens the whole section.
// Not pinned: the scroll only lifts the sheets, hover and the pointer do the rest.
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  cubicBezier,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { projects } from "@/lib/content";
import { EASE, Named, Fill, GRAIN, ProjectIcon, T, useP, useReduce } from "../kit";

const ease = cubicBezier(...EASE);

// What each divider says on its strip.
const ROLE: Record<string, ReactNode> = {
  Writify: "AI examiner for IELTS writing. Founder, built solo.",
  "AI Admin": (
    <>
      Sales assistant for <Named name="instagram">Instagram</Named> and <Named name="telegram">Telegram</Named>. Founder, built solo.
    </>
  ),
  HRHub: "The API behind its employee app. Full-stack.",
  Durbin: "CRM and HR for private schools. Team of ten.",
};
// back to front: paper gets a touch warmer the deeper it sits in the folder's shade.
// The tones are vars on the section (LIGHTS), so the lights-off room can swap them.
const TONE = ["var(--t0)", "var(--t1)", "var(--t2)", "var(--t3)"];
// lit: cream stock. Lights off: the same sheets in warm shadow, still a step apart and warmer to the front.
// Literal strings: Tailwind reads them.
const LIGHTS =
  "[--t0:#fffaf3] [--t1:#fbf4e9] [--t2:#f7eedf] [--t3:#f3e7d4] [--drawer:#f6eee1] [--fold:#ece2d2] " +
  "[[data-theme=dark]_&]:[--t0:#2c231c] [[data-theme=dark]_&]:[--t1:#2a2019] [[data-theme=dark]_&]:[--t2:#281e17] [[data-theme=dark]_&]:[--t3:#261c14] " +
  "[[data-theme=dark]_&]:[--drawer:#221a14] [[data-theme=dark]_&]:[--fold:#352a21]";
const TAB_X = [1, 25.5, 50, 74.5]; // % of the divider width
const SKEW = [-0.4, 0.25, -0.15, 0.35]; // deg: nothing in a real folder sits square

const FLAP =
  "linear-gradient(215deg,#ffdd94 0%,var(--acc) 38%,color-mix(in srgb,var(--acc) 70%,var(--acc2)) 100%)";
const BACK =
  "linear-gradient(180deg,color-mix(in srgb,var(--acc2) 70%,#fff3e0) 0%,color-mix(in srgb,var(--acc2) 88%,#5a3208) 100%)";
// the thumb cut on the flap's top edge
const NOTCH = "radial-gradient(9% 7.5% at 50% 0%,#0000 97%,#000 100%)";

function Divider({
  i,
  q,
  hot,
  step,
  active,
  setActive,
}: {
  i: number;
  q: MotionValue<number>;
  hot: MotionValue<number>;
  step: MotionValue<number>;
  active: number | null;
  setActive: (i: number | null) => void;
}) {
  const p = projects[i];
  const r = useTransform(q, [0.32 + i * 0.1, 0.62 + i * 0.1], [0, 1], { ease });
  const lift = useSpring(0, { stiffness: 260, damping: 24 });
  // hover pulls a sheet out by pushing the ones in front of it down, so its line is never covered
  useEffect(() => lift.set(active === null ? 0 : active === i ? -2 : i > active ? 8 : 0), [active, i, lift]);
  // rise is a % of the sheet's own height: the back sheet climbs highest, a staircase of
  // tabs. One step = a tab plus a line of text, so no tab ever sits on another sheet's line.
  const y = useTransform([r, hot, lift, step], ([r, h, l, s]: number[]) => `${-r * (6 + (3 - i) * s) - h * 3 + l}%`);
  const tone = TONE[i];
  return (
    <motion.a
      href={`#${p.title.toLowerCase().replace(/ /g, "-")}`}
      style={{ y, rotate: SKEW[i], background: tone }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
      onPointerLeave={() => setActive(null)}
      onFocus={() => setActive(i)}
      onBlur={() => setActive(null)}
      className="group absolute inset-x-[3%] bottom-0 h-[88%] rounded-[6px] shadow-[0_-1px_0_color-mix(in_srgb,var(--ink)_5%,transparent),0_-8px_14px_-10px_rgb(70_35_0/.24)] outline-none"
    >
      <span
        style={{ left: `${TAB_X[i]}%`, background: tone }}
        className="absolute bottom-[calc(100%-1px)] flex h-[11%] w-[23.5%] items-center gap-1.5 rounded-t-[8px] px-[5%] shadow-[0_-6px_10px_-8px_rgb(70_35_0/.22)] outline-offset-2 outline-[var(--ink)] group-focus-visible:outline-2 max-md:justify-center max-md:px-0"
      >
        <ProjectIcon id={p.title.toLowerCase().replace(/ /g, "-")} className="size-[15px] rounded-[26%] max-md:size-3" />
        <span className="text-[13px] font-semibold tracking-[-0.01em] whitespace-nowrap max-md:text-[12.5px]">{p.title}</span>
      </span>
      <span aria-hidden className="absolute inset-0 rounded-[inherit] opacity-[.05] mix-blend-multiply" style={{ backgroundImage: GRAIN }} />
      <span className="relative block px-[4%] pt-[7px] text-[13px] leading-[1.3] font-medium text-[var(--ink)]/70 max-md:pt-[6px] max-md:text-[12px]">
        {ROLE[p.title]}
      </span>
    </motion.a>
  );
}

export function Folder() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReduce();
  const drift = useP(ref, ["start end", "end start"]);
  const live = useP(ref, ["start 0.9", "center 0.5"]);
  const settled = useMotionValue(1);
  const q = reduce ? settled : live; // reduced motion: the folder rests open, sheets up

  const workX = useTransform(drift, [0, 1], reduce ? ["0%", "0%"] : ["8%", "-8%"]);
  const scale = useTransform(q, [0.1, 0.5], [0.94, 1], { ease });
  const open = useTransform(q, [0.22, 0.68], [0, 1], { ease });
  const capO = useTransform(q, [0.82, 1], [0, 1]);
  const capY = useTransform(q, [0.82, 1], [12, 0]);

  // pointer (mouse only): tilt toward the cursor, the light slides across the flap
  const sx = useSpring(0, { stiffness: 120, damping: 16, mass: 0.6 });
  const sy = useSpring(0, { stiffness: 120, damping: 16, mass: 0.6 });
  const hot = useSpring(0, { stiffness: 220, damping: 22 });
  const rotY = useTransform(sx, (v) => v * 10);
  const rotX = useTransform(sy, (v) => -v * 7);
  const flap = useTransform([open, hot], ([o, h]: number[]) => -(o * 24 + h * 7));
  const shadowX = useTransform(sx, (v) => v * -28);
  const shadowS = useTransform(open, [0, 1], [1, 1.07]);
  const shade = useTransform(open, [0, 1], [0, 0.3]);
  const sheenX = useTransform(sx, (v) => `${v * 70}%`);
  const sheenY = useTransform(sy, (v) => `${v * 60}%`);
  const sheenO = useTransform(hot, [0, 1], [0.5, 1]);

  // phones get taller steps so the role line has room for two lines
  const step = useMotionValue(20);
  useEffect(() => {
    const mq = matchMedia("(max-width: 767px)");
    const f = () => step.set(mq.matches ? 25 : 20);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, [step]);

  const [active, setActive] = useState<number | null>(null);

  return (
    <section
      ref={ref}
      aria-labelledby="folder-title"
      className={`relative z-[1] bg-[var(--desk)] ${LIGHTS}`}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || reduce) return;
        sx.set(e.clientX / innerWidth - 0.5);
        sy.set(e.clientY / innerHeight - 0.5);
      }}
      onPointerLeave={() => {
        sx.set(0);
        sy.set(0);
      }}
    >
      {/* the paper above lies on the desk Selected work is laid out on */}
      <div className="relative flex min-h-[680px] h-[120vh] flex-col items-center justify-center overflow-x-clip rounded-b-[clamp(24px,3vw,44px)] bg-[var(--paper)] px-5 pb-[6vh] shadow-[0_30px_60px_-40px_rgb(40_20_0/.35)] [--w:min(84vw,400px)] md:[--w:clamp(320px,31vw,460px)]">
        {/* phones: the folder covers all but slivers of the word, so it's left out there */}
        <motion.p
          aria-hidden
          style={{ x: workX, y: "-50%" }}
          className="pointer-events-none absolute max-md:hidden inset-x-0 top-[54%] text-center text-[46vw] leading-none font-semibold tracking-[-0.06em] whitespace-nowrap text-[color-mix(in_srgb,var(--acc)_18%,var(--paper))] select-none [[data-theme=dark]_&]:text-[color-mix(in_srgb,var(--acc)_8%,var(--paper))]"
        >
          Work
        </motion.p>

        <h2 id="folder-title" className={`relative ${T.lead} text-[var(--ink)]`}>
          <Fill p={q} at={[0.05, 0.35]}>
            Curious? Check out my
          </Fill>
          <span className="sr-only"> work</span>
        </h2>

        {/* top margin = how far the back divider climbs above the folder, plus air under the line */}
        <nav aria-label="Selected work, four projects" className="relative mt-[calc(var(--w)*.7)] [perspective:1600px] md:mt-[calc(var(--w)*.5)] md:[perspective:1100px]">
          <motion.div
            style={{ scale, rotateX: rotX, rotateY: rotY }}
            onPointerEnter={(e) => e.pointerType === "mouse" && !reduce && hot.set(1)}
            onPointerLeave={() => hot.set(0)}
            className="relative aspect-[1.2] w-[var(--w)] [transform-style:preserve-3d] md:aspect-[1.42]"
          >
            {/* everything behind the flap is one flat plane, painted in order */}
            <div className="absolute inset-0">
              {/* cast shadow: the lamp is top right, so it falls bottom left */}
              <motion.div
                aria-hidden
                style={{ x: shadowX, scaleX: shadowS }}
                className="absolute top-[93%] left-[-2%] h-[16%] w-[96%] bg-[radial-gradient(closest-side,rgb(90_45_0/.34),transparent)]"
              />
              <div aria-hidden className="absolute inset-x-[1%] top-[98.5%] h-[3%] bg-[radial-gradient(closest-side,rgb(60_30_0/.35),transparent)]" />

              {/* back panel, the inside of the folder, in the flap's shade */}
              <div
                aria-hidden
                style={{ background: BACK }}
                className="absolute inset-0 rounded-[10px] rounded-tr-[4px] shadow-[inset_0_1px_0_rgb(255_255_255/.35),-18px_26px_40px_-24px_rgb(90_45_0/.4)]"
              >
                <span style={{ background: BACK }} className="absolute right-[5%] bottom-[calc(100%-2px)] h-[9%] w-[19%] rounded-t-[9px] shadow-[inset_0_1px_0_rgb(255_255_255/.35)]" />
                <span className="absolute inset-0 rounded-[inherit] opacity-[.08] mix-blend-multiply" style={{ backgroundImage: GRAIN }} />
              </div>

              {/* the rest of the drawer: a few more sheets that stay put */}
              {[0, 1, 2].map((k) => (
                <span
                  key={k}
                  aria-hidden
                  style={{ top: `calc(9% + ${k * 3}px)`, left: `calc(5% + ${k * 3}px)`, right: `calc(5% + ${(2 - k) * 3}px)` }}
                  className="absolute bottom-0 rounded-t-[5px] bg-[var(--drawer)] shadow-[0_-1px_0_rgb(70_35_0/.10)]"
                />
              ))}

              {projects.slice(0, 4).map((p, i) => (
                <Divider key={p.id} i={i} q={q} hot={hot} step={step} active={active} setActive={setActive} />
              ))}

              <motion.div aria-hidden style={{ opacity: shade }} className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%] rounded-b-[10px] bg-[linear-gradient(0deg,rgb(90_45_0/.55),transparent)]" />
            </div>

            {/* front flap: card stock, hinged at the bottom, falls toward you as it opens */}
            <motion.a
              href="#work"
              aria-label="Open all selected work"
              style={{ rotateX: flap, z: 1, background: FLAP, maskImage: NOTCH, WebkitMaskImage: NOTCH }}
              className="absolute inset-x-0 bottom-0 h-[80%] origin-bottom overflow-hidden rounded-[10px] rounded-b-[6px] outline-none will-change-transform [backface-visibility:hidden] focus-visible:shadow-[inset_0_0_0_2px_var(--ink)]"
            >
              <span aria-hidden className="absolute inset-0 opacity-[.09] mix-blend-multiply" style={{ backgroundImage: GRAIN }} />
              <motion.span
                aria-hidden
                style={{ x: sheenX, y: sheenY, opacity: sheenO }}
                className="absolute top-[-70%] left-[25%] aspect-square w-[110%] bg-[radial-gradient(closest-side,rgb(255_255_255/.55),transparent)] mix-blend-soft-light max-md:hidden"
              />
              {/* lit top edge, shaded left edge, the card's thickness at the fold */}
              <span aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_rgb(255_255_255/.6),inset_-1px_0_0_rgb(255_255_255/.3),inset_1px_0_0_rgb(120_60_0/.14)]" />
              <span aria-hidden className="absolute inset-x-0 bottom-[11%] h-px bg-black/[.08] shadow-[0_1px_0_rgb(255_255_255/.4)]" />
              <span aria-hidden className="absolute inset-x-0 bottom-[7%] h-px bg-black/[.08] shadow-[0_1px_0_rgb(255_255_255/.4)]" />
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-[color-mix(in_srgb,var(--acc2)_75%,#3a1f05)]" />

              {/* the label sticker, stuck on by hand, one corner lifting */}
              <span aria-hidden className="absolute top-[17%] left-[7%] w-[52%] -rotate-[1.5deg] [filter:drop-shadow(0_1px_1.2px_rgb(80_40_0/.3))]">
                <span className="block rounded-[3px] bg-[var(--sheet)] px-[7%] pt-[6%] pb-[7%] [clip-path:polygon(0_0,calc(100%-11px)_0,100%_11px,100%_100%,0_100%)]">
                  <span className="flex items-center gap-2 border-b border-[var(--ink)]/12 pb-[5%] text-[10.5px] font-semibold tracking-[0.12em] text-[var(--ink)]/70">
                    <i className="size-1.5 shrink-0 rounded-full bg-[var(--spark)]" />
                    SELECTED WORK
                  </span>
                  <span className="mt-[5%] block text-[clamp(1.55rem,2.3vw,2.25rem)] leading-none font-bold text-[var(--ink)]/85" style={{ fontFamily: "var(--font-hand)" }}>
                    {/* the owner's name, like any folder: "Four of many" is the very next headline */}
                    Sunnatillo R.
                  </span>
                </span>
                <span className="absolute top-0 right-0 size-[11px] rounded-bl-[3px] bg-[linear-gradient(225deg,transparent_50%,var(--fold)_50%)]" />
              </span>
            </motion.a>
          </motion.div>
        </nav>

        <motion.p style={{ opacity: capO, y: capY }} className={`relative mt-[7vh] text-center ${T.body} font-medium text-[var(--ink)]/75`}>
          Pick a tab, or open the whole folder.
          <span className={`mt-1 block ${T.meta} text-[var(--ink)]/70`}>Or keep scrolling ↓</span>
        </motion.p>
      </div>
    </section>
  );
}
