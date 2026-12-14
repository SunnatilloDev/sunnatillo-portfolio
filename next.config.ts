import type { NextConfig } from "next";

// PostHog (only after a visitor says yes, src/app/v2/consent.tsx) goes through this site's own domain:
// first party, so the CSP stays 'self' and ad blockers drop less of it
const PH = process.env.NEXT_PUBLIC_POSTHOG_REGION === "eu" ? "eu" : "us";

// script 'unsafe-inline': the pre-paint script in layout.tsx and Next's own inline RSC payload
// (nonces would force dynamic rendering). Google Fonts serves the hero tagline's face.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  `img-src 'self' data: blob: https://${PH}.posthog.com`,
  "media-src 'self'",
  // PostHog's session replay compresses in a worker it makes from a blob
  "worker-src 'self' blob:",
  // PostHog's toolbar (heatmaps shown on the page itself) talks to its app
  `connect-src 'self' https://${PH}.posthog.com`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const SECURITY = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
];

// public/ files have no hashed names, so a day fresh, then revalidated in the background.
const ASSET_CACHE = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // PostHog's API paths end in a slash; Next must not redirect them
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [
      { source: "/ingest/static/:path*", destination: `https://${PH}-assets.i.posthog.com/static/:path*` },
      { source: "/ingest/:path*", destination: `https://${PH}.i.posthog.com/:path*` },
    ];
  },
  // the new site is the home page now; old /v2 links land there for good
  async redirects() {
    return [{ source: "/v2/:path*", destination: "/", permanent: true }];
  },
  async headers() {
    // production only: next dev needs eval for fast refresh
    if (process.env.NODE_ENV !== "production") return [];
    return [
      { source: "/:path*", headers: SECURITY },
      { source: "/me/:path*", headers: ASSET_CACHE },
      { source: "/logos/:path*", headers: ASSET_CACHE },
      // the *.vercel.app copies of the site stay out of search; www.srdev.uz is the one address
      { source: "/:path*", has: [{ type: "host", value: ".*\\.vercel\\.app" }], headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};

export default nextConfig;
