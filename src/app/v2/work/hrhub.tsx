"use client";

// Chapter 3: HRHub, "Clocked in". A punch-clock card rack with a slot per client,
// three public case stories printed as time cards, then the checks a check-in has
// to pass in the API I build, as one line. Native scroll, no pin.
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import {
  motion,
  useInView,
  useMotionValue,
  type MotionValue,
} from "framer-motion";
import { projects, selected } from "@/lib/content";
import {
  Brand,
  EASE,
  Named,
  Fill,
  GRAIN,
  NextLink,
  Opener,
  Out,
  PAPER_SHADOW,
  Sheet,
  T,
  Visit,
  enter,
  label,
  useReduce,
  type ChapterMeta,
} from "../kit";
import { Facts } from "./facts";

const H = selected.hrhub;
const P = projects[2];
const HOST = new URL(H.href).host;
const TOTAL = P.unit.split(" ")[0]; // "80+"
export const LISTED = H.clients.reduce((n, [, names]) => n + names.length, 0);
export const MORE = `${parseInt(TOTAL) - LISTED}+`;

// Rubber-stamp ink: the saffron family, darkened enough to read at 11px.
const STAMP = "color-mix(in srgb,var(--acc2) 55%,var(--ink))"; // 4.7:1 on the sheet, small bold text; lights off it turns light, so the stamp drops multiply there

export const META: ChapterMeta = {
  n: 3,
  id: "hrhub",
  name: P.title,
  kicker: [
    P.role,
    P.when,
    <a
      key="l"
      href={H.href}
      target="_blank"
      rel="noreferrer"
      className="underline decoration-[var(--acc)] decoration-2 underline-offset-4 transition-colors hover:text-[var(--ink)]"
    >
      {HOST} <Out />
    </a>,
  ],
};

function Headline({ p }: { p: MotionValue<number> }) {
  // reduced motion: the same markup, settled (a different tree here would break hydration)
  const one = useMotionValue(1);
  const q = useReduce() ? one : p;
  return (
    <>
      <Fill p={q} at={[0.3, 0.6]}>
        {P.unit}
      </Fill>{" "}
      <Fill p={q} at={[0.45, 0.85]}>
        run their teams on it
      </Fill>
    </>
  );
}

/* ── A. The rack: the punch-clock card rack, one slot per company ───── */

// The client logos on file, matched to the listed names ("Uchqur" is listed as "Uchqur distribution").
const LOGOS = H.stories.flatMap((s) => s.logos ?? []);
export const STUBS = H.clients.flatMap(([sector, names]) =>
  names.map((name, k) => ({
    name,
    sector,
    n: names.length,
    first: k === 0,
    logo: LOGOS.find(([, alt]) => name.startsWith(alt)),
  })),
);

// a slotted screw head at each end of the header plate
export const SCREW =
  "relative size-2 shrink-0 rounded-full md:size-2.5 bg-[var(--desk)] shadow-[inset_0_0_0_1px_rgb(46_42_39/.28)] after:absolute after:inset-x-px md:after:inset-x-[2px] after:top-1/2 after:h-px after:-translate-y-1/2 after:-rotate-45 after:bg-[var(--ink)]/45 [[data-theme=dark]_&]:shadow-[inset_0_0_0_1px_rgb(255_236_200/.22)]";

