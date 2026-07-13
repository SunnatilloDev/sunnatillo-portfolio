"use client";
import { motion, useReducedMotion } from "framer-motion";
import { toolkit, skillGroups, type Tech } from "@/lib/content";
import { TECH_ICONS } from "@/lib/tech-icons";
import { Section } from "./section";
import { cn } from "@/lib/utils";

export function Toolkit() {
  const reduce = useReducedMotion();
  const order = (t: Tech) => toolkit.indexOf(t); // flat index for the L→R stagger

  return (
    <Section id="toolkit" side="bottom">
      <header className="mb-7 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <h2 className="font-display text-3xl font-bold uppercase leading-none text-ink md:text-4xl">
          The stack I reach for
        </h2>
        <p className="max-w-sm text-sm leading-relaxed text-ink/60 md:text-right">
          Grouped by where it runs.
          <span className="hidden md:inline">
            {" "}Dots count how many of my four live platforms actually run on it.
          </span>
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        {skillGroups.map((g) => {
          const items = toolkit.filter((t) => t.group === g.key);
          return (
            <div
              key={g.key}
              className="md:border-l md:hairline md:pl-6 md:first:border-l-0 md:first:pl-0"
            >
              <div className="mb-3 flex items-baseline gap-2">
                <span className="label text-ink">{g.label}</span>
                <span className="label tnums text-ink/40">· {items.length}</span>
              </div>
              <ul className="grid grid-cols-2 gap-2.5">
                {items.map((t) => (
                  <Cap key={t.label} t={t} i={order(t)} reduce={!!reduce} />
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function Cap({ t, i, reduce }: { t: Tech; i: number; reduce: boolean }) {
  const ic = TECH_ICONS[t.icon];
  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.6 }}
      transition={{ duration: 0.4, delay: reduce ? 0 : i * 0.04, ease: [0.16, 1, 0.3, 1] }}
    >
      <div
        className={cn(
          "flex h-full select-none flex-col gap-2 rounded-md bg-panel p-3 transition-transform duration-150 hover:-translate-y-0.5",
          t.multiplier
            ? "shadow-[0_2px_0_var(--color-accent)] hover:shadow-[0_4px_0_var(--color-accent)]"
            : "shadow-[0_2px_0_var(--color-aluminum)] hover:shadow-[0_4px_0_var(--color-aluminum)]",
        )}
      >
        {ic?.kind === "logo" ? (
          <svg
            viewBox="0 0 24 24"
            className={cn("h-5 w-5", t.multiplier ? "text-accent" : "text-ink")}
            fill="currentColor"
            aria-hidden
          >
            <path d={ic.path} />
          </svg>
        ) : null}

        <span className="font-mono text-[11px] leading-none text-ink">{t.label}</span>

        {t.multiplier ? (
          <span className="label leading-tight text-accent">primary multiplier</span>
        ) : typeof t.platforms === "number" ? (
          <span
            className="flex items-center gap-1"
            title={`runs on ${t.platforms} of 4 shipped platforms`}
          >
            {[0, 1, 2, 3].map((k) => (
              <span
                key={k}
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  k < t.platforms! ? "bg-ink" : "bg-ink/20",
                )}
              />
            ))}
          </span>
        ) : (
          <span className="font-mono text-[9px] leading-tight text-ink/45">{t.tag}</span>
        )}
      </div>
    </motion.li>
  );
}
