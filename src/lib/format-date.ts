/** "4 December 2026" (en-GB, UTC so the build machine's timezone can't shift it). Safe for client bundles. */
export function formatDate(iso: string, tag: string = "en-GB"): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(tag === "en" ? "en-GB" : tag, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
