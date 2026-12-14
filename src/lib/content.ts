// ── Single source of truth for site content. Edit here. ──────────────

export const profile = {
  name: "Sunnatillo Ruzmetov",
  role: "full-stack software engineer",
  location: "Uzbekistan",
  email: "ruzmetovsunnatillo1@gmail.com",
  cv: "/Sunnatillo-Ruzmetov-CV.pdf",
  socials: [
    { label: "GitHub", href: "https://github.com/SunnatilloDev" },
    { label: "Résumé", href: "/Sunnatillo-Ruzmetov-CV.pdf" },
    { label: "Phone", href: "tel:+998935549044" },
  ],
};

export type Project = {
  id: string;
  title: string;
  role: string;
  summary: string;
  // Short headline stat for the collapsed row.
  unit: string;
  stack: string[];
  href?: string;
  // `unit` is the row's headline figure ("558 students": number, then what it counts).
  // `stats` are the supporting figures in the open view; never repeat `unit` there.
  stats?: [string, string][];
  team?: string; // spec sheet: who built it
  when: string; // spec sheet: dates
  // Optional deep-dive, opened in a reader dialog from the plate.
  caseStudy?: { label: string; body: string }[];
};

export const projects: Project[] = [
  {
    id: "P-01",
    title: "Writify",
    role: "Founder & Full-Stack Dev",
    summary:
      "An AI examiner for IELTS writing: band scores, detailed feedback and a personal study plan. Built solo, with a workspace for teaching centres, mock exams, a Telegram bot and Click payments.",
    unit: "558 students", // = selected.writify.tally[0]
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "LLMs via OpenRouter", "Click"],
    href: "https://writify.uz",
    stats: [["400+", "essays submitted"], ["<1 min", "from essay to feedback"], ["481", "commits"]],
    team: "Solo",
    when: "Jul 2025 to now",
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
    title: "AI Admin",
    role: "Founder & Full-Stack Dev",
    summary:
      "An AI sales assistant that answers a shop's Instagram and Telegram customers around the clock, understands questions typed in dialect, and hands the business a ready lead with a phone number. Built solo.",
    unit: "4,772 chats", // = selected.aiadmin.totals[0]
    stack: ["Next.js", "TypeScript", "LLMs", "Instagram API", "Telegram"],
    href: "https://aiadmin.uz",
    stats: [["570+", "leads handed to sellers"], ["<1 min", "to answer a customer, usually"], ["150", "commits"]],
    team: "Solo",
    when: "Sep 2026 to now",
  },
  {
    id: "P-03",
    title: "HRHub",
    role: "Full-stack, mobile API",
    summary:
      "An HR platform for attendance, payroll and KPIs. I build the Laravel API behind its new Flutter employee app: OTP login, verified check-ins with GPS zones and rotating QR codes, offline sync, push, a manager mode with approvals, courses, document signing and rewards.",
    unit: "80+ companies",
    stack: ["Laravel", "Flutter", "OpenAPI", "Telegram alerts"],
    href: "https://hrhub.uz",
    stats: [["2,500+", "employees use it"], ["3", "checks on every check-in"], ["2", "platforms: iOS and Android"]],
    when: "Oct 2026 to now",
  },
  {
    id: "P-04",
    title: "Durbin",
    role: "Full-Stack Developer",
    summary:
      "All-in-one platform for private schools: CRM, HR, finance and marketing in one system with an LLM layer.",
    unit: "2,000+ people",
    stack: ["Next.js", "NestJS", "PostgreSQL", "Prisma", "Redis"],
    href: "https://durbin.uz",
    stats: [["4", "systems in one: CRM, HR, finance, marketing"], ["2", "modules I owned: CRM and HR"]],
    team: "10-person team",
    when: "Jun to Nov 2026",
    caseStudy: [
      {
        label: "The problem",
        body: "Private schools run on a pile of disconnected tools: one thing for admissions, a spreadsheet for finance, something else for HR and marketing. Durbin pulls all of it into one platform, CRM, HR, finance and marketing together, with an AI layer on top. It runs across dozens of schools, for 2,000+ staff and students.",
      },
      {
        label: "What I owned",
        body: "I was a full-stack developer there from June to November 2026 and took two of the heaviest modules: the CRM (leads management and its statistics) and HR. HR is a system inside the system: attendance, payroll for teachers and staff, and the rest of managing employees. I also shaped a lot of the overall design.",
      },
      {
        label: "The migration",
        body: "The platform started life on a Scala backend built by the previous team. To move faster on more modern, maintainable ground, we've been migrating it to NestJS while it stays live for thousands of people every day. You don't get to take it offline while you do it.",
      },
      {
        label: "The hard part",
        body: "The hard part wasn't the code, it was the domain. I'd never built HR software and didn't know how attendance, payroll and employee management actually work. So before I could build it, I had to learn it: how a school really runs its people and its money. I picked it up and shipped it piece by piece, and the module that came out the other side was the one that stood out.",
      },
      {
        label: "What it taught me",
        body: "Durbin taught me more than code. It taught me to walk into a domain I don't understand, learn it properly, and ship something people depend on daily, even when the domain is new to me.",
      },
    ],
  },
];

