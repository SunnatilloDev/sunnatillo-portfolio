import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: "https://www.srdev.uz/", lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: "https://www.srdev.uz/privacy", lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    ...["writify", "ai-admin", "hrhub", "durbin"].map((id) => ({ url: `https://www.srdev.uz/work/${id}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
