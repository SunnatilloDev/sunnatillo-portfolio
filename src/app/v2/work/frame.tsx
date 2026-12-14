"use client";

// Selected work: the intro on the desk, the four chapter sheets laid over it, and a
// last sheet with the rest. The folder above is the contents, so there is no list here.
import { Fragment, useRef } from "react";
import { motion, useMotionValue } from "framer-motion";
import { github, otherWork, profile } from "@/lib/content";
import { Brand, Fill, ProjectIcon, READ_MIN, T, enter, label, setRead, useP, useRead, useReduce, type Read } from "../kit";
import { AIAdminChapter } from "./aiadmin";
import { DurbinChapter } from "./durbin";
import { HRHubChapter } from "./hrhub";
import { WritifyChapter } from "./writify";

function Intro() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReduce();
  const live = useP(ref, ["start 0.8", "start 0.15"]);
  const settled = useMotionValue(1);
  const p = reduce ? settled : live; // reduced motion: the Fill rests settled
  return (
    <section ref={ref} id="work" aria-labelledby="work-title" className="px-5 pt-[16vh] pb-[20vh] md:px-12">
      <p className={`border-t border-[var(--ink)]/12 pt-4 ${label}`}>Selected work</p>
      <div className="mt-[8vh] grid gap-8 md:grid-cols-12 md:items-end">
        <h2 id="work-title" className={`${T.headline} text-[var(--mute)] md:col-span-7`}>
          <Fill p={p} at={[0.15, 0.7]}>
            Four of many.
          </Fill>
        </h2>
        <motion.p {...enter} className={`${T.lead} max-w-[30ch] text-[var(--ink)] md:col-span-5 md:col-start-8 md:pb-[.35em]`}>
          I&apos;ve shipped more than fits on one page. These are the four I&apos;d show you first. The rest are at the end.
        </motion.p>
        <ReadChoice />
      </div>
    </section>
  );
}

/* ── Story or facts: two divider cards with the time on the tab ──────── */

const HAND = { fontFamily: "var(--font-hand)", color: "color-mix(in oklab,var(--acc2) 72%,var(--ink))" };
const IDS = ["writify", "ai-admin", "hrhub", "durbin"];
const SEL = "shadow-[0_1px_0_color-mix(in_srgb,var(--ink)_6%,transparent),0_18px_30px_-16px_rgb(40_20_0/.5)]";
// The selected look is CSS keyed on <html data-read>, so it is right before hydration. Literal strings: Tailwind reads them.
const LOOK: Record<Read, { card: string; title: string; tab: string; on: string; off: string }> = {
  story: {
    card: `-translate-y-[3px] ${SEL} [[data-read=facts]_&]:translate-y-0 [[data-read=facts]_&]:shadow-[0_1px_0_color-mix(in_srgb,var(--ink)_6%,transparent),0_10px_20px_-16px_rgb(40_20_0/.35)]`,
    title: "text-[var(--ink)] [[data-read=facts]_&]:text-[var(--ink)]/70",
    tab: "bg-[var(--acc)] text-[var(--night)] [[data-read=facts]_&]:bg-[var(--sheet)] [[data-read=facts]_&]:text-[var(--ink)]/70",
    on: "inline-block [[data-read=facts]_&]:hidden",
    off: "hidden [[data-read=facts]_&]:inline-block",
  },
  facts: {
    card: "shadow-[0_1px_0_color-mix(in_srgb,var(--ink)_6%,transparent),0_10px_20px_-16px_rgb(40_20_0/.35)] [[data-read=facts]_&]:-translate-y-[3px] [[data-read=facts]_&]:shadow-[0_1px_0_color-mix(in_srgb,var(--ink)_6%,transparent),0_18px_30px_-16px_rgb(40_20_0/.5)]",
    title: "text-[var(--ink)]/70 [[data-read=facts]_&]:text-[var(--ink)]",
    tab: "bg-[var(--sheet)] text-[var(--ink)]/70 [[data-read=facts]_&]:bg-[var(--acc)] [[data-read=facts]_&]:text-[var(--night)]",
    on: "hidden [[data-read=facts]_&]:inline-block",
    off: "inline-block [[data-read=facts]_&]:hidden",
  },
};
const COPY: Record<Read, [string, string]> = {
  story: ["The whole story", "Real chats, real clients, photos, and how each was built."],
  facts: ["Just the facts", "Role, dates, the numbers, the live link."],
};

