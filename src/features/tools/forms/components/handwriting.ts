"use client";

import { useEffect, useState } from "react";

/**
 * Handwriting faces from the site's own font library (/fonts/library, all
 * SIL Open Font License). Loaded on demand from our domain only, under a
 * private alias so a copy installed on the visitor's computer never stands in.
 *
 * Screen and canvas use the Latin WOFF2 preview file; a PDF that needs vector
 * text embeds the full TTF (fetchHandFontTtf).
 */

export interface HandFont {
  id: string;
  label: string;
  /** Folder under /fonts/library. */
  slug: string;
  ttf: string;
  woff2: string;
  /** CSS weight to draw with (variable faces cover a range). */
  weight: number;
  /** Weight descriptor for the FontFace. */
  weightRange: string;
}

export const HAND_FONTS: HandFont[] = [
  { id: "allura", label: "Allura", slug: "allura", ttf: "Allura-Regular.ttf", woff2: "allura-latin-normal-400.woff2", weight: 400, weightRange: "400" },
  { id: "great-vibes", label: "Great Vibes", slug: "great-vibes", ttf: "GreatVibes-Regular.ttf", woff2: "great-vibes-latin-normal-400.woff2", weight: 400, weightRange: "400" },
  { id: "parisienne", label: "Parisienne", slug: "parisienne", ttf: "Parisienne-Regular.ttf", woff2: "parisienne-latin-normal-400.woff2", weight: 400, weightRange: "400" },
  { id: "sacramento", label: "Sacramento", slug: "sacramento", ttf: "Sacramento-Regular.ttf", woff2: "sacramento-latin-normal-400.woff2", weight: 400, weightRange: "400" },
  { id: "dancing", label: "Dancing Script", slug: "dancing-script", ttf: "DancingScript-Regular.ttf", woff2: "dancing-script-latin-normal-400-700.woff2", weight: 400, weightRange: "400 700" },
  { id: "dancing-bold", label: "Dancing Script Bold", slug: "dancing-script", ttf: "DancingScript-Bold.ttf", woff2: "dancing-script-latin-normal-400-700.woff2", weight: 700, weightRange: "400 700" },
  { id: "yellowtail", label: "Yellowtail", slug: "yellowtail", ttf: "Yellowtail-Regular.ttf", woff2: "yellowtail-latin-normal-400.woff2", weight: 400, weightRange: "400" },
  { id: "satisfy", label: "Satisfy", slug: "satisfy", ttf: "Satisfy-Regular.ttf", woff2: "satisfy-latin-normal-400.woff2", weight: 400, weightRange: "400" },
  { id: "homemade-apple", label: "Homemade Apple", slug: "homemade-apple", ttf: "HomemadeApple-Regular.ttf", woff2: "homemade-apple-latin-normal-400.woff2", weight: 400, weightRange: "400" },
  { id: "kaushan", label: "Kaushan Script", slug: "kaushan-script", ttf: "KaushanScript-Regular.ttf", woff2: "kaushan-script-latin-normal-400.woff2", weight: 400, weightRange: "400" },
  { id: "pacifico", label: "Pacifico", slug: "pacifico", ttf: "Pacifico-Regular.ttf", woff2: "pacifico-latin-normal-400.woff2", weight: 400, weightRange: "400" },
  { id: "caveat", label: "Caveat", slug: "caveat", ttf: "Caveat-Regular.ttf", woff2: "caveat-latin-normal-400-700.woff2", weight: 400, weightRange: "400 700" },
  { id: "caveat-bold", label: "Caveat Bold", slug: "caveat", ttf: "Caveat-Bold.ttf", woff2: "caveat-latin-normal-400-700.woff2", weight: 700, weightRange: "400 700" },
  { id: "kalam", label: "Kalam", slug: "kalam", ttf: "Kalam-Regular.ttf", woff2: "kalam-latin-normal-400.woff2", weight: 400, weightRange: "400" },
  { id: "kalam-bold", label: "Kalam Bold", slug: "kalam", ttf: "Kalam-Bold.ttf", woff2: "kalam-latin-normal-700.woff2", weight: 700, weightRange: "700" },
  { id: "indie-flower", label: "Indie Flower", slug: "indie-flower", ttf: "IndieFlower-Regular.ttf", woff2: "indie-flower-latin-normal-400.woff2", weight: 400, weightRange: "400" },
  { id: "shadows", label: "Shadows Into Light", slug: "shadows-into-light", ttf: "ShadowsIntoLight-Regular.ttf", woff2: "shadows-into-light-latin-normal-400.woff2", weight: 400, weightRange: "400" },
  { id: "marker", label: "Permanent Marker", slug: "permanent-marker", ttf: "PermanentMarker-Regular.ttf", woff2: "permanent-marker-latin-normal-400.woff2", weight: 400, weightRange: "400" },
];

