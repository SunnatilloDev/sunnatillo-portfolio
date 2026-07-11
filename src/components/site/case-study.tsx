"use client";
import type { Project } from "@/lib/content";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogClose,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

// Opens a project's deep-dive in a reader dialog styled like an engineering log.
// Radix handles focus-trap, escape and body-scroll-lock (so the pinned Work
// section can't cycle projects while it's open).
export function CaseStudy({ p }: { p: Project }) {
  if (!p.caseStudy?.length) return null;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="group inline-flex h-9 items-center gap-2 border hairline px-4 font-mono text-xs uppercase tracking-[0.14em] text-ink transition-colors hover:bg-ink/[0.04]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
          Case study
          <span className="transition-transform group-hover:translate-x-0.5">→</span>
        </button>
      </DialogTrigger>

      <DialogContent className="flex max-h-[86vh] w-[92vw] max-w-3xl flex-col overflow-hidden rounded-2xl border hairline bg-paper/95 shadow-[0_40px_120px_-24px_rgba(0,0,0,0.55)] backdrop-blur-2xl">
        <div className="shrink-0 border-b hairline px-6 py-5 md:px-8 md:py-6">
          <div className="mb-3 flex items-center justify-between">
            <span className="label tnums">{p.id} · case study</span>
            <DialogClose
              aria-label="Close"
              className="label transition-colors hover:text-accent"
            >
              esc ✕
            </DialogClose>
          </div>
          <DialogTitle asChild>
            <h3 className="font-display text-3xl font-bold uppercase leading-none text-ink md:text-4xl">
              {p.title}
            </h3>
          </DialogTitle>
          <p className="label mt-2 text-accent">{p.role}</p>
          <DialogDescription asChild>
            <p className="font-display tnums mt-3 text-sm font-semibold uppercase text-ink/80 md:text-base">
              {p.metric}
            </p>
          </DialogDescription>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 md:px-8 md:py-7">
          <div className="space-y-6">
            {p.caseStudy.map((s, i) => (
              <section
                key={s.label}
                className="border-t hairline pt-5 first:border-t-0 first:pt-0"
              >
                <div className="mb-2 flex items-baseline gap-3">
                  <span className="font-mono text-xs tabular-nums text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="label">{s.label}</span>
                </div>
                <p className="max-w-[62ch] text-[15px] leading-relaxed text-ink/80">
                  {s.body}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t hairline pt-6">
            <div className="flex flex-wrap gap-2">
              {p.stack.map((s) => (
                <span
                  key={s}
                  className="border hairline px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-ink/70"
                >
                  {s}
                </span>
              ))}
            </div>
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
        </div>
      </DialogContent>
    </Dialog>
  );
}
