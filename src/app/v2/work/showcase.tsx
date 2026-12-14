"use client";

// The four projects on the home page, one screen each, each its own way. The whole story of each
// is on its own page (/work/<id>, project-page.tsx); these only make you want to open it.
import { AIAdminScreen } from "./home/aiadmin";
import { DurbinScreen } from "./home/durbin";
import { HRHubScreen } from "./home/hrhub";
import { WritifyScreen } from "./home/writify";

export function Showcase() {
  return (
    <div className="bg-[var(--desk)]">
      <WritifyScreen />
      <AIAdminScreen />
      <HRHubScreen />
      <DurbinScreen />
    </div>
  );
}
