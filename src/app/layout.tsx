import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
// IBM Plex Sans comes as Fontsource's own CSS: one face per subset, each with its unicode-range, so the
// Latin and Cyrillic files load only when that text renders (next/font/local can't split by subset)
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "./globals.css";
import { profile, toolkit } from "@/lib/content";

// The fonts ship with the site (Fontsource's copies of the Google Fonts files, OFL). next/font/google
// fetched them from Google at build time, and Google's answer to Vercel's builders sometimes broke the build.
// next/font needs literal paths: written out in full below.

// Archivo variable: the hero name drives its width axis (up to 125).
const archivo = localFont({
  src: "../../node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  variable: "--font-archivo",
  display: "swap",
});

// The site's main face: closest free match to Goga (Narrow Type), the face juanmora.co uses.
const dmSans = localFont({
  src: "../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000",
  variable: "--font-dm",
  display: "swap",
});

// Handwriting: the header's S tile, the clock note, the notes and arrows on the Durbin photos.
const caveat = localFont({
  src: [
    { path: "../../node_modules/@fontsource/caveat/files/caveat-latin-500-normal.woff2", weight: "500" },
    { path: "../../node_modules/@fontsource/caveat/files/caveat-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-hand",
  display: "swap",
});

const SITE = "https://www.srdev.uz";
const TITLE = `${profile.name} · Full-stack Software Engineer`;
const DESCRIPTION =
  "Full-stack engineer in Urganch, Uzbekistan, building with AI agents. Writify and AI Admin (solo), HRHub's mobile API, Durbin's CRM and HR. Next.js, NestJS, PostgreSQL.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: TITLE, template: `%s · ${profile.name}` },
  description: DESCRIPTION,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: SITE }],
  creator: profile.name,
  alternates: { canonical: "/" },
  // icons, apple-icon, opengraph-image and twitter-image come from the files in src/app (the share image is
  // the hero itself, captured at 1200 by 630 with the header and Hire me hidden)
  openGraph: {
    type: "website",
    url: "/",
    siteName: profile.name,
    locale: "en_US",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = {
  // the browser bar is the site's night, like its icon (lights.ts keeps it; lights off goes a shade darker)
  themeColor: "#171311",
  colorScheme: "light",
};

// Only facts the site itself states.
const PERSON = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "Full-stack Software Engineer",
  description: DESCRIPTION,
  url: SITE,
  image: `${SITE}/opengraph-image.png`,
  sameAs: profile.socials.filter((s) => s.href.startsWith("https://")).map((s) => s.href),
  address: { "@type": "PostalAddress", addressLocality: "Urganch", addressCountry: "UZ" },
  knowsLanguage: ["en", "uz"],
  knowsAbout: toolkit.map((t) => t.label), // the stack in About
};

// Momo Trust Display (OFL) for the hero tagline. It is not in this Next's font list, so it comes
// from Google Fonts, inserted by script so it never blocks the first paint (the loader covers the
// tagline while it arrives). text= asks for just the tagline's letters.
const MOMO = `https://fonts.googleapis.com/css2?family=Momo+Trust+Display&display=swap&text=${encodeURIComponent("Full-stack engineer. Building withAI agents")}`;

