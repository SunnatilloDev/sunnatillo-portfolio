import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sunnatillo Ruzmetov",
    short_name: "Sunnatillo",
    description: "Full-stack engineer in Urganch, Uzbekistan, building with AI agents.",
    start_url: "/",
    display: "browser",
    background_color: "#171311",
    theme_color: "#171311",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
