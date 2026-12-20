import { GENERATED_SOUNDS } from "./sounds.generated";

/**
 * The KissThePDF sound library: original sound effects and music beds, synthesised in code by
 * scripts/audio-library/generate.mjs (no samples or recordings) and released under CC0 1.0.
 * The list itself lives in sounds.generated.ts, written by that script, so ids, durations and
 * byte sizes always match the files in public/audio/library/.
 */

export type SoundKind = "sfx" | "music";

export type SoundCategory =
  | "ui"
  | "transitions"
  | "cartoon"
  | "tech"
  | "game"
  | "ambience"
  | "chill"
  | "upbeat"
  | "cinematic"
  | "electronic"
  | "stingers";

export type LibrarySound = {
  id: string;
  name: string;
  category: SoundCategory;
  tags: string[];
  kind: SoundKind;
  /** Length of the file in seconds. */
  durationSec: number;
  bpm?: number;
  key?: string;
  /** True when the file loops seamlessly (music beds and ambience). */
  loop: boolean;
  /** Same-origin URL of the MP3, e.g. "/audio/library/sfx/coin.mp3". */
  file: string;
  bytes: number;
  license: "CC0-1.0";
  origin: "original";
};

export const SOUND_CATEGORIES: readonly { id: SoundCategory; label: string; kind: SoundKind }[] = [
  { id: "ui", label: "UI & notifications", kind: "sfx" },
  { id: "transitions", label: "Transitions & impacts", kind: "sfx" },
  { id: "cartoon", label: "Cartoon", kind: "sfx" },
  { id: "tech", label: "Tech", kind: "sfx" },
  { id: "game", label: "Game", kind: "sfx" },
  { id: "ambience", label: "Ambience loops", kind: "sfx" },
  { id: "chill", label: "Lo-fi & chill", kind: "music" },
  { id: "upbeat", label: "Upbeat", kind: "music" },
  { id: "cinematic", label: "Cinematic & ambient", kind: "music" },
  { id: "electronic", label: "Electronic", kind: "music" },
  { id: "stingers", label: "Intros & stingers", kind: "music" },
];

export const SOUND_KIND_LABELS: Record<SoundKind, string> = { sfx: "Sound effects", music: "Music" };

/** Shown next to every sound. */
export const LICENSE_NOTE = "Original · free for any use (CC0)";

/** dataTransfer type set when a sound row is dragged; its value is the sound id. */
export const SOUND_DRAG_TYPE = "application/x-kp-sound";

export const LIBRARY_SOUNDS: readonly LibrarySound[] = GENERATED_SOUNDS;

const BY_ID = new Map(LIBRARY_SOUNDS.map((s) => [s.id, s]));

export function getSound(id: string): LibrarySound | undefined {
  return BY_ID.get(id);
}

export function categoryLabel(id: SoundCategory): string {
  return SOUND_CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9#]+/g, " ")
    .trim();

/** Score of one query token against a sound; 0 = no match. */
function tokenScore(token: string, words: string[], tags: string[], hay: string): number {
  const stem = token.length > 3 && token.endsWith("s") ? token.slice(0, -1) : token;
  if (tags.includes(token) || tags.includes(stem)) return 6;
  if (words.includes(token) || words.includes(stem)) return 5;
  if (tags.some((t) => t.startsWith(stem))) return 4;
  if (words.some((w) => w.startsWith(stem))) return 3;
  if (hay.includes(stem)) return 1;
  return 0;
}

/**
 * Finds sounds whose name, tags, category, key or id match every word of `query`
 * (prefixes count, a trailing plural "s" is ignored). Best matches first; an empty
 * query returns the filtered list in library order.
 */
export function searchSounds(query: string, { category, kind }: { category?: SoundCategory | "all"; kind?: SoundKind } = {}): LibrarySound[] {
  const pool = LIBRARY_SOUNDS.filter((s) => (!kind || s.kind === kind) && (!category || category === "all" || s.category === category));
  const tokens = norm(query).split(" ").filter(Boolean);
  if (!tokens.length) return [...pool];
  const scored: { s: LibrarySound; score: number; i: number }[] = [];
  pool.forEach((s, i) => {
    const tags = s.tags.map(norm);
    const words = norm(`${s.name} ${s.id} ${categoryLabel(s.category)} ${s.key ?? ""} ${s.loop ? "loop" : ""} ${s.kind === "sfx" ? "sound effect sfx" : "music"}`).split(" ");
    const hay = `${words.join(" ")} ${tags.join(" ")}`;
    let score = 0;
    for (const t of tokens) {
      const v = tokenScore(t, words, tags, hay);
      if (!v) return;
      score += v;
    }
    scored.push({ s, score, i });
  });
  return scored.sort((a, b) => b.score - a.score || a.i - b.i).map((x) => x.s);
}

/** "0:04", "1:05", or "0.3 s" / "0.04 s" for very short sounds. */
export function formatSoundDuration(sec: number): string {
  if (sec < 0.1) return `${sec.toFixed(2)} s`;
  if (sec < 1) return `${sec.toFixed(1)} s`;
  const r = Math.round(sec);
  return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}`;
}
