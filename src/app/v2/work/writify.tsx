"use client";

// Chapter 01: Writify. The figures, then the students in their own words: one hero
// quote that fills in as you read it, the rest as the in-app messages they were.
// Native scroll, no pin.
import { Fragment, useRef, useState } from "react";
import { motion, useMotionValue, type MotionValue } from "framer-motion";
import { projects, selected } from "@/lib/content";
import { EASE, Fill, GRAIN, NextLink, Opener, Out, PAPER_SHADOW, ProjectIcon, Sheet, T, Visit, enter, label, useP, useReduce, type ChapterMeta } from "../kit";
import { Facts } from "./facts";

const W = selected.writify;
const P = projects[0];
const HAND = { fontFamily: "var(--font-hand)" };
const META_INK = `${T.meta} text-[var(--ink)]/70`;

type Quote = { text: string; who: string; detail: string; when: string; joke?: string; founder?: boolean };
export const [HERO, ...REST]: Quote[] = [
  ...W.testimonials,
  ...(W.founderNote ? [{ text: W.founderNote, who: "Sunnatillo", detail: "Founder of Writify", when: "", founder: true }] : []),
];

export const META: ChapterMeta = {
  n: 1,
  id: "writify",
  name: P.title,
  kicker: [
    P.role,
    P.team,
    P.when,
    <a key="l" href={W.href} target="_blank" rel="noreferrer" aria-label="Visit writify.uz, opens in a new tab" className="text-[var(--ink)] underline decoration-[var(--acc)] decoration-2 underline-offset-4">
      writify.uz <Out />
    </a>,
  ],
};

function Headline({ p }: { p: MotionValue<number> }) {
  const words = ["Students", "hand in", "an essay.", "Writify", "marks it", "in under", "a minute."];
  return words.map((w, i) => (
    <Fragment key={w}>
      <Fill p={p} at={[0.08 + i * 0.07, 0.3 + i * 0.07]}>
        {w}
      </Fill>{" "}
    </Fragment>
  ));
}

/* ── The figures ──────────────────────────────────────────────────── */

