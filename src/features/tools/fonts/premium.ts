import { PREMIUM_FONTS } from "./premium-data";
import type { PremiumFont, PremiumMatch } from "./types";
import { msg } from "@/i18n/msg";

export { PREMIUM_FONTS };

export const PREMIUM_BY_ID = new Map(PREMIUM_FONTS.map((p) => [p.id, p]));

export const MATCH_LABELS: Record<PremiumMatch, string> = {
  "very-close": msg("Very close"),
  close: msg("Close"),
  "similar-feel": msg("Similar feel"),
};

export const MATCH_TONES: Record<PremiumMatch, string> = {
  "very-close": "bg-mint",
  close: "bg-butter",
  "similar-feel": "bg-sky-soft",
};

/** Paid typefaces for which `slug` is listed as a free alternative, closest first. */
export function premiumLookalikes(slug: string): { premium: PremiumFont; match: PremiumMatch }[] {
  const order: PremiumMatch[] = ["very-close", "close", "similar-feel"];
  return PREMIUM_FONTS.flatMap((p) => p.alternatives.filter((a) => a.slug === slug).map((a) => ({ premium: p, match: a.match }))).sort(
    (a, b) => order.indexOf(a.match) - order.indexOf(b.match)
  );
}
