import { NextResponse, type NextRequest } from "next/server";

// Where analytics needs a yes first (GDPR and its cousins): the EU, the rest of the EEA, the UK and
// Switzerland. Visitors there get the banner; everyone else is counted from the first page and can still
// say no (Cookie settings, Global Privacy Control). The country is Vercel's, from the visitor's IP.
// ponytail: country, not state level; add regions (e.g. Brazil's LGPD) here if they ever matter.
const ASK = new Set(
  "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" "),
);

export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const cc = req.headers.get("x-vercel-ip-country");
  // no country (next dev, or Vercel didn't know): no cookie, and consent.tsx asks
  if (cc && !req.cookies.has("v2-ask")) res.cookies.set("v2-ask", ASK.has(cc.toUpperCase()) ? "1" : "0", { path: "/", sameSite: "lax", secure: true });
  return res;
}

// pages only: not Next's files, PostHog's proxy, images or other files with an extension
export const config = { matcher: ["/((?!_next/|ingest/|.*\\.[a-z0-9]+$).*)"] };
