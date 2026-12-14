"use client";

// Chapter 02: AI Admin, "the night edition". The one pinned scene of Selected work:
// two facing pages on night. Left is type (her sentence, the numbers), right is the
// evidence (the exchange, the real Telegram message landing under it, the paying businesses).
// Every figure comes from `selected.aiadmin`.
import { useRef, type ReactNode } from "react";
import type Lenis from "lenis";
import { motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import { projects, selected } from "@/lib/content";
import { Brand, Named, Fill, NextLink, Opener, Out, ProjectIcon, SHORT, Sheet, T, Visit, useMedia, useP, useReduce, type ChapterMeta } from "../kit";
import { Facts } from "./facts";

const A = selected.aiadmin;
const P = projects.find((x) => x.title === "AI Admin")!;
const fmt = (n: number) => n.toLocaleString("en-US");

const [CONV, MSGS, LEADS] = A.totals;
const SINCE = A.since.replaceAll(" ", "\u00a0"); // "1 October 2026", kept on one line
const ONE_IN = Math.round(CONV[0] / LEADS[0]); // 577 of 4,772: about 1 in 8

export const META: ChapterMeta = {
  n: 2,
  id: "ai-admin",
  name: "AI Admin",
  dark: true,
  kicker: [
    P.role,
    P.team,
    P.when,
    <a key="site" href={A.href} target="_blank" rel="noreferrer" className="text-white/80 underline-offset-4 hover:underline">
      {new URL(A.href).host} <Out />
    </a>,
  ],
};

export const CYR = { fontFamily: "var(--font-plex-sans)" }; // DM Sans has no Cyrillic: set the whole line in Plex so "2" and "90" match
const HAND = { fontFamily: "var(--font-hand)" }; // Caveat, latin only: English glosses only

type Msg = { ai?: boolean; text: string; lang: string; gloss: string };
export const CHAT: Msg[] = [
  { text: "Биза 2 киз болб боржак адик жой боми", lang: "uz-Cyrl", gloss: "We are two girls. Is there a place for\u00a0us?" },
  {
    ai: true,
    text: "Assalomu alaykum! Albatta, ikkovingizga ham joy topiladi. Ismingiz va telefon raqamingizni yozib yuborsangiz, roʻyxatga qoʻshib qoʻyamiz.",
    lang: "uz",
    gloss: "Hello! Of course, there's a place for both of you. Send your name and number and we'll add you to the list.",
  },
  { text: "Дилноза 90 ••• •• 67", lang: "uz-Cyrl", gloss: "Her name and number." },
  { ai: true, text: "Rahmat, Dilnoza! Menejerimiz tez orada bogʻlanadi.", lang: "uz", gloss: "Thank you, Dilnoza! Our manager will call you soon." },
];

// Word for word what lib/crm.ts notifyAssigned sends: the phone as formatPhone writes it, the link as
// `${NEXT_PUBLIC_SITE_URL}/panel/…` (scheme included). No product attached, so no "Mahsulot" line, as in production.
const TG_LINES = ["Sizga yangi lead: Dilnoza", "Telefon: +998 90 ••• •• 67", "Biznes: Demo · Chat", "https://aiadmin.uz/panel/…/leads?view=board&lead=…"];

export const FOOTNOTE = "A real conversation from the aiadmin.uz demo, replayed. Times are illustrative, the number is hidden.";
const figures = (c: (typeof A.clients)[number]) => `${fmt(c.chats)} chats, ${c.detail.replaceAll(" · ", ", ")}`;

// hidden while it can't be seen, so hidden links never take focus; "inherit" so a hidden page hides its pieces too.
// `keep` pieces hold links that must stay in the tab order: they only fade, and take no clicks while invisible.
const useShown = (o: MotionValue<number>) => useTransform<number, string>(o, (v) => (v < 0.02 ? "hidden" : "inherit"));
const useClicks = (o: MotionValue<number>) => useTransform<number, string>(o, (v) => (v < 0.02 ? "none" : "auto"));
const fade = (keep: boolean | undefined, visibility: MotionValue<string>, pointerEvents: MotionValue<string>) =>
  keep ? { pointerEvents } : { visibility };

/* ── Pieces ──────────────────────────────────────────────────────────── */

type Kids = { p: MotionValue<number>; className?: string; children: ReactNode };

// A beat: in over .015 (rising 12px), holds, out over .015. Stacked in one cell while pinned.
function Beat({ p, at: [a, b], still, hide, keep, className = "", children }: Kids & { at: [number, number]; still: boolean; hide?: boolean; keep?: boolean }) {
  const opacity = useTransform(p, [a, a + 0.015, b, b + 0.015], [0, 1, 1, 0]);
  const y = useTransform(p, [a, a + 0.03], [12, 0]);
  const vis = fade(keep, useShown(opacity), useClicks(opacity));
  // still: explicit rest values (it can turn still after hydration, and framer keeps whatever it last set)
  const rest = { opacity: 1, y: 0, visibility: "inherit", pointerEvents: "auto" } as const;
  return (
    <motion.div aria-hidden={hide} style={still ? rest : { opacity, y, ...vis }} className={className}>
      {children}
    </motion.div>
  );
}

// One piece arriving inside a beat.
function In({ p, at, rise = 12, li, hide, keep, className = "", children }: Kids & { at: number; rise?: number; li?: boolean; hide?: boolean; keep?: boolean }) {
  const M = li ? motion.li : motion.div;
  const opacity = useTransform(p, [at, at + 0.03], [0, 1]);
  const y = useTransform(p, [at, at + 0.03], [rise, 0]);
  const vis = fade(keep, useShown(opacity), useClicks(opacity));
  return (
    <M aria-hidden={hide} style={{ opacity, y, ...vis }} className={className}>
      {children}
    </M>
  );
}

// One word of her sentence, as if typed: ghost to full.
function Word({ p, at, children }: { p: MotionValue<number>; at: number; children: string }) {
  return <motion.span style={{ opacity: useTransform(p, [at, at + 0.02], [0.14, 1]) }}>{children}</motion.span>;
}

const FOLIO = "border-t border-white/10 pt-3 text-[15px] font-semibold text-[var(--paper)]";
const HEAD = "border-t border-white/10 pt-3 text-[12px] leading-snug text-white/55";
// ponytail: the md ! overrides keep the left page on desktop (following its beat); no matchMedia
const STAYS_MD = "md:opacity-100! md:[visibility:inherit]!";

// One line of a transcript, not a messenger thread: both speakers set alike. `short` drops the gloss on phone.
function Row({ m, p, at, short, className = "" }: { m: Msg; p: MotionValue<number>; at: number; short?: boolean; className?: string }) {
  return (
    <In p={p} at={at} className={`grid grid-cols-1 gap-x-4 border-t border-white/8 py-4 md:grid-cols-[6rem_1fr] ${className}`}>
      <p className="mb-1.5 text-[13px] text-white/55 md:mt-1 md:mb-0">{m.ai ? "AI Admin" : "Dilnoza"}</p>
      <div>
        <p lang={m.lang} style={m.lang === "uz-Cyrl" ? CYR : undefined} className="text-[16px] leading-[1.4] text-[var(--paper)] md:text-[18px]">
          {m.text}
        </p>
        <p style={HAND} className={`mt-1.5 text-[1.25rem] leading-[1.1] font-medium text-white/55 ${short ? "hidden md:block" : ""}`}>
          {m.gloss}
        </p>
      </div>
    </In>
  );
}

const TG_FONT = { fontFamily: '-apple-system, "SF Pro Text", system-ui, Roboto, sans-serif' };
// Telegram's colours, warmed to the paper and darkened to 4.5:1; lights off it is Telegram's night bubble, warmed to the room
const TG_SKIN =
  "bg-[var(--tg)] text-[var(--tg-ink)] shadow-[0_30px_60px_-30px_rgb(0_0_0/.8)] [--tg-ink:#000] [--tg-link:#2f74ad] [--tg-time:#676e75] [--tg:#fbf6ee] [html[data-theme=dark]_&]:shadow-[0_30px_60px_-24px_rgb(0_0_0/.9),inset_0_1px_0_rgb(255_200_97/.06)] [html[data-theme=dark]_&]:[--tg-ink:#f2e9dc] [html[data-theme=dark]_&]:[--tg-link:#71b7f5] [html[data-theme=dark]_&]:[--tg-time:#a3968b] [html[data-theme=dark]_&]:[--tg:#2c231d]";

// 02:48, the hand-off: the real message drops in as a notification under the last line of the exchange.
// Its slot opens as it lands (0fr to 1fr), and the transcript box is bottom-anchored once full,
// so earlier lines scroll up like a chat: it never covers the line being read.
function Handoff({ p, at }: { p: MotionValue<number>; at: number }) {
  const rows = useTransform(p, [at, at + 0.03], ["0fr", "1fr"]);
  return (
    <motion.div style={{ gridTemplateRows: rows }} className="grid">
      <div className="min-h-0 overflow-hidden">
        <In p={p} at={at} rise={-24} className="pt-6">
          {/* ponytail: system font on purpose; it is Telegram's object, not ours. Do not switch to DM Sans. */}
          <div lang="uz" style={TG_FONT} className={`w-full max-w-[22.5rem] rounded-[18px] px-3.5 pt-2.5 pb-3 text-[15px] leading-[1.35] ${TG_SKIN}`}>
            <p className="mb-1.5 flex items-center gap-2 text-[12px] text-[var(--tg-time)]">
              <Brand name="telegram" className="size-[18px]" />
              <span className="font-semibold tracking-[0.02em] text-[var(--tg-ink)]/60 uppercase">Telegram</span>
              <span className="ml-auto tabular-nums">02:48</span>
            </p>
            {TG_LINES.slice(0, -1).map((l, i) => (
              <span key={l} className={`block ${i ? "" : "font-semibold"}`}>
                {l}
              </span>
            ))}
            <span className="block text-[var(--tg-link)] [overflow-wrap:anywhere]">{TG_LINES[TG_LINES.length - 1]}</span>
          </div>
        </In>
        <In p={p} at={at + 0.03} className="mt-5 text-[clamp(1.15rem,1.6vw,1.5rem)] leading-[1.2] font-semibold tracking-[-0.02em] text-[var(--paper)]">
          She asked at <span className="text-[var(--acc)] tabular-nums">02:47</span>. By <span className="text-[var(--acc)] tabular-nums">02:48</span> a real person had her name and number.{" "}
          <span className="text-white/55">Nobody had to stay up.</span>
        </In>
        <In p={p} at={at + 0.05} className="mt-3 max-w-[56ch] text-[13px] leading-snug text-white/55">
          What the person the lead is assigned to gets on <Named name="telegram">Telegram</Named>, word for word as the product sends it. In English: a new lead, Dilnoza, her phone, the business, and a link straight to her on the lead board. Times are illustrative.
        </In>
      </div>
    </motion.div>
  );
}

/* ── The chapter ─────────────────────────────────────────────────────── */

export function AIAdminChapter() {
  // reduced motion, or a screen too short for the pin (200% zoom): everything reads its final frame, nothing pins
  const reduce = useReduce();
  const short = useMedia(SHORT);
  const ref = useRef<HTMLDivElement>(null);
  const live = useP(ref, ["start start", "end end"]);
  const still = useMotionValue(1);
  const flat = reduce || short;
  const p = flat ? still : live;
  const lamp = useTransform(p, [0.55, 0.8], [0.1, 0.3]); // the room warms as morning arrives

  const cell = flat ? "" : "[grid-area:1/1]";
  // beat 3's links stay in the tab order; focusing one before the beat is out jumps the pin to its end
  const reveal = () => {
    const el = ref.current!;
    if (flat || live.get() > 0.95) return;
    const y = el.getBoundingClientRect().top + scrollY + el.offsetHeight - innerHeight;
    const lenis = (window as { __lenis?: Lenis }).__lenis;
    if (lenis) lenis.scrollTo(y, { immediate: true });
    else scrollTo({ top: y, behavior: "instant" });
  };
  const spread = "grid gap-y-12 md:grid-cols-12 md:items-start md:gap-x-8";
  const L = `${cell} md:[grid-area:1/1/2/7]`;
  const R = `${cell} md:[grid-area:1/8/2/13]`;
  const words = CHAT[0].text.split(" ");
  const big = "text-[clamp(3rem,6vw,6.4rem)] font-semibold tracking-[-0.05em] align-baseline tabular-nums";

  return (
    // lights off: --paper turns dark, but on this night sheet it means "light type", so it follows --ink (facts too)
    <Sheet meta={META} facts={<Facts meta={META} />} className="[html[data-theme=dark]_&]:[--paper:var(--ink)]">
      <Opener
        meta={META}
        headline={(q) => (
          <>
            <Fill p={q} at={[0.7, 0.9]}>A seller</Fill> <Fill p={q} at={[0.75, 0.95]}>that</Fill>{" "}
            <Fill p={q} at={[0.8, 1]} className="text-white">
              never sleeps
            </Fill>
          </>
        )}
        sub={
          <>
            AI Admin answers a business&apos;s <Named name="instagram">Instagram</Named> and <Named name="telegram">Telegram</Named> messages around the clock, usually within a minute. It understands dialect and hands the owner a ready lead.
          </>
        }
      />

      {/* the transcript for screen readers; the scene below is drawn for the eye, only its links stay exposed */}
      <article className="sr-only">
        <h3>One night, replayed</h3>
        <p>Uzbekistan, 02:47. The owner is asleep. A customer writes, in Khorezm dialect, typed in Cyrillic.</p>
        <ol>
          {CHAT.map((m) => (
            <li key={m.text}>
              <p>{m.ai ? "AI Admin:" : "Dilnoza:"}</p>
              <blockquote lang={m.lang}>{m.text}</blockquote>
              <p>{m.gloss}</p>
            </li>
          ))}
        </ol>
        <p>She wrote in Khorezm dialect. It understood, and answered in literary Uzbek.</p>
        <p>02:48. A Telegram message reaches the person the lead is assigned to, word for word:</p>
        <blockquote lang="uz">
          {TG_LINES.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </blockquote>
        <p>In English: a new lead, Dilnoza, her phone, the business, and a link straight to her on the lead board.</p>
        <p>She asked at 02:47. By 02:48 a real person had her name and number. Nobody had to stay up.</p>
        <p>{FOOTNOTE}</p>
        <p>
          07:30. The owner wakes up. That was one chat. Since {A.since}, {fmt(CONV[0])} conversations and {fmt(MSGS[0])} messages. {LEADS[0]} ended as leads, the way hers
          did. About 1 in {ONE_IN}. Instagram brought {fmt(A.channels[0][1])} of the conversations, Telegram {fmt(A.channels[1][1])}.
        </p>
        <p>The businesses that pay for it:</p>
        <ul>
          {A.clients.map((c) => (
            <li key={c.handle}>
              {c.name}, {c.what}. Instagram @{c.handle}
              {c.extra ? ` ${c.extra}` : ""}. {figures(c)}.
            </li>
          ))}
        </ul>
        <p>Every morning starts with a list of people who want to buy.</p>
        <p>
          {A.price}. Built with {P.stack.join(", ")}.
        </p>
      </article>

      {/* Taller pin on phone so each beat holds long enough to read. Desktop keeps 10vh clear at the bottom: the READ pill rides there. */}
      <div ref={ref} data-norail className={flat ? "relative" : "relative h-[240vh] md:h-[190vh]"}>
        <div className={flat ? "relative px-5 pb-[8vh] md:px-12" : "sticky top-0 h-[100svh] overflow-hidden px-5 pt-[10svh] md:flex md:flex-col md:px-12 md:pt-[76px] md:pb-[10vh]"}>
          {/* a lamp left on, top right */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,#000_35%)]"
            style={{ opacity: lamp, background: "radial-gradient(40% 50% at 85% 22%, var(--glowA), transparent 70%)" }}
          />

          <div className={flat ? "relative space-y-[12vh]" : "relative grid md:my-auto"}>
            {/* 02:47 her sentence, the exchange, and 02:48 the hand-off landing under it */}
            <Beat p={p} at={[-1, 0.58]} still={flat} hide className={`${cell} ${spread} md:self-center`}>
              <Beat p={p} at={[-1, 0.2]} still={flat} className={`${L} ${STAYS_MD} ${flat ? "" : "self-center"}`}>
                <p className={FOLIO}>
                  Uzbekistan, 02:47.<span className="text-white/55"> The owner is asleep.</span>
                </p>
                <p
                  lang="uz-Cyrl"
                  style={CYR}
                  className="mt-8 text-[clamp(2.5rem,5.1vw,5.6rem)] leading-[.98] font-semibold tracking-[-0.045em] text-[var(--paper)] [text-indent:-.42em] [text-wrap:balance] md:mt-[6vh]"
                >
                  <span className="text-[var(--acc)]">«</span>
                  {words.map((w, i) => (
                    <span key={i}>
                      {i ? " " : ""}
                      <Word p={p} at={0.02 + i * 0.014}>
                        {w}
                      </Word>
                    </span>
                  ))}
                  <span className="text-[var(--acc)]">»</span>
                </p>
                <In p={p} at={0.13}>
                  <div className="mt-6 h-[2px] w-16 bg-[var(--acc)]" />
                  <p style={HAND} className="mt-3 text-[clamp(1.6rem,2.2vw,2.2rem)] leading-[1.05] [text-wrap:balance] font-medium text-[var(--acc)]/85">
                    {CHAT[0].gloss}
                  </p>
                </In>
                <In p={p} at={0.16} className={`mt-3 ${T.meta} text-white/55`}>
                  Khorezm dialect, typed in Cyrillic.
                </In>
              </Beat>

              {/* a fixed box (the scene's full height): content centred while it fits, bottom-anchored once the hand-off lands */}
              <div className={`${R} ${flat ? "" : "flex h-[84svh] flex-col justify-end overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_3rem)] md:h-[calc(100svh-76px-10vh)]"}`}>
                {!flat && <i aria-hidden className="grow" />}
                <In p={p} at={0.215} className={HEAD}>
                  <ProjectIcon id="ai-admin" className="mr-2 size-4 align-[-4px]" />
                  {FOOTNOTE}
                </In>
                <div className="mt-4">
                  {/* phone only, it repeats the hero; short phones drop it (and the closing note) so nothing clips */}
                  {!flat && <Row m={CHAT[0]} p={p} at={0.215} short className="md:hidden [@media(max-height:720px)]:hidden" />}
                  {CHAT.slice(1).map((m, i) => (
                    <Row key={m.text} m={m} p={p} at={0.245 + i * 0.035} short={i === 1} />
                  ))}
                  <In p={p} at={0.35} className="border-t border-white/8 pt-4 text-[14px] leading-snug text-white/60 max-md:[@media(max-height:720px)]:hidden">
                    She wrote in Khorezm dialect. It understood, and answered in literary Uzbek.
                  </In>
                </div>
                <Handoff p={p} at={0.39} />
                {!flat && <i aria-hidden className="grow" />}
              </div>
            </Beat>

            {/* 07:30 the totals and the businesses: the text is in the transcript, the links stay real */}
            <Beat p={p} at={[0.6, 9]} still={flat} keep className={`${cell} ${spread} md:self-center`}>
              <Beat p={p} at={[-1, 0.74]} still={flat} hide className={`${L} ${STAYS_MD}`}>
                <p className={FOLIO}>
                  07:30.<span className="text-white/55"> The owner wakes up.</span>
                </p>
                <p className={`mt-6 ${T.lead} leading-[1.05] text-white/55`}>
                  <span className="text-[var(--paper)]">That was one chat.</span> Since {SINCE}, <span className={`${big} text-[var(--paper)]`}>{fmt(CONV[0])}</span> conversations and{" "}
                  <span className={`${big} text-[var(--paper)]`}>{fmt(MSGS[0])}</span> messages.{" "}
                  <span className="whitespace-nowrap">
                    <span className={`${big} text-[var(--acc)]`}>{LEADS[0]}</span> ended as leads,
                  </span>{" "}
                  the way hers did.
                </p>
                <In p={p} at={0.65} className="mt-6 text-[15px] leading-snug text-white/60">
                  About 1 in {ONE_IN}. <Named name="instagram">Instagram</Named> brought {fmt(A.channels[0][1])} of the conversations, <Named name="telegram">Telegram</Named> {fmt(A.channels[1][1])}.
                </In>
              </Beat>

              <div className={R} onFocusCapture={reveal}>
                <In p={p} at={0.76} hide className={HEAD}>
                  The businesses that pay for it.
                </In>
                <ul className="mt-4">
                  {A.clients.map((c, i) => {
                    const [pre, post] = c.extra?.split("Telegram") ?? [];
                    return (
                      <In key={c.handle} li keep p={p} at={0.78 + i * 0.025} className="border-t border-white/10 py-4">
                        <p aria-hidden className="text-[17px] font-semibold tracking-[-0.01em] text-[var(--paper)] md:text-[20px]">
                          {c.name} <span className="text-[15px] font-normal tracking-normal text-white/55">{c.what}</span>
                        </p>
                        <p className="mt-1 text-[13px] leading-snug text-white/60">
                          <a
                            href={`https://instagram.com/${c.handle}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${c.name} on Instagram, @${c.handle}`}
                            className="relative text-[var(--acc)] underline-offset-4 before:absolute before:-inset-x-1 before:-inset-y-3 before:content-[''] hover:underline"
                          >
                            <Brand name="instagram" className="mr-1.5 size-[1.1em]" />@{c.handle}
                          </a>
                          <span aria-hidden>
                            {pre !== undefined && (
                              <>
                                {" "}
                                {pre}
                                <Named name="telegram">Telegram</Named>
                                {post}
                              </>
                            )}
                            . {figures(c).replace(/ (?=\S+$)/, "\u00a0")}.
                          </span>
                        </p>
                      </In>
                    );
                  })}
                </ul>
                <In p={p} at={0.87} hide className={`mt-8 ${T.lead} text-[var(--paper)]`}>
                  <span className="text-white/45">Every morning starts with</span> a list of people who want to buy.
                </In>
                <In p={p} at={0.9} hide className={`mt-6 ${T.meta} text-white/55`}>
                  <span className="block text-white/85">{A.price}</span>
                  {P.stack.join(", ")}
                </In>
              </div>
            </Beat>
          </div>
        </div>
      </div>

      {/* the chapter's last row, after the pin; 12vh under it because the next sheet overlaps the bottom 6vh */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 px-5 pb-[12vh] md:px-12">
        <Visit href={A.href} dark />
        <NextLink href="/work/hrhub">Next: HRHub</NextLink>
      </div>
    </Sheet>
  );
}
