/**
 * Mediabunny (MPL-2.0, https://mediabunny.dev) reads and writes MP4, MOV,
 * WebM and MKV and drives the browser's WebCodecs encoders and decoders. It is
 * loaded on first use, so opening a video tool page doesn't download it.
 */
export type Mb = typeof import("mediabunny");

let mod: Promise<Mb> | null = null;

export function mediabunny(): Promise<Mb> {
  if (!mod) mod = import("mediabunny").catch((e) => {
    mod = null;
    throw e;
  });
  return mod;
}
