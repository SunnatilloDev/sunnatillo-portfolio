"use client";
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import * as THREE from "three";
import { os, bus, workProject, themeStore, type AppName, type Theme } from "./scene-bus";
import { projects, toolkit, about, profile } from "@/lib/content";
import { TECH_ICONS } from "@/lib/tech-icons";

const W = 2048;
const H = 1280; // 16:10 for a laptop display

// Theme-swappable OS palette. App icons + traffic lights stay colorful (like a
// real OS); the chrome/wallpaper follow the theme. Dark = black/gray only.
type Pal = {
  ink: string; sub: string; faint: string; accent: string; line: string;
  winBg: string; winBar: string; panel: string; menuBg: string; dockBg: string;
  widgetBg: string; dockDot: string;
  wall: [string, string, string];
  blobs: [string, string, string, string];
  weather: [string, string];
  keycap: [string, string];
  tl: string[];
};

const LIGHT: Pal = {
  ink: "#1d1d1f", sub: "#6e6e73", faint: "#a1a1a8", accent: "#2547FF", line: "rgba(0,0,0,0.10)",
  winBg: "#ffffff", winBar: "#f4f4f6", panel: "#f3f4f6", menuBg: "rgba(255,255,255,0.55)",
  dockBg: "rgba(255,255,255,0.5)", widgetBg: "rgba(255,255,255,0.72)", dockDot: "rgba(0,0,0,0.55)",
  wall: ["#e9eefb", "#eef0f8", "#f4eef6"],
  blobs: ["rgba(37,71,255,0.20)", "rgba(74,150,255,0.18)", "rgba(126,90,240,0.16)", "rgba(255,176,132,0.12)"],
  weather: ["#7db3ff", "#4a86ff"],
  keycap: ["#ffffff", "#e7e9ef"],
  tl: ["#FF5F57", "#FEBC2E", "#28C840"],
};

const DARK: Pal = {
  ink: "#e8e8ea", sub: "#9a9aa1", faint: "#66666c", accent: "#f0f0f2", line: "rgba(255,255,255,0.12)",
  winBg: "#161619", winBar: "#212227", panel: "#202024", menuBg: "rgba(14,14,17,0.6)",
  dockBg: "rgba(34,34,39,0.5)", widgetBg: "rgba(28,28,33,0.72)", dockDot: "rgba(255,255,255,0.6)",
  wall: ["#0e0e11", "#121216", "#0c0c0f"],
  blobs: ["rgba(255,255,255,0.05)", "rgba(200,200,210,0.045)", "rgba(150,150,162,0.05)", "rgba(110,110,122,0.045)"],
  weather: ["#3a3a42", "#26262c"],
  keycap: ["#26262b", "#1b1b1f"],
  tl: ["#FF5F57", "#FEBC2E", "#28C840"],
};

let C: Pal = LIGHT;

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const APP_META: Record<Exclude<AppName, "boot">, { name: string; menus: string[]; dock: number }> = {
  desktop: { name: "Finder", menus: ["File", "Edit", "View", "Go", "Window", "Help"], dock: 0 },
  work: { name: "Portfolio", menus: ["File", "Edit", "View", "Window", "Help"], dock: 1 },
  keymap: { name: "System Settings", menus: ["File", "Edit", "View", "Window", "Help"], dock: 2 },
  about: { name: "TextEdit", menus: ["File", "Edit", "Format", "View", "Window", "Help"], dock: 3 },
  contact: { name: "Terminal", menus: ["Shell", "Edit", "View", "Window", "Help"], dock: 7 },
};

