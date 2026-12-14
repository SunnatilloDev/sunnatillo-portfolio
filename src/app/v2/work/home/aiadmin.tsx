"use client";

// AI Admin on the home page: one night screen. 02:47, the owner is asleep, and the real demo chat
// replays once as you arrive: she asks, it types, it answers, she leaves her number, the clock turns 02:48.
// Left: the name, its line, one figure and the way in. The whole story is /work/ai-admin.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { selected } from "@/lib/content";
import { EASE, ProjectIcon, Sheet, T, Visit, useReduce } from "../../kit";
import { CHAT, CYR, META } from "../aiadmin";

const A = selected.aiadmin;
const fmt = (n: number) => n.toLocaleString("en-US");
const LEADS = A.totals[2];
const HAND = { fontFamily: "var(--font-hand)" };
const FOOTNOTE = "A real conversation from the aiadmin.uz demo. Her number is hidden.";

// the replay: [ms after it comes into view, messages shown, typing]. An AI line is typed before it lands.
const STEPS: [number, number, boolean][] = [
  [300, 1, false],
  [1100, 1, true],
  [2300, 2, false],
  [3300, 3, false],
  [4000, 3, true],
  [4900, 4, false],
];

function useReplay(on: boolean, reduce: boolean) {
  const [s, set] = useState({ shown: 1, typing: false }) // her first message is already there;
  useEffect(() => {
    if (!on || reduce) return;
    const t = STEPS.map(([ms, shown, typing]) => setTimeout(() => set({ shown, typing }), ms));
    return () => t.forEach(clearTimeout);
  }, [on, reduce]);
  return reduce ? { shown: CHAT.length, typing: false } : s;
}

const Dots = () => (
  <span aria-hidden className="flex h-11 w-[68px] items-center justify-center gap-1.5 rounded-[18px] rounded-br-[6px] bg-[var(--acc)]">
    {[0, 1, 2].map((i) => (
      <motion.i
        key={i}
        className="size-1.5 rounded-full bg-[var(--night)]"
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
      />
    ))}
  </span>
);

