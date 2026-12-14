"use client";

// A project's own page: the whole chapter (story or facts) on the desk, then the ask.
import Link from "next/link";
import { Contact, Footer } from "../sections";
import { Shell } from "../shell";
import { AIAdminChapter } from "./aiadmin";
import { DurbinChapter } from "./durbin";
import { HRHubChapter } from "./hrhub";
import { WritifyChapter } from "./writify";

const CHAPTERS = { writify: WritifyChapter, "ai-admin": AIAdminChapter, hrhub: HRHubChapter, durbin: DurbinChapter };
export type Slug = keyof typeof CHAPTERS;

export function ProjectPage({ slug }: { slug: Slug }) {
  const Chapter = CHAPTERS[slug];
  return (
    <Shell>
      <main id="content" tabIndex={-1} className="bg-[var(--desk)] outline-none">
        {/* the header's room, and a way back to all the work */}
        <div className="px-5 pt-[104px] pb-[10vh] md:px-12 md:pt-[120px]">
          <Link href="/#work" className="group inline-flex items-center gap-2 text-[15px] font-semibold text-[var(--ink)]/75 hover:text-[var(--ink)]">
            <svg viewBox="0 0 24 24" aria-hidden className="size-4 transition-transform duration-300 group-hover:-translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 12H4M10 6l-6 6 6 6" />
            </svg>
            All work
          </Link>
        </div>
        <Chapter />
        <Contact />
      </main>
      <Footer />
    </Shell>
  );
}
