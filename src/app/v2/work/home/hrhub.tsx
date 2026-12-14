"use client";

// HRHub on the home page: one screen. The visual is the companies themselves, the chapter's punch-clock
// rack: the 30 named publicly on hrhub.uz, then 50 empty slots for the rest, so "80+" reads as a wall
// you can count, not a claim. Stacked (name row, wide short rack, way in) so it is not a twin of AI
// Admin's split. The whole story is on /work/hrhub.
import Link from "next/link";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { projects } from "@/lib/content";
import { EASE, ProjectIcon, Sheet, T, Visit, label, useReduce } from "../../kit";
import { LISTED, META, MORE, SCREW, STUBS } from "../hrhub";

const P = projects[2];
const [COUNT, ...WHAT] = P.unit.split(" "); // "80+", "companies"
const [STAFF, STAFF_LABEL] = P.stats![0]; // "2,500+", "employees use it"

// phones: the 4 logo stubs and the next 5 names, then one chip for the rest (4 rows, not 10)
const PHONE = new Set([...STUBS.filter((s) => s.logo), ...STUBS.filter((s) => !s.logo).slice(0, 5)].map((s) => s.name));

// lights off: the stub keeps its rack lip, the lamp catches its top edge instead of an ink hairline
const STUB =
  "relative flex min-h-10 items-center rounded-[4px] bg-[var(--sheet)] px-2 pt-2.5 pb-3 text-[11px] leading-[1.15] font-medium 2xl:min-h-14 2xl:px-3 2xl:text-[13.5px] shadow-[inset_0_-6px_0_var(--desk),inset_0_-7px_0_rgb(46_42_39/.12),0_1px_0_rgb(46_42_39/.08),0_4px_10px_-6px_rgb(40_20_0/.35)] lg:min-h-11 lg:px-2.5 lg:text-[12px] [[data-theme=dark]_&]:shadow-[inset_0_-6px_0_var(--desk),inset_0_1px_0_rgb(255_236_200/.06),0_4px_10px_-6px_rgb(0_0_0/.8)]";

// deg: nothing in a real rack sits square (small enough that no stub reaches its neighbour)
const TILT = [-0.6, 0.4, -0.2, 0.7, -0.4, 0.2, 0.5];

