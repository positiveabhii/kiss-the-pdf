import fontkit from "@pdf-lib/fontkit";
import { Asset } from "expo-asset";
import { File } from "expo-file-system";
import * as Font from "expo-font";
import { useEffect, useMemo, useState } from "react";
import { metricsFromFontkit, type FaceMetrics } from "@web/features/tools/resume/fonts";
import { facesForKeys, makeResolver, type Face } from "./font-map";
import type { FontResolver } from "./svg-canvas";

/**
 * Loads the bundled fonts the Social templates draw with: each face is
 * registered with expo-font under its id (so react-native-svg can draw it) and
 * parsed with fontkit (so text is measured with the same file). Everything
 * comes from the app bundle; nothing is downloaded.
 */

const MODULES: Record<string, number> = {
  "assets/fonts/pdf/roboto/Roboto-Regular.ttf": require("../../../assets/fonts/pdf/roboto/Roboto-Regular.ttf"),
  "assets/fonts/pdf/roboto/Roboto-Bold.ttf": require("../../../assets/fonts/pdf/roboto/Roboto-Bold.ttf"),
  "assets/fonts/pdf/inter/Inter-Regular.ttf": require("../../../assets/fonts/pdf/inter/Inter-Regular.ttf"),
  "assets/fonts/pdf/inter/Inter-SemiBold.ttf": require("../../../assets/fonts/pdf/inter/Inter-SemiBold.ttf"),
  "assets/fonts/pdf/montserrat/Montserrat-Regular.ttf": require("../../../assets/fonts/pdf/montserrat/Montserrat-Regular.ttf"),
  "assets/fonts/pdf/montserrat/Montserrat-Bold.ttf": require("../../../assets/fonts/pdf/montserrat/Montserrat-Bold.ttf"),
  "assets/fonts/pdf/dm-sans/DMSans-Regular.ttf": require("../../../assets/fonts/pdf/dm-sans/DMSans-Regular.ttf"),
  "assets/fonts/pdf/dm-sans/DMSans-Bold.ttf": require("../../../assets/fonts/pdf/dm-sans/DMSans-Bold.ttf"),
  "assets/fonts/pdf/figtree/Figtree-Regular.ttf": require("../../../assets/fonts/pdf/figtree/Figtree-Regular.ttf"),
  "assets/fonts/pdf/figtree/Figtree-Bold.ttf": require("../../../assets/fonts/pdf/figtree/Figtree-Bold.ttf"),
  "assets/fonts/pdf/work-sans/WorkSans-Regular.ttf": require("../../../assets/fonts/pdf/work-sans/WorkSans-Regular.ttf"),
  "assets/fonts/pdf/work-sans/WorkSans-Bold.ttf": require("../../../assets/fonts/pdf/work-sans/WorkSans-Bold.ttf"),
  "assets/fonts/pdf/manrope/Manrope-Regular.ttf": require("../../../assets/fonts/pdf/manrope/Manrope-Regular.ttf"),
  "assets/fonts/pdf/manrope/Manrope-Bold.ttf": require("../../../assets/fonts/pdf/manrope/Manrope-Bold.ttf"),
  "assets/fonts/pdf/nunito/Nunito-Regular.ttf": require("../../../assets/fonts/pdf/nunito/Nunito-Regular.ttf"),
  "assets/fonts/pdf/nunito/Nunito-Bold.ttf": require("../../../assets/fonts/pdf/nunito/Nunito-Bold.ttf"),
  "assets/fonts/pdf/raleway/Raleway-Regular.ttf": require("../../../assets/fonts/pdf/raleway/Raleway-Regular.ttf"),
  "assets/fonts/pdf/raleway/Raleway-Bold.ttf": require("../../../assets/fonts/pdf/raleway/Raleway-Bold.ttf"),
  "assets/fonts/pdf/poppins/Poppins-Regular.ttf": require("../../../assets/fonts/pdf/poppins/Poppins-Regular.ttf"),
  "assets/fonts/pdf/poppins/Poppins-SemiBold.ttf": require("../../../assets/fonts/pdf/poppins/Poppins-SemiBold.ttf"),
  "assets/fonts/pdf/playfair-display/PlayfairDisplay-Regular.ttf": require("../../../assets/fonts/pdf/playfair-display/PlayfairDisplay-Regular.ttf"),
  "assets/fonts/pdf/playfair-display/PlayfairDisplay-Bold.ttf": require("../../../assets/fonts/pdf/playfair-display/PlayfairDisplay-Bold.ttf"),
  "assets/fonts/pdf/pt-serif/PTSerif-Regular.ttf": require("../../../assets/fonts/pdf/pt-serif/PTSerif-Regular.ttf"),
  "assets/fonts/pdf/pt-serif/PTSerif-Bold.ttf": require("../../../assets/fonts/pdf/pt-serif/PTSerif-Bold.ttf"),
  "assets/fonts/pdf/source-serif-4/SourceSerif4-Regular.ttf": require("../../../assets/fonts/pdf/source-serif-4/SourceSerif4-Regular.ttf"),
  "assets/fonts/pdf/source-serif-4/SourceSerif4-Bold.ttf": require("../../../assets/fonts/pdf/source-serif-4/SourceSerif4-Bold.ttf"),
  "assets/fonts/pdf/source-code-pro/SourceCodePro-Regular.ttf": require("../../../assets/fonts/pdf/source-code-pro/SourceCodePro-Regular.ttf"),
  "assets/fonts/pdf/source-code-pro/SourceCodePro-Bold.ttf": require("../../../assets/fonts/pdf/source-code-pro/SourceCodePro-Bold.ttf"),
  "assets/fonts/BricolageGrotesque-Bold.ttf": require("../../../assets/fonts/BricolageGrotesque-Bold.ttf"),
  "assets/fonts/BricolageGrotesque-ExtraBold.ttf": require("../../../assets/fonts/BricolageGrotesque-ExtraBold.ttf"),
};