export function useOsScreen() {
  const app = useSyncExternalStore(os.sub, os.get, () => "boot" as AppName);
  const proj = useSyncExternalStore(workProject.sub, workProject.get, () => 0);
  const theme = useSyncExternalStore(themeStore.sub, themeStore.get, () => "light" as Theme);
  // browser navigation crossfade between projects
  const trans = useRef({ from: 0, to: 0, t: 1 });
  const imgCache = useRef(new Map<string, HTMLImageElement>());

  const canvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    return c;
  }, []);
  const ctx = useMemo(() => canvas.getContext("2d")!, [canvas]);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = true;
    t.anisotropy = 16;
    return t;
  }, [canvas]);
  const fonts = useMemo(() => {
    const cs = getComputedStyle(document.documentElement);
    const g = (v: string, f: string) => (cs.getPropertyValue(v) || "").trim() || f;
    return {
      sans: g("--font-plex-sans", "system-ui, sans-serif"),
      mono: g("--font-plex-mono", "ui-monospace, monospace"),
      display: g("--font-archivo", "system-ui, sans-serif"),
    };
  }, []);

  const boot = useRef({ done: false, p: 0 });
  const blink = useRef(true);

  // ── primitives ──────────────────────────────────────────
  const path = (x: number, y: number, w: number, h: number, r: number) => {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  };
  const shadow = (blur: number, oy: number, a = 0.22) => {
    ctx.shadowColor = `rgba(0,0,0,${a})`;
    ctx.shadowBlur = blur;
    ctx.shadowOffsetY = oy;
  };
  const noShadow = () => {
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
  };

  function wallpaper() {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, C.wall[0]);
    bg.addColorStop(0.5, C.wall[1]);
    bg.addColorStop(1, C.wall[2]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const blob = (x: number, y: number, r: number, col: string) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    };
    blob(W * 0.18, H * 0.22, 760, C.blobs[0]);
    blob(W * 0.88, H * 0.16, 700, C.blobs[1]);
    blob(W * 0.72, H * 0.92, 820, C.blobs[2]);
    blob(W * 0.08, H * 0.95, 640, C.blobs[3]);
  }

  function now() {
    const d = new Date();
    return {
      time: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
      date: `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`,
    };
  }

  // ── menu bar ────────────────────────────────────────────
  function menuBar(meta: { name: string; menus: string[] }) {
    ctx.fillStyle = C.menuBg;
    ctx.fillRect(0, 0, W, 52);
    ctx.fillStyle = C.line;
    ctx.fillRect(0, 52, W, 1);
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    // daylight logo mark
    logoMark(24, 14, 24);
    ctx.fillStyle = C.ink;
    ctx.font = `600 27px ${fonts.sans}`;
    let x = 68;
    ctx.fillText(meta.name, x, 27);
    x += ctx.measureText(meta.name).width + 34;
    ctx.font = `400 26px ${fonts.sans}`;
    ctx.fillStyle = C.sub;
    for (const m of meta.menus) {
      ctx.fillText(m, x, 27);
      x += ctx.measureText(m).width + 30;
    }
    // right status cluster
    const { time, date } = now();
    ctx.textAlign = "right";
    ctx.fillStyle = C.ink;
    ctx.font = `400 26px ${fonts.sans}`;
    let rx = W - 28;
    ctx.fillText(time, rx, 28);
    rx -= ctx.measureText(time).width + 22;
    ctx.fillText(date, rx, 28);
    rx -= ctx.measureText(date).width + 30;
    rx = statControlCenter(rx);
    rx = statBattery(rx - 26);
    rx = statWifi(rx - 30);
    statSearch(rx - 28);
  }

  function statSearch(x: number) {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(x - 8, 26, 8, 0, Math.PI * 2);
    ctx.moveTo(x - 2, 32);
    ctx.lineTo(x + 4, 38);
    ctx.stroke();
    return x - 20;
  }
  function statWifi(x: number) {
    ctx.fillStyle = C.ink;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(x - 16, 34, 8 + i * 7, Math.PI * 1.25, Math.PI * 1.75);
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = C.ink;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x - 16, 34, 2.4, 0, Math.PI * 2);
    ctx.fill();
    return x - 40;
  }
  function statBattery(x: number) {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    path(x - 44, 18, 40, 18, 5);
    ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.fillRect(x - 3, 23, 3, 8);
    path(x - 41, 21, 30, 12, 3);
    ctx.fill();
    return x - 44;
  }
  function statControlCenter(x: number) {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.2;
    path(x - 20, 17, 20, 12, 6);
    ctx.stroke();
    path(x - 44, 17, 20, 12, 6);
    ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(x - 8, 23, 3.4, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 36, 23, 3.4, 0, 7);
    ctx.fill();
    return x - 48;
  }

  function logoMark(x: number, y: number, s: number) {
    const g = ctx.createLinearGradient(x, y, x, y + s);
    g.addColorStop(0, "#5b7bff");
    g.addColorStop(1, C.accent);
    ctx.fillStyle = g;
    path(x, y, s, s, s * 0.28);
    ctx.fill();
    // rising-sun glyph
    ctx.save();
    path(x, y, s, s, s * 0.28);
    ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.beginPath();
    ctx.arc(x + s / 2, y + s * 0.72, s * 0.26, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.92)";
    ctx.lineWidth = s * 0.06;
    ctx.beginPath();
    ctx.moveTo(x + s * 0.12, y + s * 0.72);
    ctx.lineTo(x + s * 0.88, y + s * 0.72);
    ctx.stroke();
    ctx.restore();
  }

  // ── dock ────────────────────────────────────────────────
  const DOCK: { key: string; c1: string; c2: string; glyph: (cx: number, cy: number, s: number) => void }[] = [
    { key: "Finder", c1: "#4db6ff", c2: "#2b8ef0", glyph: gFinder },
    { key: "Portfolio", c1: "#5b7bff", c2: "#2547FF", glyph: gWork },
    { key: "Settings", c1: "#c3c6cd", c2: "#8f939c", glyph: gGear },
    { key: "TextEdit", c1: "#ffffff", c2: "#eef0f3", glyph: gText },
    { key: "Safari", c1: "#67c8ff", c2: "#1f8ff0", glyph: gSafari },
    { key: "Mail", c1: "#57b0ff", c2: "#1f78e6", glyph: gMail },
    { key: "Music", c1: "#fb5c74", c2: "#e5385a", glyph: gMusic },
    { key: "Terminal", c1: "#3a3a3c", c2: "#161618", glyph: gTerminal },
    { key: "Photos", c1: "#ffffff", c2: "#f2f2f5", glyph: gPhotos },
  ];

  function dock(active: number) {
    const n = DOCK.length;
    const s = 104;
    const gap = 20;
    const pad = 20;
    const w = n * s + (n - 1) * gap + pad * 2;
    const h = s + pad * 2;
    const x = (W - w) / 2;
    const y = H - h - 22;
    shadow(46, 16, 0.18);
    ctx.fillStyle = C.dockBg;
    path(x, y, w, h, 40);
    ctx.fill();
    noShadow();
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 1.5;
    path(x, y, w, h, 40);
    ctx.stroke();
    let ix = x + pad;
    DOCK.forEach((ic, i) => {
      dockIcon(ix, y + pad, s, ic);
      if (i === active || i === 0) {
        ctx.fillStyle = C.dockDot;
        ctx.beginPath();
        ctx.arc(ix + s / 2, y + h - 9, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ix += s + gap;
    });
  }

  function dockIcon(x: number, y: number, s: number, ic: (typeof DOCK)[number]) {
    shadow(14, 6, 0.2);
    const g = ctx.createLinearGradient(0, y, 0, y + s);
    g.addColorStop(0, ic.c1);
    g.addColorStop(1, ic.c2);
    ctx.fillStyle = g;
    path(x, y, s, s, s * 0.26);
    ctx.fill();
    noShadow();
    ctx.save();
    path(x, y, s, s, s * 0.26);
    ctx.clip();
    const gl = ctx.createLinearGradient(0, y, 0, y + s * 0.55);
    gl.addColorStop(0, "rgba(255,255,255,0.4)");
    gl.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gl;
    ctx.fillRect(x, y, s, s * 0.55);
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 1;
    path(x + 0.5, y + 0.5, s - 1, s - 1, s * 0.26);
    ctx.stroke();
    setC(ctx);
    ic.glyph(x + s / 2, y + s / 2, s);
  }

  // ── window ──────────────────────────────────────────────
  function windowFrame(x: number, y: number, w: number, h: number, title: string, dark = false) {
    shadow(70, 34, 0.28);
    ctx.fillStyle = dark ? "#1e1e20" : C.winBg;
    path(x, y, w, h, 22);
    ctx.fill();
    noShadow();
    const bar = 62;
    ctx.save();
    path(x, y, w, h, 22);
    ctx.clip();
    ctx.fillStyle = dark ? "#2b2b2e" : C.winBar;
    ctx.fillRect(x, y, w, bar);
    ctx.fillStyle = dark ? "rgba(255,255,255,0.08)" : C.line;
    ctx.fillRect(x, y + bar, w, 1);
    ctx.restore();
    const ty = y + bar / 2;
    const tx = x + 30;
    C.tl.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(tx + i * 30, ty, 11, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = dark ? "rgba(255,255,255,0.65)" : C.sub;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `600 26px ${fonts.sans}`;
    ctx.fillText(title, x + w / 2, ty + 1);
    return { x, y: y + bar, w, h: h - bar };
  }

  // ── apps ────────────────────────────────────────────────
  function drawDesktop() {
    // widgets, right column
    const wx = W - 470;
    widgetClock(wx, 96);
    widgetWeather(wx, 470);
    widgetNote(wx, 730);
    // a couple of desktop files, left
    desktopFile(70, 110, "portfolio", "#5b7bff");
    desktopFile(70, 320, "resume.pdf", "#ff6a4d");
  }

  // set ctx.font to the largest size <= base that keeps `text` within maxW
  function fit(text: string, maxW: number, base: number, weight: number, fam: string) {
    let s = base;
    ctx.font = `${weight} ${s}px ${fam}`;
    while (ctx.measureText(text).width > maxW && s > 10) {
      s -= 1;
      ctx.font = `${weight} ${s}px ${fam}`;
    }
  }

  function widgetClock(x: number, y: number) {
    const s = 360;
    shadow(40, 16, 0.14);
    ctx.fillStyle = C.widgetBg;
    path(x, y, s, s, 44);
    ctx.fill();
    noShadow();
    const { time } = now();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = C.ink;
    fit(time, s - 76, 150, 700, fonts.display);
    ctx.fillText(time, x + s / 2, y + s * 0.42);
    ctx.fillStyle = C.accent;
    ctx.font = `500 30px ${fonts.mono}`;
    ctx.fillText("UZBEKISTAN · UTC+5", x + s / 2, y + s * 0.72);
  }
  function widgetWeather(x: number, y: number) {
    const w = 360;
    const h = 220;
    shadow(40, 16, 0.14);
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, C.weather[0]);
    g.addColorStop(1, C.weather[1]);
    ctx.fillStyle = g;
    path(x, y, w, h, 44);
    ctx.fill();
    noShadow();
    // sun
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.beginPath();
    ctx.arc(x + 78, y + 78, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#fff";
    ctx.font = `300 96px ${fonts.sans}`;
    ctx.fillText("24°", x + 150, y + 110);
    ctx.font = `500 28px ${fonts.sans}`;
    ctx.fillText("Uzbekistan", x + 34, y + h - 44);
    ctx.font = `400 26px ${fonts.sans}`;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText("Clear · H:29° L:16°", x + 34, y + h - 14);
  }
  function widgetNote(x: number, y: number) {
    const w = 360;
    const h = 260;
    const px = x + 36;
    shadow(40, 16, 0.14);
    ctx.fillStyle = C.widgetBg;
    path(x, y, w, h, 44);
    ctx.fill();
    noShadow();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    // status row: green dot + label
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.arc(px + 6, y + 50, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.sub;
    ctx.font = `600 22px ${fonts.mono}`;
    ctx.fillText("STATUS", px + 24, y + 57);
    // headline
    ctx.fillStyle = C.ink;
    ctx.font = `600 40px ${fonts.sans}`;
    ctx.fillText("Open to work", px, y + 122);
    // one concise line
    ctx.fillStyle = C.sub;
    ctx.font = `400 27px ${fonts.sans}`;
    wrap("Products, front to back, database to UI.", px, y + 164, w - 72, 36);
    // email — auto-sized to the card width
    fit(profile.email, w - 72, 26, 500, fonts.mono);
    ctx.fillStyle = C.accent;
    ctx.fillText(profile.email, px, y + h - 34);
  }
  function desktopFile(x: number, y: number, name: string, col: string) {
    const s = 120;
    shadow(18, 8, 0.16);
    const g = ctx.createLinearGradient(0, y, 0, y + s);
    g.addColorStop(0, C.winBg);
    g.addColorStop(1, C.panel);
    ctx.fillStyle = g;
    path(x, y, s * 0.82, s, 14);
    ctx.fill();
    noShadow();
    ctx.fillStyle = col;
    ctx.fillRect(x, y, s * 0.82, 12);
    ctx.fillStyle = C.line;
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 16, y + 40 + i * 18, s * 0.5, 6);
    ctx.fillStyle = C.ink;
    ctx.textAlign = "center";
    ctx.font = `500 24px ${fonts.sans}`;
    ctx.fillText(name, x + s * 0.41, y + s + 30);
  }

  function getImg(src: string): HTMLImageElement | null {
    const cache = imgCache.current;
    let im = cache.get(src);
    if (!im) {
      im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => draw();
      im.src = src;
      cache.set(src, im);
    }
    return im.complete && im.naturalWidth ? im : null;
  }

  // Fit the WHOLE screenshot inside the frame (no crop) — the top/bottom of a page
  // must never be cut off. Any leftover is a light "page margin", centred.
  function drawContain(im: HTMLImageElement, dx: number, dy: number, dw: number, dh: number) {
    const scale = Math.min(dw / im.naturalWidth, dh / im.naturalHeight);
    const iw = im.naturalWidth * scale;
    const ih = im.naturalHeight * scale;
    ctx.drawImage(im, dx + (dw - iw) / 2, dy + (dh - ih) / 2, iw, ih);
  }

  function domainOf(href?: string) {
    return (href || "").replace(/^https?:\/\//, "").replace(/\/$/, "");
  }

  function projectPreview(px: number, py: number, pw: number, ph: number, i: number, alpha: number) {
    const p = projects[i];
    if (!p) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const im = p.preview ? getImg(p.preview) : null;
    if (im) {
      ctx.fillStyle = "#ffffff"; // page margin behind a fully-visible screenshot
      ctx.fillRect(px, py, pw, ph);
      drawContain(im, px, py, pw, ph);
    } else {
      const g = ctx.createLinearGradient(px, py, px + pw, py + ph);
      g.addColorStop(0, p.tint[0]);
      g.addColorStop(1, p.tint[1]);
      ctx.fillStyle = g;
      ctx.fillRect(px, py, pw, ph);
      const rg = ctx.createRadialGradient(px + pw * 0.28, py + ph * 0.32, 40, px + pw * 0.28, py + ph * 0.32, pw);
      rg.addColorStop(0, "rgba(255,255,255,0.16)");
      rg.addColorStop(1, "rgba(0,0,0,0.14)");
      ctx.fillStyle = rg;
      ctx.fillRect(px, py, pw, ph);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "rgba(255,255,255,0.97)";
      ctx.font = `800 140px ${fonts.display}`;
      ctx.fillText(p.title, px + 74, py + ph * 0.56);
      ctx.globalAlpha = alpha * 0.85;
      ctx.font = `500 36px ${fonts.mono}`;
      ctx.fillText(p.role.toLowerCase(), px + 78, py + ph * 0.56 + 54);
      ctx.globalAlpha = alpha * 0.55;
      ctx.font = `400 26px ${fonts.mono}`;
      ctx.fillText("preview placeholder", px + 78, py + ph - 48);
    }
    ctx.restore();
  }

  function navGlyphs(bx: number, by: number) {
    ctx.strokeStyle = C.faint;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // back
    ctx.beginPath();
    ctx.moveTo(bx + 12, by - 9);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + 12, by + 9);
    ctx.stroke();
    // forward
    ctx.beginPath();
    ctx.moveTo(bx + 44, by - 9);
    ctx.lineTo(bx + 56, by);
    ctx.lineTo(bx + 44, by + 9);
    ctx.stroke();
    // reload
    ctx.beginPath();
    ctx.arc(bx + 92, by, 11, Math.PI * 0.35, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx + 100, by - 12);
    ctx.lineTo(bx + 103, by - 3);
    ctx.lineTo(bx + 93, by - 5);
    ctx.stroke();
  }

  // The Work app is a browser previewing the focused project (scroll + hover driven).
  function drawWork() {
    const w = 1560;
    const h = 1000;
    const x = (W - w) / 2;
    const y = 110;
    const barTop = 62;
    const barUrl = 64;
    const t = trans.current;
    const chrome = projects[t.to] ?? projects[0];

    shadow(70, 34, 0.28);
    ctx.fillStyle = C.winBg;
    path(x, y, w, h, 22);
    ctx.fill();
    noShadow();

    ctx.save();
    path(x, y, w, h, 22);
    ctx.clip();

    // toolbar
    ctx.fillStyle = C.winBar;
    ctx.fillRect(x, y, w, barTop);
    ctx.fillStyle = C.panel;
    ctx.fillRect(x, y + barTop, w, barUrl);
    ctx.fillStyle = C.line;
    ctx.fillRect(x, y + barTop + barUrl, w, 1);

    // traffic lights
    const ty = y + barTop / 2;
    C.tl.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x + 34 + i * 30, ty, 10, 0, Math.PI * 2);
      ctx.fill();
    });

    // active tab
    const tabX = x + 132;
    const tabW = 470;
    ctx.fillStyle = C.panel;
    path(tabX, y + 12, tabW, barTop - 12, 12);
    ctx.fill();
    ctx.fillStyle = chrome.tint[0];
    ctx.beginPath();
    ctx.arc(tabX + 28, ty + 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `500 25px ${fonts.sans}`;
    ctx.fillText(`${chrome.title} · ${domainOf(chrome.href)}`, tabX + 52, ty + 2);

    // nav buttons + url pill
    navGlyphs(x + 40, y + barTop + barUrl / 2);
    const ux = x + 200;
    const uh = barUrl - 26;
    const uy = y + barTop + 13;
    const uw = w - 400;
    ctx.fillStyle = C.winBg;
    path(ux, uy, uw, uh, uh / 2);
    ctx.fill();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    path(ux, uy, uw, uh, uh / 2);
    ctx.stroke();
    // lock glyph
    const lx = ux + 34;
    const ly = uy + uh / 2;
    ctx.strokeStyle = "#3a9a5a";
    ctx.lineWidth = 2.4;
    path(lx - 8, ly - 2, 16, 12, 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(lx, ly - 2, 5, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.font = `400 26px ${fonts.mono}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(domainOf(chrome.href), lx + 22, ly + 1);

    // content — crossfade from → to
    const cy = y + barTop + barUrl + 1;
    const ch = y + h - cy;
    const e = easeInOut(Math.min(1, Math.max(0, t.t)));
    if (t.t < 1 && t.from !== t.to) projectPreview(x, cy, w, ch, t.from, 1);
    projectPreview(x, cy, w, ch, t.to, t.t < 1 && t.from !== t.to ? e : 1);

    // loading sweep
    if (t.t < 1) {
      ctx.fillStyle = C.accent;
      ctx.fillRect(x, y + barTop + barUrl, w * (1 - Math.pow(1 - t.t, 2)), 4);
    }
    ctx.restore();
  }

  function drawKeymap() {
    const w = 1500;
    const h = 860;
    const x = (W - w) / 2;
    const y = 150;
    const c = windowFrame(x, y, w, h, "Keyboard");
    // sidebar
    ctx.fillStyle = C.panel;
    ctx.fillRect(c.x, c.y, 340, c.h);
    ctx.fillStyle = C.line;
    ctx.fillRect(c.x + 340, c.y, 1, c.h);
    const side = ["General", "Keyboard", "Shortcuts", "Input", "Dictation"];
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    side.forEach((sName, i) => {
      const sy = c.y + 44 + i * 62;
      if (i === 1) {
        ctx.fillStyle = C.accent;
        path(c.x + 18, sy - 24, 304, 48, 12);
        ctx.fill();
      }
      ctx.fillStyle = i === 1 ? C.winBg : C.ink;
      ctx.font = `${i === 1 ? 600 : 400} 27px ${fonts.sans}`;
      ctx.fillText(sName, c.x + 40, sy);
    });
    // main: keycap grid
    ctx.fillStyle = C.ink;
    ctx.font = `600 34px ${fonts.sans}`;
    ctx.fillText("Toolkit", c.x + 400, c.y + 60);
    ctx.fillStyle = C.sub;
    ctx.font = `400 25px ${fonts.sans}`;
    ctx.fillText("Keys I reach for every day", c.x + 400, c.y + 100);
    const cols = 4;
    const cw = 250;
    const ch = 150;
    const gx = c.x + 400;
    const gy = c.y + 150;
    toolkit.forEach((t, i) => {
      const kx = gx + (i % cols) * (cw + 14);
      const ky = gy + Math.floor(i / cols) * (ch + 14);
      const g = ctx.createLinearGradient(0, ky, 0, ky + ch);
      g.addColorStop(0, C.keycap[0]);
      g.addColorStop(1, C.keycap[1]);
      shadow(8, 4, 0.12);
      ctx.fillStyle = g;
      path(kx, ky, cw, ch, 18);
      ctx.fill();
      noShadow();
      // real brand logo (or text legend where none is distributable)
      const ic = TECH_ICONS[t.icon];
      if (ic?.kind === "logo") {
        ctx.save();
        ctx.translate(kx + 24, ky + 26);
        const sc = 46 / 24;
        ctx.scale(sc, sc);
        ctx.fillStyle = ic.hex;
        ctx.fill(new Path2D(ic.path));
        ctx.restore();
      } else if (ic) {
        ctx.fillStyle = C.ink;
        ctx.textAlign = "left";
        ctx.font = `700 40px ${fonts.display}`;
        ctx.fillText(ic.legend, kx + 24, ky + 68);
      }
      ctx.fillStyle = C.ink;
      ctx.textAlign = "left";
      ctx.font = `600 27px ${fonts.sans}`;
      ctx.fillText(t.label, kx + 22, ky + ch - 34);
    });
  }

  function drawAbout() {
    const w = 1240;
    const h = 900;
    const x = (W - w) / 2;
    const y = 120;
    const c = windowFrame(x, y, w, h, "README.md");
    // format ruler
    ctx.fillStyle = C.panel;
    ctx.fillRect(c.x, c.y, c.w, 52);
    ctx.fillStyle = C.line;
    ctx.fillRect(c.x, c.y + 52, c.w, 1);
    ctx.fillStyle = C.faint;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `400 24px ${fonts.mono}`;
    ctx.fillText("Aa   B  I  U          ¶", c.x + 40, c.y + 27);
    // doc
    const px = c.x + 80;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = C.faint;
    ctx.font = `400 26px ${fonts.mono}`;
    ctx.fillText("# " + profile.name.toLowerCase().replace(" ", "-"), px, c.y + 140);
    ctx.fillStyle = C.ink;
    ctx.font = `700 52px ${fonts.display}`;
    wrap(about.lead, px, c.y + 220, c.w - 160, 62);
    ctx.fillStyle = C.sub;
    ctx.font = `400 33px ${fonts.sans}`;
    wrap(about.body, px, c.y + 480, c.w - 160, 50);
    ctx.fillStyle = C.accent;
    ctx.font = `500 28px ${fonts.mono}`;
    ctx.fillText("/ " + profile.role, px, c.y + h - 130);
  }

  function drawContact() {
    const w = 1360;
    const h = 880;
    const x = (W - w) / 2;
    const y = 150;
    const c = windowFrame(x, y, w, h, `${profile.name.split(" ")[0].toLowerCase()} · zsh · 96×24`, true);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    const px = c.x + 44;
    let ly = c.y + 66;
    const line = (segs: [string, string][], size = 30) => {
      let lx = px;
      ctx.font = `400 ${size}px ${fonts.mono}`;
      for (const [t, col] of segs) {
        ctx.fillStyle = col;
        ctx.fillText(t, lx, ly);
        lx += ctx.measureText(t).width;
      }
      ly += size + 12;
    };
    // daylightfetch — ascii logo + specs
    const G = "#8b9cff";
    const K = "#7fd6a6";
    const V = "#d7d9e0";
    line([["$ ", "#5b6270"], ["daylightfetch", "#eaeaf0"]]);
    ly += 8;
    const specs = [
      ["OS", "Daylight OS 1.0 (Sequoia-class)"],
      ["Host", `${profile.name}`],
      ["Role", profile.role],
      ["Kernel", "Next.js · NestJS · PostgreSQL"],
      ["Uptime", "open to work"],
      ["Location", "Uzbekistan · 41.31°N 69.24°E"],
      ["Email", profile.email],
      ["Shell", "zsh · always shipping"],
    ];
    const art = ["  ◜◝  ", " ( ⌣ )", "  ◟◞  "];
    specs.forEach((s, i) => {
      const a = art[i] ?? "      ";
      let lx = px;
      ctx.font = `400 30px ${fonts.mono}`;
      ctx.fillStyle = G;
      ctx.fillText(a, lx, ly);
      lx += ctx.measureText("      ").width + 30;
      ctx.fillStyle = K;
      ctx.fillText(s[0], lx, ly);
      lx += 210;
      ctx.fillStyle = V;
      ctx.fillText(s[1], lx, ly);
      ly += 42;
    });
    ly += 20;
    line([["$ ", "#5b6270"], ["mail ", "#eaeaf0"], [profile.email, K]]);
    // blinking prompt
    let lx = px;
    ctx.font = `400 30px ${fonts.mono}`;
    ctx.fillStyle = "#5b6270";
    ctx.fillText("$ ", lx, ly);
    lx += ctx.measureText("$ ").width;
    if (blink.current) {
      ctx.fillStyle = K;
      ctx.fillRect(lx, ly - 26, 16, 30);
    }
  }

  function wrap(text: string, x: number, y: number, maxW: number, lh: number) {
    const words = text.split(" ");
    let ln = "";
    for (const w of words) {
      const test = ln ? ln + " " + w : w;
      if (ctx.measureText(test).width > maxW && ln) {
        ctx.fillText(ln, x, y);
        ln = w;
        y += lh;
      } else ln = test;
    }
    if (ln) ctx.fillText(ln, x, y);
  }

  // ── boot ────────────────────────────────────────────────
  function drawBoot() {
    ctx.fillStyle = "#0b0c10";
    ctx.fillRect(0, 0, W, H);
    logoMark(W / 2 - 58, H / 2 - 120, 116);
    // progress bar
    const bw = 340;
    const bx = W / 2 - bw / 2;
    const by = H / 2 + 90;
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    path(bx, by, bw, 8, 4);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    path(bx, by, bw * boot.current.p, 8, 4);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = `500 26px ${fonts.mono}`;
    ctx.fillText("daylight os", W / 2, by + 60);
  }

  function draw() {
    ctx.textBaseline = "alphabetic";
    if (!boot.current.done) {
      drawBoot();
      texture.needsUpdate = true;
      return;
    }
    wallpaper();
    const a = os.get();
    const meta = APP_META[(a === "boot" ? "desktop" : a) as Exclude<AppName, "boot">];
    if (a === "work") drawWork();
    else if (a === "keymap") drawKeymap();
    else if (a === "about") drawAbout();
    else if (a === "contact") drawContact();
    else drawDesktop();
    dock(meta.dock);
    menuBar(meta);
    texture.needsUpdate = true;
  }

  useEffect(() => {
    const timers: number[] = [];
    const at = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
    draw();
    document.fonts.ready.then(() => {
      [0.12, 0.3, 0.5, 0.72, 0.9, 1].forEach((p, i) =>
        at(() => {
          boot.current.p = p;
          draw();
        }, 250 + i * 260),
      );
      at(() => {
        boot.current.done = true;
        bus.booted = true;
        os.set("desktop");
        draw();
      }, 250 + 6 * 260 + 400);
    });
    const tick = window.setInterval(() => {
      if (!boot.current.done) return;
      blink.current = !blink.current;
      draw();
    }, 600);
    return () => {
      timers.forEach(clearTimeout);
      clearInterval(tick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (boot.current.done) draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app]);

  // swap palette + redraw on theme change
  useEffect(() => {
    C = theme === "dark" ? DARK : LIGHT;
    if (boot.current.done) draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme]);

  // browser "navigation" — crossfade + loading sweep when the focused project changes
  useEffect(() => {
    if (!boot.current.done) {
      trans.current = { from: proj, to: proj, t: 1 };
      return;
    }
    trans.current = { from: trans.current.to, to: proj, t: 0 };
    let raf = 0;
    let start = 0;
    const step = (now: number) => {
      if (!start) start = now;
      trans.current.t = Math.min(1, (now - start) / 460);
      if (os.get() === "work") draw();
      if (trans.current.t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proj]);

  return texture;
}

// ── dock glyphs (drawn white on gradient unless noted) ─────
function gWork(cx: number, cy: number, s: number) {
  const ctx = getC();
  ctx.strokeStyle = "#fff";
  ctx.fillStyle = "#fff";
  ctx.lineWidth = s * 0.05;
  ctx.lineJoin = "round";
  const w = s * 0.44;
  const h = s * 0.32;
  ctx.strokeRect(cx - w / 2, cy - h * 0.35, w, h);
  ctx.beginPath();
  ctx.arc(cx, cy - h * 0.55, s * 0.1, Math.PI, 0);
  ctx.stroke();
  ctx.fillRect(cx - w / 2, cy + h * 0.02, w, s * 0.03);
}
function gGear(cx: number, cy: number, s: number) {
  const ctx = getC();
  ctx.fillStyle = "#fff";
  const r = s * 0.2;
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 8; i++) {
    ctx.rotate((Math.PI * 2) / 8);
    ctx.fillRect(-s * 0.05, -r - s * 0.06, s * 0.1, s * 0.12);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8f939c";
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.08, 0, Math.PI * 2);
  ctx.fill();
}
function gText(cx: number, cy: number, s: number) {
  const ctx = getC();
  ctx.strokeStyle = "#9aa0ad";
  ctx.lineWidth = s * 0.045;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const yy = cy - s * 0.16 + i * s * 0.12;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.2, yy);
    ctx.lineTo(cx + s * 0.2 - (i === 3 ? s * 0.14 : 0), yy);
    ctx.stroke();
  }
  ctx.strokeStyle = "#2547FF";
  ctx.beginPath();
  ctx.moveTo(cx + s * 0.08, cy + s * 0.22);
  ctx.lineTo(cx + s * 0.24, cy - s * 0.12);
  ctx.stroke();
}
function gSafari(cx: number, cy: number, s: number) {
  const ctx = getC();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = s * 0.04;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ff5a5f";
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + s * 0.16, cy - s * 0.16);
  ctx.lineTo(cx, cy);
  ctx.lineTo(cx - s * 0.02, cy + s * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - s * 0.16, cy + s * 0.16);
  ctx.lineTo(cx, cy);
  ctx.closePath();
  ctx.fill();
}
function gMail(cx: number, cy: number, s: number) {
  const ctx = getC();
  ctx.fillStyle = "#fff";
  const w = s * 0.5;
  const h = s * 0.34;
  roundRectC(ctx, cx - w / 2, cy - h / 2, w, h, s * 0.05);
  ctx.fill();
  ctx.strokeStyle = "#2f86e0";
  ctx.lineWidth = s * 0.035;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy - h / 2 + s * 0.02);
  ctx.lineTo(cx, cy + s * 0.02);
  ctx.lineTo(cx + w / 2, cy - h / 2 + s * 0.02);
  ctx.stroke();
}
function gMusic(cx: number, cy: number, s: number) {
  const ctx = getC();
  ctx.strokeStyle = "#fff";
  ctx.fillStyle = "#fff";
  ctx.lineWidth = s * 0.05;
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.1, cy + s * 0.16);
  ctx.lineTo(cx - s * 0.1, cy - s * 0.18);
  ctx.lineTo(cx + s * 0.18, cy - s * 0.24);
  ctx.lineTo(cx + s * 0.18, cy + s * 0.08);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - s * 0.15, cy + s * 0.16, s * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + s * 0.13, cy + s * 0.08, s * 0.07, 0, Math.PI * 2);
  ctx.fill();
}
function gTerminal(cx: number, cy: number, s: number) {
  const ctx = getC();
  ctx.strokeStyle = "#e6e6e6";
  ctx.lineWidth = s * 0.05;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.18, cy - s * 0.12);
  ctx.lineTo(cx - s * 0.02, cy);
  ctx.lineTo(cx - s * 0.18, cy + s * 0.12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + s * 0.02, cy + s * 0.14);
  ctx.lineTo(cx + s * 0.2, cy + s * 0.14);
  ctx.stroke();
}
function gPhotos(cx: number, cy: number, s: number) {
  const ctx = getC();
  const cols = ["#ff5f57", "#febc2e", "#28c840", "#2547ff", "#c86bff", "#ff8a3d"];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = cols[i];
    ctx.beginPath();
    const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    ctx.ellipse(cx + Math.cos(a) * s * 0.13, cy + Math.sin(a) * s * 0.13, s * 0.1, s * 0.05, a, 0, Math.PI * 2);
    ctx.fill();
  }
}
function gFinder(cx: number, cy: number, s: number) {
  const ctx = getC();
  // two eyes + smile (friendly, clean)
  ctx.fillStyle = "#0f2f6b";
  ctx.beginPath();
  ctx.ellipse(cx - s * 0.1, cy - s * 0.08, s * 0.035, s * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + s * 0.1, cy - s * 0.08, s * 0.035, s * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#0f2f6b";
  ctx.lineWidth = s * 0.045;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy + s * 0.05, s * 0.16, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
}

// glyphs run inside dockIcon's draw, which sets a module ctx
let _c: CanvasRenderingContext2D | null = null;
function getC(): CanvasRenderingContext2D {
  return _c!;
}
function setC(c: CanvasRenderingContext2D) {
  _c = c;
}
function roundRectC(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
