import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // The service worker must never be served stale, or updates stall.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // One canonical host: the bare domain always redirects to www (the host also does this at the edge).
      {
        source: "/:path*",
        has: [{ type: "host", value: "kissthepdf.space" }],
        destination: "https://www.kissthepdf.space/:path*",
        permanent: true,
      },
      // Pages retired when the project stopped being open source.
      { source: "/open-source", destination: "/contact", permanent: true },
      { source: "/docs/contributing", destination: "/contact", permanent: true },
      // AI stopped being a category and became a site-wide feature with its own hub.
      { source: "/tools/ai", destination: "/ai-tools", permanent: true },
      { source: "/docs/tools/ai", destination: "/ai-tools", permanent: true },
      // The /docs section was removed (Dec 2026). Its policies moved to /privacy and
      // /security; category and tool reference pages fall back to the live pages.
      { source: "/docs/privacy", destination: "/privacy", permanent: true },
      { source: "/docs/security", destination: "/security", permanent: true },
      { source: "/docs/how-it-works", destination: "/#how-it-works", permanent: true },
      // The blog was removed (Dec 2026): old post URLs go to the home page.
      { source: "/blog", destination: "/", permanent: true },
      { source: "/blog/:path*", destination: "/", permanent: true },
      { source: "/docs/tools", destination: "/tools", permanent: true },
      {
        source: "/docs/tools/:category(organization|pages|convert|edit|security|forms|enhancement|reading|design|developer|data|business|text|social|fonts|utilities)",
        destination: "/tools/:category",
        permanent: true,
      },
      { source: "/docs/tools/:tool", destination: "/:tool", permanent: true },
      { source: "/docs", destination: "/", permanent: true },
      { source: "/docs/:path*", destination: "/", permanent: true },
      // The site is English-only: the former Hindi and Portuguese pages (Dec 2026)
      // go to their English equivalents.
      { source: "/:lang(hi|pt)", destination: "/", permanent: true },
      { source: "/:lang(hi|pt)/:path*", destination: "/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
