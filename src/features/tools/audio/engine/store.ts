import { processInWorker } from "../worker/client";
import { bufferChannels, channelsToBuffer } from "./decode";
import { fxKey, type ChainReport } from "./fx-chain";
import { computePeaks, type Peaks } from "./peaks";
import type { ClipFx, SourceInfo } from "./types";

/**
 * The audio behind a project: decoded sources and their processed copies
 * (one per distinct effect setting), each with waveform peaks. Processed
 * copies are made in the DSP worker on demand and cached by effect key;
 * the original is never changed, so removing an effect is instant.
 */
export interface StoredAudio {
  buffer: AudioBuffer;
  peaks: Peaks;
}

export type ProcessState = { status: "ready"; audio: StoredAudio; report: ChainReport } | { status: "working"; step: string; promise: Promise<StoredAudio> } | { status: "error"; error: string };

type Listener = () => void;

export class AudioStore {
  private sources = new Map<string, { info: SourceInfo; audio: StoredAudio }>();
  private processed = new Map<string, ProcessState>();
  private listeners = new Set<Listener>();
  private controllers = new Map<string, AbortController>();
  version = 0;

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  addSource(info: SourceInfo, buffer: AudioBuffer): void {
    this.sources.set(info.id, { info, audio: { buffer, peaks: computePeaks(bufferChannels(buffer)) } });
    this.emit();
  }

  hasSource(id: string) {
    return this.sources.has(id);
  }

  source(id: string) {
    return this.sources.get(id);
  }

  sourceInfos(): SourceInfo[] {
    return [...this.sources.values()].map((s) => s.info);
  }

  removeSource(id: string) {
    this.sources.delete(id);
    for (const k of [...this.processed.keys()]) if (k.startsWith(`${id}|`)) this.processed.delete(k);
    this.emit();
  }

  /** Bytes of float audio held (sources + processed copies). */
  usedBytes(): number {
    let b = 0;
    const add = (a: StoredAudio) => (b += a.buffer.length * a.buffer.numberOfChannels * 4);
    for (const s of this.sources.values()) add(s.audio);
    for (const p of this.processed.values()) if (p.status === "ready") add(p.audio);
    return b;
  }

  processState(sourceId: string, fx: ClipFx): ProcessState | undefined {
    const key = fxKey(sourceId, fx);
    if (key === sourceId) return undefined;
    return this.processed.get(key);
  }

  /**
   * The audio to play for a clip: its processed copy when ready, else the
   * original (and `pending` true while processing runs).
   */
  playable(sourceId: string, fx: ClipFx): { audio: StoredAudio; pending: boolean } | undefined {
    const src = this.sources.get(sourceId);
    if (!src) return undefined;
    const key = fxKey(sourceId, fx);
    if (key === sourceId) return { audio: src.audio, pending: false };
    const p = this.processed.get(key);
    if (p?.status === "ready") return { audio: p.audio, pending: false };
    if (!p) void this.ensure(sourceId, fx).catch(() => {});
    return { audio: src.audio, pending: p?.status !== "error" };
  }

  /** Processes the source with `fx` (once per distinct setting) and resolves with the result. */
  ensure(sourceId: string, fx: ClipFx): Promise<StoredAudio> {
    const src = this.sources.get(sourceId);
    if (!src) return Promise.reject(new Error("The audio for this clip is no longer loaded."));
    const key = fxKey(sourceId, fx);
    if (key === sourceId) return Promise.resolve(src.audio);
    const cur = this.processed.get(key);
    if (cur?.status === "ready") return Promise.resolve(cur.audio);
    if (cur?.status === "working") return cur.promise;
    const ctl = new AbortController();
    this.controllers.set(key, ctl);
    const promise = processInWorker(bufferChannels(src.audio.buffer), src.audio.buffer.sampleRate, fx, {
      signal: ctl.signal,
      onStep: (step) => {
        const s = this.processed.get(key);
        if (s?.status === "working") {
          this.processed.set(key, { ...s, step });
          this.emit();
        }
      },
    }).then(
      ({ channels, report }) => {
        const audio = { buffer: channelsToBuffer(channels, src.audio.buffer.sampleRate), peaks: computePeaks(channels) };
        this.processed.set(key, { status: "ready", audio, report });
        this.controllers.delete(key);
        this.emit();
        return audio;
      },
      (err: Error) => {
        this.controllers.delete(key);
        if (err.name === "AbortError") this.processed.delete(key);
        else this.processed.set(key, { status: "error", error: err.message });
        this.emit();
        throw err;
      },
    );
    this.processed.set(key, { status: "working", step: "Starting", promise });
    this.emit();
    return promise;
  }

  /** Drops processed copies no clip uses any more (frees memory). */
  prune(liveKeys: Set<string>): void {
    let changed = false;
    for (const [k, v] of this.processed) {
      if (!liveKeys.has(k)) {
        if (v.status === "working") this.controllers.get(k)?.abort();
        this.processed.delete(k);
        changed = true;
      }
    }
    for (const id of [...this.sources.keys()]) void id;
    if (changed) this.emit();
  }

  isBusy(): boolean {
    for (const p of this.processed.values()) if (p.status === "working") return true;
    return false;
  }
}
