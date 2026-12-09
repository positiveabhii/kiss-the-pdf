/** Test helper (Node only): loads the bundled font files from public/ for layout and PDF tests. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { fontUrl, metricsFromFontkit, type FaceMetrics, type FontKey, type FontPlan } from "./fonts";

const cache = new Map<string, Uint8Array>();

export function fontBytes(slug: string, weight: "regular" | "bold"): Uint8Array {
  const url = fontUrl(slug, weight);
  let b = cache.get(url);
  if (!b) {
    b = new Uint8Array(readFileSync(join(process.cwd(), "public", url)));
    cache.set(url, b);
  }
  return b;
}

export function facesFor(plan: FontPlan): Record<FontKey, FaceMetrics> {
  const out = {} as Record<FontKey, FaceMetrics>;
  for (const k of Object.keys(plan) as FontKey[]) out[k] = metricsFromFontkit(fontkit.create(fontBytes(plan[k].slug, plan[k].weight)) as never);
  return out;
}

export function bytesFor(plan: FontPlan): Record<FontKey, Uint8Array> {
  const out = {} as Record<FontKey, Uint8Array>;
  for (const k of Object.keys(plan) as FontKey[]) out[k] = fontBytes(plan[k].slug, plan[k].weight);
  return out;
}
