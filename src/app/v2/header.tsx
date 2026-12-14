"use client";

// The bar: name on the left, a small glass pill in the middle, the ways to reach me on
// the right. It takes the colour of whatever it floats over: saffron on the night
// sections, ink on paper. The clock carries a handwritten note with the time gap.
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { usePathname } from "next/navigation";
import { profile } from "@/lib/content";
import { Brand, EASE, Roll, useReduce } from "./kit";
import { toggleLights, useLights } from "./lights";
import { HireFlow } from "./hire";

const HAND = { fontFamily: "var(--font-hand)" };

// Which pill item the page under the reading line belongs to, read from the ids and
// labels the sections already carry. ponytail: derived from existing DOM, data-part attributes if sections move.
const WORK = ["work", "more", "folder-title", "writify-name", "ai-admin-name", "hrhub-name", "durbin-name"];
function partOf(el: Element | undefined) {
  for (let a: Element | null = el ?? null; a && a.tagName !== "MAIN"; a = a.parentElement) {
    if (a.id === "about") return "about";
    if (WORK.includes(a.id) || WORK.includes(a.getAttribute("aria-labelledby") ?? "")) return "work";
  }
  return "";
}

const URG = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", hour: "2-digit", minute: "2-digit", hour12: false });
const YOU = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });

// d: minutes Urganch (UTC+5) is ahead of the reader.
function gap(d: number) {
  if (!d) return "We're on the same clock.";
  const m = Math.abs(d), h = Math.floor(m / 60), r = m % 60;
  const hrs = h === 1 ? "1 hour" : `${h} hours`;
  const dur = !r ? hrs : !h ? (r === 30 ? "half an hour" : `${r} minutes`) : r === 30 ? `${h} and a half hours` : `${hrs} ${r} minutes`;
  return `I'm ${dur} ${d > 0 ? "ahead of" : "behind"} you.`;
}

const greet = (h: number) =>
  h >= 5 && h < 12 ? "Good morning from Urganch." : h >= 12 && h < 18 ? "Good afternoon from Urganch." : h >= 18 && h < 23 ? "Good evening from Urganch." : "Night here. Your email will keep till morning.";

export function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    let t = 0;
    const tick = () => {
      const d = new Date();
      setNow(d);
      t = window.setTimeout(tick, 60_000 - (d.getTime() % 60_000) + 50);
    };
    t = window.setTimeout(tick, 0);
    return () => clearTimeout(t);
  }, []);
  if (!now) return { urg: "--:--", you: "--:--", h: 12, gap: "", greet: "" };
  const urg = URG.format(now);
  const h = +urg.slice(0, 2);
  return { urg, you: YOU.format(now), h, gap: gap(300 + now.getTimezoneOffset()), greet: greet(h) };
}

// sun by day, a crescent by night
const Glyph = ({ h }: { h: number }) =>
  h >= 6 && h < 19 ? (
    <i aria-hidden className="size-1.5 rounded-full bg-current shadow-[0_0_0_2px_color-mix(in_srgb,currentColor_25%,transparent)]" />
  ) : (
    <i aria-hidden className="size-[7px] rounded-full shadow-[inset_2px_-1px_0_0_currentColor]" />
  );

const NEW_TAB = { target: "_blank", rel: "noreferrer" } as const;
const LINKS = [
  { label: "Email", href: `mailto:${profile.email}` },
  ...profile.socials.filter((s) => s.label !== "Phone").map((s) => ({ ...s, ext: true })),
];

// phones show the links as marks only; md and up add the word
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
function Mark({ label }: { label: string }) {
  const c = "size-5 shrink-0 md:hidden";
  if (label === "GitHub") return <Brand name="github" className="size-5 md:size-[1.1em]" />;
  if (label === "Email")
    return (
      <svg viewBox="0 0 24 24" aria-hidden className={c} {...stroke}>
        <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
        <path d="m4 7.5 8 6 8-6" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={c} {...stroke}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </svg>
  );
}

// the light switch: a wall plate whose rocker sits up with the lights on, down with them off
function SwitchMark({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5 shrink-0" {...stroke}>
      <rect x="5" y="2.5" width="14" height="19" rx="3" />
      <rect x="9" y="6.5" width="6" height="11" rx="1.5" />
      <rect x="10.4" y="8" width="3.2" height="3.6" rx=".6" fill="currentColor" stroke="none" className={`transition-transform duration-300 ${off ? "translate-y-[4.4px]" : ""}`} />
    </svg>
  );
}

