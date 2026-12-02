import type { NextConfig } from "next";
import { INTERNAL_PREFIX, LOCALES } from "./src/i18n/locales";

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
      { source: "/docs/development", destination: "/docs", permanent: true },
      // AI stopped being a category and became a site-wide feature with its own hub.
      { source: "/tools/ai", destination: "/ai-tools", permanent: true },
      { source: "/docs/tools/ai", destination: "/ai-tools", permanent: true },
      // The internal home of the localized pages is never a public URL.
      { source: `${INTERNAL_PREFIX}/:path*`, destination: "/:path*", permanent: true },
    ];
  },
  /**
   * Localized pages (/hi, /pt/merge-pdf…) are served from src/app/i18n/[lang].
   * A root-level [lang] folder would collide with (app)/[tool], so the public
   * URLs are mapped onto the internal ones here. English is not rewritten.
   */
  async rewrites() {
    return {
      beforeFiles: LOCALES.flatMap(({ code }) => [
        { source: `/${code}`, destination: `${INTERNAL_PREFIX}/${code}` },
        { source: `/${code}/:path*`, destination: `${INTERNAL_PREFIX}/${code}/:path*` },
      ]),
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