export function AIAdminScreen() {
  const reduce = useReduce();
  const chat = useRef<HTMLOListElement>(null);
  const seen = useInView(chat, { once: true, amount: 0.25 });
  const { shown, typing } = useReplay(seen, reduce);
  const late = shown === CHAT.length; // the last line landed: 02:48

  return (
    // lights off --paper turns dark; on this night sheet it means light type, so it follows --ink (as in the chapter)
    <Sheet meta={META} className="[html[data-theme=dark]_&]:[--paper:var(--ink)] [[data-theme=dark]_&]:bg-[var(--desk)]">

      {/* phone: name, the chat, figures, the way in. md up: those three on the left, the chat on the right */}
      <div className="relative mx-auto grid min-h-[100svh] w-full max-w-[1600px] content-center gap-y-8 px-5 pt-[max(110px,14vh)] pb-[calc(6vh+44px)] md:grid-cols-12 md:gap-x-8 md:gap-y-[5vh] md:px-12 md:pb-[calc(6vh+40px)]">
        <div className="md:col-span-5 md:row-start-1 md:self-end">
          <h2 id="ai-admin-name" tabIndex={-1} className="flex items-center gap-[.22em] text-[clamp(2.5rem,4vw,4rem)] leading-none font-semibold tracking-[-0.05em] text-[var(--acc)] outline-none">
            <ProjectIcon id="ai-admin" className="size-[.78em] rounded-[22%]" />
            AI Admin
          </h2>
          <ul className={`mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 ${T.meta} text-white/60`}>
            {META.kicker.slice(0, 3).map((k, i) => (
              <li key={i} className="flex items-center gap-3">
                {i > 0 && <i aria-hidden className="size-1 rounded-full bg-[var(--acc)]" />}
                {k}
              </li>
            ))}
          </ul>

          <p className="mt-[4vh] max-w-[14ch] text-[clamp(1.4rem,2.1vw,2.1rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-white/45">
            A seller that <span className="whitespace-nowrap text-[var(--paper)]">never sleeps.</span>
          </p>
        </div>

        <div className="order-3 md:col-span-5 md:row-start-2 md:self-start">
          <dl className="max-w-[22rem] border-t border-white/12 pt-3">
            <dt className="sr-only">Leads</dt>
            <dd className="text-[clamp(2.2rem,3.4vw,3.2rem)] leading-none font-semibold tracking-[-0.045em] text-[var(--acc)] tabular-nums">{fmt(LEADS[0])}</dd>
            <dd className="mt-2 text-[13px] leading-snug text-white/60 [text-wrap:balance]">ended as leads with a name and a number, the way hers did</dd>
          </dl>

          <div className="mt-[5vh] flex flex-wrap items-center gap-3">
            <Link
              href="/work/ai-admin"
              className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-[var(--acc)] py-2 pr-2 pl-5 text-[15px] font-semibold text-[var(--night)] focus-visible:outline-[var(--acc)]!"
            >
              Read the story<span className="sr-only"> of AI Admin</span>
              <span aria-hidden className="grid size-8 place-items-center rounded-full bg-[var(--night)] text-[var(--acc)]">
                <svg viewBox="0 0 24 24" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 12h16M14 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
            <span className="max-[379px]:hidden [&_a]:min-h-12 [&_a:focus-visible]:outline-[var(--acc)]!">
              <Visit href={A.href} dark />
            </span>
          </div>
        </div>

        {/* the scene: the clock, then the real chat replayed */}
        <figure className="order-2 w-full md:max-w-[46rem] md:justify-self-end md:col-span-6 md:col-start-7 md:row-span-2 md:row-start-1 md:self-center">
          <div className="flex items-baseline gap-4 border-b border-white/10 pb-3">
            <p aria-label={late ? "02:48" : "02:47"} className="flex text-[clamp(2.4rem,4vw,3.75rem)] leading-none font-semibold tracking-[-0.04em] text-[var(--paper)] tabular-nums">
              <span aria-hidden>02</span>
              <motion.span aria-hidden animate={reduce ? undefined : { opacity: [1, 0.25, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                :
              </motion.span>
              <span aria-hidden>4</span>
              <span aria-hidden className="relative inline-block overflow-hidden">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={late ? 8 : 7}
                    className={`inline-block ${late ? "text-[var(--acc)]" : ""}`}
                    initial={{ y: "-100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ duration: 0.5, ease: EASE }}
                  >
                    {late ? 8 : 7}
                  </motion.span>
                </AnimatePresence>
              </span>
            </p>
            <p className={`${T.meta} text-white/60`}>
              One night. <span className="text-white/45">The owner is asleep.</span>
            </p>
          </div>

          <ol ref={chat} className="mt-5 space-y-3.5">
            {CHAT.map((m, i) => {
              const on = i < shown;
              const dots = typing && i === shown && m.ai;
              return (
                <li key={m.text} className={`relative flex flex-col ${m.ai ? "items-end" : "items-start"}`}>
                  {dots && (
                    <span className="absolute top-0 right-9">
                      <Dots />
                    </span>
                  )}
                  <motion.div
                    initial={false}
                    animate={on ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className={`flex max-w-[94%] flex-col md:max-w-[88%] ${m.ai ? "items-end" : "items-start"}`}
                  >
                    <div className={`flex items-end gap-2 ${m.ai ? "flex-row-reverse" : ""}`}>
                      {m.ai ? <ProjectIcon id="ai-admin" className="size-7 rounded-full" /> : <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10 text-[12px] font-semibold text-white/70">D</span>}
                      <p
                        lang={m.lang}
                        style={m.lang === "uz-Cyrl" ? CYR : undefined}
                        className={`rounded-[18px] px-4 py-2.5 text-[15px] leading-[1.38] min-[1700px]:text-[17px] ${
                          m.ai ? "rounded-br-[6px] bg-[var(--acc)] text-[var(--night)]" : "rounded-bl-[6px] bg-white/[.08] text-[var(--paper)] shadow-[inset_0_0_0_1px_rgb(255_255_255/.06)]"
                        }`}
                      >
                        <span className="sr-only">{m.ai ? "AI Admin: " : "Dilnoza: "}</span>
                        {m.text}
                      </p>
                    </div>
                    <p style={HAND} className={`mt-1 px-9 text-[16px] md:text-[18px] min-[1700px]:text-[20px] ${i > 1 ? "max-md:hidden" : ""} leading-[1.1] font-medium text-white/55 [text-wrap:balance] ${m.ai ? "text-right" : ""}`}>
                      {m.gloss}
                    </p>
                  </motion.div>
                </li>
              );
            })}
          </ol>
          <figcaption className="mt-5 border-t border-white/10 pt-3 text-[12px] leading-snug text-white/50">{FOOTNOTE}</figcaption>
        </figure>
      </div>
    </Sheet>
  );
}
