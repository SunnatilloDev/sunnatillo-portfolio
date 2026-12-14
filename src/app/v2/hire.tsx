"use client";

// "Hire me". In the hero it hangs under what I do. Start scrolling, and it pours
// up into the header like water: the pill travels on a soft spring and a few drops trail behind it, all melted
// together by a goo filter (blur, then a hard alpha threshold), then they run back into it and it settles in
// its slot at the end of the bar. Scroll back to the hero and it pours back down.
// Landscape screens 1024 and up only (the bar has room there); elsewhere the hero's own button just scrolls.
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useState, type RefObject } from "react";
import { useMedia, useReduce } from "./kit";

export const HIRE_HREF = "#contact";
export const FLOWS = "(min-width: 1024px) and (orientation: landscape) and (max-aspect-ratio: 2/1)";

export const HireLabel = () => (
  <>
    Hire me
    <svg viewBox="0 0 16 16" aria-hidden className="size-[0.95em] shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  </>
);

// the hero's button: the real one where it does not flow; where it flows it only holds the place
// (hidden from the page once the flowing copy is up, so there is one link, not two)
export const HIRE_PILL =
  "inline-flex items-center gap-[0.4em] rounded-full bg-[var(--acc)] px-[1.15em] py-[0.62em] font-[family-name:var(--font-dm)] text-[16px] leading-none font-semibold tracking-[-0.01em] text-[var(--night)] shadow-[0_10px_24px_-12px_rgb(20_10_0/.7)]";

// a trailing drop: it chases the same place as the pill, only lazier, and is as big as travel lets it be
function Drop({ cx, cy, h, travel, k, f }: { cx: MotionValue<number>; cy: MotionValue<number>; h: MotionValue<number>; travel: MotionValue<number>; k: number; f: number }) {
  const x = useSpring(cx, { stiffness: k, damping: 14 + k / 20 });
  const y = useSpring(cy, { stiffness: k, damping: 14 + k / 20 });
  const d = useTransform(() => h.get() * f * travel.get());
  const left = useTransform(() => x.get() - d.get() / 2);
  const top = useTransform(() => y.get() - d.get() / 2);
  return <motion.i className="absolute top-0 left-0 rounded-full bg-[var(--acc)]" style={{ x: left, y: top, width: d, height: d }} />;
}

