// Copied from kissthepdf-web/src/features/pdf/utils/format-file-size.ts by scripts/sync-from-web.mjs (source sha256 31ce0c4e0954).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, i);
  return i === 0 ? `${bytes} B` : `${value.toFixed(i === 1 ? 0 : 1)} ${units[i]}`;
}

export function formatReductionPercent(original: number, compressed: number): number {
  if (original === 0) return 0;
  return Math.round(((original - compressed) / original) * 100);
}