// Shipped, live, but not in the four selected projects. Kept for an "and more" line.
export const otherWork: Project[] = [
  {
    id: "P-05",
    title: "SAT Ziyo",
    role: "Backend owner",
    summary:
      "I owned the backend of a digital SAT practice platform: email OTP and Google sign-in, role-based access, resumable test sessions and server-side scoring.",
    unit: "400 students",
    stack: ["NestJS", "PostgreSQL", "Prisma", "JWT"],
    href: "https://satziyo.uz",
    stats: [["2", "months to ship"], ["92", "backend commits"]],
    team: "2-person team",
    when: "Nov to Dec 2025",
  },
  {
    id: "P-06",
    title: "JoyTop",
    role: "Frontend Developer",
    summary:
      "The admin panel for a marketplace of real estate, goods and local services: listings, users, categories, tariffs and payments, complaints and statistics, in Uzbek and Russian.",
    unit: "3 markets",
    stack: ["Next.js 15", "React 19", "TypeScript", "Tailwind", "Zustand"],
    href: "https://joy.com.uz",
    stats: [["6", "admin modules"], ["2", "languages: Uzbek, Russian"], ["2", "months to ship"]],
    when: "Oct to Nov 2025",
  },
];

// The stack, grouped by where it runs. `icon` is the simple-icons slug. Which projects use a tech
// is not stored here: the Stack section reads it from the `stack` lists above, so it can't drift.
// A tech no listed project uses carries a short `tag` instead (never a count or a gauge).
export type Tech = {
  icon: string;
  label: string;
  group: "frontend" | "backend" | "tools";
  tag?: string;
};

export const toolkit: Tech[] = [
  { icon: "typescript", label: "TypeScript", group: "frontend" },
  { icon: "react", label: "React", group: "frontend" },
  { icon: "nextdotjs", label: "Next.js", group: "frontend" },
  { icon: "tailwindcss", label: "Tailwind", group: "frontend" },
  { icon: "nodedotjs", label: "Node.js", group: "backend", tag: "the runtime under NestJS" },
  { icon: "nestjs", label: "NestJS", group: "backend" },
  { icon: "laravel", label: "Laravel", group: "backend" },
  { icon: "postgresql", label: "PostgreSQL", group: "backend" },
  { icon: "mongodb", label: "MongoDB", group: "backend", tag: "document stores" },
  { icon: "prisma", label: "Prisma", group: "backend" },
  { icon: "threedotjs", label: "Three.js", group: "tools", tag: "an earlier version of this site" },
  { icon: "leaflet", label: "Leaflet", group: "tools", tag: "maps that ship" },
  { icon: "claude", label: "Claude", group: "tools", tag: "idea → production" },
];

// From github.com/SunnatilloDev (gh api, Dec 2026). Most work is in private client repos.
export const github = [
  { n: "1,400+", l: "contributions this year" },
  { n: "94", l: "repositories" },
  { n: "Since 2023", l: "on GitHub" },
];

