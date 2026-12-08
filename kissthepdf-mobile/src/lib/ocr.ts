import { Platform } from "react-native";
import { UserError } from "./files";

/**
 * On-device text recognition through expo-text-extractor: Google ML Kit text
 * recognition on Android (through Google Play services) and Apple's Vision
 * framework on iOS. Images never leave the phone. The module only returns
 * recognised lines of text (no positions), so OCR here produces plain text,
 * not a searchable PDF layer.
 *
 * It's native code, so it's missing in Expo Go and in builds made before it
 * was added: callers get a clear message instead of a crash.
 */
type Extractor = { isSupported: boolean; extractTextFromImage: (uri: string) => Promise<string[]> };

let cached: Extractor | null | undefined;

function load(): Extractor | null {
  if (cached !== undefined) return cached;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const m = require("expo-text-extractor") as Extractor;
    cached = m && m.isSupported !== false ? m : null;
  } catch {
    cached = null;
  }
  return cached;
}

export function ocrAvailable(): boolean {
  return load() !== null;
}

export const OCR_ENGINE = Platform.OS === "ios" ? "Apple Vision" : "Google ML Kit";

export async function recognizeText(uri: string): Promise<string> {
  const m = load();
  if (!m) throw new UserError("Text recognition needs the full KissThePDF app build (it isn't available in Expo Go).");
  try {
    const blocks = await m.extractTextFromImage(uri);
    return blocks.map((b) => b.trim()).filter(Boolean).join("\n");
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    throw new UserError(
      Platform.OS === "android" && /download|model|play/i.test(msg)
        ? "The text-recognition model isn't ready yet. Google Play services downloads it the first time; connect to the internet once, wait a minute and try again."
        : `Text recognition failed: ${msg}`
    );
  }
}
