"use client";

// Writify on the home page: one screen, opens /work/writify. The students say it, in their own
// words, as big as a magazine cover: the hero quote fills in as you read it, the cheeky one gets my
// answer by hand. Under it, the promise in one line, two figures and the way in.
import { Fragment, useRef } from "react";
import { motion, useMotionValue } from "framer-motion";
import Link from "next/link";
import { projects, selected } from "@/lib/content";
import { Fill, ProjectIcon, Sheet, T, Visit, enter, useP, useReduce } from "../../kit";
import { Attribution, Bubble, HERO, META, QuoteMark, REST } from "../writify";

const W = selected.writify;
const P = projects[0];
// 42 s median: tally row 2 (558 is already on the folder card above)
const FIGS = [W.tally[2]];

export function WritifyScreen() {
  const reduce = useReduce();
  const ref = useRef<HTMLDivElement>(null);
  const p = useP(ref, ["start 0.75", "start 0.05"]);
  const one = useMotionValue(1);
  const words = HERO.text.split(" ");
  const n = words.length;
  const reply = REST.find((q) => q.joke);

  return (
    <Sheet meta={META} className="bg-[var(--sheet)] [[data-theme=dark]_&]:bg-[var(--sheet)]">
      {/* 12vh under the last row: the next sheet overlaps the bottom 6vh */}
      <div ref={ref} className="mx-auto flex min-h-[100svh] w-full max-w-[1600px] flex-col px-5 pt-[max(6rem,13vh)] pb-[12vh] md:px-12">
        {/* masthead */}
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 id="writify-name" tabIndex={-1} className="flex items-center gap-[.3em] text-[clamp(2.5rem,4vw,4rem)] leading-none font-semibold tracking-[-0.045em]">
            <ProjectIcon id="writify" className="size-[.9em] rounded-[22%]" />
            {META.name}
          </h2>
          <ul className={`flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-3 ${T.meta} text-[var(--ink)]/70`}>
            {[P.role, P.team, P.when].map((k, i) => (
              <li key={k} className="flex items-center gap-2 sm:gap-3">
                {i > 0 && <i aria-hidden className="size-1 rounded-full bg-[var(--acc)]" />}
                {k}
              </li>
            ))}
          </ul>
        </div>

        {/* the students' voice */}
        <div className="grid flex-1 content-center items-end gap-x-12 gap-y-10 py-[5vh] md:py-[6vh] lg:grid-cols-12">
          <motion.figure {...enter} className="lg:col-span-7">
            <QuoteMark className="mb-5 block w-14 md:w-[clamp(4rem,5vw,5.5rem)]" />
            <blockquote className="max-w-[15ch] text-[clamp(2.5rem,5.6vw,5.8rem)] leading-[.98] font-semibold tracking-[-0.045em] text-balance">
              <p>
                {words.map((w, i) => (
                  <Fragment key={i}>
                    <Fill p={reduce ? one : p} at={[(i / n) * 0.6, (i / n) * 0.6 + 0.3]}>
                      {w}
                    </Fill>{" "}
                  </Fragment>
                ))}
              </p>
            </blockquote>
            <div className="mt-7">
              <Attribution q={HERO} />
            </div>
          </motion.figure>
          {reply && (
            // on desktop it sits low beside the quote's last line, as the answer; its own attribution only on phones
            <div className="lg:col-span-5 lg:col-start-8 lg:mb-[4vh] lg:[&>figure>div:last-child]:hidden">
              <Bubble q={reply} />
            </div>
          )}
        </div>

        {/* the promise, the figures, the way in */}
        <div className="grid items-end gap-x-10 gap-y-8 border-t border-[var(--ink)]/12 pt-6 md:grid-cols-[1fr_auto] lg:grid-cols-[minmax(0,1fr)_auto_auto]">
          <p className="max-w-[26ch] text-[clamp(1.2rem,1.7vw,1.6rem)] leading-[1.2] font-medium tracking-[-0.02em] text-balance">
            Students hand in an essay. Writify marks it in under a minute.
          </p>
          <dl className="flex gap-x-8 md:gap-x-10">
            {FIGS.map(([v, l]) => {
              const [num, unit] = v.split(" ");
              return (
                <div key={l} className="flex flex-col-reverse">
                  <dt className={`mt-2 whitespace-nowrap ${T.meta} leading-snug text-[var(--ink)]/70`}>{l[0].toUpperCase() + l.slice(1)}</dt>
                  <dd className="text-[clamp(2.4rem,3.6vw,3.6rem)] leading-[.9] font-semibold tracking-[-0.05em] tabular-nums">
                    {num}
                    {unit && <span className="ml-[0.08em] text-[0.45em] tracking-[-0.02em]">{unit}</span>}
                  </dd>
                </div>
              );
            })}
          </dl>
          <div className="flex flex-wrap items-center gap-3 md:col-span-2 lg:col-span-1">
            <Link
              href="/work/writify"
              aria-label="Read the story of Writify"
              className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-[var(--ink)] py-2 pr-2 pl-5 text-[15px] font-semibold text-[var(--paper)]"
            >
              Read the story
              <span aria-hidden className="grid size-8 place-items-center rounded-full bg-[var(--acc)] text-[var(--night)]">
                <svg viewBox="0 0 24 24" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 12h16M14 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
            <Visit href={W.href} />
          </div>
        </div>
      </div>
    </Sheet>
  );
}