function Rack() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduce();
  const on = useInView(ref, { once: true, amount: 0.25 }) || reduce;
  return (
    <div className="px-5 md:px-12">
      <h3 className={`${label} mb-5`}>Who clocks in</h3>
      <div
        ref={ref}
        className="rounded-[12px] bg-[var(--desk)] px-3 pt-4 pb-4 shadow-[inset_0_1px_3px_rgb(40_20_0/.14)] md:px-5 md:pt-5 md:pb-5 [[data-theme=dark]_&]:shadow-[inset_0_1px_3px_rgb(0_0_0/.6)]"
      >
        <div className="mb-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          {/* the rack's header plate, two screws and all */}
          <p className="flex items-center gap-2 rounded-[4px] bg-[var(--sheet)] px-2.5 py-1.5 text-[14px] font-semibold tracking-[-0.01em] whitespace-nowrap tabular-nums shadow-[0_1px_0_rgb(46_42_39/.08)] min-[375px]:text-[15px] md:gap-3 md:text-[17px]">
            <i aria-hidden className={SCREW} />
            {P.unit}
            {P.stats && (
              <>
                <i aria-hidden className="size-1 rounded-full bg-[var(--acc)]" />
                {P.stats[0][0]} employees
              </>
            )}
            <i aria-hidden className={SCREW} />
          </p>
          <p className={`flex flex-wrap items-center gap-x-5 gap-y-1 ${T.meta} text-[var(--ink)]/70`}>
            <span className="flex items-center gap-2">
              <i aria-hidden className="size-2 rounded-full bg-[var(--acc)]" />
              Case story below
            </span>
            <span className="flex items-center gap-2">
              <i aria-hidden className="size-3 rounded-[2px] border border-dashed border-[var(--ink)]/40" />
              {MORE} more
            </span>
          </p>
        </div>
        {/* phone: named stubs in 3 columns, the empty slots a small grid under them. lg+: one rack, the two lists flow into the same grid */}
        <div className="lg:grid lg:grid-cols-8 lg:gap-x-2 lg:gap-y-[18px] min-[75rem]:grid-cols-10">
          <ul className="grid grid-cols-3 gap-x-2 gap-y-[18px] sm:grid-cols-5 lg:contents">
            {STUBS.map((s, i) => (
              <motion.li
                key={s.name}
                initial={{ opacity: 0, y: -12 }}
                animate={on ? { opacity: 1, y: 0 } : undefined}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 380, damping: 22, delay: i * 0.015 }
                }
                className="relative flex min-h-11 items-center rounded-[4px] bg-[var(--sheet)] px-2.5 pt-2.5 pb-3 text-[11.5px] leading-[1.15] font-medium shadow-[inset_0_-6px_0_var(--desk),inset_0_-7px_0_rgb(46_42_39/.12),0_1px_0_rgb(46_42_39/.08),0_4px_10px_-6px_rgb(40_20_0/.35)] lg:min-h-12 lg:text-[12.5px] [[data-theme=dark]_&]:shadow-[inset_0_-6px_0_var(--desk),inset_0_1px_0_rgb(255_236_200/.06),0_4px_10px_-6px_rgb(0_0_0/.8)]"
              >
                {/* the punched slot of the time cards, at stub size */}
                <span
                  aria-hidden
                  className="absolute top-1 left-1/2 h-1 w-4 -translate-x-1/2 rounded-full bg-[var(--desk)] shadow-[inset_0_1px_1px_rgb(46_42_39/.35)]"
                />
                {/* the first stub of each sector carries a printed divider tab */}
                {s.first && (
                  <span
                    aria-hidden
                    className="absolute bottom-full left-0 rounded-t-[5px] bg-[var(--sheet)] px-1.5 pt-0.5 text-[10px] leading-[14px] font-semibold whitespace-nowrap text-[var(--ink)]/70"
                  >
                    {s.sector.split(" ")[0]} <span className="font-medium tabular-nums">{s.n}</span>
                  </span>
                )}
                {s.first && (
                  <span className="sr-only">
                    {s.sector}, {s.n}:{" "}
                  </span>
                )}
                {s.logo ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/logos/clients/${s.logo[0]}.png`}
                      loading="lazy"
                      alt={s.name}
                      width={s.logo[2]}
                      height={s.logo[3]}
                      className="h-[22px] w-auto max-w-full object-contain lg:h-6"
                    />
                    <i aria-hidden className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-[var(--acc)]" />
                  </>
                ) : (
                  s.name
                )}
              </motion.li>
            ))}
          </ul>
          {/* the 50+ not listed publicly: empty slots, honest about it */}
          <div
            aria-hidden
            className="mt-6 grid max-w-[360px] grid-cols-10 gap-1 lg:contents"
          >
            {Array.from({ length: parseInt(MORE) }, (_, k) => (
              <motion.span
                key={k}
                initial={{ opacity: 0 }}
                animate={on ? { opacity: 1 } : undefined}
                transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE, delay: 0.6 + k * 0.008 }}
                className="aspect-[2/1] rounded-[3px] border border-dashed border-[var(--ink)]/12 lg:aspect-auto lg:h-6 lg:self-end lg:rounded-[4px]"
              />
            ))}
          </div>
        </div>
      </div>
      <p className={`mt-4 ${T.meta} text-[var(--ink)]/70`}>
        {LISTED} of {TOTAL}, as listed publicly on{" "}
        <a
          href={`${H.href}/customers`}
          target="_blank"
          rel="noreferrer"
          className="underline decoration-[var(--acc)] decoration-2 underline-offset-4 hover:text-[var(--ink)]"
        >
          {HOST}/customers
        </a>
        . Names are the companies&apos; own trademarks.
      </p>
    </div>
  );
}

/* ── B. Time cards ───────────────────────────────────────────────── */

const REST = [-1.2, 0.6, -0.4];

function Card({ s, i }: { s: (typeof H.stories)[number]; i: number }) {
  const reduce = useReduce();
  return (
    <motion.article
      initial={{ opacity: 0, y: 80, rotate: REST[i] * 2.5 }}
      whileInView={{ opacity: 1, y: 0, rotate: REST[i] }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{
        type: "spring",
        stiffness: 140,
        damping: 20,
        delay: i * 0.12,
        opacity: { duration: 0.6, ease: EASE, delay: i * 0.12 },
      }}
      className="group relative mx-auto w-full max-w-[420px] md:max-w-none"
    >
      {/* hover lift lives on the inner sheet, in CSS, so it never inherits the entry stagger */}
      <div
        style={{ "--r": `${-REST[i]}deg` } as CSSProperties}
        className={`relative flex h-full flex-col overflow-hidden rounded-[6px] bg-[var(--sheet)] px-6 pt-10 pb-6 md:px-7 md:pb-7 ${PAPER_SHADOW} ${
          reduce ? "" : "transition-transform duration-[400ms] ease-[cubic-bezier(.2,.75,.2,1)] group-hover:[transform:translateY(-6px)_rotate(var(--r))]"
        }`}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[.06] mix-blend-multiply"
          style={{ backgroundImage: GRAIN }}
        />
        {/* the punched slot and the IN / OUT columns of a real time card */}
        <span
          aria-hidden
          className="absolute top-3.5 left-1/2 h-2.5 w-8 -translate-x-1/2 rounded-full bg-[var(--paper)] shadow-[inset_0_1px_2px_rgb(46_42_39/.35)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-6 w-[6.5rem] border-x border-[var(--ink)]/[.07] md:right-7"
        >
          <div className="absolute inset-y-0 left-1/2 border-l border-[var(--ink)]/[.07]" />
        </div>

        <div
          className={`relative grid grid-cols-[1fr_3.25rem_3.25rem] items-end border-b border-[var(--ink)]/12 pb-3 ${T.label} text-[var(--ink)]/70`}
        >
          <span>Time card</span>
          <span aria-hidden className="text-center text-[var(--ink)]/70">
            In
          </span>
          <span aria-hidden className="text-center text-[var(--ink)]/70">
            Out
          </span>
        </div>

        <div className="relative mt-6 flex min-h-6 flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <p className={`${T.meta} text-[var(--ink)]/70`}>{s.sector}</p>
          {/* lights off: a thinner wash, or light ink on it drops under 4.5:1 */}
          {s.tag && (
            <span className="rounded-full bg-[var(--acc)]/45 px-2.5 py-0.5 text-[12px] font-semibold [[data-theme=dark]_&]:bg-[var(--acc)]/30">
              {s.tag}
            </span>
          )}
        </div>
        {/* two lines reserved on desktop, so the three figures share one line across the row */}
        <h4 className="mt-1 text-[clamp(1.8rem,2.6vw,2.6rem)] leading-[1.02] font-semibold tracking-[-0.04em] md:min-h-[2.04em]">
          <a
            href={`${H.href}/customers`}
            target="_blank"
            rel="noreferrer"
            className="outline-none after:absolute after:inset-0 after:z-10 focus-visible:underline"
          >
            {s.name}
          </a>
        </h4>

        {/* the client's own logos, from hrhub.uz/customers. ASAKA has none public: hrhub.uz shows a monogram too */}
        <ul className="relative mt-5 flex flex-wrap items-center gap-2 max-md:gap-1.5">
          {(s.logos ?? [[null, "AEH", 0, 0] as const]).map(([file, alt, w, h], k) => (
            <motion.li
              key={alt}
              aria-hidden={!file || undefined}
              initial={{ opacity: 0, y: 10, scale: 0.92 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 0.5, ease: EASE, delay: i * 0.12 + 0.25 + k * 0.08 }}
            >
              {file ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/logos/clients/${file}.png`}
                  loading="lazy"
                  alt={alt}
                  width={w}
                  height={h}
                  className={`w-auto ${(s.logos?.length ?? 1) > 1 ? "h-7 max-md:h-[25px]" : "h-10 rounded-[7px] max-md:h-9"}`}
                />
              ) : (
                <span
                  aria-hidden
                  className="grid h-10 place-items-center rounded-[7px] bg-[#e4efe3] px-3.5 text-[14px] font-bold tracking-[0.06em] text-[#3f6b3c] max-md:h-9"
                >
                  {alt}
                </span>
              )}
            </motion.li>
          ))}
        </ul>

        <dl className="relative mt-6">
          <div className="flex flex-col-reverse">
            <dt className={`${T.meta} mt-2 text-[var(--ink)]/70`}>
              {s.figure[1]}
            </dt>
            <dd className={T.figure}>{s.figure[0]}</dd>
          </div>
          {s.minor.length > 0 && (
            <div className="mt-6 grid grid-cols-2 border-t border-[var(--ink)]/12">
              {s.minor.map(([v, l], k) => (
                <div
                  key={l}
                  className={`flex flex-col-reverse pt-4 ${k ? "border-l border-[var(--ink)]/12 pl-4" : ""}`}
                >
                  <dt className={`${T.meta} mt-1 text-[var(--ink)]/70`}>{l}</dt>
                  <dd className="text-[clamp(1.5rem,2vw,2rem)] leading-none font-semibold tracking-[-0.04em] tabular-nums">
                    {v}
                  </dd>
                </div>
              ))}
            </div>
          )}
        </dl>

        <p
          className={`relative mt-6 max-w-[32ch] ${T.body} text-[var(--ink)]/75`}
        >
          {s.line}
        </p>

        <div className="relative mt-auto flex justify-end pt-8">
          <motion.span
            initial={{ opacity: 0, scale: 1.4 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{
              type: "spring",
              stiffness: 420,
              damping: 18,
              delay: i * 0.12 + 0.45,
            }}
            style={{ rotate: -8, color: STAMP, borderColor: STAMP }}
            className="rounded-[4px] border-2 px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] uppercase mix-blend-multiply [[data-theme=dark]_&]:mix-blend-normal"
          >
            Public case story
          </motion.span>
        </div>
      </div>
    </motion.article>
  );
}

