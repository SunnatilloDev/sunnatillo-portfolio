"use client";
import { useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { projects, type Project } from "@/lib/content";
import { TECH_ICONS } from "@/lib/tech-icons";
import { workProject } from "@/components/three/scene-bus";
import { CaseStudy } from "./case-study";

export function Work() {
  const active = useSyncExternalStore(workProject.sub, workProject.get, () => 0);
  const reduce = useReducedMotion();

  return (
    // Tall section: the card stays pinned (sticky) while scrolling cycles through
    // every project, then releases and scrolls away with the page.
    // ponytail: 260vh ≈ ~40vh of scroll per project before the card lets go.
    <section id="work" className="relative scroll-mt-16" style={{ minHeight: "260vh" }}>
      <div className="sticky top-0 flex h-screen items-center px-6 py-24 md:px-10">
        <div className="w-full md:ml-auto md:max-w-xl">
          <header className="mb-6 flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-bold uppercase leading-none text-ink md:text-4xl">
              Selected work
            </h2>
            <p className="label hidden max-w-[9rem] text-right leading-tight md:block">
              scroll to route to the display ↓
            </p>
          </header>

          <ul className="border-t hairline">
            {projects.map((p, i) => (
              <li key={p.id} className="relative border-b hairline">
                {i === active ? (
                  <ActivePlate p={p} reduce={!!reduce} />
                ) : (
                  <button
                    type="button"
                    onMouseEnter={() => workProject.set(i)}
                    onFocus={() => workProject.set(i)}
                    className="group flex w-full items-baseline gap-3 py-4 text-left"
                  >
                    <span className="label tnums text-ink/45">{p.id}</span>
                    <span className="font-display text-sm font-semibold uppercase text-ink transition-colors group-hover:text-accent">
                      {p.title}
                    </span>
                    <span className="label hidden text-ink/35 sm:inline">·</span>
                    <span className="label tnums hidden text-ink/55 sm:inline">{p.unit}</span>
                    <span className="label tnums ml-auto text-ink/45">{p.year}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function ActivePlate({ p, reduce }: { p: Project; reduce: boolean }) {
  return (
    <>
      {/* leader-line toward the MacBook screen (parked left this beat). Kept
          outside the clipped plate so the plate's wipe never clips it. */}
      {!reduce && (
        <div className="pointer-events-none absolute right-full top-6 mr-3 hidden items-center gap-2 md:flex">
          <span className="label whitespace-nowrap text-accent">▸ on screen</span>
          <svg width="44" height="8" viewBox="0 0 44 8" className="overflow-visible">
            <motion.path
              d="M0 4 H44"
              stroke="var(--accent)"
              strokeWidth="1"
              fill="none"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: false }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        </div>
      )}

      {/* Reveal keyed to the project change (same trigger as the on-screen
          browser crossfade), so DOM + screen load together. Opacity/translate —
          never a clip that could hard-cut content if the animation is interrupted. */}
      <motion.div
        key={p.id}
        initial={reduce ? false : { opacity: 0.55, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="my-3 rounded-xl border hairline bg-paper/80 p-5 backdrop-blur-xl shadow-[0_30px_80px_-20px_rgba(22,24,27,0.25)] md:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <span className="label tnums text-ink/50">{p.id}</span>
          <span className="hidden items-center gap-1.5 text-accent md:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
            <span className="label text-accent">routing to display</span>
          </span>
        </div>

        <h3 className="font-display text-3xl font-bold uppercase leading-none text-ink md:text-4xl">
          {p.title}
        </h3>
        <p className="label mt-2 text-accent">{p.role}</p>

        <p className="font-display tnums mt-5 text-base font-semibold uppercase leading-tight text-ink md:text-lg">
          {p.metric}
        </p>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/70">
          {p.summary}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {p.stack.map((s) => {
            const ic = TECH_ICONS[slug(s)];
            return (
              <span
                key={s}
                className="inline-flex items-center gap-1.5 border hairline px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-ink/70"
              >
                {ic?.kind === "logo" ? (
                  <svg viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor" aria-hidden>
                    <path d={ic.path} />
                  </svg>
                ) : null}
                {s}
              </span>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <CaseStudy p={p} />
          {p.href && (
            <a
              href={p.href}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-ink transition-colors hover:text-accent"
            >
              Open live
              <span className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                ↗
              </span>
            </a>
          )}
        </div>
      </motion.div>
    </>
  );
}

// Map a stack label (e.g. "Next.js") to a tech-icon key, best-effort.
const STACK_ICON: Record<string, string> = {
  "Next.js": "nextdotjs",
  NestJS: "nestjs",
  PostgreSQL: "postgresql",
  Claude: "claude",
  Prisma: "prisma",
  React: "react",
  TypeScript: "typescript",
};
function slug(s: string) {
  return STACK_ICON[s] ?? "";
}
