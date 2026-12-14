"use client";

// Durbin on the home page: one night screen, opens /work/durbin. The chapter is the one about people,
// so this is too: the team print with one note in his hand, the line about joining a team of ten,
// one real figure, and a note by the way in saying the rest of the notes are in the story.
import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import { projects, selected } from "@/lib/content";
import { GRAIN, ProjectIcon, Sheet, T, Visit, enter } from "../../kit";
import { META, Print, type PrintDef, type Pt } from "../durbin";

const P = projects[3];
const DUR = selected.durbin;
const HAND = { fontFamily: "var(--font-hand)" };

// team.jpg is square: shown 1280x1100, object-cover trims 90px top and bottom, so faces move up a little
const CROP = 90;
const y = (v: number) => +(((v * 1280) / 100 - CROP) / 1100) * 100;
const me: Pt = [DUR.photos.team.me[0], y(DUR.photos.team.me[1])];

const aside = (t: string) => (
  <span key={t} className="text-[0.8em] font-medium text-[var(--acc)]/80">
    {t}
  </span>
);
const lines = ["me, back when", "I was bald", aside("(jk, buzz cut)")];

const TEAM: PrintDef = {
  ph: { ...DUR.photos.team, h: 1100 },
  alt: "The Durbin team in the meeting room. I'm standing at the back on the far left. Our CEO sits in the centre.",
  cap: "The Durbin team.",
  tilt: -1.2,
  drift: 0.5,
  tape: true,
  sizes: "(min-width:1024px) 40vw, 92vw",
  notes: [
    {
      // phones: above the print, pointing down at me. lg: in the margin to its left
      m: { s: [8, -7], c: [[12, 4], [22, 12], [me[0] - 4, me[1] - 6]], side: "aboveL", lines, r: -2, big: true },
      d: { s: [-5, 22], c: [[5, 13], [17, 19], [me[0] - 5, me[1] - 2]], side: "left", lines, r: -3, big: true },
    },
  ],
};


export function DurbinScreen() {
  return (
    <MotionConfig reducedMotion="user">
      <Sheet meta={{ ...META, dark: true }} className="[[data-theme=dark]_&]:bg-[var(--desk)]">
        {/* the room: one lamp in the top right, film grain over everything (the chapter's own) */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <div className="absolute inset-0 bg-[radial-gradient(min(900px,140vw)_520px_at_92%_0%,color-mix(in_srgb,var(--acc2)_22%,transparent),transparent_70%)]" />
          <div className="absolute inset-0 opacity-[.08] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
        </div>

        <div className="relative mx-auto grid min-h-[100svh] max-w-[1600px] content-center gap-y-10 px-5 pt-[clamp(88px,13vh,140px)] pb-[clamp(56px,10vh,120px)] md:px-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-x-[5vw] lg:gap-y-8">
          {/* phones: name, line, the print, then the figures and the way in. lg: the print on the left across both rows */}
          <div className="lg:col-start-2 lg:self-end">
            <motion.h2
              id="durbin-name"
              tabIndex={-1}
              {...enter}
              className="flex items-center gap-[.16em] text-[clamp(2.5rem,4vw,4rem)] leading-[.9] font-semibold tracking-[-0.05em] text-[var(--acc)]"
            >
              <ProjectIcon id="durbin" className="size-[.7em] translate-y-[.03em] rounded-[22%]" />
              {P.title}
            </motion.h2>
            <motion.p {...enter} className={`mt-4 flex items-center gap-x-3 ${T.meta} text-white/60`}>
              {P.role}
              <i className="size-1 rounded-full bg-[var(--acc)]" />
              {P.when}
            </motion.p>

            <motion.p {...enter} className={`mt-6 max-w-[20ch] text-[clamp(1.4rem,2.1vw,2.1rem)] leading-[1.12] font-semibold tracking-[-0.03em] text-white/55`}>
              I joined <span className="text-white">a team of ten</span> and learned how a school runs.
            </motion.p>
          </div>

          {/* lg: its note sits in the margin to its left */}
          <Print d={TEAM} className="mx-auto mt-20 w-[min(92%,520px)] md:mx-0 md:mt-4 md:ml-[200px] md:w-[min(calc(100%-200px),520px)] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:ml-[clamp(170px,14vw,280px)] lg:w-[min(calc(100%-clamp(170px,14vw,280px)),66svh,620px)] lg:self-center" />

          <div className="lg:col-start-2 lg:self-start">
            <motion.dl {...enter} className="flex flex-col-reverse">
              <dt className={`mt-2 max-w-[26ch] ${T.meta} text-white/65`}>systems were mine: CRM and HR</dt>
              <dd className="text-[clamp(1.8rem,3vw,3rem)] leading-none font-semibold tracking-[-0.045em] text-[var(--acc)] tabular-nums">2 of 4</dd>
            </motion.dl>

            <motion.div {...enter} className="mt-9 flex flex-wrap items-center gap-x-3 gap-y-4">
              <Link
                href="/work/durbin"
                className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-[var(--acc)] py-2 pr-2 pl-5 text-[15px] font-semibold text-[var(--night)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--acc)]"
              >
                Read the story<span className="sr-only"> of Durbin</span>
                <span aria-hidden className="grid size-8 place-items-center rounded-full bg-[var(--night)] text-[var(--acc)]">
                  <svg viewBox="0 0 24 24" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 12h16M14 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
              <Visit href={DUR.href} dark />
            </motion.div>
            {/* the way in, said in the hand: the arrow curls up to the pill */}
            <motion.p {...enter} aria-hidden style={HAND} className="mt-1 ml-4 flex items-start gap-1 text-[clamp(1.2rem,1.5vw,1.45rem)] leading-none font-bold text-[var(--acc)]">
              <svg viewBox="0 0 40 30" className="w-8 shrink-0 -translate-y-1" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M36 24 C 22 26, 10 20, 6 4" />
                <path d="M1 10 L6 3 L12 8" />
              </svg>
              <span className="mt-3 rotate-[-2deg]">the rest of my notes are in there</span>
            </motion.p>
          </div>
        </div>
      </Sheet>
    </MotionConfig>
  );
}
