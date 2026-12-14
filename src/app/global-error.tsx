"use client";

import { Caveat, DM_Sans } from "next/font/google";
import "./globals.css";
import { Arrow, Oops, PILL } from "./oops";

// The root layout (and its fonts) is gone here, so the S tile and the copy load their own faces.
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], weight: ["700"], variable: "--font-hand", display: "swap" });

// Replaces the root layout when it fails, so it brings its own <html> and <body>.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${caveat.variable}`}>
      <body>
        <title>Something broke · Sunnatillo Ruzmetov</title>
        <Oops title="Something broke." line="That one is on me. Try again in a moment.">
          <button type="button" onClick={reset} className={PILL}>
            Try again <Arrow />
          </button>
        </Oops>
      </body>
    </html>
  );
}
