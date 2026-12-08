/**
 * Runs before the router for every URL the OS hands to the app. Shared files
 * (share sheet) arrive as an "expo-sharing" URL; "Open in KissThePDF" from
 * Files / Mail / Android viewers arrives as a file:// or content:// URL.
 * Both go to the /incoming screen. Never throws.
 */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  try {
    if (/^(file|content):\/\//i.test(path)) return `/incoming?uri=${encodeURIComponent(path)}`;
    const url = new URL(path, "kissthepdf://app");
    if (url.hostname === "expo-sharing") return "/incoming?share=1";
    return path;
  } catch {
    return "/";
  }
}