function Cards() {
  return (
    <div className="mt-[8vh] overflow-x-clip px-5 md:mt-[12vh] md:px-12">
      <h3 className={`${label} border-t border-[var(--ink)]/12 pt-5`}>
        Three of them, on the record
      </h3>
      <div className="mt-[6vh] grid gap-10 pb-4 md:grid-cols-3">
        {H.stories.map((s, i) => (
          <Card key={s.name} s={s} i={i} />
        ))}
      </div>
    </div>
  );
}

/* ── C. What I built: three checks on one line, each a night tile that plays once ── */

type Tile = ComponentType<{ on: boolean; reduce: boolean }>;
const draw = (reduce: boolean, delay: number, duration = 1) =>
  reduce ? { duration: 0 } : { duration, delay, ease: EASE };

function Stage({
  children,
  note,
  ref,
}: {
  children: ReactNode;
  note: string;
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={ref}
      aria-hidden
      className="relative aspect-square w-[112px] overflow-hidden rounded-[18px] bg-[var(--night)] text-[var(--acc)] lg:w-full lg:rounded-[24px] [[data-theme=dark]_&]:bg-[var(--desk)] [[data-theme=dark]_&]:ring-1 [[data-theme=dark]_&]:ring-white/8"
    >
      <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_75%_20%,color-mix(in_srgb,var(--acc)_22%,transparent),transparent)]" />
      <div
        className="absolute inset-0 opacity-[.12] mix-blend-overlay"
        style={{ backgroundImage: GRAIN }}
      />
      {children}
      {/* ponytail: below xl the tile is too small for its note; the step's own text says it */}
      <span className="absolute bottom-5 left-6 hidden text-[11px] font-semibold tracking-[0.12em] text-white/50 uppercase xl:block">
        {note}
      </span>
    </div>
  );
}

