"use client";

// The wall clock beside me. Its wooden face (birch, cherry, walnut, stencil numerals cut through) is painted
// into the room photos themselves, lit by the room and casting its shadow on the wall, so it moves, zooms and
// flickers exactly as the wall does (notes/bake.py, from notes/face.png). Only the hands are live, keeping
// Urganch time. Pointed at, they sweep round to your time and a note says how far apart we are.
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useClock } from "./header";
import { useReduce } from "./kit";

// where it hangs, % of the photo: centre and diameter (of the photo's width; the box is 3:2, so 1.5x in height).
// Measured from the photo (notes/bake.py): the wall is ~1.07 px/mm, so 13% is a 35 cm clock, hung ~1.45 m up.
// Keep in step with bake.py.
export const CLOCK = { x: 78, y: 30, d: 13 };
const box = { left: `${CLOCK.x - CLOCK.d / 2}%`, top: `${CLOCK.y - (CLOCK.d * 1.5) / 2}%`, width: `${CLOCK.d}%` };

// seconds east of UTC: Urganch (UTC+5 all year, no daylight saving since 1992) and the reader
const URG = 5 * 3600;
const local = () => -new Date().getTimezoneOffset() * 60;

// a hand pointing up from the pivot: tapered, with a slot down its middle (evenodd cuts it out)
const hand = (len: number, tail: number, w: number, tip: number, s0: number, s1: number, sw: number) =>
  `M${-w} ${tail}L${-tip} ${-len}L${tip} ${-len}L${w} ${tail}Z M${-sw} ${-s0}L${-sw} ${-s1}L${sw} ${-s1}L${sw} ${-s0}Z`;
const HOUR = hand(50, 12, 3.4, 1.4, 14, 36, 0.9);
const MIN = hand(76, 15, 2.8, 0.9, 18, 60, 0.75);
const BRASS = "#a86a2c"; // brass under the room's tungsten light
const turn = (deg: number) => ({ transform: `rotate(${deg}deg)` });
const TICK = "transition-transform duration-200 ease-[cubic-bezier(.3,2.2,.55,1)]";

export function WallClock({ on }: { on: boolean }) {
  const reduce = useReduce();
  const ref = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState<number | null>(null);
  // back on screen after a pause: the hands jump to the time instead of spinning round to it
  const [snap, setSnap] = useState(true);
  // first visit (page.tsx): the hands wait at twelve in the dark, then wind round to the time once the light is on
  const [wind, setWind] = useState<"hold" | "go" | null>(null);
  useEffect(() => {
    const cam = ref.current?.parentElement?.getAnimations().find((a) => (a as CSSAnimation).animationName === "cam");
    if (!cam || reduce) return;
    setWind("hold");
    let t = 0;
    // ponytail: polls the camera's clock every 100 ms for the second or two it takes
    const id = setInterval(() => {
      // the light catches about 0.6 s into the camera move
      if (cam.playState === "paused" || Number(cam.currentTime ?? 0) < 750) return;
      clearInterval(id);
      setWind("go");
      t = window.setTimeout(() => setWind(null), 1600);
    }, 100);
    return () => {
      clearInterval(id);
      clearTimeout(t);
    };
  }, [reduce]);
  // angles count on from a fixed start instead of wrapping, so 59 to 0 never spins back
  // and the sweep to your time turns straight there, hours and all
  const [t0] = useState(() => Math.floor(Date.now() / 3_600_000) * 3600);
  useEffect(() => {
    let id = 0;
    let last = 0;
    const tick = () => {
      const t = Date.now() / 1000;
      setSnap(t - last > (reduce ? 61 : 2));
      last = t;
      setNow(t);
      // on the second, like a quartz movement; reduced motion: once a minute
      id = window.setTimeout(tick, reduce ? 60_000 - (Date.now() % 60_000) + 20 : 1000 - (Date.now() % 1000) + 10);
    };
    // it only ticks while you can see it
    const io = new IntersectionObserver(([e]) => {
      clearTimeout(id);
      if (e.isIntersecting) tick();
    });
    io.observe(ref.current!);
    return () => {
      clearTimeout(id);
      io.disconnect();
    };
  }, [reduce]);

  const start = ((t0 + URG) % 43200) / 120; // the hour hand at t0, Urganch time (t0 is on the hour, so the minute hand is at 12)
  const s = now === null ? 0 : now - t0 + (on ? local() - URG : 0);
  const hr = start + s / 120;
  const mn = s / 10;
  const sc = now === null ? 0 : Math.floor(now - t0) * 6;
  // the sweep is slow enough to follow
  const WIND = "transition-transform duration-[1400ms] ease-[cubic-bezier(.6,0,.2,1)]";
  const sweep = wind === "go" ? WIND : reduce || snap ? "" : WIND;
  const step = wind === "go" ? WIND : snap ? "" : TICK;
  // holding: each hand at twelve, on the full turn just below its angle, so the wind is less than a turn
  const z = (a: number) => (wind === "hold" ? a - (a % 360) : a);

  return (
    <div
      ref={ref}
      aria-hidden
      style={box}
      className="absolute aspect-square transition-[filter] duration-400 max-md:hidden [html[data-theme=dark]_&]:[filter:brightness(.3)_saturate(.6)]"
    >
      <svg viewBox="-100 -100 200 200" className={`size-full overflow-visible transition-opacity duration-500 ${now === null ? "opacity-0" : ""}`}>
        <defs>
          {/* the photo is a little soft, so the hands are too; their shadow on the face is softer still */}
          <filter id="wc-soft" x="-120" y="-120" width="240" height="240" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="1.8" />
          </filter>
          <filter id="wc-lens" x="-120" y="-120" width="240" height="240" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation=".45" />
          </filter>
        </defs>
        <g transform="translate(1.8 3.4)" filter="url(#wc-soft)" fill="#1a0b02" opacity=".5">
          <path d={HOUR} fillRule="evenodd" style={turn(z(hr))} className={sweep} />
          <path d={MIN} fillRule="evenodd" style={turn(z(mn))} className={sweep} />
          {!reduce && <path d="M-.5 22H.5L.35 -80H-.35Z" style={turn(z(sc))} className={step} />}
        </g>
        <g filter="url(#wc-lens)">
          <path d={HOUR} fillRule="evenodd" fill="#140f0c" style={turn(z(hr))} className={sweep} />
          <path d={MIN} fillRule="evenodd" fill="#140f0c" style={turn(z(mn))} className={sweep} />
          {!reduce && (
            <g style={turn(z(sc))} className={step}>
              <path d="M-.55 24H.55L.38 -82H-.38Z" fill={BRASS} />
              <circle cy="17" r="2.6" fill={BRASS} />
            </g>
          )}
          <circle r="5.2" fill="#140f0c" />
          <circle r="2" fill="#6e4a22" />
          <circle r="1.1" cx="-.5" cy="-.5" fill="#c08a4a" />
        </g>
      </svg>
    </div>
  );
}

