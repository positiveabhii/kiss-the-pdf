/* eslint-disable @typescript-eslint/no-require-imports */
import { Asset } from "expo-asset";
import { File } from "expo-file-system";
import { bundledFontPath } from "./font-paths";

/**
 * Loads PDF fonts from the app bundle (no network: Metro packs these files
 * into the app). The keys must match font-paths.ts; a test checks that.
 */
const FONT_MODULES: Record<string, number> = {
  "assets/fonts/NotoSans-Bold.ttf": require("../../../assets/fonts/NotoSans-Bold.ttf"),
  "assets/fonts/NotoSans-Regular.ttf": require("../../../assets/fonts/NotoSans-Regular.ttf"),
  "assets/fonts/pdf/dm-sans/DMSans-Bold.ttf": require("../../../assets/fonts/pdf/dm-sans/DMSans-Bold.ttf"),
  "assets/fonts/pdf/dm-sans/DMSans-Regular.ttf": require("../../../assets/fonts/pdf/dm-sans/DMSans-Regular.ttf"),
  "assets/fonts/pdf/eb-garamond/EBGaramond-Bold.ttf": require("../../../assets/fonts/pdf/eb-garamond/EBGaramond-Bold.ttf"),
  "assets/fonts/pdf/eb-garamond/EBGaramond-Regular.ttf": require("../../../assets/fonts/pdf/eb-garamond/EBGaramond-Regular.ttf"),
  "assets/fonts/pdf/figtree/Figtree-Bold.ttf": require("../../../assets/fonts/pdf/figtree/Figtree-Bold.ttf"),
  "assets/fonts/pdf/figtree/Figtree-Regular.ttf": require("../../../assets/fonts/pdf/figtree/Figtree-Regular.ttf"),
  "assets/fonts/pdf/ibm-plex-sans/IBMPlexSans-Bold.ttf": require("../../../assets/fonts/pdf/ibm-plex-sans/IBMPlexSans-Bold.ttf"),
  "assets/fonts/pdf/ibm-plex-sans/IBMPlexSans-Regular.ttf": require("../../../assets/fonts/pdf/ibm-plex-sans/IBMPlexSans-Regular.ttf"),
  "assets/fonts/pdf/inter/Inter-Regular.ttf": require("../../../assets/fonts/pdf/inter/Inter-Regular.ttf"),
  "assets/fonts/pdf/inter/Inter-SemiBold.ttf": require("../../../assets/fonts/pdf/inter/Inter-SemiBold.ttf"),
  "assets/fonts/pdf/lato/Lato-Bold.ttf": require("../../../assets/fonts/pdf/lato/Lato-Bold.ttf"),
  "assets/fonts/pdf/lato/Lato-Regular.ttf": require("../../../assets/fonts/pdf/lato/Lato-Regular.ttf"),
  "assets/fonts/pdf/libre-baskerville/LibreBaskerville-Bold.ttf": require("../../../assets/fonts/pdf/libre-baskerville/LibreBaskerville-Bold.ttf"),
  "assets/fonts/pdf/libre-baskerville/LibreBaskerville-Regular.ttf": require("../../../assets/fonts/pdf/libre-baskerville/LibreBaskerville-Regular.ttf"),
  "assets/fonts/pdf/manrope/Manrope-Bold.ttf": require("../../../assets/fonts/pdf/manrope/Manrope-Bold.ttf"),
  "assets/fonts/pdf/manrope/Manrope-Regular.ttf": require("../../../assets/fonts/pdf/manrope/Manrope-Regular.ttf"),
  "assets/fonts/pdf/montserrat/Montserrat-Bold.ttf": require("../../../assets/fonts/pdf/montserrat/Montserrat-Bold.ttf"),
  "assets/fonts/pdf/montserrat/Montserrat-Regular.ttf": require("../../../assets/fonts/pdf/montserrat/Montserrat-Regular.ttf"),
  "assets/fonts/pdf/nunito/Nunito-Bold.ttf": require("../../../assets/fonts/pdf/nunito/Nunito-Bold.ttf"),
  "assets/fonts/pdf/nunito/Nunito-Regular.ttf": require("../../../assets/fonts/pdf/nunito/Nunito-Regular.ttf"),
  "assets/fonts/pdf/nunito-sans/NunitoSans-Bold.ttf": require("../../../assets/fonts/pdf/nunito-sans/NunitoSans-Bold.ttf"),
  "assets/fonts/pdf/nunito-sans/NunitoSans-Regular.ttf": require("../../../assets/fonts/pdf/nunito-sans/NunitoSans-Regular.ttf"),
  "assets/fonts/pdf/open-sans/OpenSans-Bold.ttf": require("../../../assets/fonts/pdf/open-sans/OpenSans-Bold.ttf"),
  "assets/fonts/pdf/open-sans/OpenSans-Regular.ttf": require("../../../assets/fonts/pdf/open-sans/OpenSans-Regular.ttf"),
  "assets/fonts/pdf/playfair-display/PlayfairDisplay-Bold.ttf": require("../../../assets/fonts/pdf/playfair-display/PlayfairDisplay-Bold.ttf"),
  "assets/fonts/pdf/playfair-display/PlayfairDisplay-Regular.ttf": require("../../../assets/fonts/pdf/playfair-display/PlayfairDisplay-Regular.ttf"),
  "assets/fonts/pdf/poppins/Poppins-Regular.ttf": require("../../../assets/fonts/pdf/poppins/Poppins-Regular.ttf"),
  "assets/fonts/pdf/poppins/Poppins-SemiBold.ttf": require("../../../assets/fonts/pdf/poppins/Poppins-SemiBold.ttf"),
  "assets/fonts/pdf/pt-serif/PTSerif-Bold.ttf": require("../../../assets/fonts/pdf/pt-serif/PTSerif-Bold.ttf"),
  "assets/fonts/pdf/pt-serif/PTSerif-Regular.ttf": require("../../../assets/fonts/pdf/pt-serif/PTSerif-Regular.ttf"),
  "assets/fonts/pdf/raleway/Raleway-Bold.ttf": require("../../../assets/fonts/pdf/raleway/Raleway-Bold.ttf"),
  "assets/fonts/pdf/raleway/Raleway-Regular.ttf": require("../../../assets/fonts/pdf/raleway/Raleway-Regular.ttf"),
  "assets/fonts/pdf/roboto/Roboto-Bold.ttf": require("../../../assets/fonts/pdf/roboto/Roboto-Bold.ttf"),
  "assets/fonts/pdf/roboto/Roboto-Regular.ttf": require("../../../assets/fonts/pdf/roboto/Roboto-Regular.ttf"),
  "assets/fonts/pdf/source-code-pro/SourceCodePro-Bold.ttf": require("../../../assets/fonts/pdf/source-code-pro/SourceCodePro-Bold.ttf"),
  "assets/fonts/pdf/source-code-pro/SourceCodePro-Regular.ttf": require("../../../assets/fonts/pdf/source-code-pro/SourceCodePro-Regular.ttf"),
  "assets/fonts/pdf/source-sans-3/SourceSans3-Bold.ttf": require("../../../assets/fonts/pdf/source-sans-3/SourceSans3-Bold.ttf"),
  "assets/fonts/pdf/source-sans-3/SourceSans3-Regular.ttf": require("../../../assets/fonts/pdf/source-sans-3/SourceSans3-Regular.ttf"),
  "assets/fonts/pdf/source-serif-4/SourceSerif4-Bold.ttf": require("../../../assets/fonts/pdf/source-serif-4/SourceSerif4-Bold.ttf"),
  "assets/fonts/pdf/source-serif-4/SourceSerif4-Regular.ttf": require("../../../assets/fonts/pdf/source-serif-4/SourceSerif4-Regular.ttf"),
  "assets/fonts/pdf/spectral/Spectral-Bold.ttf": require("../../../assets/fonts/pdf/spectral/Spectral-Bold.ttf"),
  "assets/fonts/pdf/spectral/Spectral-Regular.ttf": require("../../../assets/fonts/pdf/spectral/Spectral-Regular.ttf"),
  "assets/fonts/pdf/work-sans/WorkSans-Bold.ttf": require("../../../assets/fonts/pdf/work-sans/WorkSans-Bold.ttf"),
  "assets/fonts/pdf/work-sans/WorkSans-Regular.ttf": require("../../../assets/fonts/pdf/work-sans/WorkSans-Regular.ttf"),
};

const cache = new Map<string, Promise<Uint8Array>>();

/** FontLoader for the copied renderers: website font path → bytes of the bundled file. */
export function loadBundledFont(webPath: string): Promise<Uint8Array> {
  const local = bundledFontPath(webPath);
  const mod = local ? FONT_MODULES[local] : undefined;
  if (!local || mod === undefined) return Promise.reject(new Error(`The font ${webPath.split("/").pop()} isn't included in the app.`));
  let p = cache.get(local);
  if (!p) {
    p = (async () => {
      const asset = Asset.fromModule(mod);
      await asset.downloadAsync();
      if (!asset.localUri) throw new Error("Couldn't open a font bundled with the app.");
      return new File(asset.localUri).bytes();
    })();
    p.catch(() => cache.delete(local));
    cache.set(local, p);
  }
  return p;
}

export const BUNDLED_FONT_FILES = Object.keys(FONT_MODULES);
