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
    orientation: "any",
    background_color: CREAM,
    theme_color: CREAM,
    categories: ["productivity", "utilities"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Shown by app stores (PWABuilder packages) and the richer install dialog in Chrome.
    screenshots: [
      { src: "/screenshots/wide-home.jpg", sizes: "1280x800", type: "image/jpeg", form_factor: "wide", label: "Search 400+ free tools that never upload your files" },
      { src: "/screenshots/wide-compress-pdf.jpg", sizes: "1280x800", type: "image/jpeg", form_factor: "wide", label: "Compress a PDF to an exact size in your browser" },
      { src: "/screenshots/wide-send-file.jpg", sizes: "1280x800", type: "image/jpeg", form_factor: "wide", label: "Send a file device to device, end-to-end encrypted" },
      { src: "/screenshots/narrow-home.jpg", sizes: "780x1688", type: "image/jpeg", form_factor: "narrow", label: "All tools on your phone" },
      { src: "/screenshots/narrow-send-file.jpg", sizes: "780x1688", type: "image/jpeg", form_factor: "narrow", label: "Send a file from your phone" },
    ],
    shortcuts: [
      { name: "Merge PDF", url: "/merge-pdf" },
      { name: "Split PDF", url: "/split-pdf" },
      { name: "Compress PDF", url: "/compress-pdf" },
    ],
  };
}
