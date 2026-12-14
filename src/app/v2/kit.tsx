"use client";

// Shared pieces of /v2: scroll progress, the reading Fill, grain, the letter roll,
// and the frame every Selected work chapter sits in (sheet, opener, next link).
// The type scale and tokens below are the one system all four chapters use.
import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import type Lenis from "lenis";
import { siApple, siGithub, siInstagram, siTelegram } from "simple-icons";

type Offset = NonNullable<NonNullable<Parameters<typeof useScroll>[0]>["offset"]>;

// Lenis already smooths the scroll. The pass-through transform keeps framer-motion
// off the native ScrollTimeline path, which mis-maps long sticky sections.
export function useP(ref: RefObject<HTMLElement | null>, offset: Offset) {
  return useTransform(useScroll({ target: ref, offset }).scrollYProgress, (v) => v);
}

export const EASE = [0.2, 0.75, 0.2, 1] as const;

// Hydration-safe media queries: the server renders the "false" version, the client corrects it after
// hydration. (framer's useReducedMotion reads the OS on the first client render, which breaks hydration.)
export function useMedia(q: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(q);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(q).matches,
    () => false,
  );
}
export const useReduce = () => useMedia("(prefers-reduced-motion: reduce)");
// Too short for a pinned scene (200% zoom, landscape phones): pins fall back to plain flow.
export const SHORT = "(max-height: 560px)";

// Enter pattern for blocks: rise 40px and fade, once.
export const enter = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-10% 0px" },
  transition: { duration: 1, ease: EASE },
} as const;

/* Type scale (T1..T7) and shared surfaces. Tailwind classes, so they read in place. */
export const T = {
  name: "text-[clamp(4.5rem,15vw,16rem)] leading-[.86] font-semibold tracking-[-0.055em]",
  headline: "text-[clamp(2.6rem,6vw,6.6rem)] leading-[.98] font-semibold tracking-[-0.045em]",
  figure: "text-[clamp(3.6rem,7vw,7.5rem)] leading-none font-semibold tracking-[-0.05em] text-[var(--amber)] tabular-nums",
  lead: "text-[clamp(1.3rem,2.1vw,1.9rem)] leading-[1.25] font-medium tracking-[-0.015em]",
  body: "text-[15px] leading-relaxed",
  label: "text-[12px] font-semibold tracking-[0.08em] uppercase",
  meta: "text-[13px] font-medium tabular-nums",
} as const;
// on paper: label/meta at ink/70 (4.5:1 on every paper tone), body at ink/75. On night: white/55 and white/70.
export const label = `${T.label} text-[var(--ink)]/70`;

export const PAPER_SHADOW = "shadow-[0_40px_80px_-40px_rgb(40_20_0/.45),0_1px_0_rgb(46_42_39/.06)]";

// A word that arrives in the accent and settles to grey as you read past it.
export function Fill({
  p,
  at,
  children,
  className = "",
  to = "var(--acc)",
}: {
  p: MotionValue<number>;
  at: [number, number];
  children: ReactNode;
  className?: string;
  to?: string;
}) {
  const o = useTransform(p, at, [1, 0]);
  // plain text: the accent copy is a ::after (globals.css .fill), so the words exist once for search and copy
  if (typeof children === "string")
    return (
      <motion.span data-fill={children} style={{ "--fo": o, "--fc": to } as unknown as CSSProperties} className={`fill relative inline-block ${className}`}>
        {children}
      </motion.span>
    );
  return (
    <span className={`relative inline-block ${className}`}>
      {children}
      <motion.span aria-hidden style={{ opacity: o, color: to }} className="absolute inset-0">
        {children}
      </motion.span>
    </span>
  );
}

export const Letters = ({ text, delay }: { text: string; delay: number }) => (
  <span className="up inline-block overflow-hidden pb-[0.06em]">
    {[...text].map((c, i) => (
      <span key={i} style={{ animationDelay: `${delay + i * 0.035}s` }}>
        {c}
      </span>
    ))}
  </span>
);

// Letters that roll up on hover (nav, links).
export const Roll = ({ children }: { children: string }) => (
  <span className="roll">
    <span className="sr-only">{children}</span>
    {[...children].map((c, i) => (
      <span key={i} aria-hidden style={{ transitionDelay: `${i * 18}ms` }}>
        {c === " " ? " " : c}
      </span>
    ))}
  </span>
);