// The same four app icons: a route for the story, an index for the facts.
function Marks({ m }: { m: Read }) {
  if (m === "facts")
    return (
      <span aria-hidden className="grid w-fit grid-cols-2 gap-1">
        {IDS.map((id) => (
          <ProjectIcon key={id} id={id} className="size-[18px]" />
        ))}
      </span>
    );
  return (
    <span aria-hidden className="flex h-[40px] items-center">
      {IDS.map((id, i) => (
        <Fragment key={id}>
          {i > 0 && <i className="w-3 border-t border-dashed border-[var(--ink)]/25" />}
          <ProjectIcon id={id} className="size-5" />
        </Fragment>
      ))}
    </span>
  );
}

function Option({ m, mode }: { m: Read; mode: Read }) {
  const l = LOOK[m];
  return (
    <label
      className="relative block cursor-pointer rounded-[6px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[var(--ink)]"
      style={{ rotate: m === "story" ? "-0.6deg" : "0.5deg" }}
    >
      <input type="radio" name="v2-read" value={m} checked={mode === m} onChange={() => setRead(m)} className="sr-only" />
      <span
        className={`block rounded-[6px] bg-[var(--sheet)] px-3.5 pt-4 pb-3.5 transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(.2,.75,.2,1)] motion-reduce:transition-none md:px-[18px] md:pt-[18px] md:pb-4 ${l.card}`}
      >
        <Marks m={m} />
        <span className={`mt-3 block text-[16px] font-semibold tracking-[-0.02em] md:text-[18px] ${l.title}`}>{COPY[m][0]}</span>
        <span className="mt-1 block text-[13px] leading-[1.35] font-medium text-[var(--ink)]/70">{COPY[m][1]}</span>
      </span>
      {/* the tab sits after the card so the radio reads its title first, then the time */}
      <span
        className={`absolute bottom-[calc(100%-1px)] left-2.5 flex h-[22px] items-center gap-1.5 rounded-t-[8px] px-2.5 text-[11px] font-semibold tabular-nums md:left-3.5 ${l.tab}`}
      >
        <svg aria-hidden viewBox="0 0 28 28" className={`size-3 rounded-full bg-[var(--night)] ${l.on}`}>
          <path d="M8.5 14.5l3.6 3.6 7.4-7.6" fill="none" stroke="var(--acc)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <i aria-hidden className={`size-3 rounded-full shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--ink)_22%,transparent)] ${l.off}`} />
        About {READ_MIN[m]} min
      </span>
    </label>
  );
}

function ReadChoice() {
  const mode = useRead();
  return (
    <fieldset className="mt-4 min-w-0 md:col-span-5 md:col-start-8 md:mt-[5vh]">
      <legend className="text-[15px] font-medium text-[var(--ink)]/75">How much time do you have?</legend>
      {/* 34px: room for the tabs */}
      <div className="mt-[34px] grid grid-cols-2 gap-2.5 md:gap-4">
        <Option m="story" mode={mode} />
        <Option m="facts" mode={mode} />
      </div>
      <p style={HAND} className="mt-3.5 -rotate-3 text-right text-[21px] leading-none font-bold md:text-[24px]">
        in a rush? no hard feelings
      </p>
      <p className={`mt-5 ${T.meta} text-[var(--ink)]/70`}>Switch anytime from any project. I&apos;ll remember your pick on this device.</p>
    </fieldset>
  );
}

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
      <Intro />
      <WritifyChapter />
      <AIAdminChapter />
      <HRHubChapter />
      <DurbinChapter />
      <Colophon />
    </div>
  );
}