// 1. The phone walks into the branch's GPS zone. The one spark dot of the chapter.
const Zone: Tile = ({ on, reduce }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <Stage note="GPS zone">
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full">
        <g stroke="white" strokeOpacity=".06" strokeWidth="7" fill="none">
          <path d="M-10 132 L210 92" />
          <path d="M64 -10 L92 210" />
          <path d="M150 -10 L170 210" />
        </g>
        <mask id={id}>
          <motion.circle
            cx="100"
            cy="100"
            r="56"
            fill="none"
            stroke="white"
            strokeWidth="6"
            transform="rotate(-90 100 100)"
            initial={{ pathLength: 0 }}
            animate={on ? { pathLength: 1 } : undefined}
            transition={draw(reduce, 0.1, 1.1)}
          />
        </mask>
        <motion.circle
          cx="100"
          cy="100"
          r="56"
          fill="var(--acc)"
          initial={{ opacity: 0 }}
          animate={on ? { opacity: 0.12 } : undefined}
          transition={draw(reduce, 2.05, 0.5)}
        />
        <circle
          cx="100"
          cy="100"
          r="56"
          fill="none"
          stroke="var(--acc)"
          strokeWidth="1.5"
          strokeDasharray="3 5"
          mask={`url(#${id})`}
        />
        <rect
          x="95.5"
          y="95.5"
          width="9"
          height="9"
          rx="2"
          fill="white"
          fillOpacity=".85"
        />
        <text
          x="100"
          y="118"
          textAnchor="middle"
          fontSize="7"
          fontWeight="600"
          fill="white"
          fillOpacity=".5"
          letterSpacing=".6"
        >
          BRANCH
        </text>
        <motion.g
          initial={{ x: 182, y: 26, opacity: 0 }}
          animate={
            reduce
              ? { x: 120, y: 88, opacity: 1 }
              : on
                ? { x: [182, 156, 120], y: [26, 50, 88], opacity: 1 }
                : undefined
          }
          transition={
            reduce
              ? { duration: 0 }
              : {
                  duration: 1.2,
                  delay: 0.9,
                  ease: EASE,
                  opacity: { duration: 0.3, delay: 0.9 },
                }
          }
        >
          <circle r="10" fill="var(--spark)" fillOpacity=".28" />
          <circle
            r="4.5"
            fill="var(--spark)"
            stroke="white"
            strokeWidth="1.3"
          />
        </motion.g>
        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          animate={on ? { scale: 1, opacity: 1 } : undefined}
          transition={
            reduce
              ? { duration: 0 }
              : { type: "spring", stiffness: 420, damping: 18, delay: 2.2 }
          }
          style={{ x: 141, y: 67 }}
        >
          <circle r="8" fill="var(--acc)" />
          <motion.path
            d="M-3.6 0.2 L-1 2.8 L3.8 -2.4"
            fill="none"
            stroke="var(--night)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={on ? { pathLength: 1 } : undefined}
            transition={draw(reduce, 2.4, 0.35)}
          />
        </motion.g>
      </svg>
    </Stage>
  );
};