// Film grain, like Lightroom's (amount ~70, size ~45, roughness 100): fractal noise, made gray
// and pushed in contrast. An SVG tile, so it stays crisp at any pixel density.
export const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.78' numOctaves='4' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncR type='linear' slope='2.6' intercept='-.8'/><feFuncG type='linear' slope='2.6' intercept='-.8'/><feFuncB type='linear' slope='2.6' intercept='-.8'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>`,
).replace("%2523", "%23")}")`;

/* ── The chapter frame ─────────────────────────────────────────────── */

export type ChapterMeta = {
  n: number; // 1..4
  id: string; // writify | ai-admin | hrhub | durbin
  name: string;
  kicker: ReactNode[]; // role, team, dates, live link
  dark?: boolean;
};

/* ── Story or facts ────────────────────────────────────────────────── */

// The visitor's pick lives on <html data-read="facts"> (set before paint in the root layout) and
// in localStorage. CSS shows one body; React state is only for the radios' `checked`.
export type Read = "story" | "facts";
// ponytail: measured Dec 2026. Story is 21.5 screens / ~1,000 words at 1440 (23.6 at 390);
// facts are ~3.5 screens / ~280 words. Re-measure when a chapter changes.
export const READ_MIN = { story: 4, facts: 1 } as const;
const sub = (cb: () => void) => (addEventListener("v2-read", cb), () => removeEventListener("v2-read", cb));
export function useRead() {
  return useSyncExternalStore(sub, (): Read => (document.documentElement.dataset.read === "facts" ? "facts" : "story"), (): Read => "story");
}

export function setRead(mode: Read, landId?: string) {
  const html = document.documentElement;
  if (mode === "facts") html.dataset.read = "facts";
  else delete html.dataset.read;
  try {
    localStorage.setItem("v2-read", mode);
  } catch {} // blocked storage: works for this visit only
  dispatchEvent(new Event("v2-read"));
  dispatchEvent(new Event("resize")); // ponytail: framer useScroll and the header probe re-measure the new page height
  if (!landId) return;
  const el = document.getElementById(landId)!; // the jump span, 64px above the sheet
  const lenis = (window as { __lenis?: Lenis }).__lenis;
  if (lenis) {
    lenis.resize(); // facts to story grows the page past Lenis's cached limit
    lenis.scrollTo(el, { immediate: true });
  } else el.scrollIntoView({ block: "start", behavior: "instant" });
  document.getElementById(mode === "facts" ? `${landId}-facts` : `${landId}-name`)?.focus({ preventScroll: true });
}

// ponytail: story screens per chapter at 1440 (Dec 2026), the weights behind "time left". Re-measure with READ_MIN.
const SCREENS = [2.6, 3.8, 6.3, 8.7];
const ALL = SCREENS.reduce((a, b) => a + b);
// minutes of the whole story still ahead, from progress p (0..1) through chapter i
const storyLeft = (i: number, p: number) => Math.max(1, Math.round((READ_MIN.story * (SCREENS[i] * (1 - p) + SCREENS.slice(i + 1).reduce((a, b) => a + b, 0))) / ALL));
// one chapter's story, for the facts' way back
export const chapterMin = (n: number) => Math.max(1, Math.round((READ_MIN.story * SCREENS[n - 1]) / ALL));
const NUDGED = "v2-read-nudge";
let asked = false; // a pick or a seen nudge on this device, or a nudge open right now
const askedYet = () => {
  try {
    asked ||= !!(localStorage.getItem("v2-read") || localStorage.getItem(NUDGED));
  } catch {
    asked = true; // blocked storage: never nag
  }
  return asked;
};
const HAND = { fontFamily: "var(--font-hand)" };
export const mins = (n: number) => `${n} ${n === 1 ? "minute" : "minutes"}`;