const BY_ID = new Map(HAND_FONTS.map((f) => [f.id, f]));

export const handFont = (id: string): HandFont | undefined => BY_ID.get(id);

/** CSS family alias (quoted) for a hand font. */
export const handFamily = (id: string) => `"KP Hand ${id}"`;

/** CSS `font` shorthand at `px`, with a cursive fallback while loading. */
export function handFontCss(id: string, px: number): string {
  const f = BY_ID.get(id);
  return `${f?.weight ?? 400} ${px}px ${handFamily(id)}, cursive`;
}

const loads = new Map<string, Promise<boolean>>();

export function loadHandFont(id: string): Promise<boolean> {
  const f = BY_ID.get(id);
  if (!f || typeof FontFace === "undefined" || typeof document === "undefined") return Promise.resolve(false);
  let p = loads.get(id);
  if (p) return p;
  const base = `/fonts/library/${f.slug}`;
  const latin = new FontFace(`KP Hand ${id}`, `url("${base}/preview/${f.woff2}") format("woff2")`, { weight: f.weightRange, display: "swap" });
  // Accented Latin (Polish, Czech, Vietnamese…) comes from the full TTF, fetched only if such a letter is typed.
  const extended = new FontFace(`KP Hand ${id}`, `url("${base}/${f.ttf}") format("truetype")`, {
    weight: f.weightRange,
    display: "swap",
    unicodeRange: "U+0100-024F, U+1E00-1EFF",
  });
  document.fonts.add(latin);
  document.fonts.add(extended);
  p = latin.load().then(
    () => true,
    () => {
      loads.delete(id);
      return false;
    }
  );
  loads.set(id, p);
  return p;
}

/** True once the face is ready (re-renders the caller when it loads). */
export function useHandFonts(ids: string[]): Set<string> {
  const [ready, setReady] = useState<Set<string>>(() => new Set());
  const key = ids.join("|");
  useEffect(() => {
    let alive = true;
    for (const id of key.split("|")) {
      if (!id) continue;
      void loadHandFont(id).then((ok) => {
        if (alive && ok) setReady((s) => (s.has(id) ? s : new Set(s).add(id)));
      });
    }
    return () => {
      alive = false;
    };
  }, [key]);
  return ready;
}

const ttfCache = new Map<string, Promise<Uint8Array>>();

/** The full TTF for embedding in a PDF (our own static file). */
export function fetchHandFontTtf(id: string): Promise<Uint8Array> {
  const f = BY_ID.get(id);
  if (!f) return Promise.reject(new Error(`Unknown font ${id}`));
  let p = ttfCache.get(id);
  if (!p) {
    p = fetch(`/fonts/library/${f.slug}/${f.ttf}`)
      .then((r) => {
        if (!r.ok) throw new Error(`Font ${f.label} could not be loaded.`);
        return r.arrayBuffer();
      })
      .then((b) => new Uint8Array(b));
    p.catch(() => ttfCache.delete(id));
    ttfCache.set(id, p);
  }
  return p;
}
