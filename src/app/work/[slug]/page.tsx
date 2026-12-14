import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { profile, projects } from "@/lib/content";
import { ProjectPage, type Slug } from "../../v2/work/project-page";

const SLUGS: Slug[] = ["writify", "ai-admin", "hrhub", "durbin"];
const find = (slug: string) => projects.find((p) => p.title.toLowerCase().replace(/ /g, "-") === slug);

export const dynamicParams = false;
export function generateStaticParams() {
  return SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = find(slug);
  if (!p) return {};
  const title = `${p.title}, a case study`; // the root layout adds " · Sunnatillo Ruzmetov"
  const url = `/work/${slug}`;
  // openGraph and twitter replace the root's whole objects, so the image and site name are given again
  return {
    title,
    description: p.summary,
    alternates: { canonical: url },
    openGraph: { type: "article", url, siteName: profile.name, locale: "en_US", title, description: p.summary, images: "/opengraph-image.png" },
    twitter: { card: "summary_large_image", title, description: p.summary, images: "/twitter-image.png" },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!SLUGS.includes(slug as Slug) || !find(slug)) notFound();
  return <ProjectPage slug={slug as Slug} />;
}
