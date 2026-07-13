"use client";
import { motion, useReducedMotion } from "framer-motion";
import { profile } from "@/lib/content";
import { buttonClass } from "@/components/ui/button";
import { Section } from "./section";

export function Contact() {
  const reduce = useReducedMotion();
  return (
    <Section id="contact" side="bottom">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.4 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-xl border hairline bg-paper/80 p-6 backdrop-blur-xl shadow-[0_30px_80px_-20px_rgba(22,24,27,0.25)] md:p-8"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              className="font-display text-4xl font-extrabold uppercase leading-[0.9] text-ink md:text-5xl"
              style={{ fontVariationSettings: '"wdth" 110' }}
            >
              Let&apos;s build
              <br />
              something.
            </h2>
            <a href={`mailto:${profile.email}`} className={buttonClass("solid", "mt-5")}>
              {profile.email}
            </a>
          </div>

          <div className="flex flex-col gap-4 md:items-end">
            <span className="inline-flex items-center gap-2 self-start rounded-full border hairline bg-panel/60 px-3 py-1.5 md:self-auto">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
              <span className="label text-ink">open to work · uzbekistan utc+5 · remote</span>
            </span>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {profile.socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    className="group inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.14em] text-ink transition-colors hover:text-accent"
                  >
                    {s.label}
                    <span className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* finish-line: 1px accent baseline sweeps L→R */}
        <div className="relative mt-6 h-px w-full bg-[var(--hairline)]">
          <motion.div
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: false }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            style={{ originX: 0 }}
            className="h-px w-full bg-accent"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <span className="label">© {profile.name}</span>
          <span className="label hidden sm:inline">built with next · r3f · gsap</span>
        </div>
      </motion.div>
    </Section>
  );
}