// Over the room's grade: what you can point at, and the note. The clock itself sits under the grade.
export function ClockTouch({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  const clock = useClock();
  const same = clock.gap.startsWith("We're");
  return (
    <>
      <button
        type="button"
        aria-label={`Local time in Urganch, ${clock.urg}. ${clock.gap}`}
        aria-expanded={on}
        style={box}
        onPointerEnter={(e) => e.pointerType === "mouse" && set(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && set(false)}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && set(true)}
        onBlur={() => set(false)}
        onClick={(e) => e.detail !== 0 && (e.nativeEvent as PointerEvent).pointerType !== "mouse" && set(!on)}
        className="pointer-events-auto absolute aspect-square cursor-pointer rounded-full outline-offset-4 focus-visible:outline-[var(--wall)]! max-md:hidden"
      />
      <AnimatePresence>
        {on && (
          <motion.div
            aria-hidden
            initial={{ opacity: 0, x: 10, rotate: -2 }}
            animate={{ opacity: 1, x: 0, rotate: -4 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 420, damping: 22 }}
            style={{ right: `${100 - (CLOCK.x - CLOCK.d / 2) + 0.6}%`, top: `${CLOCK.y - 5}%`, fontFamily: "var(--font-hand)" }}
            className="absolute flex origin-right items-start gap-1 text-right text-[clamp(1.25rem,1.6vw,1.75rem)] leading-[1.02] font-bold text-[var(--acc)] [text-shadow:0_1px_2px_rgb(20_10_4/.55),0_1px_12px_rgb(20_10_4/.75)] max-md:hidden"
          >
            <span className="whitespace-nowrap">
              {same ? (
                `${clock.urg} here in Urganch.`
              ) : (
                <>
                  Now it shows your time, {clock.you}.
                  <br />
                  Here it is {clock.urg}.
                </>
              )}
              <br />
              {clock.gap}
            </span>
            <svg width="36" height="26" viewBox="0 0 36 26" className="mt-3 shrink-0 overflow-visible" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 4C14 2 26 8 33 20" />
              <path d="M24 19.5 33 20l1-9" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
