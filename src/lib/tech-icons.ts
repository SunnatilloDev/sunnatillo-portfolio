import {
  siTypescript,
  siReact,
  siNextdotjs,
  siNodedotjs,
  siNestjs,
  siPostgresql,
  siMongodb,
  siPrisma,
  siTailwindcss,
  siThreedotjs,
  siClaude,
  siLeaflet,
} from "simple-icons";

// Real brand logos (official SVG path + brand color) for both the DOM keymap and
// the on-screen OS canvas.
export type TechIcon =
  | { kind: "logo"; path: string; hex: string }
  | { kind: "text"; legend: string };

const logo = (i: { path: string; hex: string }): TechIcon => ({
  kind: "logo",
  path: i.path,
  hex: `#${i.hex}`,
});

export const TECH_ICONS: Record<string, TechIcon> = {
  typescript: logo(siTypescript),
  react: logo(siReact),
  nextdotjs: logo(siNextdotjs),
  nodedotjs: logo(siNodedotjs),
  nestjs: logo(siNestjs),
  postgresql: logo(siPostgresql),
  mongodb: logo(siMongodb),
  prisma: logo(siPrisma),
  tailwindcss: logo(siTailwindcss),
  threedotjs: logo(siThreedotjs),
  claude: logo(siClaude),
  leaflet: logo(siLeaflet),
};
