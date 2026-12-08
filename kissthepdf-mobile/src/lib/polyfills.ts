import { getRandomValues } from "expo-crypto";
// TextDecoder (UTF-8) and Intl.RelativeTimeFormat stand-ins, installed only when missing.
import "@/tools/dev/text-decoder";
import "@/tools/dev/intl-shims";

/**
 * pdf-lib's encrypt() and the password / ID generators need
 * crypto.getRandomValues. Hermes doesn't always provide it, so wire in
 * expo-crypto's (backed by the OS secure random source).
 */
const g = globalThis as unknown as { crypto?: { getRandomValues?: unknown } };
if (!g.crypto) g.crypto = {};
if (typeof g.crypto.getRandomValues !== "function") {
  g.crypto.getRandomValues = getRandomValues;
}