// 2. A rotating QR. Seeded patterns, never a scannable code.
const N = 9;
const FINDER = (r: number, c: number) =>
  (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
const PATTERNS = [11, 29, 47, 83].map((seed) => {
  let s = seed;
  return Array.from({ length: N * N }, () => {
    s = (s * 16807) % 2147483647; // Park-Miller: same on server and client
    return s % 100 < 48;
  });
});
const PERIOD = 2.4;

const QR: Tile = ({ on, reduce }) => {
  const [k, setK] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  // two turns (4.8 s) show the idea, then it holds still: nothing on the page moves on its own past 5 s
  const live = useInView(ref) && on && !reduce && k < 2;
  useEffect(() => {
    if (!live) return;
    const t = setTimeout(() => setK((v) => v + 1), PERIOD * 1000);
    return () => clearTimeout(t);
  }, [live, k]);
  const cell = 12;
  const o = 100 - (N * cell - 2) / 2;
  return (
    <Stage ref={ref} note="Rotating QR, illustration">
      <motion.svg
        viewBox="-14 -20 228 228"
        className="absolute inset-0 size-full"
        initial={{ opacity: 0.15, scale: 0.94 }}
        animate={on ? { opacity: 1, scale: 1 } : undefined}
        transition={draw(reduce, 0.1, 0.9)}
      >
        <circle
          cx="100"
          cy="100"
          r="76"
          fill="none"
          stroke="white"
          strokeOpacity=".08"
          strokeWidth="1.5"
        />
        <motion.circle
          key={k}
          cx="100"
          cy="100"
          r="76"
          fill="none"
          stroke="var(--acc)"
          strokeWidth="1.5"
          strokeLinecap="round"
          transform="rotate(-90 100 100)"
          initial={{ pathLength: 1 }}
          animate={live ? { pathLength: 0 } : undefined}
          transition={{ duration: PERIOD, ease: "linear" }}
        />
        {Array.from({ length: N * N }, (_, i) => {
          const r = Math.floor(i / N),
            c = i % N;
          if (FINDER(r, c)) return null;
          return (
            <rect
              key={i}
              x={o + c * cell}
              y={o + r * cell}
              width="10"
              height="10"
              rx="2"
              fill="var(--acc)"
              style={{
                opacity: PATTERNS[k % PATTERNS.length][i] ? 1 : 0.06,
                transition: "opacity .12s",
              }}
            />
          );
        })}
        {[
          [0, 0],
          [0, 6],
          [6, 0],
        ].map(([r, c]) => (
          <g key={`${r}${c}`}>
            <rect
              x={o + c * cell + 1.5}
              y={o + r * cell + 1.5}
              width="31"
              height="31"
              rx="5"
              fill="none"
              stroke="var(--acc)"
              strokeWidth="3"
            />
            <rect
              x={o + c * cell + 10}
              y={o + r * cell + 10}
              width="14"
              height="14"
              rx="2.5"
              fill="var(--acc)"
            />
          </g>
        ))}
      </motion.svg>
    </Stage>
  );
};

// 3. A real phone: two attestation pills draw their borders, then tick.
// Below xl the tile is too narrow for the names: marks and ticks only, the step's body names both.
const Device: Tile = ({ on, reduce }) => (
  <Stage note="Device check">
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-[11%] lg:gap-4 lg:px-[12%]">
      {(
        [
          ["Play Integrity", "Android", "googleplay"],
          ["App Attest", "iOS", "apple"],
        ] as const
      ).map(([name, os, brand], j) => (
        <div
          key={name}
          className="relative flex h-9 w-full items-center justify-between pr-1 pl-3 lg:h-16 lg:pr-3 lg:pl-6"
        >
          <svg className="absolute inset-px size-[calc(100%-2px)] overflow-visible">
            <rect
              width="100%"
              height="100%"
              rx="31"
              className="[rx:17px] lg:[rx:31px]"
              fill="none"
              stroke="white"
              strokeOpacity=".08"
              strokeWidth="1.5"
            />
            <motion.rect
              width="100%"
              height="100%"
              rx="31"
              className="[rx:17px] lg:[rx:31px]"
              fill="none"
              stroke="var(--acc)"
              strokeWidth="1.5"
              initial={{ pathLength: 0 }}
              animate={on ? { pathLength: 1 } : undefined}
              transition={draw(reduce, 0.15 + j * 0.35, 0.9)}
            />
          </svg>
          <motion.span
            className="flex items-center gap-3 leading-tight"
            initial={{ opacity: 0.4, x: -8 }}
            animate={on ? { opacity: 1, x: 0 } : undefined}
            transition={draw(reduce, 0.3 + j * 0.35, 0.6)}
          >
            <Brand name={brand} className="size-5 text-white lg:size-6" />
            <span className="hidden xl:block">
              <span className="block text-[15px] font-semibold text-white">
                {name}
              </span>
              <span className="block text-[12px] font-medium text-white/55">
                {os}
              </span>
            </span>
          </motion.span>
          <motion.svg
            viewBox="-12 -12 24 24"
            className="size-6 lg:size-10"
            initial={{ scale: 0, opacity: 0 }}
            animate={on ? { scale: 1, opacity: 1 } : undefined}
            transition={
              reduce
                ? { duration: 0 }
                : {
                    type: "spring",
                    stiffness: 420,
                    damping: 18,
                    delay: 1.05 + j * 0.35,
                  }
            }
          >
            <circle r="12" fill="var(--acc)" />
            <motion.path
              d="M-5 0.3 L-1.4 3.9 L5.3 -3.3"
              fill="none"
              stroke="var(--night)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={on ? { pathLength: 1 } : undefined}
              transition={draw(reduce, 1.2 + j * 0.35, 0.35)}
            />
          </motion.svg>
        </div>
      ))}
    </div>
  </Stage>
);

const CHECKS: { title: string; body: ReactNode; Tile: Tile; note?: string; tag?: string }[] = [
  {
    title: "In the zone",
    body: "The phone's location has to fall inside the branch's GPS zone.",
    Tile: Zone,
  },
  {
    title: "At the door, right now",
    body: "A QR code at the branch keeps rotating, so a photo of yesterday's code is worth nothing.",
    Tile: QR,
    tag: "QR shown is an illustration",
    note: "Screenshot it. Go on. It already changed.",
  },
  {
    title: "A real phone",
    body: (
      <>
        <Named name="googleplay">Play Integrity</Named> on Android and <Named name="apple">App Attest</Named> on iOS prove the request comes from our untouched app.
      </>
    ),
    Tile: Device,
  },
];

// The chained timeline (s): when each tile switches on, and when each length of line
// draws on to the next node. Zone ticks at ~2.6 s, Device's second tick at ~5.5 s.
const AT = [0, 2.9, 3.8];
const LINE = [2.4, 3.3, 5.4];
const RUN = 0.5;

function Line({ go, delay, reduce }: { go: boolean; delay: number; reduce: boolean }) {
  // phone: from under the tile down through the step's text and the gap (it hangs off the li);
  // lg: across the gap to the next tile (it hangs off the tile)
  return (
    <span
      aria-hidden
      className="absolute top-[112px] -bottom-7 left-[55px] w-0.5 bg-[var(--ink)]/10 lg:top-[calc(50%-1px)] lg:bottom-auto lg:left-full lg:h-0.5 lg:w-[3vw]"
    >
      <motion.span
        className="absolute inset-0 origin-top-left bg-[var(--acc)]"
        initial={{ scale: 0 }}
        animate={go ? { scale: 1 } : undefined}
        transition={draw(reduce, delay, RUN)}
      />
    </span>
  );
}

function Built() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReduce();
  const seen = useInView(ref, { once: true, amount: 0.35 });
  const [lit, setLit] = useState(0);
  useEffect(() => {
    if (!seen || reduce) return;
    const ts = AT.map((s, i) => setTimeout(() => setLit(i + 1), s * 1000));
    return () => ts.forEach(clearTimeout);
  }, [seen, reduce]);
  const go = seen || reduce;
  const n = reduce ? CHECKS.length : lit;
  return (
    <div className="mt-[8vh] px-5 md:mt-[12vh] md:px-12">
      <h3 className={`${label} border-t border-[var(--ink)]/12 pt-5`}>
        What I built
      </h3>
      <motion.p {...enter} className={`mt-6 mb-[6vh] max-w-[34ch] text-balance ${T.lead}`}>
        I build the Laravel API behind HRHub&apos;s new Flutter app. A check-in
        only counts once it passes these checks.
      </motion.p>

      {/* phone: a vertical stepper. lg: three tiles in a row, one line through them to the accepted pill */}
      <ol
        ref={ref}
        className="flex flex-col gap-y-7 lg:grid lg:grid-cols-[repeat(3,minmax(0,1fr))_auto] lg:gap-x-[3vw] lg:gap-y-6"
      >
        {CHECKS.map((c, i) => (
          <li
            key={c.title}
            className="relative grid grid-cols-[112px_minmax(0,1fr)] items-start gap-x-4 lg:row-span-2 lg:grid-cols-1 lg:grid-rows-subgrid"
          >
            <div className="lg:relative">
              <c.Tile on={n > i} reduce={reduce} />
              <Line go={go} delay={LINE[i]} reduce={reduce} />
            </div>
            <div>
              <p
                aria-hidden
                className={`inline-block rounded-full border border-[var(--ink)]/15 px-2 py-0.5 ${T.label} text-[var(--ink)]/70 tabular-nums`}
              >
                {i + 1}/{CHECKS.length}
              </p>
              {c.tag && <span className={`ml-2 ${T.meta} text-[var(--ink)]/70 xl:sr-only`}>{c.tag}</span>}
              <h4 className="mt-3 text-[clamp(1.3rem,1.9vw,1.9rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
                <span className="sr-only">
                  Check {i + 1} of {CHECKS.length}:{" "}
                </span>
                {c.title}
              </h4>
              <p className={`mt-2 max-w-[34ch] text-pretty ${T.body} text-[var(--ink)]/75`}>
                {c.body}
              </p>
              {c.note && (
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={n > i ? { opacity: 1, y: 0 } : undefined}
                  transition={draw(reduce, 1.4, 0.8)}
                  className="mt-3 flex -rotate-2 items-start gap-2 text-[1.2rem] leading-[1.05] text-[var(--ink)]/75 lg:mt-4 lg:text-[1.5rem]"
                  style={{ fontFamily: "var(--font-hand)" }}
                >
                  {/* points back up at the code it is talking about */}
                  <svg
                    aria-hidden
                    viewBox="0 0 30 40"
                    className="hidden h-9 w-7 shrink-0 -translate-y-3 text-[var(--acc2)] lg:block"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <motion.path
                      d="M24 36 C 8 30, 4 18, 10 4 M3 11 L10 3 L16 11"
                      initial={{ pathLength: 0 }}
                      animate={n > i ? { pathLength: 1 } : undefined}
                      transition={draw(reduce, 1.8, 0.7)}
                    />
                  </svg>
                  {c.note}
                </motion.p>
              )}
            </div>
          </li>
        ))}
        <li className="lg:row-span-2 lg:grid lg:grid-rows-subgrid">
          <motion.p
            initial={{ opacity: 0, scale: 0.92 }}
            animate={go ? { opacity: 1, scale: 1 } : undefined}
            transition={draw(reduce, LINE[2] + RUN - 0.1, 0.4)}
            className={`ml-8 flex w-fit items-center gap-3 rounded-full bg-[var(--sheet)] py-2 pr-6 pl-2 lg:ml-0 lg:self-center ${PAPER_SHADOW}`}
          >
            <svg aria-hidden viewBox="-12 -12 24 24" className="size-8 shrink-0">
              <circle r="12" fill="var(--acc)" />
              <motion.path
                d="M-5 0.3 L-1.4 3.9 L5.3 -3.3"
                fill="none"
                stroke="var(--night)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={go ? { pathLength: 1 } : undefined}
                transition={draw(reduce, LINE[2] + RUN + 0.2, 0.35)}
              />
            </svg>
            <span>
              <span className="block text-[clamp(1.05rem,1.4vw,1.35rem)] leading-tight font-semibold tracking-[-0.02em] whitespace-nowrap">
                Check-in accepted
              </span>
              <span className={`block ${T.meta} text-[var(--ink)]/70`}>
                In the timesheet
              </span>
            </span>
          </motion.p>
        </li>
      </ol>

      {/* the chapter's last row: the link out, everything else the API does, the way on */}
      <div className="mt-[8vh] flex flex-wrap items-center gap-x-8 gap-y-5 pb-[14vh] lg:mt-[10vh]">
        <Visit href={H.href} />
        <motion.p {...enter} className={`max-w-[58ch] ${T.meta} text-[var(--ink)]/70`}>
          <span className="font-semibold text-[var(--ink)]">Also in the API:</span>{" "}
          OTP login, offline sync, manager approvals, push notifications,
          courses, document signing, rewards, <Named name="telegram">Telegram</Named> alerts
          when something breaks, OpenAPI docs.
        </motion.p>
        <NextLink href="/work/durbin">Next: Durbin</NextLink>
      </div>
    </div>
  );
}

export function HRHubChapter() {
  return (
    <Sheet meta={META} facts={<Facts meta={META} />}>
      <Opener meta={META} headline={(p) => <Headline p={p} />} />
      <Rack />
      <Cards />
      <Built />
    </Sheet>
  );
}
