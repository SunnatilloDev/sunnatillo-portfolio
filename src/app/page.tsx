import { Nav } from "@/components/site/nav";
import { MachineStage } from "@/components/three/machine-stage";
import { Chrome } from "@/components/site/chrome";
import { Hud } from "@/components/site/hud";
import { Hero } from "@/components/site/hero";
import { Work } from "@/components/site/work";
import { Toolkit } from "@/components/site/toolkit";
import { About } from "@/components/site/about";
import { Contact } from "@/components/site/contact";

export default function Home() {
  return (
    <>
      <Nav />
      {/* Fixed full-bleed 3D stage — the booting machine lives behind the page. */}
      <MachineStage />
      <Chrome />
      {/* All sections are transparent windows over the fixed machine — the
          camera flies around it as you scroll. */}
      <main className="relative z-10">
        <Hero />
        <Work />
        <Toolkit />
        <About />
        <Contact />
      </main>
      <Hud />
    </>
  );
}
