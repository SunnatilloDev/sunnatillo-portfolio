"use client";

// PostHog: pages, clicks, scrolling, heatmaps, session replays with typed text hidden.
// In the EU, EEA, UK and Switzerland (src/middleware.ts sets the v2-ask cookie from the visitor's country) and
// wherever the country is unknown, it only starts after a yes, and its code is not even downloaded before that.
// Everywhere else it runs from the first page, with no banner. Anyone can say no any time (Cookie settings in the
// footer and on /privacy); after a no nothing is sent and nothing of PostHog's is kept. A browser that sends
// Global Privacy Control counts as a no and is never asked.
// No key set (NEXT_PUBLIC_POSTHOG_KEY): no banner, no analytics.
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { PostHog } from "posthog-js";

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
export const EU = process.env.NEXT_PUBLIC_POSTHOG_REGION === "eu";
export const ANALYTICS = !!KEY;

const STORE = "v2-consent";
const EV = "v2-consent";
const OPEN = "v2-consent-open";
type Choice = "yes" | "no" | null;

const read = (): Choice => {
  try {
    const v = localStorage.getItem(STORE);
    if (v === "yes" || v === "no") return v;
  } catch {}
  if ((navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl) return "no";
  return /(?:^|; )v2-ask=0(?:;|$)/.test(document.cookie) ? "yes" : null; // no answer yet: ask, unless the law doesn't
};
const sub = (cb: () => void) => (addEventListener(EV, cb), () => removeEventListener(EV, cb));
// the server (and the first client render) knows nothing: "no" there means no banner flash before hydration
const useChoice = () => useSyncExternalStore(sub, read, () => "no" as Choice);

let ph: PostHog | null = null;
let loading = false;
async function start() {
  if (!KEY) return;
  if (ph) return ph.opt_in_capturing();
  if (loading) return;
  loading = true;
  const { posthog } = await import("posthog-js");
  loading = false;
  if (read() !== "yes") return; // they said no while it downloaded
  posthog.init(KEY, {
    // through this site's own domain (next.config.ts rewrites /ingest), so ad blockers and the CSP let it through
    api_host: "/ingest",
    ui_host: EU ? "https://eu.posthog.com" : "https://us.posthog.com",
    person_profiles: "always",
    capture_pageview: "history_change", // client-side page changes count as pages too
    capture_pageleave: true,
    autocapture: true,
    rageclick: true,
    capture_dead_clicks: true,
    enable_heatmaps: true,
    capture_exceptions: true,
    session_recording: { maskAllInputs: true },
    // after a no, PostHog keeps nothing of its own on the device
    opt_out_persistence_by_default: true,
  });
  posthog.opt_in_capturing(); // a yes now wins over a no from an earlier visit
  ph = posthog;
}
function stop() {
  if (!ph) return;
  // reset first (it clears PostHog's consent state), then the opt-out that sticks
  ph.reset(); // forget this visitor's id
  ph.opt_out_capturing();
}

export function choose(c: "yes" | "no") {
  try {
    localStorage.setItem(STORE, c);
  } catch {}
  dispatchEvent(new Event(EV));
}
export const openConsent = () => dispatchEvent(new Event(OPEN));

// "Cookie settings": for the footer and the privacy page
export function ConsentLink({ className = "" }: { className?: string }) {
  if (!ANALYTICS) return null;
  return (
    <button type="button" onClick={openConsent} className={`cursor-pointer underline-offset-4 hover:underline ${className}`}>
      Cookie settings
    </button>
  );
}

export function Consent() {
  const choice = useChoice();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (choice === "yes") start();
    else stop();
  }, [choice]);

  // asked once the page has arrived: on a first visit to the home page, after the lights come on
  useEffect(() => {
    const t = setTimeout(() => setReady(true), document.documentElement.dataset.ld ? 3400 : 1200);
    const reopen = () => setOpen(true);
    addEventListener(OPEN, reopen);
    return () => {
      clearTimeout(t);
      removeEventListener(OPEN, reopen);
    };
  }, []);

  if (!ANALYTICS) return null;
  const show = open || (ready && choice === null);
  const pick = (c: "yes" | "no") => {
    choose(c);
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-labelledby="consent-h"
          aria-describedby="consent-d"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.5, ease: [0.2, 0.75, 0.2, 1] }}
          className="fixed bottom-3 left-3 z-[85] w-[min(400px,calc(100vw-24px))] rounded-[22px] bg-[var(--night)] p-5 text-[var(--acc)] shadow-[inset_0_0_0_1px_rgb(255_200_97/.22),0_24px_60px_-20px_rgb(0_0_0/.7)] md:bottom-6 md:left-6"
        >
          <p id="consent-h" className="text-[19px] leading-tight font-semibold tracking-[-0.02em]">
            Mind if I see how you use the site?
          </p>
          <p id="consent-d" className="mt-2 text-[14px] leading-snug text-[color-mix(in_srgb,var(--acc)_75%,white)]/80">
            With your OK, PostHog records this visit: the pages you open, where you click and scroll, and a replay of
            the session (anything you type stays hidden). It only helps me make the site better. No ads, nothing sold.{" "}
            <Link href="/privacy" className="underline underline-offset-4 hover:text-[var(--acc)]">
              Privacy
            </Link>
          </p>
          <div className="mt-4 flex gap-2">
            {/* both answers as easy as each other */}
            <button
              type="button"
              autoFocus={open} // reopened from Cookie settings: focus goes to the choice
              onClick={() => pick("no")}
              className="h-11 flex-1 cursor-pointer rounded-full text-[14px] font-semibold shadow-[inset_0_0_0_1.5px_rgb(255_200_97/.45)] transition-colors hover:bg-[var(--acc)]/10"
            >
              No thanks
            </button>
            <button
              type="button"
              onClick={() => pick("yes")}
              className="h-11 flex-1 cursor-pointer rounded-full bg-[var(--acc)] text-[14px] font-semibold text-[var(--night)] transition-transform hover:-translate-y-px"
            >
              Sounds good
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
