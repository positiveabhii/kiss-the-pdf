import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

// Colours mirror the design tokens in globals.css (--color-cream).
const CREAM = "#fffbf2";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/tools",
    scope: "/",
    display: "standalone",
    background_color: CREAM,
    theme_color: CREAM,
    categories: ["productivity", "utilities"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Merge PDF", url: "/merge-pdf" },
      { name: "Split PDF", url: "/split-pdf" },
      { name: "Compress PDF", url: "/compress-pdf" },
    ],
  };
}