// Before paint: the reader's story/facts pick, the lights (v2/lights.ts: off = html[data-theme=dark],
// with the night photo preloaded at high priority (srcset and sizes as on the hero's img) and the browser bar set to BAR.off), whether the
// switch was ever tried (the hint goes), and the tagline font.
const NIGHT = "/me/hero/night-1920.webp 1920w, /me/hero/night-2880.webp 2880w";
// md and up the hero is two layers (hero-room.tsx): the room with me taken out, and me
const NIGHT_PLATE = "/me/hero/night-plate-1920.webp 1920w, /me/hero/night-plate-2880.webp 2880w";
const NIGHT_ME = "/me/hero/night-me-1920.webp 1920w, /me/hero/night-me-2880.webp 2880w";
const PRE_PAINT = `(function(){var d=document.documentElement,h=document.head;function a(t,o){var e=document.createElement(t);for(var k in o)e.setAttribute(k,o[k]);h.appendChild(e)}try{var s=localStorage;if(s.getItem('v2-read')==='facts')d.dataset.read='facts';if(s.getItem('v2-lights-tried'))d.dataset.tried='1';if(s.getItem('v2-lights')==='off'){d.dataset.theme='dark';var m=document.querySelector('meta[name="theme-color"]');m&&m.setAttribute('content','#110d0b');if(location.pathname==='/'){a('link',{rel:'preload',as:'image',media:'(max-width: 767px)',imagesrcset:${JSON.stringify(NIGHT)},imagesizes:'330vw',fetchpriority:'high'});a('link',{rel:'preload',as:'image',media:'(min-width: 768px)',imagesrcset:${JSON.stringify(NIGHT_PLATE)},imagesizes:'100vw',fetchpriority:'high'});a('link',{rel:'preload',as:'image',media:'(min-width: 768px)',imagesrcset:${JSON.stringify(NIGHT_ME)},imagesizes:'100vw',fetchpriority:'high'})}}}catch(e){}a('link',{rel:'stylesheet',href:${JSON.stringify(MOMO)}})})();`;

// The loader (page.tsx) ends when the hero is ready, not on a timer: the name's and the body's fonts
// loaded plus the hero photo decoded. It shows at least 0.5 s, long enough to write its hello, and ends
// by 1.2 s after navigation. Not fonts.ready: WebKit holds it until the load event.
// html[data-ld] is the one signal: on = loading (the hero and header wait), out = leaving.
// On out, the hero's CSS entrances jump ahead 1.45 s so their stagger (written from 1.45 s) starts now.
// ponytail: elements still unparsed at out (very slow HTML) keep their full delay; fine for one hero.
// No loader (no data-ld, the hero just plays in) on phones and touch screens, on a second visit this
// session, and on a deep link, reload or back/forward, which may open away from the hero.
// The intro's signal is removed 3.5 s after out, when every entrance has finished, so a page opened later
// in the app (a project, then back home) plays in without the intro.
const LOADER = `(function(){var d=document.documentElement,t0=performance.now(),max;function out(){if(d.dataset.ld==='out')return;clearTimeout(max);d.dataset.ld='out';setTimeout(function(){delete d.dataset.ld},3500);try{sessionStorage.setItem('v2-ld','1')}catch(e){}document.getAnimations&&document.getAnimations().forEach(function(a){if(/^(rise|up|hdrDrop|wdthIn|reelOpen)$/.test(a.animationName)&&a.currentTime<550)a.currentTime=550})}try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return out();var nt=(performance.getEntriesByType('navigation')[0]||{}).type;if(location.pathname!=='/'||location.hash||nt==='reload'||nt==='back_forward'||sessionStorage.getItem('v2-ld'))return;d.dataset.ld='on';max=setTimeout(out,1200-performance.now());new Promise(function(r){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',r):r()}).then(function(){var v=document.querySelectorAll('#top img[data-'+(d.dataset.theme?'night':'hero')+']'),cs=getComputedStyle(d),f=document.fonts;return Promise.all([f&&f.load('600 1em '+cs.getPropertyValue('--font-archivo')),f&&f.load('500 1em '+cs.getPropertyValue('--font-dm'))].concat([].map.call(v,function(i){return i.decode&&i.decode()})))}).catch(function(){}).then(function(){setTimeout(out,t0+500-performance.now())})}catch(e){out()}})();`;

// No JavaScript: show what framer would have faded in, and keep the header over the night hero only
// (it can't follow the sections' colours without script).
const NO_JS = `<style>main [style*="opacity:0"]:not(#about *){opacity:1!important;transform:none!important;visibility:visible!important}header.hdr{position:absolute}[role=group][aria-label^="How to read"]{display:none}video::-webkit-media-controls{display:none!important}</style>`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${dmSans.variable} ${caveat.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <script dangerouslySetInnerHTML={{ __html: PRE_PAINT }} />
        <script dangerouslySetInnerHTML={{ __html: LOADER }} />
        <noscript dangerouslySetInnerHTML={{ __html: NO_JS }} />
      </head>
      <body className="min-h-full">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON).replace(/</g, "\\u003c") }} />
        {children}
      </body>
    </html>
  );
}