const metrics = new Map<string, FaceMetrics>();
const loading = new Map<string, Promise<void>>();

async function loadFace(face: Face): Promise<void> {
  const mod = MODULES[face.file];
  if (mod === undefined) throw new Error(`Font ${face.file} isn't bundled.`);
  await Font.loadAsync({ [face.id]: mod });
  const asset = Asset.fromModule(mod);
  await asset.downloadAsync();
  if (!asset.localUri) throw new Error("Couldn't open a font bundled with the app.");
  const bytes = await new File(asset.localUri).bytes();
  metrics.set(face.id, metricsFromFontkit(fontkit.create(bytes) as never));
}

export function ensureFaces(faces: Face[]): Promise<void> {
  return Promise.all(
    faces.map((face) => {
      if (metrics.has(face.id)) return Promise.resolve();
      let p = loading.get(face.id);
      if (!p) {
        p = loadFace(face).catch((e) => {
          loading.delete(face.id);
          throw e;
        });
        loading.set(face.id, p);
      }
      return p;
    })
  ).then(() => undefined);
}

/** A resolver using whatever is loaded now (unloaded faces are estimated). */
export function currentResolver(): FontResolver {
  return makeResolver((face) => metrics.get(face.id) ?? null);
}

/**
 * Loads the faces for these template font keys. Returns a resolver that
 * changes identity once they're ready (so previews redraw with real metrics),
 * and whether loading is done.
 */
export function useTemplateFonts(keys: string[]): { resolver: FontResolver; ready: boolean } {
  const sig = [...new Set(keys)].sort().join("|");
  const [done, setDone] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    ensureFaces(facesForKeys(sig.split("|").filter(Boolean)))
      .catch(() => undefined)
      .then(() => alive && setDone(sig));
    return () => {
      alive = false;
    };
  }, [sig]);
  const ready = done === sig;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a fresh resolver once the faces are loaded
  const resolver = useMemo(() => currentResolver(), [ready, sig]);
  return { resolver, ready };
}
