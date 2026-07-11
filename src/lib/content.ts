// ── Single source of truth for site content. Edit here. ──────────────

export const profile = {
  name: "Sunnatillo Ruzmetov",
  role: "full-stack software engineer",
  location: "Uzbekistan",
  coords: "41.31°N · 69.24°E",
  email: "ytraderoearning@gmail.com",
  cv: "/Sunnatillo-Ruzmetov-CV.pdf",
  socials: [
    { label: "GitHub", href: "https://github.com/SunnatilloDev" },
    { label: "Résumé", href: "/Sunnatillo-Ruzmetov-CV.pdf" },
    { label: "Phone", href: "tel:+998935549044" },
  ],
};

// About — deliberately does NOT repeat the hero's "database to deployed UI" line.
// Read verbatim by the on-screen OS readme (drawAbout), so editing here updates both.
export const about = {
  lead: "Self-taught, from a learning centre in Uzbekistan to platforms used by thousands.",
  body: "Two-plus years building and scaling live platforms used by thousands, mostly education and marketplaces. One, an AI IELTS feedback tool, I built entirely on my own, front to back. I lean on AI coding agents (Claude Code, Cursor) to move from an idea to running in production, fast.",
  // The spec-plate on the About section (instrument voice, not the hero's stat tiles).
  model: "FULL-STACK ENGINEER · UZBEKISTAN 41.31°N 69.24°E",
  specs: [
    ["Training", "self-taught, started at a local centre, then learned the backend alone"],
    ["Experience", "2+ yrs shipping live platforms used by thousands"],
    ["Range", "education & marketplace · solo to team"],
    ["Method", "AI-agent-native · Claude Code & Cursor · idea → production"],
  ] as [string, string][],
  // One warm human line under the cold spec rows.
  note: "I like owning the whole thing: the schema, the API, the pixels, and shipping it while it's still an idea worth chasing.",
};

export type Project = {
  id: string;
  title: string;
  role: string;
  summary: string;
  // The one Archivo-wide pull line on the active plate — real numbers only.
  metric: string;
  // Short headline stat for the collapsed row.
  unit: string;
  stack: string[];
  year: string;
  href?: string;
  // Browser preview on the MacBook screen. `tint` is the placeholder gradient;
  // drop a screenshot path in `preview` (e.g. "/projects/writify.png") to use it.
  tint: [string, string];
  preview?: string;
  // Optional deep-dive, opened in a reader dialog from the plate.
  caseStudy?: { label: string; body: string }[];
};