function Stats({ reduce }: { reduce: boolean }) {
  const ref = useRef<HTMLDListElement>(null);
  const p = useP(ref, ["start 0.9", "start 0.4"]);
  const one = useMotionValue(1);
  return (
    <dl ref={ref} className="grid grid-cols-2 border-t border-[var(--ink)]/12 lg:grid-cols-4">
      {W.tally.map(([n, l], i) => {
        const [num, unit] = n.split(" ");
        return (
          <div
            key={l}
            className={`flex flex-col-reverse justify-end border-[var(--ink)]/12 pt-5 pb-2 ${i % 2 ? "border-l pl-4 md:pl-6" : ""} ${i >= 2 ? "mt-6 border-t lg:mt-0 lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:pl-6" : ""}`}
          >
            <dt className={`mt-3 max-w-[16ch] ${META_INK} leading-snug`}>{l[0].toUpperCase() + l.slice(1)}</dt>
            <dd className="text-[clamp(3rem,6vw,6rem)] leading-[.9] font-semibold tracking-[-0.05em] tabular-nums">
              <Fill p={reduce ? one : p} at={[0.1 + i * 0.12, 0.5 + i * 0.12]}>
                {num}
                {unit && <span className="ml-[0.08em] text-[0.45em] tracking-[-0.02em]">{unit}</span>}
              </Fill>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

/* ── What students say ────────────────────────────────────────────── */

// A drawn “ (two filled sixes): DM Sans's own glyph is two slanted wedges that read as "//".
export function QuoteMark({ className }: { className: string }) {
  const six = "M2 54C2 30 15 11 38 2l5 8C30 17 24 26 22 34c13-1 23 8 23 20 0 12-10 21-22 21C11 75 2 66 2 54z";
  return (
    <svg aria-hidden viewBox="0 0 100 76" className={`fill-[var(--acc)] ${className}`}>
      <path d={six} />
      <path d={six} transform="translate(54 0)" />
    </svg>
  );
}

// Anonymous on purpose: the app's own icon on a saffron disc, never a face.
function Avatar({ founder }: { founder?: boolean }) {
  return (
    <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-full ${founder ? "bg-[var(--ink)]" : "bg-[var(--acc)]"}`}>
      <ProjectIcon id="writify" className="size-6" />
    </span>
  );
}

export function Attribution({ q }: { q: Quote }) {
  return (
    <figcaption className="flex items-center gap-3.5">
      <Avatar founder={q.founder} />
      <span className="min-w-0">
        <span className="block text-[15px] font-semibold">{q.who}</span>
        <span className={`block ${META_INK} leading-snug`}>
          {q.detail}
          {q.when && (
            <>
              <i aria-hidden className="mx-2 inline-block size-1 rounded-full bg-[var(--acc)] align-middle max-sm:hidden" />
              <span className="whitespace-nowrap max-sm:block">In-app feedback, {q.when}</span>
            </>
          )}
        </span>
      </span>
    </figcaption>
  );
}

function Hero({ q, reduce }: { q: Quote; reduce: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const p = useP(ref, ["start 0.85", "start 0.3"]);
  const one = useMotionValue(1);
  const words = q.text.split(" ");
  const n = words.length;
  return (
    <motion.figure ref={ref} {...enter} className="relative lg:pl-[clamp(7rem,11vw,11rem)]">
      {/* Hangs in the gutter on desktop, sits above the words on a phone. */}
      <QuoteMark className="mb-5 block w-16 md:w-20 lg:absolute lg:top-[0.6vw] lg:left-0 lg:mb-0 lg:w-[clamp(5rem,7.5vw,7.5rem)]" />
      <blockquote className={`max-w-[17ch] ${T.headline} text-[var(--ink)]`}>
        <p>
          {words.map((w, i) => (
            <Fragment key={i}>
              <Fill p={reduce ? one : p} at={[(i / n) * 0.7, (i / n) * 0.7 + 0.3]}>
                {w}
              </Fill>{" "}
            </Fragment>
          ))}
        </p>
      </blockquote>
      <div className="mt-8 md:mt-10">
        <Attribution q={q} />
      </div>
    </motion.figure>
  );
}

// The rest, as the messages they arrived as. A joke gets my answer in the margin, by hand.
export function Bubble({ q }: { q: Quote }) {
  return (
    <motion.figure {...enter} className="min-w-0">
      {q.founder && <p className={`mb-3 ${label}`}>From the founder</p>}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <blockquote
          className={`relative max-w-full rounded-[26px] rounded-bl-[6px] px-6 pt-5 pb-6 md:px-7 ${q.founder ? "bg-[var(--ink)] text-[var(--paper)]" : `bg-[var(--sheet)] ${PAPER_SHADOW}`}`}
        >
          <QuoteMark className="mb-2.5 block w-7" />
          <p className="text-[clamp(1.45rem,2.3vw,2.1rem)] leading-[1.2] font-medium tracking-[-0.025em] whitespace-pre-wrap">{q.text}</p>
        </blockquote>
        {q.joke && (
          <div className="flex items-center gap-1 text-[color-mix(in_oklab,var(--acc2)_72%,var(--ink))] max-sm:ml-auto max-sm:flex-row-reverse">
            <svg
              aria-hidden
              viewBox="0 0 64 34"
              className="h-[1.9rem] w-[3.6rem] shrink-0 overflow-visible max-sm:-scale-x-100 max-sm:-rotate-[25deg]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <motion.path
                d="M62 26 C 46 32, 22 28, 5 10 M5 10 L 15 11 M5 10 L 6 20"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, margin: "-15% 0px" }}
                transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
              />
            </svg>
            <p style={HAND} className="-rotate-[4deg] text-[clamp(1.9rem,2.6vw,2.5rem)] leading-none font-bold whitespace-nowrap">
              <span className="sr-only">My reply: </span>
              {q.joke}
            </p>
          </div>
        )}
      </div>
      <div className="mt-5">
        <Attribution q={q} />
      </div>
    </motion.figure>
  );
}

function Voices({ reduce }: { reduce: boolean }) {
  return (
    <section aria-labelledby="writify-voices" className="mt-[14vh] lg:mt-[18vh]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-[var(--ink)]/12 pt-4">
        <h3 id="writify-voices" className={label}>
          What students say
        </h3>
        <p className={META_INK}>Students in {W.regions} regions of Uzbekistan</p>
      </div>
      <div className="mt-[8vh] lg:mt-[10vh]">{HERO && <Hero q={HERO} reduce={reduce} />}</div>
      {REST.length > 0 && (
        <div className={`mt-[10vh] grid gap-x-10 gap-y-14 md:mt-[12vh] ${REST.length > 1 ? "md:grid-cols-2 lg:pl-[clamp(7rem,11vw,11rem)]" : "md:pl-[12%] lg:pl-[44%]"}`}>
          {REST.map((q, i) => (
            <div key={q.text} className={REST.length > 1 && i % 2 ? "md:mt-20" : ""}>
              <Bubble q={q} />
            </div>
          ))}
        </div>
      )}
      <div className="mt-[10vh] lg:pl-[clamp(7rem,11vw,11rem)]">
        <p className={`max-w-[46ch] text-pretty ${META_INK} leading-relaxed lg:max-w-none`}>
          Word for word from the <span className="whitespace-nowrap">in-app</span> feedback form. No names: nobody agreed to be famous.
        </p>
      </div>
    </section>
  );
}

/* ── Spec line, links, and how it was built ───────────────────────── */

function Report() {
  const [open, setOpen] = useState(false);
  const study = P.caseStudy ?? [];
  return (
    // one column: the spec line, then the last row full width, so the READ pill can park over its right end
    <div className="mt-[10vh] border-t border-[var(--ink)]/12 pt-8 lg:mt-[12vh]">
      <div className="max-w-[46ch]">
        <p className={label}>Built with</p>
        {/* Breaks fall between tools, never inside "LLMs via OpenRouter". */}
        <p className={`mt-3 text-balance ${META_INK} leading-relaxed`}>
          <span className="whitespace-nowrap">{W.commits} commits ·</span>{" "}
          {P.stack.map((s, i) => (
            <Fragment key={s}>
              <span className="whitespace-nowrap">
                {s}
                {i < P.stack.length - 1 && ","}
              </span>{" "}
            </Fragment>
          ))}
        </p>
      </div>
      <div className="mt-8">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
          <Visit href={W.href} />
          {study.length > 0 && (
            <button
              type="button"
              aria-expanded={open}
              aria-controls="writify-report"
              onClick={() => setOpen((o) => !o)}
              className="group inline-flex min-h-11 items-center gap-3 text-[15px] font-semibold"
            >
              <span className="underline decoration-[var(--acc)] decoration-2 underline-offset-[6px]">{open ? "Close" : "Read how I built it"}</span>
              <span aria-hidden className={`grid size-7 place-items-center rounded-full border border-[var(--ink)]/15 text-[16px] leading-none transition-transform duration-300 ${open ? "rotate-45" : "group-hover:rotate-90"}`}>
                +
              </span>
            </button>
          )}
          <NextLink href="/work/ai-admin">Next: AI Admin</NextLink>
        </div>
        {open && (
          <motion.section
            id="writify-report"
            aria-labelledby="writify-report-h"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE }}
            className={`relative mt-8 overflow-hidden rounded-[6px] bg-[var(--sheet)] px-5 py-7 md:px-10 md:py-10 ${PAPER_SHADOW}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-[var(--ink)]/12 pb-4">
              <h3 id="writify-report-h" className="text-[clamp(1.6rem,2.4vw,2.2rem)] leading-tight font-semibold tracking-[-0.03em]">
                How I built it
              </h3>
              <p className={label}>Writify, {P.when}</p>
            </div>
            <ol className="mt-8 gap-x-12 md:columns-2">
              {study.map((b, i) => (
                <li key={b.label} className="mb-8 grid break-inside-avoid grid-cols-[2rem_1fr] last:mb-0">
                  <span aria-hidden style={HAND} className="text-[1.9rem] leading-[0.8] font-bold text-[var(--amber)]">
                    {i + 1}
                  </span>
                  <div>
                    <h4 className="text-[15px] font-semibold">{b.label}</h4>
                    <p className={`mt-1.5 ${T.body} text-[var(--ink)]/75`}>{b.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.06] mix-blend-multiply" style={{ backgroundImage: GRAIN }} />
          </motion.section>
        )}
      </div>
    </div>
  );
}

export function WritifyChapter() {
  const reduce = useReduce();
  const one = useMotionValue(1);
  return (
    <Sheet meta={META} facts={<Facts meta={META} />}>
      <Opener meta={META} headline={(p) => <Headline p={reduce ? one : p} />} />
      {/* 12vh under the last row: the next sheet overlaps the bottom 6vh */}
      <div className="px-5 pb-[12vh] md:px-12">
        <Stats reduce={reduce} />
        <Voices reduce={reduce} />
        <Report />
      </div>
    </Sheet>
  );
}
