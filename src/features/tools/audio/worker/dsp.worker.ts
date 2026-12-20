/// <reference lib="webworker" />
import { detectSilences, measureLoudness } from "../dsp";
import { processChain } from "../engine/fx-chain";
import type { WorkerRequest, WorkerResponse } from "./protocol";

/** Heavy audio DSP off the main thread. One job at a time; cancel flips the job's flag between steps. */
const cancelled = new Set<number>();
const post = (m: WorkerResponse, transfer: Transferable[] = []) => (self as DedicatedWorkerGlobalScope).postMessage(m, transfer);

self.onmessage = (e: MessageEvent<WorkerRequest>) => {
  const req = e.data;
  if (req.op === "cancel") {
    cancelled.add(req.target);
    return;
  }
  const signal = { get aborted() { return cancelled.has(req.id); } };
  try {
    if (req.op === "process") {
      const { channels, report } = processChain(req.channels, req.sampleRate, req.fx, (_label, step) => post({ id: req.id, progress: _label, step }), signal);
      post({ id: req.id, ok: true, op: "process", channels, report }, channels.map((c) => c.buffer));
    } else if (req.op === "loudness") {
      post({ id: req.id, ok: true, op: "loudness", result: measureLoudness(req.channels, req.sampleRate, undefined, signal) });
    } else if (req.op === "silences") {
      post({ id: req.id, ok: true, op: "silences", ranges: detectSilences(req.channels, req.sampleRate, { thresholdDb: req.thresholdDb, minSilenceSec: req.minSilenceSec, paddingSec: req.paddingSec }, signal) });
    }
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    post({ id: req.id, ok: false, error: isAbort ? "Cancelled" : err instanceof Error ? err.message : String(err), cancelled: isAbort });
  } finally {
    cancelled.delete(req.id);
  }
};
