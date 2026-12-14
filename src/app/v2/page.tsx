"use client";

// /v2: warm, personal, half minimal half maximal. The shell lives here: the
// palette, the glow around the frame, the loader, the nav and the cursor.
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import "lenis/dist/lenis.css";
import { About, Contact, Footer, Hero, Stack, Story, usePosters } from "./sections";
import { Header } from "./header";
import { Folder } from "./work/folder";
import { SelectedWork } from "./work/frame";

const CSS = `
.v3{--sheet:#fffdf8;--desk:#f1e8da;--paper:#faf6ef;--ink:#2e2a27;--mute:#878079;--night:#171311;--spark:#2547ff;
  --acc:#ffc861;--acc2:#e8941c;--amber:color-mix(in oklab,var(--acc2) 72%,var(--ink));--glowA:rgba(255,200,97,.75);--glowB:rgba(242,140,30,.42);
  --wall:color-mix(in srgb,var(--night) 82%,var(--acc2))}
/* lights off (lights.ts): the same room at night, warm not grey. Most of the site flips through these
   tokens alone. --night stays (it is also the dark text on saffron); --amber follows --ink, so it turns
   light by itself. --wall is the type on the hero's wall: dark on the lit wall, saffron on the dark one. */
html[data-theme=dark]{color-scheme:dark}
html[data-theme=dark] .v3{--sheet:#211a15;--desk:#100c0a;--paper:#17120f;--ink:#f2e9dc;--mute:#a89e94;--spark:#9aa6ff;
  --glowA:rgba(255,200,97,.5);--glowB:rgba(242,140,30,.28);--wall:var(--acc)}
/* the flip: lights.ts grows the new page in a circle from the switch, so the default cross-fade goes */
::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}
/* the hero's night photo sits on the lit one and fades in when the lights go */
.night{opacity:0;transition:opacity .4s ease}
html[data-theme=dark] .night{opacity:1}
.day{transition:opacity .4s ease}
html[data-theme=dark] .day{opacity:0}
/* and the lit one goes once the fade is done, so a dark load never shows it while the night one arrives */
html[data-theme=dark] [data-hero]{visibility:hidden;transition:visibility 0s .4s}
/* the first-visit note by the switch: written in a moment after the hero settles, gone once tried */
.hint{animation:hintIn .9s 3.6s cubic-bezier(.45,.05,.4,1) both}
html[data-tried] .hint{display:none}
@keyframes hintIn{from{clip-path:inset(-20% 100% -20% -20%)}to{clip-path:inset(-20%)}}
.v3 ::selection{background:var(--acc);color:var(--night)}
.rise{opacity:0;transform:translateY(28px);animation:rise 1.1s cubic-bezier(.2,.75,.2,1) forwards}
@keyframes rise{to{opacity:1;transform:none}}
.up>span{display:inline-block;transform:translateY(110%);animation:up 1.1s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes up{to{transform:none}}
/* the loader: the hero's own night, the S tile and a hello in the hand. It leaves like a lamp coming on:
   the light opens from where I sit in the hero out to the glowing frame (same glow as the page's).
   html[data-ld] (layout.tsx) is the one signal: on = loading, out = leaving; the hero's .rise/.up and
   the header wait for it. Phones and repeat visits get no loader. Backstops: no script = no loader,
   a stuck script = gone at 1.6 s. */
@property --ld-r{syntax:'<percentage>';inherits:false;initial-value:-30%}
.ld{--at:45% 32%;box-shadow:inset 0 2px 30px var(--glowA),inset 0 2px 130px 8px var(--glowB);
  -webkit-mask:radial-gradient(circle at var(--at),transparent var(--ld-r),#000 calc(var(--ld-r) + 30%));
  mask:radial-gradient(circle at var(--at),transparent var(--ld-r),#000 calc(var(--ld-r) + 30%));animation:ldGone 0s 1.6s forwards}
@media (max-width:767px){.ld{--at:56% 34%}}
.ld-in{animation:ldIn .35s cubic-bezier(.2,.75,.2,1) both}
.ld-hi{clip-path:inset(0 100% 0 0);animation:ldWrite .4s .05s cubic-bezier(.45,.05,.4,1) forwards}
html[data-ld=out] .ld-hi{animation:none;clip-path:none}
html[data-ld=out] .ld{pointer-events:none;animation:ldOpen .5s cubic-bezier(.5,0,.3,1) forwards}
html[data-ld=out] .ld-in{animation:ldAway .3s cubic-bezier(.5,0,.75,0) forwards}
html[data-ld=on] :is(.rise,.up>span,.hdr-drop){animation-play-state:paused}
html:not([data-ld]) .ld{display:none}
html:not([data-ld]) :is(.rise,.up>span,.hdr-drop){animation-delay:0s!important}
@keyframes ldIn{from{opacity:0;transform:scale(.92)}}
@keyframes ldWrite{to{clip-path:inset(0)}}
@keyframes ldAway{to{opacity:0;transform:translateY(-10px) scale(1.04)}}
@keyframes ldOpen{55%{opacity:1}to{--ld-r:130%;opacity:0;visibility:hidden}}
@keyframes ldGone{to{visibility:hidden}}
.roll{display:inline-flex;overflow:hidden;line-height:1.2}
.roll>span{display:inline-block;text-shadow:0 1.2em currentColor;transition:transform .5s cubic-bezier(.6,0,.2,1)}
a:hover .roll>span,.roll:hover>span{transform:translateY(-1.2em)}

.cur{transition:width .3s,height .3s,opacity .3s}
.cur[data-big="1"]{width:56px;height:56px;opacity:.45}
/* the header drops out of the glow as the loader opens (1.55 s = 0.1 s after the signal: out jumps the entrances to 1.45 s, see layout.tsx).
   Transform only: a held opacity animation turns the header into a backdrop root and its blur stops reaching the page */
.hdr-drop{animation:hdrDrop .9s 1.55s cubic-bezier(.2,.75,.2,1) both}
@keyframes hdrDrop{from{transform:translateY(-100%)}to{transform:none}}
/* header focus: the ring takes the bar's own colour, saffron on night and ink on paper */
.hdr:is(a):focus-visible,.hdr :is(a,button):focus-visible{outline:2px solid var(--ring,currentColor);outline-offset:2px}
/* focus: globals.css paints every ring spark blue (too faint on night). Ink on paper, saffron on night,
   like the header; headings focused after a mode switch take no ring */
.v3 :where(a,button,[tabindex]):focus-visible{outline-color:var(--ink)}
.v3 [data-dark] :where(a,button,[tabindex]):focus-visible{outline-color:var(--acc)}
.v3 h2[tabindex="-1"]:focus-visible{outline:none}
/* story or facts: the html attribute (set before paint) picks the body, so there is no flash */
html[data-read=facts] .v3 [data-story],html:not([data-read=facts]) .v3 [data-facts]{display:none}
.v3 [data-story],.v3 [data-facts]{animation:readIn .45s cubic-bezier(.2,.75,.2,1)}
@keyframes readIn{from{opacity:0}}
@media (prefers-reduced-motion:reduce){.ld{display:none}
  .rise,.up>span,.hdr-drop{animation:none;opacity:1;transform:none}
  .v3 [data-story],.v3 [data-facts]{animation:none}}
`;

