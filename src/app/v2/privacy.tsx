"use client";

// The privacy page: plain words, short. Keep it true to consent.tsx and next.config.ts.
import Link from "next/link";
import type { ReactNode } from "react";
import { profile } from "@/lib/content";
import { ANALYTICS, ConsentLink } from "./consent";
import { Footer } from "./sections";
import { Shell } from "./shell";
import { T } from "./kit";

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-t border-[var(--ink)]/12 py-8 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-12">
    <h2 className="text-[clamp(1.3rem,1.8vw,1.6rem)] leading-tight font-semibold tracking-[-0.02em]">
      {title}
    </h2>
    <div
      className={`mt-3 space-y-3 md:mt-0 ${T.body} text-[16px] leading-relaxed text-[var(--ink)]/80`}
    >
      {children}
    </div>
  </section>
);

export function PrivacyView() {
  return (
    <Shell>
      <main
        id="content"
        tabIndex={-1}
        className="bg-[var(--paper)] px-5 pt-[120px] pb-[14vh] outline-none md:px-12 md:pt-[150px]"
      >
        <div className="mx-auto max-w-[1100px]">
          <h1 className={`${T.headline}`}>Privacy</h1>
          <p className={`mt-4 max-w-[46ch] ${T.lead} text-[var(--mute)]`}>
            {ANALYTICS
              ? "Nothing about your visit is collected unless you say yes."
              : "Nothing about your visit is collected."}
          </p>

          {/* no PostHog key (NEXT_PUBLIC_POSTHOG_KEY): no analytics at all, so only what stays on the device */}
          {!ANALYTICS ? (
            <div className="mt-[8vh]">
              <Part title="What stays on your device">
                <p>
                  The site keeps only your own choices in your browser, so it
                  remembers them: lights on or off, story or facts, and whether
                  you have seen the intro. They never leave your device.
                </p>
              </Part>
              <Part title="Who">
                <p>
                  {profile.name}, {profile.location}. This is my personal site.
                  Questions:{" "}
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-semibold text-[var(--ink)] underline decoration-[var(--acc)] decoration-2 underline-offset-4"
                  >
                    {profile.email}
                  </a>
                  .
                </p>
                <p className="text-[var(--ink)]/60">
                  Last updated December 2026.
                </p>
              </Part>
            </div>
          ) : (
            <div className="mt-[8vh]">
              <Part title="With your OK">
                <p>
                  If you accept, this site uses PostHog to see how people use
                  it: the pages you open, where you click and scroll, how long
                  you stay, your browser, device and rough location (from your
                  IP address), and a replay of the visit. Anything you type into
                  a field is hidden in the replay.
                </p>
                <p>
                  PostHog then stores an id for you in your browser (a cookie
                  and local storage), so a second visit counts as the same
                  person.
                </p>
                <p>
                  I use it only to make the site better. No ads, and nothing is
                  sold or shared with anyone else.
                </p>
              </Part>
              <Part title="Without it">
                <p>
                  Nothing is sent and PostHog never loads. The site only keeps
                  your own choices in your browser, so it remembers them: lights
                  on or off, story or facts, whether you have seen the intro,
                  and this answer. They never leave your device.
                </p>
                <p>
                  If your browser sends Global Privacy Control, the site takes
                  that as a no and does not ask.
                </p>
              </Part>
              <Part title="Where it goes">
                <p>
                  To PostHog (posthog.com), which keeps the data for me under
                  its own privacy terms. It travels through this site&apos;s own
                  address on the way.
                </p>
              </Part>
              <Part title="Changing your mind">
                <p>
                  You can change your answer any time:{" "}
                  <ConsentLink className="font-semibold text-[var(--ink)] underline decoration-[var(--acc)] decoration-2" />
                  . Saying no stops it and forgets the id.
                </p>
                <p>
                  To have what was recorded deleted, or for any question, write
                  to{" "}
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-semibold text-[var(--ink)] underline decoration-[var(--acc)] decoration-2 underline-offset-4"
                  >
                    {profile.email}
                  </a>
                  .
                </p>
              </Part>
              <Part title="Who">
                <p>
                  {profile.name}, {profile.location}. This is my personal site.
                </p>
                <p className="text-[var(--ink)]/60">
                  Last updated December 2026.
                </p>
              </Part>
            </div>
          )}

          <Link
            href="/"
            className="mt-10 inline-flex items-center gap-2 text-[15px] font-semibold text-[var(--ink)]/75 hover:text-[var(--ink)]"
          >
            ← Back to the home page
          </Link>
        </div>
      </main>
      <Footer />
    </Shell>
  );
}
