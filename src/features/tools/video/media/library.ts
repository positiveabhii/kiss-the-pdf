"use client";

/**
 * The site's sound library (original music beds and sound effects, CC0),
 * maintained by the Audio tools in src/features/tools/audio/library/ and
 * used here read-only. Sounds are same-origin MP3s fetched on demand.
 */

import { getSound, type LibrarySound } from "@/features/tools/audio/library/manifest";

export type { LibrarySound };
export { LICENSE_NOTE, LIBRARY_SOUNDS, SOUND_CATEGORIES, formatSoundDuration, getSound, searchSounds } from "@/features/tools/audio/library/manifest";

const files = new Map<string, Promise<File>>();

/** The sound as a File, ready to import like one of your own. */
export function librarySoundFile(sound: LibrarySound | string): Promise<File> {
  const s = typeof sound === "string" ? getSound(sound) : sound;
  if (!s) return Promise.reject(new Error("That sound isn't in the library."));
  let p = files.get(s.id);
  if (!p) {
    p = fetch(s.file).then(async (r) => {
      if (!r.ok) throw new Error(`Couldn't load “${s.name}” (HTTP ${r.status}).`);
      const name = `${s.name.replace(/[\\/:*?"<>|()]+/g, "").trim() || s.id}.mp3`;
      return new File([await r.blob()], name, { type: "audio/mpeg" });
    });
    files.set(s.id, p);
    p.catch(() => files.delete(s.id));
  }
  return p;
}
