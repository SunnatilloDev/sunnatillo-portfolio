import type { MetadataRoute } from "next";

// Only the production deployment is crawlable; Vercel preview URLs stay out of search.
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://www.srdev.uz/sitemap.xml",
    host: "https://www.srdev.uz",
  };
}
