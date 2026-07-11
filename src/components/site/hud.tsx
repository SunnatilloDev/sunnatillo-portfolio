"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { os, APPS, type AppName } from "@/components/three/scene-bus";

const LABEL: Record<AppName, string> = {
  boot: "desktop",
  desktop: "desktop",
  work: "work",
  keymap: "keymap",
  about: "about",
  contact: "contact",
};

// Persistent viewfinder readout. The beat follows the actual active app (so it
// holds through the pinned Work scroll); the hairline tracks raw scroll progress.
export function Hud() {
  const [p, setP] = useState(0);
  const app = useSyncExternalStore(os.sub, os.get, () => "boot" as AppName);
  const beat = Math.max(0, APPS.indexOf(app));

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 pb-3 md:px-10">
        <span className="label">
          beat {String(beat + 1).padStart(2, "0")}/{String(APPS.length).padStart(2, "0")} · {LABEL[app]}
        </span>
        <span className="label hidden sm:inline">
          daylight os · cam 32mm · 41.31°n
        </span>
      </div>
      <div className="h-px w-full bg-[var(--hairline)]">
        <div className="h-px bg-accent" style={{ width: `${p * 100}%` }} />
      </div>
    </div>
  );
}