export function HireFlow({ slot }: { slot: RefObject<HTMLElement | null> }) {
  const href = usePathname() === "/privacy" ? `/${HIRE_HREF}` : HIRE_HREF; // the one page with no contact section
  const on = useMedia(FLOWS);
  const reduce = useReduce();
  const [flowing, setFlowing] = useState(false);
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const tw = useMotionValue(0);
  const th = useMotionValue(0);
  const op = useMotionValue(0);
  const spring = { stiffness: 210, damping: 22, mass: 0.9 };
  const x = useSpring(tx, spring);
  const y = useSpring(ty, spring);
  const w = useSpring(tw, spring);
  const h = useSpring(th, spring);
  const travel = useSpring(0, { stiffness: 90, damping: 18 });
  const cx = useTransform(() => tx.get() + tw.get() / 2);
  const cy = useTransform(() => ty.get() + th.get() / 2);
  const size = useTransform(() => `${h.get() * 0.42}px`);

  useEffect(() => {
    const root = document.documentElement;
    // no hero button (a project page): it simply sits in the bar
    const anchor = document.querySelector<HTMLElement>("[data-hire]");
    if (!on) return;
    root.dataset.hire = "flow";
    let raf = 0;
    let until = 0;
    let docked: boolean | null = null;
    let calm = 0;
    const frame = (t: number) => {
      const s = slot.current?.getBoundingClientRect();
      if (!s) return;
      const a = anchor?.getBoundingClientRect() ?? s;
      // into the bar as soon as you start down the page; back out only near the top, so it never flickers
      const next = !anchor || (docked ? scrollY > innerHeight * 0.06 : scrollY > innerHeight * 0.12);
      if (next !== docked) {
        if (docked !== null && !reduce) {
          travel.set(1);
          setFlowing(true);
          clearTimeout(calm);
          calm = window.setTimeout(() => {
            travel.set(0);
            calm = window.setTimeout(() => setFlowing(false), 700);
          }, 650);
        }
        // the bar waits for it to land before it slides away (header.tsx)
        if (next) dispatchEvent(new Event("hire-dock"));
        const first = docked === null;
        docked = next;
        const r = docked ? s : a;
        tx.set(r.left);
        ty.set(r.top);
        tw.set(r.width);
        th.set(r.height);
        if (first || reduce) [x, y, w, h].forEach((m, i) => m.jump([r.left, r.top, r.width, r.height][i]));
      } else {
        const r = docked ? s : a;
        tx.set(r.left);
        ty.set(r.top);
        tw.set(r.width);
        th.set(r.height);
        if (reduce) [x, y, w, h].forEach((m, i) => m.jump([r.left, r.top, r.width, r.height][i]));
      }
      // in the hero it fades in with the line above it
      op.set(docked || !anchor ? 1 : +getComputedStyle(anchor).opacity);
      raf = t < until ? requestAnimationFrame(frame) : 0;
    };
    // measure while something is moving: scrolling, the mouse (the line leans), the bar sliding in or out
    const kick = (ms = 800) => {
      until = Math.max(until, performance.now() + ms);
      raf ||= requestAnimationFrame(frame);
    };
    const onEvent = () => kick();
    kick(6000); // the hero's own entrance (with the first-visit intro, page.tsx)
    addEventListener("scroll", onEvent, { passive: true });
    addEventListener("pointermove", onEvent, { passive: true });
    addEventListener("resize", onEvent);
    return () => {
      delete root.dataset.hire;
      cancelAnimationFrame(raf);
      clearTimeout(calm);
      removeEventListener("scroll", onEvent);
      removeEventListener("pointermove", onEvent);
      removeEventListener("resize", onEvent);
    };
  }, [on, reduce, slot, tx, ty, tw, th, x, y, w, h, op, travel]);

  if (!on) return null;
  return (
    <>
      {/* the water: the pill and its drops, melted together while they travel */}
      <motion.div aria-hidden style={{ opacity: op }} className="pointer-events-none fixed inset-0 z-[55]">
        <svg width="0" height="0" className="absolute">
          <filter id="hire-goo">
            <feGaussianBlur stdDeviation="7" />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11" />
          </filter>
        </svg>
        <div className="absolute inset-0" style={{ filter: flowing ? "url(#hire-goo)" : undefined }}>
          <motion.i className="absolute top-0 left-0 rounded-full bg-[var(--acc)] shadow-[0_10px_24px_-12px_rgb(20_10_0/.7)]" style={{ x, y, width: w, height: h }} />
          {/* always there (zero size at rest), so they set off from where the pill was */}
          <Drop cx={cx} cy={cy} h={th} travel={travel} k={150} f={0.85} />
          <Drop cx={cx} cy={cy} h={th} travel={travel} k={95} f={0.7} />
          <Drop cx={cx} cy={cy} h={th} travel={travel} k={62} f={0.55} />
          <Drop cx={cx} cy={cy} h={th} travel={travel} k={40} f={0.42} />
        </div>
      </motion.div>
      {/* the link itself rides on top, crisp */}
      <motion.a
        href={href}
        style={{ x, y, width: w, height: h, opacity: op, fontSize: size }}
        className="fixed top-0 left-0 z-[56] flex items-center justify-center gap-[0.4em] rounded-full font-[family-name:var(--font-dm)] leading-none font-semibold tracking-[-0.01em] whitespace-nowrap text-[var(--night)] outline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--acc)]"
      >
        <HireLabel />
      </motion.a>
    </>
  );
}
