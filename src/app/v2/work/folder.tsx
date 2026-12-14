"use client";

// The projects folder between the Story and Selected work. Saffron card stock,
// lit from the top right, four index dividers that rise out of it as you scroll in.
// Each tab jumps to its chapter and shows its headline figure, the folder itself opens the
// first one. Under it, two more tabs pick story or facts. It is also the #work anchor.
// Not pinned: the scroll only lifts the sheets, hover and the pointer do the rest.
import { useEffect, useRef, useState } from "react";
import {
  cubicBezier,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { projects } from "@/lib/content";
import { EASE, Fill, GRAIN, ProjectIcon, READ_MIN, T, setRead, useP, useRead, useReduce, type Read } from "../kit";

const ease = cubicBezier(...EASE);

// Each strip: the project's headline figure (its `unit`), then who built it.
const WHO: Record<string, string> = { Writify: "solo", "AI Admin": "solo", Durbin: "team of ten" };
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
  active,
  setActive,
}: {
  i: number;
  q: MotionValue<number>;
  hot: MotionValue<number>;
  active: number | null;
  setActive: (i: number | null) => void;
}) {
  const p = projects[i];
  const r = useTransform(q, [0.32 + i * 0.1, 0.62 + i * 0.1], [0, 1], { ease });
  const lift = useSpring(0, { stiffness: 260, damping: 24 });
  // hover pulls a sheet out by pushing the ones in front of it down, so its line is never covered
  useEffect(() => lift.set(active === null ? 0 : active === i ? -2 : i > active ? 8 : 0), [active, i, lift]);
  // rise is a % of the sheet's own height: the back sheet climbs highest, a staircase of
  // tabs. One step (22%) = a tab plus the figure's line, so no tab ever sits on another sheet's line.
  const y = useTransform([r, hot, lift], ([r, h, l]: number[]) => `${-r * (6 + (3 - i) * 22) - h * 3 + l}%`);
  const tone = TONE[i];
  const [n, ...what] = p.unit.split(" ");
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
      {/* the figure scales with the folder (22px at full size, 15px on a phone), so its line always fits one step */}
      <span className="relative block px-[4%] pt-[calc(var(--w)*.01)] text-[13px] leading-none font-medium whitespace-nowrap text-[var(--ink)]/70 max-md:text-[12px]">
        <b className="mr-[.1em] text-[calc(var(--w)*.048)] font-semibold tracking-[-0.02em] text-[color-mix(in_oklab,var(--amber)_65%,var(--ink))] tabular-nums">{n}</b> {what.join(" ")}
        {WHO[p.title] && ` · ${WHO[p.title]}`}
      </span>
    </motion.a>
  );
}

/* ── Story or facts: two more tabs of the same stock, same radios as the READ pill ── */

// The picked look is CSS keyed on <html data-read>, so it is right before hydration. Literal strings: Tailwind reads them.
const PICK: Record<Read, { say: string; tab: string; on: string; off: string }> = {
  story: {
    say: "the whole story",
    tab: "bg-[var(--acc)] text-[var(--night)] [[data-read=facts]_&]:bg-[var(--t0)] [[data-read=facts]_&]:text-[var(--ink)]/70",
    on: "inline-block [[data-read=facts]_&]:hidden",
    off: "hidden [[data-read=facts]_&]:inline-block",
  },
  facts: {
    say: "just the facts",
    tab: "bg-[var(--t0)] text-[var(--ink)]/70 [[data-read=facts]_&]:bg-[var(--acc)] [[data-read=facts]_&]:text-[var(--night)]",
    on: "hidden [[data-read=facts]_&]:inline-block",
    off: "inline-block [[data-read=facts]_&]:hidden",
  },
};

