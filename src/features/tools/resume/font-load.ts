"use client";

import { faceFamily, fontUrl, metricsFromFontkit, type FaceMetrics, type FontKey, type FontPlan } from "./fonts";
import { msg } from "@/i18n/msg";

/**
 * Loads the TTF files a resume needs, once per browser session: the same
 * bytes give the layout its metrics (fontkit), the preview its face
 * (FontFace API, under a private family name) and the PDF its embedded font.
 * Everything is fetched from this site; no font CDN.
 */

export type LoadedFonts = { key: string; plan: FontPlan; faces: Record<FontKey, FaceMetrics>; bytes: Record<FontKey, ArrayBuffer> };

const bytes = new Map<string, Promise<ArrayBuffer>>();
const metrics = new Map<string, Promise<FaceMetrics>>();
const faces = new Map<string, Promise<void>>();

type Fontkit = { create(b: Uint8Array): unknown };
let fontkitP: Promise<Fontkit> | null = null;
const fontkit = () => (fontkitP ??= import("@pdf-lib/fontkit").then((m) => m.default as unknown as Fontkit));

function fetchBytes(url: string): Promise<ArrayBuffer> {
  let p = bytes.get(url);
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(msg("Couldn't load a font file. Check your connection and try again."));
      return r.arrayBuffer();
    });
    p.catch(() => bytes.delete(url));
    bytes.set(url, p);
  }
  return p;
}

function metricsFor(url: string): Promise<FaceMetrics> {
  let p = metrics.get(url);
  if (!p) {
    p = Promise.all([fetchBytes(url), fontkit()]).then(([b, fk]) => metricsFromFontkit(fk.create(new Uint8Array(b)) as never));
    p.catch(() => metrics.delete(url));
    metrics.set(url, p);
  }
  return p;
}

function registerFace(slug: string, weight: "regular" | "bold", url: string): Promise<void> {
  const fam = faceFamily(slug, weight);
  let p = faces.get(fam);
  if (!p) {
    p = fetchBytes(url).then(async (b) => {
      if (typeof FontFace === "undefined") return;
      const face = new FontFace(fam, b.slice(0), { display: "block" });
      await face.load();
      document.fonts.add(face);
    });
    p.catch(() => faces.delete(fam));
    faces.set(fam, p);
  }
  return p;
}

export const planKey = (plan: FontPlan) => (Object.keys(plan) as FontKey[]).map((k) => `${plan[k].slug}:${plan[k].weight}`).join("|");

export async function loadFonts(plan: FontPlan): Promise<LoadedFonts> {
  const keys = Object.keys(plan) as FontKey[];
  const out = await Promise.all(
    keys.map(async (k) => {
      const url = fontUrl(plan[k].slug, plan[k].weight);
      const [m, b] = await Promise.all([metricsFor(url), fetchBytes(url), registerFace(plan[k].slug, plan[k].weight, url)]);
      return [k, m, b] as const;
    })
  );
  const f = {} as Record<FontKey, FaceMetrics>;
  const by = {} as Record<FontKey, ArrayBuffer>;
  for (const [k, m, b] of out) {
    f[k] = m;
    by[k] = b;
  }
  return { key: planKey(plan), plan, faces: f, bytes: by };
}
