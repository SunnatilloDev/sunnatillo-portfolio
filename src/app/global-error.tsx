"use client";

import localFont from "next/font/local";
import "./globals.css";
import { Arrow, Oops, PILL } from "./oops";

// The root layout (and its fonts) is gone here, so the S tile and the copy load their own faces.
// (the same Fontsource files as layout.tsx, shipped with the site)
const dmSans = localFont({
  src: "../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000",
  variable: "--font-dm",
  display: "swap",
});
const caveat = localFont({
  src: "../../node_modules/@fontsource/caveat/files/caveat-latin-700-normal.woff2",
  weight: "700",
  variable: "--font-hand",
  display: "swap",
});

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
