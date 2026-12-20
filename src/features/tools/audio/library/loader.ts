import { getSound, type LibrarySound } from "./manifest";

/**
 * Fetches and decodes library sounds on demand (same-origin MP3s, nothing is preloaded).
 * Decoded buffers are cached per sound and AudioContext, so previewing a sound and then
 * adding it decodes it only once.
 */
const cache = new WeakMap<BaseAudioContext, Map<string, Promise<AudioBuffer>>>();

export function loadSoundBuffer(sound: LibrarySound, ctx: BaseAudioContext): Promise<AudioBuffer> {
  let perCtx = cache.get(ctx);
  if (!perCtx) {
    perCtx = new Map();
    cache.set(ctx, perCtx);
  }
  const hit = perCtx.get(sound.id);
  if (hit) return hit;
  const p = fetch(sound.file)
    .then((r) => {
      if (!r.ok) throw new Error(`Could not load “${sound.name}” (HTTP ${r.status}).`);
      return r.arrayBuffer();
    })
    .then((bytes) => ctx.decodeAudioData(bytes));
  perCtx.set(sound.id, p);
  p.catch(() => perCtx.delete(sound.id));
  return p;
}

/** Loads a sound by id, e.g. for /audio-editor?sound=<id>. Resolves to null for an unknown id. */
export async function loadLibrarySound(id: string, ctx: BaseAudioContext): Promise<{ sound: LibrarySound; buffer: AudioBuffer } | null> {
  const sound = getSound(id);
  if (!sound) return null;
  return { sound, buffer: await loadSoundBuffer(sound, ctx) };
}