export function Header() {
  const reduce = useReduce();
  const [dark, setDark] = useState(true);
  const [part, setPart] = useState("");
  const [hidden, setHidden] = useState(false);
  const [past, setPast] = useState(false);
  const [note, setNote] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLSpanElement>(null);
  // on a project page (/work/<id>) the section links go back to the home page
  const home = usePathname() === "/" ? "" : "/";
  const s = useRef({ last: 0, run: 0, raf: 0, hover: false, noteT: 0, pt: "", hold: 0 });
  const clock = useClock();
  const off = useLights();
  const { scrollY } = useScroll();

  // one look under the bar for its colour, one at the reading line for the pill
  const probe = useCallback(() => {
    s.current.raf = 0;
    const off = (e: Element) => !e.closest("header, .ld");
    const under = document.elementsFromPoint(innerWidth / 2, 32).find(off);
    const dk = !!under?.closest("[data-dark]");
    if (under) setDark(dk);
    let a: Element | null = under ?? null;
    while (a && getComputedStyle(a).backgroundColor === "rgba(0, 0, 0, 0)") a = a.parentElement;
    // saffron text needs a dark strip: a dark part whose nearest solid colour is light (a photo on a saffron card) gets night
    bar.current?.style.setProperty("--under", dk ? "var(--night)" : a ? getComputedStyle(a).backgroundColor : "");
    setPart(partOf(document.elementsFromPoint(innerWidth / 2, innerHeight * 0.5).find(off)));
  }, []);

  useMotionValueEvent(scrollY, "change", (y) => {
    const st = s.current;
    const d = y - st.last;
    st.last = y;
    st.raf ||= requestAnimationFrame(probe);
    setPast(y > innerHeight - 80);
    // a reload or #hash restore lands in one jump: that is not a direction, so the bar stays
    if (!d || Math.abs(d) > innerHeight) return void (st.run = 0);
    // Lenis sends small deltas, so the run accumulates while the direction holds
    if (d > 0 !== st.run > 0) st.run = 0;
    st.run += d;
    if (y < 400 || st.run < -24) setHidden(false);
    else if (st.run > 48 && !reduce && !st.hover && performance.now() > st.hold && !bar.current?.querySelector(":focus-visible")) setHidden(true);
  });

  useEffect(() => {
    const st = s.current;
    probe();
    const t = setTimeout(probe, 2200); // after the loader has lifted
    addEventListener("resize", probe);
    // Hire me is pouring in (hire.tsx): stay put until it has landed
    const hold = () => {
      st.hold = performance.now() + 1500;
      setHidden(false);
    };
    addEventListener("hire-dock", hold);
    return () => {
      removeEventListener("hire-dock", hold);
      clearTimeout(t);
      removeEventListener("resize", probe);
      cancelAnimationFrame(st.raf);
      st.raf = 0; // or the next mount never schedules a probe again
      clearTimeout(st.noteT);
    };
  }, [probe]);

  useEffect(() => {
    if (!note) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setNote(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [note]);

  const noteIn = () => {
    clearTimeout(s.current.noteT);
    setNote(true);
  };
  const noteOut = () => {
    s.current.noteT = window.setTimeout(() => setNote(false), 150);
  };

  // over the hero's bright wall the side text gets a soft warm shade to sit on
  // reduced motion: the note only fades, its small drop and tilt jump
  const still = reduce ? { y: { duration: 0 }, rotate: { duration: 0 } } : {};
  const shade = dark ? "[filter:drop-shadow(0_0_6px_rgb(28_14_4/.75))]" : "";
  // one 36px pill on every width; on phones an invisible ::after stretches the tap target to 44px.
  // equal widths so the S tile lands dead centre.
  const tap = "relative after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']";
  const item = `${tap} isolate flex h-9 min-w-[66px] items-center justify-center rounded-full px-3.5 transition-colors duration-300 max-sm:min-w-0 max-sm:px-2.5`;

  return (
    <>
      <a
        href="#content"
        className="hdr fixed top-3 left-3 z-[70] -translate-y-[200%] rounded-full bg-[var(--night)] px-4 py-2.5 text-[13px] font-semibold text-[var(--acc)] focus:translate-y-0"
      >
        Skip to content
      </a>
      <header className="hdr hdr-drop pointer-events-none fixed inset-x-0 top-0 z-50">
        <motion.div
          ref={bar}
          initial={false}
          animate={{ y: hidden ? "-110%" : 0 }}
          transition={{ duration: hidden ? 0.38 : 0.42, ease: EASE }}
          onPointerEnter={() => {
            s.current.hover = true;
            setHidden(false);
          }}
          onPointerLeave={() => (s.current.hover = false)}
          onFocus={() => setHidden(false)}
          // 1fr auto 1fr: the pill sits dead centre, and a long side pushes it instead of overlapping
          className={`relative grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-1 px-3 sm:gap-3 sm:px-5 text-[13px] font-medium transition-colors duration-500 md:h-[76px] md:px-12 ${
            dark ? "text-[var(--acc)] [--ring:var(--acc)]" : "text-[var(--ink)] [--ring:var(--ink)]"
          }`}
        >
          {/* past the hero, a strip tinted with the section's own colour fades in under the bar,
              so headings scrolling by never fight the links. --under is set by probe(). */}
          <i
            aria-hidden
            className={`absolute inset-x-0 top-0 -bottom-6 -z-10 bg-[color-mix(in_srgb,var(--under,var(--paper))_95%,transparent)] backdrop-blur-[16px] transition-[opacity,background-color] duration-500 [mask-image:linear-gradient(#000_62%,transparent)] ${past ? "opacity-100" : "opacity-0"}`}
          />
          <a href={home || "#top"} aria-label={home ? "Sunnatillo Ruzmetov, home" : "Sunnatillo Ruzmetov, back to top"} className={`pointer-events-auto -ml-2 flex h-11 items-center gap-2 justify-self-start rounded-[8px] pl-2 md:-mx-2 md:h-9 md:px-2 ${shade}`}>
            <Roll>Sunnatillo</Roll>
            <i aria-hidden className={`hidden size-1.5 rounded-full transition-colors duration-500 md:block ${dark ? "bg-[var(--acc)]" : "bg-[color-mix(in_oklab,var(--acc2)_70%,var(--ink))]"}`} />
            <span className="hidden md:contents">
              <Roll>Ruzmetov</Roll>
            </span>
          </a>

          <nav
            aria-label="Sections"
            className={`pointer-events-auto flex items-center rounded-full backdrop-blur-md backdrop-saturate-150 transition-[background-color,box-shadow] duration-500 ${
              dark
                ? "bg-[rgb(23_19_17/.34)] shadow-[inset_0_0_0_1px_rgb(255_200_97/.16),0_10px_24px_-14px_rgb(0_0_0/.6)]"
                : "bg-[color-mix(in_srgb,var(--sheet)_70%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--ink)_8%,transparent),0_10px_24px_-16px_rgb(40_20_0/.4)]"
            }`}
          >
            {(["about", "top", "work"] as const).map((id) =>
              id === "top" ? (
                // ponytail: under sm the S tile goes so Email, GitHub and Résumé fit at 360; the name beside it is also back to top
                <a key={id} href={home || "#top"} aria-label={home ? "Home" : "Back to top"} className={`${tap} group grid size-9 place-items-center rounded-[11px] max-sm:hidden`}>
                  <span
                    aria-hidden
                    style={HAND}
                    className="grid size-7 place-items-center rounded-[9px] bg-[var(--night)] pt-px text-[20px] leading-none font-bold text-[var(--acc)] shadow-[inset_0_0_0_1px_rgb(255_200_97/.22),0_4px_10px_-6px_rgb(40_20_0/.6)] transition-transform duration-300 group-hover:-rotate-6 motion-reduce:transition-none"
                  >
                    S
                  </span>
                </a>
              ) : (
                <a key={id} href={`${home}#${id}`} aria-current={part === id ? "location" : undefined} className={`${item} ${part === id ? "text-[var(--night)]" : ""}`}>
                  {/* where you are: a saffron chip */}
                  {part === id && <span aria-hidden className="absolute inset-1 -z-10 rounded-full bg-[var(--acc)] shadow-[inset_0_-1px_0_rgb(232_148_28/.5)]" />}
                  <Roll>{id === "about" ? "About" : "Work"}</Roll>
                </a>
              ),
            )}
          </nav>

          <div className={`pointer-events-auto flex items-center justify-self-end max-md:-mr-3 md:gap-6 ${shade}`}>
            {/* over the hero the wall clock (wall-clock.tsx) tells the time, so this one waits until you are past it */}
            <div className={`relative hidden transition-[opacity,visibility] duration-500 xl:block ${past || home ? "" : "wall:invisible wall:opacity-0"}`} onPointerEnter={(e) => e.pointerType === "mouse" && noteIn()} onPointerLeave={(e) => e.pointerType === "mouse" && noteOut()}>
              <button
                type="button"
                aria-label={`Local time in Urganch, ${clock.urg}`}
                aria-expanded={note}
                aria-describedby="hdr-note"
                // keyboard focus opens it; a tap focuses too, but the click toggle handles taps
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && noteIn()}
                onBlur={() => setNote(false)}
                // mouse: hover already opened it, so a click keeps it; touch and keys toggle
                onPointerDown={(e) => (s.current.pt = e.pointerType)}
                onClick={() => {
                  if (s.current.pt === "mouse") noteIn();
                  else setNote((n) => !n);
                  s.current.pt = "";
                }}
                className={`-mx-2 flex h-9 items-center gap-1.5 rounded-full px-2 transition-opacity hover:opacity-100 focus-visible:opacity-100 ${dark ? "" : "opacity-70"}`}
              >
                <Glyph h={clock.h} />
                <time dateTime={clock.gap ? clock.urg : undefined} className="tabular-nums">
                  {clock.urg}
                </time>
                <span>Urganch</span>
              </button>
              <motion.div
                id="hdr-note"
                initial={false}
                animate={
                  note
                    ? { opacity: 1, y: 0, rotate: -2, visibility: "visible", transition: { duration: 0.26, ease: EASE, ...still } }
                    : { opacity: 0, y: -6, rotate: -4, transition: { duration: 0.16, ease: EASE, ...still }, transitionEnd: { visibility: "hidden" } }
                }
                style={{ opacity: 0, visibility: "hidden", rotate: -4, y: -6 }}
                className="absolute top-[calc(100%+12px)] right-0 w-[232px] origin-top-right rounded-[6px] bg-[var(--sheet)] px-4 pt-3.5 pb-3 text-[var(--ink)] shadow-[0_18px_30px_-18px_rgb(40_20_0/.5),0_0_0_1px_color-mix(in_srgb,var(--ink)_8%,transparent)]"
              >
                <i aria-hidden className="absolute -top-1.5 left-1/2 h-3 w-[46px] -translate-x-1/2 rotate-3 bg-[var(--acc)]/85 shadow-[0_1px_2px_rgb(40_20_0/.15)]" />
                <p className="text-[12px] font-semibold text-[var(--ink)]/70 tabular-nums">
                  Urganch {clock.urg}, you {clock.you}
                </p>
                <p className="mt-1.5 text-[24px] leading-[1.05] text-balance" style={HAND}>
                  {clock.gap}
                </p>
                <p className="mt-1 text-[19px] leading-tight text-[color-mix(in_oklab,var(--acc2)_72%,var(--ink))]" style={HAND}>
                  {clock.greet}
                </p>
              </motion.div>
            </div>
            <i aria-hidden className={`hidden h-3.5 w-px bg-current opacity-25 transition-[opacity,visibility] duration-500 xl:block ${past || home ? "" : "wall:invisible wall:opacity-0"}`} />
            {/* phones: four 44px marks side by side, no gap, so the tap targets touch but never overlap.
                ponytail: under 380px the three links narrow to 40px so the switch fits at 360; a menu if a fifth comes */}
            {LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                aria-label={"ext" in l ? `${l.label}, opens in a new tab` : l.label}
                {...("ext" in l && NEW_TAB)}
                className="flex size-11 items-center justify-center gap-1.5 rounded-[8px] max-[380px]:w-10 md:-mx-2 md:h-9 md:w-auto md:px-2"
              >
                <Mark label={l.label} />
                <span className="hidden md:contents">
                  <Roll>{l.label}</Roll>
                </span>
              </a>
            ))}
            {/* the same switch as the one on the hero's wall (lights.ts), for phones and for after the hero */}
            <button
              type="button"
              aria-pressed={off}
              aria-label={off ? "Turn the lights on" : "Turn the lights off"}
              onClick={(e) => toggleLights(e.currentTarget)}
              className="flex size-11 cursor-pointer items-center justify-center rounded-[8px] md:-mx-3"
            >
              <SwitchMark off={off} />
            </button>
            {/* where Hire me settles once you scroll past the hero (hire.tsx pours it in) */}
            <span ref={slot} aria-hidden className="hidden h-9 w-[108px] shrink-0 [@media(min-width:1024px)_and_(orientation:landscape)_and_(max-aspect-ratio:2/1)]:block" />
          </div>
        </motion.div>
      </header>
      <HireFlow slot={slot} />
    </>
  );
}
