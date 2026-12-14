// The room's light switch: html[data-theme=dark] is lights off. Set before paint in layout.tsx
// (localStorage "v2-lights"); both switches (the one on the hero's wall, the one in the header)
// flip it through toggleLights and read it through useLights.
import { useSyncExternalStore } from "react";

const EV = "v2-lights";
// the browser bar: the hero's top edge in each room
export const BAR = { on: "#171311", off: "#110d0b" };

const isOff = () => document.documentElement.dataset.theme === "dark";
const sub = (cb: () => void) => {
  addEventListener(EV, cb);
  return () => removeEventListener(EV, cb);
};
// the server (and the first client render) says lights on; the client corrects it after hydration
export const useLights = () => useSyncExternalStore(sub, isOff, () => false);

// two short dips, like a bulb catching on the way out (or in): 220 ms
const FLICKER: Keyframe[] = [
  { filter: "brightness(1)" },
  { filter: "brightness(.45)", offset: 0.18 },
  { filter: "brightness(1.05)", offset: 0.36 },
  { filter: "brightness(.3)", offset: 0.62 },
  { filter: "brightness(1)" },
];

let busy = false;

export function toggleLights(from: Element) {
  if (busy) return;
  const d = document.documentElement;
  const off = !isOff();
  const flip = () => {
    if (off) d.dataset.theme = "dark";
    else delete d.dataset.theme;
    d.dataset.tried = "1";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", off ? BAR.off : BAR.on);
    try {
      localStorage.setItem("v2-lights", off ? "off" : "on");
      localStorage.setItem("v2-lights-tried", "1");
    } catch {}
    dispatchEvent(new Event(EV));
  };
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return flip();

  busy = true;
  const b = from.getBoundingClientRect();
  const x = b.left + b.width / 2, y = b.top + b.height / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  // the room flickers only if you can see it
  const room = document.querySelector("[data-room]");
  const seen = room && room.getBoundingClientRect().bottom > 0;
  (seen ? room.animate(FLICKER, { duration: 220, easing: "linear" }).finished.catch(() => {}) : Promise.resolve())
    .then(() => {
      // the rest of the site follows in a circle that grows from the switch you pressed
      const t = document.startViewTransition(flip);
      return t.ready.then(() =>
        d.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(.5,0,.3,1)", pseudoElement: "::view-transition-new(root)" },
        ).finished,
      );
    })
    .catch(() => {})
    .finally(() => (busy = false));
}