// ── Selected work: the four chapters. Real data only; `null` = pending, renders nothing. ──
// Writify and AI Admin figures: read-only from production, 13 Dec 2026.
export const selected = {
  writify: {
    href: "https://writify.uz",
    tally: [
      ["558", "students"],
      ["408", "essays handed in"],
      ["42 s", "median, essay to feedback"],
      ["2", "teaching centres"],
    ] as [string, string][],
    regions: 13, // students in 13 of Uzbekistan's 14 regions
    avgBand: "6.4",
    commits: 481,
    // Testimonials: verbatim from the in-app feedback form, typos kept. No names (no consent).
    // Attribution is real and anonymous, from production (13 Dec 2026). The "so awesome maaan"
    // message is left out: it came from an admin account, not a student.
    testimonials: [
      { text: "you worked hard on it and its fire", who: "Writify student", detail: "Band 8.0 on their first essay", when: "Jan 2026" },
      { text: "can you change the 6.8  to 7", who: "One of the first students", detail: "On Writify since July 2025", when: "Mar 2026", joke: "Nice try." },
    ] as { text: string; who: string; detail: string; when: string; joke?: string }[],
    founderNote: null as string | null,
  },
  aiadmin: {
    href: "https://aiadmin.uz",
    since: "1 October 2026",
    totals: [
      [4772, "conversations"],
      [31458, "messages"],
      [577, "leads"],
    ] as [number, string][],
    channels: [
      ["Instagram", 4601],
      ["Telegram", 171],
    ] as [string, number][],
    // Paying businesses. Handles shown with Sunnatillo's permission.
    clients: [
      { name: "Turk tili", handle: "turkcha_sumbul", extra: "and a Telegram bot", what: "Turkish lessons with Sumbul hoca", chats: 3481, detail: "552 leads · 8,378 AI replies to 11,907 messages · since 2 Nov" },
      { name: "Mohinur culinary", handle: "mohinur_culinary", what: "Cooking courses", chats: 905, detail: "1,059 AI replies · since 27 Nov" },
      { name: "Doktor Mohimjon", handle: "dr_ruzmetova_m", what: "Clinic", chats: 316, detail: "561 AI replies · since 30 Nov" },
    ],
    price: "From 199,000 soʻm a month",
    quote: null as null | { text: string; lang: string; translation?: string; who: string; business: string; when: string },
  },
  hrhub: {
    href: "https://hrhub.uz",
    // As listed publicly on hrhub.uz/customers.
    clients: [
      ["Retail", ["Dehkon supermarket", "Dehkon bozor", "Texnobozor", "Taxtakon", "Russkiy Les", "Avelo", "ARJA", "Urganch Univermag", "Monna posuda", "Muhuddin Stroy Market", "MegaMart Groups"]],
      ["Pharmacy and medical", ["Dehkon dorixona", "Rash Pharm", "Immun Gold Medical", "Pharm Market Groups", "Abbos Golden Pharm", "Baq-baq kompaniyasi"]],
      ["Food", ["Sofra", "Tokyo", "Caffelito Coffee", "Terra Cafeteria"]],
      ["Education", ["DATA UNION", "Today Taʼlim", "Bukhara International school"]],
      ["Services", ["Limit.uz", "Texnoprof", "Xodim Agency"]],
      ["Logistics", ["MOVEME", "Uchqur distribution"]],
      ["Hotel", ["Wyndham Garden Khiva"]],
    ] as [string, string[]][],
    stories: [
      { name: "Dehkon group", sector: "Retail and pharmacy", figure: ["450+", "employees"], minor: [["5+", "companies"], ["40+", "branches"]], line: "A supermarket, a bazaar and pharmacies under one holding. One login sees every company's attendance.",
        logos: [["dehkon-supermarket", "Dehkon supermarket", 206, 56], ["dehkon-bozor", "Dehkon bozor", 206, 56], ["dehkon-dorixona", "Dehkon dorixona", 228, 62]] },
      { name: "ASAKA EXPORT HOSIL", sector: "Agriculture and export", tag: "HRHub's biggest client", figure: ["350+", "employees"], minor: [], line: "Face recognition terminals feed attendance straight into the timesheet." },
      { name: "Uchqur distribution", sector: "Logistics", figure: ["75+", "employees"], minor: [], line: "KPI comes from the sales system, the bonus lands in the salary by itself, and agents see their rating on their phones.",
        logos: [["uchqur-distribution", "Uchqur", 210, 55]] },
    ] as { name: string; sector: string; tag?: string; figure: [string, string]; minor: [string, string][]; line: string; logos?: [string, string, number, number][] }[],
  },
  durbin: {
    href: "https://durbin.uz",
    // Graded warm at import. Faces given as % of the frame, for arrows and crops.
    photos: {
      team: { src: "/me/durbin/team.jpg", w: 1280, h: 1280, me: [35, 31], ceo: [46, 47] }, // me: back row, far left. CEO: seated, centre.
      deskSide: { src: "/me/durbin/desk-side.jpg", w: 576, h: 323 },
      deskPov: { src: "/me/durbin/desk-pov.jpg", w: 552, h: 311 },
      lobby: { src: "/me/durbin/lobby.jpg", w: 768, h: 1024 },
      selfie: { src: "/me/durbin/selfie.jpg", w: 768, h: 1024 },
      login: { src: "/me/durbin/login.jpg", w: 768, h: 1024 },
    },
  },
};

// The share card (src/app/opengraph-image.png, the hero). Pages that set their own openGraph/twitter lose the
// root's image, so they give this one. ?v= is for link previews that cache by address: bump it with the image.
export const shareImage = { url: "/opengraph-image.png?v=2", width: 1200, height: 630, alt: "Sunnatillo Ruzmetov at a laptop in a warm room at night, under the words Full-stack engineer and Building with AI agents" };
