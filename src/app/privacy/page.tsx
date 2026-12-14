import type { Metadata } from "next";
import { PrivacyView } from "../v2/privacy";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What this site collects, only with your OK, and how to change your mind.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return <PrivacyView />;
}
