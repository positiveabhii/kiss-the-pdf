import type { LoudnessResult } from "../dsp";
import type { SampleRange } from "../dsp/silence";
import type { ChainReport } from "../engine/fx-chain";
import type { ClipFx } from "../engine/types";
import type { WorkerRequest, WorkerResponse } from "./protocol";

/**
 * Promise wrapper around the DSP worker. Channel data is copied before it is
 * transferred, so the caller's AudioBuffer stays usable for playback.
 */
type Pending = { resolve: (r: Extract<WorkerResponse, { ok: true }>) => void; reject: (e: Error) => void; onStep?: (label: string, step: number) => void };

let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, Pending>();

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL("./dsp.worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
    const m = e.data;
    const p = pending.get(m.id);
    if (!p) return;
    if ("progress" in m) {
      p.onStep?.(m.progress, m.step);
      return;
    }
    pending.delete(m.id);
    if ("ok" in m && m.ok) p.resolve(m);
    else if ("error" in m) {
      const err = new Error(m.error);
      if (m.cancelled) err.name = "AbortError";
      p.reject(err);
    }
  };
  worker.onerror = (e) => {
    for (const p of pending.values()) p.reject(new Error(e.message || "The audio worker stopped. Try again with a shorter file."));
    pending.clear();
    worker?.terminate();
    worker = null;
  };
  return worker;
}

type NoId<T> = T extends unknown ? Omit<T, "id"> : never;
type Done = Extract<WorkerResponse, { ok: true }>;

function call(req: NoId<WorkerRequest>, transfer: Transferable[], signal?: AbortSignal, onStep?: Pending["onStep"]): Promise<Done> {
  const id = ++seq;
  const w = getWorker();
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      const e = new Error("Cancelled");
      e.name = "AbortError";
      return reject(e);
    }
    pending.set(id, { resolve, reject, onStep });
    signal?.addEventListener("abort", () => w.postMessage({ id: 0, op: "cancel", target: id } satisfies WorkerRequest), { once: true });
    w.postMessage({ ...req, id } as WorkerRequest, transfer);
  });
}

const copy = (chs: Float32Array[]) => chs.map((c) => new Float32Array(c));

export async function processInWorker(channels: Float32Array[], sampleRate: number, fx: ClipFx, opts: { signal?: AbortSignal; onStep?: (label: string, step: number) => void } = {}): Promise<{ channels: Float32Array[]; report: ChainReport }> {
  const data = copy(channels);
  const r = await call({ op: "process", channels: data, sampleRate, fx }, data.map((c) => c.buffer), opts.signal, opts.onStep);
  if (r.op !== "process") throw new Error("Unexpected worker reply");
  return { channels: r.channels, report: r.report };
}

export async function loudnessInWorker(channels: Float32Array[], sampleRate: number, signal?: AbortSignal): Promise<LoudnessResult> {
  const data = copy(channels);
  const r = await call({ op: "loudness", channels: data, sampleRate }, data.map((c) => c.buffer), signal);
  if (r.op !== "loudness") throw new Error("Unexpected worker reply");
  return r.result;
}

export async function silencesInWorker(channels: Float32Array[], sampleRate: number, o: { thresholdDb: number; minSilenceSec: number; paddingSec: number }, signal?: AbortSignal): Promise<SampleRange[]> {
  const data = copy(channels);
  const r = await call({ op: "silences", channels: data, sampleRate, ...o }, data.map((c) => c.buffer), signal);
  if (r.op !== "silences") throw new Error("Unexpected worker reply");
  return r.ranges;
}