function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(pointer: coarse)").matches) return;
    const el = ref.current!;
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0;
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      el.dataset.big = (e.target as Element).closest("a,button,summary") ? "1" : "";
      raf ||= requestAnimationFrame(loop);
    };
    // runs only while the dot is catching up; sleeps once it has landed
    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener("pointermove", move);
    return () => {
      removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return <div ref={ref} aria-hidden style={{ transform: "translate(-100px,-100px)" }} className="cur pointer-events-none fixed top-0 left-0 z-[80] size-3 rounded-full bg-[var(--acc)] mix-blend-multiply" />;
}

export default function V2() {
  const posters = usePosters();

  // the glide: same smooth scroll the reference uses; anchors (#work, #about) glide too
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.09 });
    // ponytail: global handle so a mode switch can land instantly; context if a second caller appears
    (window as { __lenis?: Lenis }).__lenis = lenis;
    return () => {
      delete (window as { __lenis?: Lenis }).__lenis;
      lenis.destroy();
    };
  }, []);

  return (
    // reduced motion: framer drops transform animations (fades stay) on everything it animates
    <MotionConfig reducedMotion="user">
    <div className="v3 bg-[var(--paper)] text-[var(--ink)] antialiased" style={{ fontFamily: "var(--font-dm), var(--font-plex-sans)" }}>
      <style>{CSS}</style>

      <div aria-hidden className="ld fixed inset-0 z-[90] grid place-items-center bg-[var(--night)]">
        <div className="ld-in flex flex-col items-center gap-4" style={{ fontFamily: "var(--font-hand)" }}>
          {/* the header's S tile, big */}
          <span className="grid size-16 place-items-center rounded-[20px] bg-[#1e1916] pt-0.5 text-[46px] leading-none font-bold text-[var(--acc)] shadow-[inset_0_0_0_1px_rgb(255_200_97/.25),0_18px_40px_-18px_rgb(255_200_97/.35)]">
            S
          </span>
          <span className="ld-hi px-1 text-[26px] leading-none font-medium text-[color-mix(in_srgb,var(--acc)_85%,transparent)]">hi, I’m Sunnatillo</span>
        </div>
      </div>

      <div aria-hidden className="pointer-events-none fixed inset-0 z-[60]" style={{ boxShadow: "inset 0 2px 30px var(--glowA), inset 0 2px 130px 8px var(--glowB)" }} />

      <Header />

      <Cursor />
      <main id="content" tabIndex={-1} className="outline-none">
        <Hero posters={posters} />
        <Story />
        <Folder />
        <SelectedWork />
        <Stack />
        <About />
        <Contact />
      </main>
      <Footer />
    </div>
    </MotionConfig>
  );
}
