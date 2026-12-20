let counter = 0;
/** Short unique ids for clips, tracks and markers (unique within a page session and across reloads). */
export function newId(prefix = "id"): string {
  counter += 1;
  const rand = Math.floor(Math.random() * 36 ** 6).toString(36).padStart(6, "0");
  return `${prefix}_${Date.now().toString(36)}${counter.toString(36)}${rand}`;
}