function Rack() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduce();
  const on = useInView(ref, { once: true, amount: 0.3 }) || reduce;
  return (
    <figure
      ref={ref}
      className="rounded-[14px] bg-[var(--desk)] p-3 shadow-[inset_0_1px_3px_rgb(40_20_0/.14)] md:p-5 [[data-theme=dark]_&]:shadow-[inset_0_1px_3px_rgb(0_0_0/.6)]"
    >
      <figcaption className="mb-4 flex flex-wrap sm:mb-6 items-center justify-between gap-x-4 gap-y-2">
        {/* the rack's header plate, two screws and all */}
        <span className={`flex items-center gap-2 rounded-[4px] bg-[var(--sheet)] px-2.5 py-1.5 shadow-[0_1px_0_rgb(46_42_39/.08)] ${label}`}>
          <i aria-hidden className={SCREW} />
          Who clocks in
          <i aria-hidden className={SCREW} />
        </span>
        <span className={`flex items-center gap-2 ${T.meta} text-[var(--ink)]/70`}>
          <span>
            {LISTED} named<span className="max-sm:hidden"> on hrhub.uz</span>
          </span>
          <i aria-hidden className="size-1 rounded-full bg-[var(--acc)]" />
          <i aria-hidden className="size-2.5 rounded-[2px] border border-dashed border-[var(--ink)]/40" />
          {MORE} more
        </span>
      </figcaption>
      <ul className="grid grid-cols-3 gap-x-1.5 gap-y-2 sm:grid-cols-5 sm:gap-y-3 lg:grid-cols-10 lg:gap-x-2 lg:gap-y-3 2xl:gap-x-3 2xl:gap-y-4">
        {STUBS.map((s, i) => (
          <motion.li
            key={s.name}
            initial={{ opacity: 0, y: -12 }}
            animate={on ? { opacity: 1, y: 0 } : undefined}
            whileHover={reduce ? undefined : { y: -4, transition: { type: "spring", stiffness: 500, damping: 26 } }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 22, delay: 0.15 + i * 0.03 }}
            style={{ rotate: TILT[i % TILT.length] }}
            className={`${STUB} ${PHONE.has(s.name) ? "" : "max-sm:hidden"}`}
          >
            {/* the punched slot of a time card, at stub size */}
            <span aria-hidden className="absolute top-1 left-1/2 h-1 w-4 -translate-x-1/2 rounded-full bg-[var(--desk)] shadow-[inset_0_1px_1px_rgb(46_42_39/.35)]" />
            {s.first && <span className="sr-only">{s.sector}, {s.n}: </span>}
            {s.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/logos/clients/${s.logo[0]}.png`} loading="lazy" alt={s.name} width={s.logo[2]} height={s.logo[3]} className="h-5 w-auto max-w-full object-contain lg:h-[22px] 2xl:h-7" />
            ) : (
              s.name
            )}
          </motion.li>
        ))}
        <li className={`${STUB} justify-center text-[var(--ink)]/70 tabular-nums sm:hidden`}>+{LISTED - PHONE.size} more named</li>
      </ul>
      {/* the rest are not listed publicly: empty slots, honest about it */}
      <div aria-hidden className="mt-4 grid grid-cols-10 gap-1 sm:mt-5 md:grid-cols-[repeat(25,minmax(0,1fr))]">
        {Array.from({ length: parseInt(MORE) }, (_, k) => (
          <motion.span
            key={k}
            initial={{ opacity: 0 }}
            animate={on ? { opacity: 1 } : undefined}
            transition={reduce ? { duration: 0 } : { duration: 0.5, ease: EASE, delay: 1.1 + k * 0.012 }}
            className="aspect-[3/1] rounded-[3px] border border-dashed border-[var(--ink)]/20 md:aspect-[2/1] [[data-theme=dark]_&]:border-[var(--ink)]/28"
          />
        ))}
      </div>
    </figure>
  );
}

export function HRHubScreen() {
  return (
    <Sheet meta={META} className="[[data-theme=dark]_&]:bg-[var(--sheet)]">
      <div className="mx-auto flex min-h-[100svh] w-full max-w-[1600px] flex-col justify-center gap-8 px-5 pt-20 pb-[calc(6vh+3rem)] md:px-12 lg:gap-8 lg:pt-24 lg:pb-[calc(6vh+2rem)]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 0.9, ease: EASE }}
          className="lg:flex lg:items-end lg:justify-between lg:gap-12"
        >
          <div>
            <h2 id="hrhub-name" tabIndex={-1} className="flex items-center gap-[.2em] text-[clamp(2.5rem,4vw,4rem)] leading-[.9] font-semibold tracking-[-0.05em] outline-none">
              <ProjectIcon id="hrhub" className="size-[.78em] rounded-[22%]" />
              {P.title}
            </h2>
            <p className={`mt-4 flex flex-wrap items-center gap-x-3 ${T.meta} text-[var(--ink)]/70`}>
              {P.role}
              <i aria-hidden className="size-1 rounded-full bg-[var(--acc)]" />
              {P.when}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-4 lg:mt-0">
            <p className="max-w-[17ch] text-[clamp(1.4rem,2.1vw,2.1rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-balance text-[var(--mute)]">
              <span className="text-[var(--ink)]">
                {COUNT} {WHAT.join(" ")}
              </span>{" "}
              run their teams on it.
            </p>
            <p className="flex items-baseline gap-3">
              <span className="text-[clamp(2rem,3vw,3rem)] leading-none font-semibold tracking-[-0.04em] text-[var(--amber)] tabular-nums">{STAFF}</span>
              <span className={`${T.meta} text-[var(--ink)]/70`}>{STAFF_LABEL}</span>
            </p>
          </div>
        </motion.div>
        <Rack />
        <div className="flex flex-wrap items-center gap-3 lg:justify-end">
          <Link
            href="/work/hrhub"
            className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-[var(--ink)] py-2 pr-2 pl-5 text-[15px] font-semibold text-[var(--paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
          >
            Read the story<span className="sr-only"> of HRHub</span>
            <span aria-hidden className="grid size-8 place-items-center rounded-full bg-[var(--acc)] text-[var(--night)]">
              <svg viewBox="0 0 24 24" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12h16M14 6l6 6-6 6" />
              </svg>
            </span>
          </Link>
          {/* ponytail: under 380px the pair wraps to two rows; the story link is the one that matters */}
          <span className="max-[379px]:hidden">
            <Visit href={P.href!} />
          </span>
        </div>
      </div>
    </Sheet>
  );
}