function ReadPick() {
  const mode = useRead();
  return (
    <fieldset className="mt-5 flex min-w-0 flex-wrap items-end justify-center gap-x-6 gap-y-3">
      <legend className="sr-only">How much time do you have?</legend>
      {/* the tabs stand on a sliver of the same sheet */}
      <div className="flex gap-1.5 rounded-[3px] px-2 shadow-[inset_0_-5px_0_var(--t0),0_1px_0_color-mix(in_srgb,var(--ink)_8%,transparent)]">
        {(["story", "facts"] as const).map((m) => (
          <label key={m} className="cursor-pointer rounded-t-[8px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--ink)]">
            <input type="radio" name="v2-read" value={m} checked={mode === m} onChange={() => setRead(m)} className="sr-only" />
            <span
              className={`mb-[5px] flex items-center gap-2 rounded-t-[8px] px-3 py-2 text-left text-[12.5px] leading-tight font-semibold tabular-nums shadow-[0_-6px_10px_-8px_rgb(70_35_0/.22)] transition-colors duration-300 motion-reduce:transition-none md:whitespace-nowrap ${PICK[m].tab}`}
            >
              <svg aria-hidden viewBox="0 0 28 28" className={`size-3.5 shrink-0 rounded-full bg-[var(--night)] ${PICK[m].on}`}>
                <path d="M8.5 14.5l3.6 3.6 7.4-7.6" fill="none" stroke="var(--acc)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <i aria-hidden className={`size-3.5 shrink-0 rounded-full shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--ink)_25%,transparent)] ${PICK[m].off}`} />
              {/* phones: the time over the words, so both tabs fit side by side */}
              <span>
                About {READ_MIN[m]} min<span className="max-md:hidden"> · </span>
                <span className="font-medium max-md:block">{PICK[m].say}</span>
              </span>
            </span>
          </label>
        ))}
      </div>
      <p className="-rotate-3 text-[21px] leading-none font-bold text-[var(--amber)] md:mb-1 md:text-[24px]" style={{ fontFamily: "var(--font-hand)" }}>
        in a rush? no hard feelings
      </p>
    </fieldset>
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
  // settled by the time the section top meets the viewport top (q is about .95 there)
  const capO = useTransform(q, [0.7, 0.9], [0, 1]);
  const capY = useTransform(q, [0.7, 0.9], [12, 0]);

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

  const [active, setActive] = useState<number | null>(null);

  return (
    <section
      ref={ref}
      id="work"
      aria-labelledby="folder-title"
      className={`relative bg-[var(--desk)] pb-[10vh] ${LIGHTS}`}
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
      {/* the paper above lies on the desk Selected work is laid out on; the first chapter lands on the strip of desk below.
          72px: the header's room, since the header's Work link lands on this section's top */}
      <div className="relative z-[1] flex min-h-[100svh] flex-col items-center justify-center overflow-x-clip rounded-b-[clamp(24px,3vw,44px)] bg-[var(--paper)] px-5 pt-[72px] pb-[6vh] shadow-[0_30px_60px_-40px_rgb(40_20_0/.35)] [--w:min(84vw,400px)] md:[--w:clamp(320px,31vw,460px)]">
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
          </Fill>{" "}
          {/* desktop: the "Work" watermark finishes the sentence; phones have no watermark, so the word shows */}
          <Fill p={q} at={[0.05, 0.35]} className="md:sr-only">
            work
          </Fill>
        </h2>

        {/* top margin = how far the back divider climbs above the folder, plus air under the line */}
        <nav aria-label="Selected work, four projects" className="relative mt-[calc(var(--w)*.6)] [perspective:1600px] md:mt-[calc(var(--w)*.5)] md:[perspective:1100px]">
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
                <Divider key={p.id} i={i} q={q} hot={hot} active={active} setActive={setActive} />
              ))}

              <motion.div aria-hidden style={{ opacity: shade }} className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%] rounded-b-[10px] bg-[linear-gradient(0deg,rgb(90_45_0/.55),transparent)]" />
            </div>

            {/* front flap: card stock, hinged at the bottom, falls toward you as it opens */}
            <motion.a
              href="#writify"
              aria-label="Open all selected work, from the first project"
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
                    {/* the owner's name, like any folder: "Four of many" is the line under it */}
                    Sunnatillo R.
                  </span>
                </span>
                <span className="absolute top-0 right-0 size-[11px] rounded-bl-[3px] bg-[linear-gradient(225deg,transparent_50%,var(--fold)_50%)]" />
              </span>
            </motion.a>
          </motion.div>
        </nav>

        <motion.div style={{ opacity: capO, y: capY }} className="relative mt-8 flex flex-col items-center text-center md:mt-[7vh]">
          <p className={`${T.lead} text-balance text-[var(--ink)]`}>Four of many. The rest are at the end.</p>
          <ReadPick />
        </motion.div>
      </div>
    </section>
  );
}
