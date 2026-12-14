"use client";

// The home page: the hero, what I do in one line, the folder of work and one screen per project
// (each opens its own page, /work/<id>), the rest, about, the ask. The shell is shell.tsx.
import { About, Contact, Footer, Hero, Story, usePosters } from "./sections";
import { Shell } from "./shell";
import { Folder } from "./work/folder";
import { Colophon } from "./work/frame";
import { Showcase } from "./work/showcase";

export default function V2() {
  const posters = usePosters();
  return (
    <Shell intro>
      <main id="content" tabIndex={-1} className="outline-none">
        <Hero posters={posters} />
        <Story />
        <Folder />
        <Showcase />
        <Colophon />
        <About />
        <Contact />
      </main>
      <Footer />
    </Shell>
  );
}
