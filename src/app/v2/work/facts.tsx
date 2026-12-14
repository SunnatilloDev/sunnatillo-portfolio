"use client";

// "Just the facts": each chapter as one card for a visitor in a hurry. One component fed by
// data; every value is read from content.ts, so it never drifts from the story it replaces.
import Image from "next/image";
import { Fragment, type ReactNode } from "react";
import { projects, selected } from "@/lib/content";
import { Brand, Named, Out, PAPER_SHADOW, ProjectIcon, T, Tab, Visit, chapterMin, mins, setRead, type ChapterMeta } from "../kit";

type Fact = {
  line: ReactNode; // what it is, one or two sentences
  rows: [string, ReactNode][]; // Role, Team, When
  since?: string; // caption over the figures
  figures: [ReactNode, ReactNode][]; // [value, label]; the first is the headline figure
  after?: ReactNode; // a small line under the figures
  proofLabel: string;
  proof: ReactNode; // the real marks
  built: string[];
  pre?: string; // shown before the stack
};

const HAND = { fontFamily: "var(--font-hand)", color: "color-mix(in oklab,var(--acc2) 72%,var(--ink))" };
const META_INK = `${T.meta} text-[var(--ink)]/70`;
const fmt = (n: number) => n.toLocaleString("en-US");
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const spec = (p: (typeof projects)[number]): [string, ReactNode][] =>
  [["Role", p.role], ["Team", p.team], ["When", p.when]].filter((r): r is [string, string] => !!r[1]);

const [PW, PA, PH, PD] = projects;
const W = selected.writify;
const A = selected.aiadmin;
const H = selected.hrhub;
const [CONV, MSGS, LEADS] = A.totals;

