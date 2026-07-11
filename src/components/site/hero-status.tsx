"use client";
import { useEffect, useState } from "react";
import { profile } from "@/lib/content";

// Top-right hero widget: live availability, local time, quick links.
// Recruiters land, see "available", and can grab the résumé/GitHub without scrolling.
export function HeroStatus() {
  const [time, setTime] = useState("--:--");

  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Asia/Tashkent",
        }),
      );
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="absolute right-8 top-20 z-20 hidden w-56 border hairline bg-paper/55 backdrop-blur-md md:right-11 md:block">
      <div className="flex items-center gap-2 px-4 py-3">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        <span className="label text-ink">available for work</span>
      </div>

      <div className="flex items-baseline justify-between border-t hairline px-4 py-3">
        <span className="label">uzbekistan</span>
        <span className="font-mono text-sm tabular-nums text-ink">{time}</span>
        <span className="label">utc+5</span>
      </div>

      <div className="border-t hairline">
        {profile.socials.map((s) => (
          <a
            key={s.label}
            href={s.href}
            target={s.href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            className="group flex items-center justify-between px-4 py-2.5 transition-colors hover:bg-ink/[0.03]"
          >
            <span className="font-mono text-xs uppercase tracking-wider text-ink/70 transition-colors group-hover:text-accent">
              {s.label}
            </span>
            <span className="label transition-colors group-hover:text-accent">↗</span>
          </a>
        ))}
      </div>
    </div>
  );
}