export const projects: Project[] = [
  {
    id: "P-01",
    title: "Writify",
    role: "Founder & Full-Stack Dev",
    summary:
      "AI IELTS writing feedback & progress tracking, built solo, front to back. Now scaling to learning centres with an AI agent per student and teacher.",
    metric: "250 USERS · 300+ ESSAYS · 3 MONTHS, SOLO",
    unit: "250 users",
    stack: ["Next.js", "PostgreSQL", "Prisma", "OpenAI"],
    year: "2026",
    href: "https://writify.uz",
    tint: ["#3a4fff", "#8b5cf6"],
    preview: "/projects/writify.png",
    caseStudy: [
      {
        label: "The problem",
        body: "IELTS students struggle with writing more than any other skill, and it's the slowest to improve, because feedback is a bottleneck. You hand an essay to a teacher and wait three or four days for a band score and a couple of lines of notes. No detail on what to fix, no way to see whether you're getting better.",
      },
      {
        label: "What I built",
        body: "Writify closes that loop. A student submits an essay and, in under a minute, gets structured feedback: the recurring grammar, vocabulary and phrasing issues holding their band down, each with a concrete better option.",
      },
      {
        label: "The learning loop",
        body: "Every essay feeds a system, not just a score. The AI extracts the student's recurring errors and vocabulary suggestions and writes them to their profile. Suggested words flow automatically into a Vocabulary page, where the student drills them in small games or marks them memorised. Get a word right and it flips to memorised, and that feeds the progress graphs. The essay you write today becomes the vocabulary you practise tomorrow and the curve you watch bend upward.",
      },
      {
        label: "The hard part",
        body: "Grading consistency. Early on, the same essay could come back with very different band scores run to run, and a model that grades 6.5 one minute and 7.5 the next is worthless. I rebuilt the prompt around the real IELTS rubric: every criterion scored on its own, with the model told to behave like an actual examiner instead of a generous assistant. It went from a coin flip to something you can trust. The band score isn't examiner-exact (around 90% there), and I'm upfront about that: the real product is the feedback and the progress, not the number.",
      },
      {
        label: "What broke",
        body: "About a month in it started ranking on Google (SEO I'd actually invested in), and one morning I woke up to every API credit burned through overnight. Free, unlimited essay uploads plus real traffic is a bill waiting to happen. I traced it through the prompts, tightened the usage, and moved from unlimited-free to a trial. First real lesson in what “it went viral” costs when the expensive part has no guardrails.",
      },
      {
        label: "How it shipped",
        body: "Built and shipped solo, leaning hard on AI coding agents like Claude Code. That's the point: I got a real product in front of real students in months, learning from actual usage while a hand-coded version would still be unpublished.",
      },
    ],
  },
  {
    id: "P-02",
    title: "Durbin",
    role: "Full-Stack Developer",
    summary:
      "All-in-one platform for private schools: CRM, HR, finance and marketing in one system with an LLM layer.",
    metric: "3,000+ USERS · 6-7 SCHOOLS",
    unit: "3,000+ users",
    stack: ["Next.js", "NestJS", "PostgreSQL", "Prisma", "Redis"],
    year: "2026",
    href: "https://durbin.uz",
    tint: ["#0ea5e9", "#22d3ee"],
    preview: "/projects/durbin.png",
    caseStudy: [
      {
        label: "The problem",
        body: "Private schools run on a pile of disconnected tools: one thing for admissions, a spreadsheet for finance, something else for HR and marketing. Durbin pulls all of it into one platform, CRM, HR, finance and marketing together, with an AI layer on top. It runs across six or seven schools, for roughly 3,000 staff and students.",
      },
      {
        label: "What I owned",
        body: "I came on as a full-stack developer and took two of the heaviest modules: the CRM (leads management and its statistics) and HR. HR is a system inside the system: attendance, payroll for teachers and staff, and the rest of managing employees. I also shaped a lot of the overall design.",
      },
      {
        label: "The migration",
        body: "The platform started life on a Scala backend built by the previous team. To move faster on more modern, maintainable ground, we've been migrating it to NestJS while it stays live for thousands of people every day. You don't get to take it offline while you do it.",
      },
      {
        label: "The hard part",
        body: "The hard part wasn't the code, it was the domain. I'd never built HR software and didn't know how attendance, payroll and employee management actually work. So before I could build it, I had to learn it: how a school really runs its people and its money. I picked it up and shipped it piece by piece. Through that stretch I was the slowest developer on the team, and I made peace with that, because the module that came out the other side was the one that stood out.",
      },
      {
        label: "What it taught me",
        body: "Durbin taught me more than code. It taught me to walk into a domain I don't understand, learn it properly, and ship something people depend on daily, even when I'm not the fastest one in the room.",
      },
    ],
  },
  {
    id: "P-03",
    title: "Satziyo",
    role: "Backend Developer",
    summary:
      "Backend for a full digital-SAT platform: the anti-cheat system and scoring engine.",
    metric: "SHIPPED IN 2 MONTHS · 400 STUDENTS",
    unit: "400 students",
    stack: ["NestJS", "PostgreSQL", "REST APIs"],
    year: "2025",
    href: "https://satziyo.uz",
    tint: ["#059669", "#34d399"],
    preview: "/projects/satziyo.png",
  },
  {
    id: "P-04",
    title: "JoyTop",
    role: "Frontend Developer",
    summary:
      "Admin panel for a super-app marketplace spanning housing, goods and local services, with analytics, content management and reporting.",
    metric: "SUPER-APP MARKETPLACE · ADMIN PANEL",
    unit: "super-app admin",
    stack: ["React", "TypeScript", "Chakra UI"],
    year: "2025",
    href: "https://joy.com.uz",
    tint: ["#f43f5e", "#fb923c"],
    preview: "/projects/joytop.png",
  },
];

// The stack, grouped by where it runs. `platforms` = how many of the 4 live
// platforms above actually run on it (honest signal, not a proficiency %). Techs
// with no platform count carry a `tag` instead of dots — never a faked gauge.
// NOTE (Sunnatillo): the platform counts are my best inference from the project
// stacks — adjust any that are off.
export type Tech = {
  icon: string;
  label: string;
  group: "frontend" | "backend" | "tools";
  platforms?: number; // 0..4 filled dots
  tag?: string; // shown instead of dots
  multiplier?: boolean; // Claude — the one accent cap
};

export const toolkit: Tech[] = [
  { icon: "typescript", label: "TypeScript", group: "frontend", platforms: 4 },
  { icon: "react", label: "React", group: "frontend", platforms: 3 },
  { icon: "nextdotjs", label: "Next.js", group: "frontend", platforms: 4 },
  { icon: "tailwindcss", label: "Tailwind", group: "frontend", platforms: 3 },
  { icon: "nodedotjs", label: "Node.js", group: "backend", platforms: 3 },
  { icon: "nestjs", label: "NestJS", group: "backend", platforms: 2 },
  { icon: "postgresql", label: "PostgreSQL", group: "backend", platforms: 3 },
  { icon: "mongodb", label: "MongoDB", group: "backend", tag: "document stores" },
  { icon: "prisma", label: "Prisma", group: "backend", platforms: 3 },
  { icon: "threedotjs", label: "Three.js", group: "tools", tag: "the layer under this scene" },
  { icon: "leaflet", label: "Leaflet", group: "tools", tag: "maps that ship" },
  { icon: "claude", label: "Claude", group: "tools", multiplier: true, tag: "idea → production" },
];

export const skillGroups = [
  { key: "frontend", label: "Frontend" },
  { key: "backend", label: "Backend" },
  { key: "tools", label: "Tools" },
] as const;

export const marquee = toolkit.map((t) => t.label);

export const stats = [
  { n: "2+", l: "years shipping" },
  { n: "4", l: "live platforms" },
  { n: "3.5k+", l: "people served" },
];

export const nav = [
  { label: "Work", href: "#work" },
  { label: "Skills", href: "#toolkit" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];
