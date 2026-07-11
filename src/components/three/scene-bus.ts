// Bridges DOM scroll (GSAP, outside the R3F canvas) and the camera/screen (inside it).
// Module singletons avoid React-context bridging across the R3F reconciler boundary.

export type AppName = "boot" | "desktop" | "work" | "keymap" | "about" | "contact";

// One app per scroll beat (index = section order below the hero desktop).
export const APPS: AppName[] = ["desktop", "work", "keymap", "about", "contact"];

export const bus = {
  progress: 0, // 0..1 across the whole page scroll
  beat: 0, // active section index
  booted: false,
};

let app: AppName = "boot";
const subs = new Set<() => void>();

export const os = {
  get: (): AppName => app,
  set: (a: AppName) => {
    if (a !== app) {
      app = a;
      subs.forEach((f) => f());
    }
  },
  sub: (f: () => void) => {
    subs.add(f);
    return () => {
      subs.delete(f);
    };
  },
};

// Theme — one source of truth reaching the DOM (via CSS class), the 3D machine,
// and the OS canvas renderer.
export type Theme = "light" | "dark";
let theme: Theme = "light";
const tSubs = new Set<() => void>();

export const themeStore = {
  get: (): Theme => theme,
  set: (t: Theme) => {
    if (t !== theme) {
      theme = t;
      tSubs.forEach((f) => f());
    }
  },
  sub: (f: () => void) => {
    tSubs.add(f);
    return () => {
      tSubs.delete(f);
    };
  },
};

// Which Work project the MacBook browser is showing. Driven by scroll (through
// the Work section) and by hover on the project list.
let project = 0;
const pSubs = new Set<() => void>();

export const workProject = {
  get: (): number => project,
  set: (i: number) => {
    if (i !== project) {
      project = i;
      pSubs.forEach((f) => f());
    }
  },
  sub: (f: () => void) => {
    pSubs.add(f);
    return () => {
      pSubs.delete(f);
    };
  },
};
