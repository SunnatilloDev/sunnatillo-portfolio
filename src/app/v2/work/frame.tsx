"use client";

// Selected work: the four chapter sheets laid on the desk, and a last sheet with the rest.
// The folder above is the contents, the intro and the story-or-facts pick, so there is none here.
import { useRef } from "react";
import { motion, useMotionValue } from "framer-motion";
import { github, otherWork, profile } from "@/lib/content";
import { Brand, Fill, T, enter, label, useP, useReduce } from "../kit";
import { AIAdminChapter } from "./aiadmin";
import { DurbinChapter } from "./durbin";
import { HRHubChapter } from "./hrhub";
import { WritifyChapter } from "./writify";

const GH = profile.socials.find((s) => s.label === "GitHub")!.href;
const [CONTRIB, REPOS, SINCE] = github;
const [SAT, JOY] = otherWork;
const ALSO: { name: string; line: string; href?: string }[] = [
  { name: SAT.title, line: `The backend of a digital SAT platform. ${SAT.unit}.`, href: SAT.href },
  { name: JOY.title, line: "The admin panel of a marketplace.", href: JOY.href },
  // no public URLs yet: named, not linked
  { name: "Skyline", line: "A 3D website for a construction company." },
  { name: "Unstare", line: "A native macOS app." },
];

function Colophon() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReduce();
  const live = useP(ref, ["start 0.8", "start 0.1"]);
  const settled = useMotionValue(1);
  const p = reduce ? settled : live;
  const rise = (i: number) => ({ ...enter, transition: { ...enter.transition, delay: (i % 2) * 0.08 + Math.floor(i / 2) * 0.06 } });
  return (
    <section
      ref={ref}
      id="more"
      aria-labelledby="more-title"
      className="relative -mt-[6vh] rounded-t-[clamp(24px,3vw,44px)] bg-[var(--paper)] px-5 pt-[14vh] pb-[16vh] shadow-[0_-30px_60px_-40px_rgb(40_20_0/.35)] md:px-12"
    >
      <p className={`border-t border-[var(--ink)]/12 pt-4 ${label}`}>The rest</p>
      <h2 id="more-title" className={`mt-[6vh] max-w-[19ch] text-balance ${T.headline} text-[var(--mute)]`}>
        <Fill p={p} at={[0.05, 0.45]}>
          {`${CONTRIB.n} ${CONTRIB.l},`}
        </Fill>{" "}
        <Fill p={p} at={[0.3, 0.7]}>
          mostly in private client repos.
        </Fill>
      </h2>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <p className={`${T.meta} text-[var(--ink)]/70`}>
          {REPOS.n} {REPOS.l}. {SINCE.n}.
        </p>
        <a
          href={GH}
          target="_blank"
          rel="noreferrer"
          aria-label="See my GitHub, opens in a new tab"
          className="group inline-flex items-center gap-3 rounded-full bg-[var(--ink)]/6 py-1.5 pr-1.5 pl-4 text-[15px] font-semibold"
        >
          <span className="inline-flex items-center gap-2">
            <Brand name="github" className="size-[1.15em]" />
            See my GitHub
          </span>
          <span aria-hidden className="grid size-8 place-items-center rounded-full bg-[var(--acc)] text-[var(--night)] transition-transform duration-300 group-hover:rotate-45">
            ↗
          </span>
        </a>
      </div>

      <h3 className={`mt-[14vh] border-t border-[var(--ink)]/12 pt-4 ${label} max-md:mt-[10vh]`}>Also shipped</h3>
      <ul className="mt-2 grid md:grid-cols-2 md:gap-x-16">
        {ALSO.map((w, i) => {
          const body = (
            <>
              <span className="min-w-0">
                <span className="block text-[clamp(1.6rem,2.6vw,2.6rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-[var(--mute)] transition-colors duration-300 group-hover:text-[var(--ink)]">
                  {w.name}
                </span>
                <span className="mt-1.5 block text-[14px] leading-snug text-pretty font-medium text-[var(--ink)]/70">{w.line}</span>
              </span>
              {w.href && (
                <span className={`flex shrink-0 items-center gap-1.5 ${T.meta} text-[var(--ink)]/70`}>
                  <span className="max-md:hidden">{new URL(w.href).host}</span>
                  <span aria-hidden className="inline-block text-[var(--acc2)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    ↗
                  </span>
                </span>
              )}
            </>
          );
          const row = "flex items-start justify-between gap-6 py-6 md:py-7";
          // the label's hairline is the top rule, so the first row (two on desktop) has none of its own
          return (
            <motion.li
              key={w.name}
              {...rise(i)}
              className={`border-[var(--ink)]/12 ${i === 0 ? "" : i === 1 ? "max-md:border-t" : "border-t"} ${i === ALSO.length - 1 ? "border-b" : i === ALSO.length - 2 ? "md:border-b" : ""}`}
            >
              {w.href ? (
                <a href={w.href} target="_blank" rel="noreferrer" aria-label={`${w.name}: ${w.line} Opens ${new URL(w.href).host} in a new tab`} className={`group ${row}`}>
                  {body}
                </a>
              ) : (
                <div className={row}>{body}</div>
              )}
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}

export function SelectedWork() {
  return (
    <div className="bg-[var(--desk)]">
      <WritifyChapter />
      <AIAdminChapter />
      <HRHubChapter />
      <DurbinChapter />
      <Colophon />
    </div>
  );
}
