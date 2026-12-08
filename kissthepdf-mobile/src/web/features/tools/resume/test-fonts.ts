// @mobile-adapted from kissthepdf-web/src/features/tools/resume/test-fonts.ts: reads the fonts bundled in the app's assets/ instead of the website's public/.
/** Test helper (Node only): loads the bundled font files for layout and PDF tests. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { bundledFontPath } from "@/tools/business/font-paths";
import { fontUrl, metricsFromFontkit, type FaceMetrics, type FontKey, type FontPlan } from "./fonts";

const cache = new Map<string, Uint8Array>();

export function fontBytes(slug: string, weight: "regular" | "bold"): Uint8Array {
  const url = fontUrl(slug, weight);
  const local = bundledFontPath(url);
  if (!local) throw new Error(`Font not bundled in the app: ${url}`);
  let b = cache.get(local);
  if (!b) {
    b = new Uint8Array(readFileSync(join(process.cwd(), local)));
    cache.set(local, b);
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
