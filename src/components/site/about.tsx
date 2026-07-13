"use client";
import { motion, useReducedMotion } from "framer-motion";
import { about, profile } from "@/lib/content";
import { Section } from "./section";

const OWNERSHIP = ["DB", "API", "UI"];

export function About() {
  const reduce = useReducedMotion();
  return (
    <Section id="about" side="left">
      <div className="rounded-xl border hairline bg-paper/80 p-6 backdrop-blur-xl shadow-[0_30px_80px_-20px_rgba(22,24,27,0.25)] md:p-7">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border hairline bg-panel">
            <span className="font-display text-lg font-bold leading-none text-ink">SR</span>
          </div>
          <div>
            <p className="font-display text-xl font-bold uppercase leading-none text-ink">
              S. Ruzmetov
            </p>
            <p className="label tnums mt-1.5 leading-tight">
              {about.model}
              <span className="hidden md:inline"> · {profile.coords}</span>
            </p>
          </div>
        </div>

        <dl className="mt-6 border-t hairline">
          {about.specs.map(([k, v], idx) => (
            <motion.div
              key={k}
              initial={reduce ? false : { opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, amount: 0.6 }}
              transition={{ duration: 0.5, delay: reduce ? 0 : idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-[5.5rem_1fr] gap-3 border-b hairline py-3"
            >
              <dt className="label pt-0.5">{k}</dt>
              <dd className="text-sm leading-snug text-ink/80">{v}</dd>
            </motion.div>
          ))}
        </dl>

        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="label text-ink">ownership</span>
            <span className="label text-accent">full ownership</span>
          </div>
          <div className="flex gap-1.5">
            {OWNERSHIP.map((seg, idx) => (
              <div key={seg} className="flex-1">
                <div className="h-1.5 overflow-hidden rounded-sm bg-ink/10">
                  <motion.div
                    initial={reduce ? false : { scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: false }}
                    transition={{ duration: 0.5, delay: reduce ? 0 : 0.2 + idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
                    style={{ originX: 0 }}
                    className="h-full w-full rounded-sm bg-accent"
                  />
                </div>
                <span className="label mt-1.5 block text-ink/50">{seg}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-6 border-t hairline pt-4 text-sm leading-relaxed text-ink/70">
          <span className="text-accent">/ </span>
          {about.note}
        </p>
      </div>
    </Section>
  );
}
