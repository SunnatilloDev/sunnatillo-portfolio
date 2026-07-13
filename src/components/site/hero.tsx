import { profile, stats, marquee } from "@/lib/content";
import { buttonClass } from "@/components/ui/button";
import { Marquee } from "./marquee";
import { HeroStatus } from "./hero-status";

// Identity overlay — sits transparent over the fixed MacBook stage.
export function Hero() {
  return (
    <section
      id="top"
      className="relative z-10 flex min-h-screen flex-col justify-between px-6 pb-12 pt-24 md:px-10"
    >
      {/* viewfinder chrome — frames the machine */}
      {[
        "left-4 top-16 border-l border-t",
        "right-4 top-16 border-r border-t",
        "left-4 bottom-10 border-l border-b",
        "right-4 bottom-10 border-r border-b",
      ].map((c) => (
        <span
          key={c}
          className={`pointer-events-none absolute h-4 w-4 border-aluminum/70 ${c}`}
          aria-hidden
        />
      ))}

      <HeroStatus />

      {/* top-left: eyebrow + name */}
      <div className="max-w-xl">
        <div className="mb-5 flex items-center gap-3">
          <span className="label text-ink">ref/00</span>
          <span className="h-px w-8 bg-accent" aria-hidden />
          <span className="label">uzbekistan studio</span>
        </div>
        <h1
          className="font-display text-[clamp(2rem,5vw,4.25rem)] font-extrabold uppercase leading-[0.9] text-ink"
          style={{ fontVariationSettings: '"wdth" 112' }}
        >
          <span className="block">Sunnatillo</span>
          <span className="block">Ruzmetov</span>
        </h1>
      </div>

      {/* middle: stats + ticker (fills the negative space) */}
      <div className="max-w-lg">
        <dl className="mb-6 grid max-w-md grid-cols-3 gap-6">
          {stats.map((s) => (
            <div key={s.l}>
              <dt className="font-display text-3xl font-bold text-ink md:text-4xl">
                {s.n}
              </dt>
              <dd className="label mt-1 leading-tight">{s.l}</dd>
            </div>
          ))}
        </dl>
        <div className="hidden md:block">
          <Marquee items={marquee} />
        </div>
      </div>

      {/* bottom-left: role + actions + rail (frosted backing on mobile where it overlaps the machine) */}
      <div className="max-w-md rounded-lg bg-paper/85 p-5 backdrop-blur-sm md:rounded-none md:bg-transparent md:p-0 md:backdrop-blur-none">
        <p className="max-w-xs font-mono text-sm leading-relaxed text-ink/70">
          <span className="text-accent">/ </span>
          {profile.role}
          <span className="md:hidden">.</span>
          <span className="hidden md:inline">
            , shipping products end to end, from the database to the deployed UI,
            used by thousands.
          </span>
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#work" className={buttonClass("solid")}>
            View Work
          </a>
          <a href="#contact" className={buttonClass("outline")}>
            Contact
          </a>
        </div>

        <dl className="mt-8 hidden grid-cols-3 gap-4 border-t hairline pt-4 md:grid">
          {[
            ["location", profile.location],
            ["coords", profile.coords],
            ["status", "Open to work"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="label">{k}</dt>
              <dd className="mt-1 font-mono text-xs text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