const FACTS: Record<string, Fact & { href: string }> = {
  writify: {
    href: W.href,
    line: PW.summary.split(". ")[0] + ".",
    rows: spec(PW),
    figures: W.tally.map(([n, l]) => {
      const [num, unit] = n.split(" ");
      return [
        <>
          {num}
          {unit && <span className="ml-[0.08em] text-[0.45em] tracking-[-0.02em]">{unit}</span>}
        </>,
        cap(l),
      ];
    }),
    proofLabel: "A student, word for word",
    proof: (
      <>
        <figure>
          <blockquote className={`w-fit rounded-[22px] rounded-bl-[6px] bg-[var(--sheet)] px-5 pt-4 pb-5 text-[clamp(1.25rem,1.8vw,1.6rem)] leading-[1.2] font-medium tracking-[-0.02em] ${PAPER_SHADOW}`}>
            {W.testimonials[0].text}
          </blockquote>
          <figcaption className="mt-4 flex items-center gap-3">
            {/* anonymous on purpose: the app's icon on a saffron disc, never a face */}
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--acc)]">
              <ProjectIcon id="writify" className="size-5" />
            </span>
            <span>
              <span className="block text-[14px] font-semibold">{W.testimonials[0].who}</span>
              <span className={`block ${META_INK}`}>{W.testimonials[0].detail}</span>
            </span>
          </figcaption>
        </figure>
        <p className={`mt-4 ${META_INK}`}>Students in {W.regions} regions of Uzbekistan.</p>
      </>
    ),
    pre: `${W.commits} commits ·`,
    built: PW.stack,
  },
  "ai-admin": {
    href: A.href,
    line: (
      <>
        AI Admin answers a business&apos;s <Named name="instagram">Instagram</Named> and <Named name="telegram">Telegram</Named> messages around the clock, usually within a minute. It
        understands dialect and hands the owner a ready lead.
      </>
    ),
    rows: spec(PA),
    since: `Since ${A.since}`,
    figures: [
      [fmt(LEADS[0]), `Leads, about 1 in ${Math.round(CONV[0] / LEADS[0])} conversations`],
      [fmt(CONV[0]), cap(CONV[1])],
      [fmt(MSGS[0]), cap(MSGS[1])],
      [A.clients.length, "Businesses pay for it"],
    ],
    after: (
      <>
        <Brand name="instagram" /> {fmt(A.channels[0][1])} conversations from Instagram, <Brand name="telegram" /> {fmt(A.channels[1][1])} from Telegram.
      </>
    ),
    proofLabel: "The businesses that pay for it",
    proof: (
      <ul>
        {A.clients.map((c) => (
          <li key={c.handle} className="border-t border-white/10 py-3.5 first:border-t-0 first:pt-0">
            <p className="text-[17px] font-semibold text-[var(--paper)]">
              {c.name} <span className="text-[14px] font-normal text-white/55">{c.what}</span>
            </p>
            <p className="mt-1 text-[13px] text-white/60">
              <a
                href={`https://instagram.com/${c.handle}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`${c.name} on Instagram, @${c.handle}`}
                className="relative text-[var(--acc)] underline-offset-4 before:absolute before:-inset-x-1 before:-inset-y-3 before:content-[''] hover:underline"
              >
                <Brand name="instagram" className="mr-1.5 size-[1.1em]" />@{c.handle}
              </a>{" "}
              · {fmt(c.chats)} chats
            </p>
          </li>
        ))}
      </ul>
    ),
    pre: `${A.price} ·`,
    built: PA.stack,
  },
  hrhub: {
    href: H.href,
    line: PH.summary.split(":")[0] + ".",
    rows: spec(PH), // no Team row: content has none
    figures: [
      [PH.unit.split(" ")[0], `${cap(PH.unit.split(" ")[1])} run their teams on it`],
      [PH.stats![0][0], cap(PH.stats![0][1])],
      // ponytail: hrhub.tsx CHECKS.length; content.ts projects[2].stats says 4, owner to reconcile
      ["3", "Checks before a check-in counts"],
      [
        PH.stats![2][0],
        <>
          Platforms: <Named name="apple">iOS</Named> and <Named name="googleplay">Android</Named>
        </>,
      ],
    ],
    proofLabel: `Some of the ${PH.unit.split(" ")[0]}`,
    proof: (
      <>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          {H.stories.flatMap((s) => s.logos ?? []).map(([file, name, w, h]) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={file} src={`/logos/clients/${file}.png`} loading="lazy" alt={name} width={w} height={h} className="h-7 w-auto max-md:h-6" />
          ))}
        </div>
        <a
          href={`${H.href}/customers`}
          target="_blank"
          rel="noreferrer"
          className={`mt-5 inline-block ${T.meta} underline decoration-[var(--acc)] decoration-2 underline-offset-4`}
        >
          All on {new URL(H.href).host}/customers <Out />
        </a>
      </>
    ),
    built: PH.stack,
  },
  durbin: {
    href: selected.durbin.href,
    line: "One platform for private schools: CRM, HR, finance and marketing, with an AI layer on top.",
    rows: spec(PD),
    figures: [
      [PD.unit.split(" ")[0], "People run on it every day"],
      ["Dozens", "Private schools"],
      [PD.stats![0][0], cap(PD.stats![0][1])],
      [PD.stats![1][0], cap(PD.stats![1][1])],
    ],
    proofLabel: "The team",
    proof: (
      <>
        <figure className="flex items-end gap-5 max-md:flex-col max-md:items-start">
          <div className={`w-[200px] rotate-[.6deg] bg-[var(--sheet)] p-2 pb-2.5 ${PAPER_SHADOW} max-md:w-[62%]`}>
            <Image
              src={selected.durbin.photos.team.src}
              width={selected.durbin.photos.team.w}
              height={selected.durbin.photos.team.h}
              sizes="(min-width:768px) 200px, 62vw"
              alt="The Durbin team in the meeting room. I'm standing at the back on the far left."
              className="block h-auto w-full"
            />
          </div>
          <figcaption>
            <span className={`block ${META_INK}`}>The Durbin team.</span>
            <span style={HAND} className="mt-1 block -rotate-2 text-[1.5rem] leading-none font-bold">
              me: back row, far left
            </span>
          </figcaption>
        </figure>
        <p className={`mt-5 ${META_INK}`}>Migrating it from Scala to NestJS while it stays live.</p>
      </>
    ),
    built: PD.stack,
  },
};

export function Facts({ meta }: { meta: ChapterMeta }) {
  const f = FACTS[meta.id];
  const night = meta.dark;
  const rule = night ? "border-white/10" : "border-[var(--ink)]/12";
  const soft = night ? "text-white/55" : "text-[var(--ink)]/70";
  return (
    <div className="px-5 pt-[12vh] pb-[14vh] md:px-12">
      <Tab meta={meta} />
      <div className="mt-6 grid gap-y-12 lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <h2
            id={`${meta.id}-facts`}
            tabIndex={-1}
            className={`flex items-center gap-[.2em] text-[clamp(2.6rem,5vw,5.2rem)] leading-[.9] font-semibold tracking-[-0.045em] ${night ? "text-[var(--acc)]" : ""}`}
          >
            <ProjectIcon id={meta.id} className="size-[.8em] rounded-[22%]" />
            <span className="min-w-0">{meta.name}</span>
          </h2>
          <p className={`mt-5 max-w-[34ch] text-[clamp(1.1rem,1.4vw,1.3rem)] leading-[1.35] font-medium ${night ? "text-white/75" : "text-[var(--ink)]/80"}`}>{f.line}</p>
          <dl className={`mt-7 grid grid-cols-[4.5rem_1fr] gap-y-2 ${T.meta}`}>
            {f.rows.map(([k, v]) => (
              <Fragment key={k}>
                <dt className={night ? "text-white/50" : "text-[var(--ink)]/70"}>{k}</dt>
                <dd className={night ? "text-white/85" : "text-[var(--ink)]"}>{v}</dd>
              </Fragment>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Visit href={f.href} dark={night} />
            <button
              type="button"
              onClick={() => setRead("story", meta.id)}
              aria-label={`Read the whole story of ${meta.name}, about ${mins(chapterMin(meta.n))}`}
              className={`group inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold ${night ? "text-white/85" : ""}`}
            >
              <span className="underline decoration-[var(--acc)] decoration-2 underline-offset-[6px]">Read the whole story</span>
              <span className={`font-medium tabular-nums ${soft}`}>{chapterMin(meta.n)} min</span>
              <svg aria-hidden viewBox="0 0 24 24" className="size-[1em] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:translate-none" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12h16M14 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          {f.since && <p className={`mb-3 ${T.meta} ${soft}`}>{f.since}</p>}
          <dl className={`grid grid-cols-2 border-t ${rule}`}>
            {f.figures.map(([v, l], i) => (
              <div key={i} className={`flex flex-col-reverse justify-end pt-5 pb-2 ${rule} ${i % 2 ? "border-l pl-4 md:pl-6" : ""} ${i >= 2 ? "mt-6 border-t" : ""}`}>
                <dt className={`mt-3 max-w-[18ch] ${T.meta} leading-snug ${soft}`}>{l}</dt>
                <dd
                  className={`text-[clamp(2.4rem,4vw,4.2rem)] leading-[.9] font-semibold tracking-[-0.05em] tabular-nums ${
                    i === 0 ? (night ? "text-[var(--acc)]" : "text-[var(--amber)]") : night ? "text-[var(--paper)]" : "text-[var(--ink)]"
                  }`}
                >
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          {f.after && <p className={`mt-4 ${T.meta} ${soft}`}>{f.after}</p>}

          <div className={`mt-10 border-t pt-4 ${rule}`}>
            <h3 className={`${T.label} ${soft}`}>{f.proofLabel}</h3>
            <div className="mt-5">{f.proof}</div>
          </div>

          <div className={`mt-10 border-t pt-4 ${rule}`}>
            <h3 className={`${T.label} ${soft}`}>Built with</h3>
            <p className={`mt-3 ${T.meta} leading-relaxed ${soft}`}>
              {f.pre && <span className="whitespace-nowrap">{f.pre}</span>}{" "}
              {f.built.map((s, i) => (
                <Fragment key={s}>
                  <span className="whitespace-nowrap">
                    {s}
                    {i < f.built.length - 1 && ","}
                  </span>{" "}
                </Fragment>
              ))}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
