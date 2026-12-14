import type { Metadata } from "next";
import { profile } from "@/lib/content";
import { PrivacyView } from "../v2/privacy";

const description = "What this site collects, only with your OK, and how to change your mind.";
export const metadata: Metadata = {
  title: "Privacy",
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { type: "website", url: "/privacy", siteName: profile.name, locale: "en_US", title: `Privacy · ${profile.name}`, description, images: "/opengraph-image.png" },
  twitter: { card: "summary_large_image", title: `Privacy · ${profile.name}`, description, images: "/twitter-image.png" },
};

export default function Page() {
  return <PrivacyView />;
}
