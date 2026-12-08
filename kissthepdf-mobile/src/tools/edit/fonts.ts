import fontkit from "@pdf-lib/fontkit";
import { loadBundledFont } from "../business/font-assets";
import type { Family } from "./model";
import type { Face } from "./text";

/**
 * The editor's three text faces, read from fonts bundled with the app (SIL
 * OFL; no network). Noto Sans also covers Greek, Cyrillic and ₹, and is the
 * fallback for letters the serif or mono face lacks.
 */
const PATHS: Record<Family, [string, string]> = {
  sans: ["/fonts/NotoSans-Regular.ttf", "/fonts/NotoSans-Bold.ttf"],
  serif: ["/fonts/library/source-serif-4/SourceSerif4-Regular.ttf", "/fonts/library/source-serif-4/SourceSerif4-Bold.ttf"],
  mono: ["/fonts/library/source-code-pro/SourceCodePro-Regular.ttf", "/fonts/library/source-code-pro/SourceCodePro-Bold.ttf"],
};

export const fontBytes = (family: Family, bold: boolean) => loadBundledFont(PATHS[family][bold ? 1 : 0]);

export type FaceSet = Record<`${Family}${"" | "b"}`, Face>;

let faces: Promise<FaceSet> | null = null;

/** All six faces as fontkit fonts (for measuring and the glyph preview). Loaded once. */
export function loadFaces(): Promise<FaceSet> {
  if (!faces) {
    faces = (async () => {
      const out = {} as FaceSet;
      for (const fam of ["sans", "serif", "mono"] as Family[]) {
        for (const bold of [false, true]) {
          out[`${fam}${bold ? "b" : ""}` as keyof FaceSet] = fontkit.create(await fontBytes(fam, bold)) as unknown as Face;
        }
      }
      return out;
    })();
    faces.catch(() => {
      faces = null;
    });
  }
  return faces;
}

export const faceKey = (family: Family, bold: boolean) => `${family}${bold ? "b" : ""}` as keyof FaceSet;
