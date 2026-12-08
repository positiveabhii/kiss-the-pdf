import fontkit from "@pdf-lib/fontkit";
import { fontUrl, metricsFromFontkit, type FaceMetrics, type FontKey, type FontPlan } from "@web/features/tools/resume/fonts";
import { loadBundledFont } from "./font-assets";

/**
 * The phone version of the website's resume/font-load.ts: the same font
 * bytes give the layout its metrics (fontkit) and the PDF its embedded font,
 * read from the app bundle instead of fetched.
 */

export type LoadedFonts = { faces: Record<FontKey, FaceMetrics>; bytes: Record<FontKey, Uint8Array> };

const metrics = new Map<string, FaceMetrics>();

export async function loadResumeFonts(plan: FontPlan): Promise<LoadedFonts> {
  const faces = {} as Record<FontKey, FaceMetrics>;
  const bytes = {} as Record<FontKey, Uint8Array>;
  await Promise.all(
    (Object.keys(plan) as FontKey[]).map(async (k) => {
      const url = fontUrl(plan[k].slug, plan[k].weight);
      const b = await loadBundledFont(url);
      bytes[k] = b;
      let m = metrics.get(url);
      if (!m) {
        m = metricsFromFontkit(fontkit.create(b) as never);
        metrics.set(url, m);
      }
      faces[k] = m;
    })
  );
  return { faces, bytes };
}
