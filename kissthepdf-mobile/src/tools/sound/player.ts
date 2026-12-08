import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";
import { Directory, File, Paths } from "expo-file-system";
import { encodeWav, SAMPLE_RATE } from "./synth";

/*
 * Plays generated sound on the phone. React Native has no Web Audio, so the
 * sound is rendered to PCM (synth.ts), written as a WAV into the app's cache
 * and played (usually looped) with expo-audio.
 */

let serial = 0;

function soundDir(): Directory {
  const d = new Directory(Paths.cache, "sound");
  if (!d.exists) d.create({ intermediates: true, idempotent: true });
  return d;
}

/**
 * Writes channels as a WAV file in the cache and returns its URI. Each call
 * gets a new file name (so the native player never reuses a cached copy), and
 * the previous file with the same tag is deleted.
 */
const lastFile = new Map<string, File>();
export function writeWav(tag: string, channels: Float32Array[], sampleRate = SAMPLE_RATE): string {
  const old = lastFile.get(tag);
  serial += 1;
  const f = new File(soundDir(), `${tag}-${Date.now()}-${serial}.wav`);
  f.create({ overwrite: true });
  f.writeSync(encodeWav(channels, sampleRate));
  lastFile.set(tag, f);
  if (old) {
    try {
      if (old.exists) old.delete();
    } catch {
      /* still open in a player; cleared with the cache */
    }
  }
  return f.uri;
}

/** Deletes every generated sound file (they are only needed while playing). */
export function clearSounds() {
  try {
    const d = new Directory(Paths.cache, "sound");
    if (d.exists) d.delete();
  } catch {
    /* a file is still in use */
  }
  lastFile.clear();
}

/** Audio session for the sound tools: plays with the ring/silent switch on, mixes with other apps. */
export async function soundMode(background: boolean) {
  await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: background ? "doNotMix" : "mixWithOthers", shouldPlayInBackground: background }).catch(() => {});
}

/**
 * One looping (or one-shot) player. `play` replaces whatever is playing.
 * Call `dispose` when the screen closes: expo-audio players made with
 * createAudioPlayer must be removed by hand.
 */
export class SoundPlayer {
  private player: AudioPlayer | null = null;
  private fade: ReturnType<typeof setInterval> | null = null;
  private target = 1;

  constructor(private tag: string) {}

  get current(): AudioPlayer | null {
    return this.player;
  }

  /** Seconds into the current file (0 when nothing plays). */
  get time(): number {
    return this.player?.currentTime ?? 0;
  }

  get playing(): boolean {
    return !!this.player?.playing;
  }

  play(channels: Float32Array[], opts: { loop: boolean; volume: number; fadeInMs?: number; startAt?: number }) {
    const uri = writeWav(this.tag, channels);
    this.clearFade();
    this.target = opts.volume;
    let p = this.player;
    if (p) {
      p.pause();
      p.replace({ uri });
    } else {
      p = createAudioPlayer({ uri }, { updateInterval: 100 });
      this.player = p;
    }
    p.loop = opts.loop;
    p.volume = opts.fadeInMs ? 0 : opts.volume;
    if (opts.startAt) p.seekTo(opts.startAt).catch(() => {});
    p.play();
    if (opts.fadeInMs) this.rampTo(opts.volume, opts.fadeInMs);
  }

  /** Live volume change (0–1). */
  setVolume(v: number) {
    this.target = v;
    if (!this.fade && this.player) this.player.volume = v;
  }

  /** Fades to `to` over `ms`, then calls `done`. */
  rampTo(to: number, ms: number, done?: () => void) {
    this.clearFade();
    const p = this.player;
    if (!p) return done?.();
    const from = p.volume;
    const start = Date.now();
    this.fade = setInterval(() => {
      const k = Math.min(1, (Date.now() - start) / Math.max(1, ms));
      if (this.player !== p) return this.clearFade();
      p.volume = from + (to - from) * k;
      if (k >= 1) {
        this.clearFade();
        done?.();
      }
    }, 40);
  }

  /** Stops, after a short fade so it doesn't click. */
  stop(fadeMs = 120) {
    const p = this.player;
    if (!p) return;
    if (fadeMs <= 0) {
      this.clearFade();
      p.pause();
      return;
    }
    this.rampTo(0, fadeMs, () => {
      p.pause();
      p.volume = this.target;
    });
  }

  dispose() {
    this.clearFade();
    const p = this.player;
    this.player = null;
    if (p) {
      try {
        p.setActiveForLockScreen(false);
      } catch {
        /* lock screen was never on */
      }
      try {
        p.pause();
        p.remove();
      } catch {
        /* already released */
      }
    }
  }

  private clearFade() {
    if (this.fade) clearInterval(this.fade);
    this.fade = null;
  }
}