// ponytail: a sticky control in an absolute track (no layout) from about half a screen into the story to just above the
// NextLink rule (its 20vh padding plus the link's line). It rides the viewport bottom and parks above the way onward. It names both modes with the
// time left in each, so the facts are one tap away at any point. Once per device, on a first visit, a note offers the
// facts half way into Writify (or as you enter a later chapter if you skipped ahead). A fast scroll that carries the note
// out of its chapter before it was seen hands it to the chapter you stop in. In facts mode it hides with the story:
// the facts sheets are short and carry their own way back.
function ReadSwitch({ meta, sheet }: { meta: ChapterMeta; sheet: RefObject<HTMLElement | null> }) {
  const mode = useRead();
  const i = meta.n - 1;
  const p = useP(sheet, ["start center", "end center"]);
  const [left, setLeft] = useState(() => storyLeft(i, 0));
  const [nudge, setNudge] = useState(false);
  const at = useRef({ y: 0, seen: false });
  const box = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const remember = () => {
    at.current.seen = true;
    try {
      localStorage.setItem(NUDGED, "1");
    } catch {}
  };
  const close = () => {
    if (box.current?.contains(document.activeElement)) pill.current?.querySelector<HTMLElement>("[aria-pressed=true]")?.focus();
    setNudge(false);
  };
  useMotionValueEvent(p, "change", (v) => {
    setLeft(storyLeft(i, v));
    // screen left before the next sheet (it overlaps by 6vh) reaches the viewport bottom
    const room = (sheet.current?.getBoundingClientRect().bottom ?? 0) - innerHeight * 1.06;
    if (nudge) {
      if (v <= 0 || room < 0) {
        if (!at.current.seen) asked = false; // unseen: the next chapter offers it
        close();
      } else if (at.current.seen && Math.abs(scrollY - at.current.y) > innerHeight * 2) close(); // read on two more screens
    } else if (v > (i ? 0 : 0.5) && room > innerHeight * 0.4 && storyLeft(i, v) > READ_MIN.facts && !asked && document.documentElement.dataset.read !== "facts" && !askedYet()) {
      asked = true;
      at.current = { y: scrollY, seen: false };
      setNudge(true);
    }
  });
  useEffect(() => {
    if (!nudge) return;
    const t = setTimeout(remember, 4000); // on screen 4s: seen, never shown again
    const esc = (e: KeyboardEvent) => e.key === "Escape" && (remember(), close());
    addEventListener("keydown", esc);
    return () => {
      clearTimeout(t);
      removeEventListener("keydown", esc);
    };
  }, [nudge]);
  const open = nudge && mode === "story";
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[max(68px,55svh)] bottom-[calc(20vh+clamp(2.4rem,4.5vw,4.5rem)+1rem)] z-20 flex flex-col justify-end">
      <div className="sticky bottom-[max(16px,env(safe-area-inset-bottom))] flex flex-col items-end px-5 md:bottom-6 md:px-12">
        {/* polite: the note is read out when it appears, focus stays where it is */}
        <div ref={box} aria-live="polite">
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="pointer-events-auto relative mb-3.5 w-[min(296px,calc(100vw-40px))] -rotate-1 max-sm:flex max-sm:w-[calc(100vw-40px)] max-sm:flex-wrap max-sm:items-center max-sm:gap-x-3 max-sm:gap-y-2 max-sm:pt-3 rounded-[6px] bg-[var(--sheet)] px-4 pt-4 pb-3.5 text-[var(--ink)] shadow-[0_18px_30px_-18px_rgb(40_20_0/.5),0_0_0_1px_rgb(46_42_39/.06)]"
              >
                <i aria-hidden className="absolute -top-1.5 left-1/2 h-3 w-[46px] -translate-x-1/2 rotate-3 bg-[var(--acc)]/85 shadow-[0_1px_2px_rgb(40_20_0/.15)]" />
                <p style={{ ...HAND, color: "var(--amber)" }} className="text-[26px] leading-none font-bold">
                  short on time?
                </p>
                {/* phones: the pill below already shows both times, so the note is just the offer */}
                <p className="mt-1.5 text-[14px] leading-snug font-medium text-pretty text-[var(--ink)]/75 max-sm:hidden">
                  About {left} min of story left, or {READ_MIN.facts} min of facts.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 max-sm:mt-0">
                  <button
                    type="button"
                    onClick={() => (remember(), setRead("facts", meta.id))}
                    className="h-10 rounded-full bg-[var(--night)] px-4 text-[13px] font-semibold text-[var(--acc)] focus-visible:outline-[var(--ink)]!"
                  >
                    Just the facts
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      remember();
                      setRead("story");
                      close();
                    }}
                    className="min-h-10 text-[13px] font-semibold underline focus-visible:outline-[var(--ink)]! decoration-[var(--acc)] decoration-2 underline-offset-4"
                  >
                    Keep the story
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div
          ref={pill}
          role="group"
          aria-label={`How to read ${meta.name}`}
          className="pointer-events-auto flex h-11 items-center rounded-full bg-[var(--night)] p-1 pl-1.5 text-[13px] font-semibold text-[var(--acc)] shadow-[inset_0_0_0_1px_rgb(255_200_97/.22),0_12px_24px_-12px_rgb(0_0_0/.55)] in-data-dark:bg-[#241d19] in-data-dark:shadow-[inset_0_0_0_1px_rgb(255_200_97/.45),0_12px_24px_-12px_rgb(0_0_0/.55)]"
        >
          <ProjectIcon id={meta.id} className="size-7 max-sm:hidden" />
          <span aria-hidden className="px-2.5 text-[11px] tracking-[0.06em] text-[var(--acc)]/65 uppercase max-[359px]:hidden">
            Read
          </span>
          {(["story", "facts"] as const).map((m) => {
            const on = m === mode;
            const n = m === "story" ? left : READ_MIN.facts;
            return (
              <button
                key={m}
                type="button"
                aria-pressed={on}
                aria-label={`${m === "story" ? "The whole story" : "Just the facts"}, about ${mins(n)} left`}
                onClick={() => !on && setRead(m, meta.id)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 transition-colors duration-300 focus-visible:outline-[var(--acc)]! ${
                  on ? "bg-[var(--acc)] text-[var(--night)] shadow-[inset_0_-1px_0_rgb(232_148_28/.5)]" : "hover:bg-white/10"
                }`}
              >
                {m === "story" ? "Story" : "Facts"}
                <span className="font-medium tabular-nums opacity-70">{n} min</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Each chapter is a sheet laid on the desk, overlapping the one before it. `isolate` keeps the chip's
// z-index inside its own sheet, so the next sheet slides over it.
export function Sheet({ meta, facts, className = "", children }: { meta: ChapterMeta; facts?: ReactNode; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  return (
    <section
      ref={ref}
      aria-labelledby={`${meta.id}-name`}
      data-dark={meta.dark ? "" : undefined}
      className={`relative isolate -mt-[6vh] rounded-t-[clamp(24px,3vw,44px)] shadow-[0_-30px_60px_-40px_rgb(40_20_0/.35)] ${
        meta.dark ? "bg-[var(--night)] text-white" : "bg-[var(--paper)] text-[var(--ink)]"
      } ${className}`}
    >
      {/* jump target above the sheet: Lenis ignores scroll-margin, the fixed header would cover the name */}
      <span id={meta.id} aria-hidden className="absolute -top-16 block" />
      <div data-story className="relative">
        {/* first in tab order: its resting place at the end of the track sits under the next sheet */}
        {facts && <ReadSwitch meta={meta} sheet={ref} />}
        {children}
      </div>
      {facts && <div data-facts>{facts}</div>}
    </section>
  );
}

// The saffron folder tab at the top of a sheet: icon, number, name.
export function Tab({ meta }: { meta: ChapterMeta }) {
  return (
    <span
      className="inline-flex h-7 items-center gap-2 rounded-t-[10px] rounded-b-[3px] bg-[var(--acc)] px-3 text-[12px] font-semibold text-[var(--night)] tabular-nums"
      style={{ marginLeft: `${(meta.n - 1) * 8}%` }}
    >
      <ProjectIcon id={meta.id} className="size-4" />
      <span className="opacity-75">{String(meta.n).padStart(2, "0")}</span>
      {meta.name}
    </span>
  );
}

// One shout (the name), then a voice (the headline). Nothing else.
export function Opener({ meta, headline }: { meta: ChapterMeta; headline: (p: MotionValue<number>) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = useP(ref, ["start 0.75", "start 0.05"]);
  const night = meta.dark;
  return (
    <div ref={ref} className="px-5 pt-[12vh] pb-[10vh] md:px-12">
      <Tab meta={meta} />
      <motion.h2
        id={`${meta.id}-name`}
        tabIndex={-1}
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 1.1, ease: EASE }}
        className={`mt-6 flex items-center gap-[.16em] ${T.name} ${night ? "text-[var(--acc)]" : ""}`}
      >
        {/* the product's own icon, at cap height, so the name reads as a brand, not a word */}
        <ProjectIcon id={meta.id} className="size-[.66em] translate-y-[.03em] rounded-[22%]" />
        <span className="min-w-0">{meta.name}</span>
      </motion.h2>
      <ul className={`mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 ${T.meta} ${night ? "text-white/60" : "text-[var(--ink)]/70"}`}>
        {meta.kicker.map((k, i) => (
          <li key={i} className="flex items-center gap-3">
            {i > 0 && <i aria-hidden className="size-1 rounded-full bg-[var(--acc)]" />}
            {k}
          </li>
        ))}
      </ul>
      <p className={`mt-[8vh] max-w-[22ch] ${T.headline} ${night ? "text-white/45" : "text-[var(--mute)]"}`}>{headline(p)}</p>
    </div>
  );
}

// The end of a chapter: one link onward.
export function NextLink({ href, children, dark }: { href: string; children: string; dark?: boolean }) {
  return (
    <div className={`mx-5 flex justify-end border-t py-[10vh] md:mx-12 ${dark ? "border-white/10" : "border-[var(--ink)]/12"}`}>
      <a href={href} className="group inline-flex items-center gap-4 text-[clamp(1.6rem,3vw,3rem)] font-semibold tracking-[-0.04em]">
        {children}
        <svg viewBox="0 0 24 24" aria-hidden className="size-[.8em] transition-transform duration-300 group-hover:translate-x-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 12h16M14 6l6 6-6 6" />
        </svg>
      </a>
    </div>
  );
}

// "writify.uz ↗" style outbound pill.
export function Visit({ href, dark }: { href: string; dark?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`group inline-flex items-center gap-3 rounded-full py-2 pr-2 pl-5 text-[15px] font-semibold ${dark ? "bg-white/10 text-white" : "bg-[var(--ink)]/6 text-[var(--ink)]"}`}
    >
      {new URL(href).host}
      <span className="grid size-8 place-items-center rounded-full bg-[var(--acc)] text-[var(--night)] transition-transform duration-300 group-hover:rotate-45">↗</span>
    </a>
  );
}

/* ── Logos ─────────────────────────────────────────────────────────── */

// The four projects' own app icons, unchanged, on one tile shape so they read as a set.
const ICONS: Record<string, string> = {
  writify: "/logos/projects/writify-icon.png",
  "ai-admin": "/logos/projects/aiadmin.png",
  hrhub: "/logos/projects/hrhub.svg",
  durbin: "/logos/projects/durbin.svg",
};
export function ProjectIcon({ id, className = "size-6" }: { id: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={ICONS[id]}
      alt=""
      aria-hidden
      draggable={false}
      className={`inline-block shrink-0 rounded-[24%] object-cover shadow-[0_0_0_1px_rgb(0_0_0/.06),0_6px_14px_-8px_rgb(40_20_0/.45)] ${className}`}
    />
  );
}

// Platforms, in their official colours (paths: simple-icons, CC0). Every time a platform
// is named on the page, its mark sits beside it. GitHub and Apple are one-colour marks by
// their own rules: black on paper, white on night, so they follow the text colour.
export type BrandName = "instagram" | "telegram" | "github" | "apple" | "googleplay";
export function Brand({ name, className = "size-[1em]" }: { name: BrandName; className?: string }) {
  const c = `inline-block shrink-0 align-[-0.125em] ${className}`;
  const ig = useId(); // one gradient id per mark: a shared id breaks when its first copy is display:none
  if (name === "instagram")
    return (
      <svg viewBox="0 0 24 24" aria-hidden className={c}>
        <defs>
          <radialGradient id={ig} cx="0.3" cy="1.07" r="1.15">
            <stop offset="0" stopColor="#fdf497" />
            <stop offset=".05" stopColor="#fdf497" />
            <stop offset=".45" stopColor="#fd5949" />
            <stop offset=".6" stopColor="#d6249f" />
            <stop offset=".9" stopColor="#285AEB" />
          </radialGradient>
        </defs>
        <path fill={`url(#${ig})`} d={siInstagram.path} />
      </svg>
    );
  if (name === "telegram")
    return (
      <svg viewBox="0 0 24 24" aria-hidden className={c}>
        <circle cx="12" cy="12" r="10.5" fill="#fff" />
        <path fill={`#${siTelegram.hex}`} d={siTelegram.path} />
      </svg>
    );
  if (name === "googleplay")
    return (
      <svg viewBox="0 0 24 24" aria-hidden className={c}>
        <path fill="#4285F4" d="M1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924z" />
        <path fill="#34A853" d="M13.544 10.989l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973z" />
        <path fill="#FBBC04" d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594z" />
        <path fill="#EA4335" d="M13.544 13.056l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={c}>
      <path fill="currentColor" d={(name === "github" ? siGithub : siApple).path} />
    </svg>
  );
}

// A platform named inside a sentence: the mark and the word never split across lines.
export const Named = ({ name, children }: { name: BrandName; children: ReactNode }) => (
  <span className="whitespace-nowrap">
    <Brand name={name} className="mr-[.22em] size-[1em]" />
    {children}
  </span>
);
