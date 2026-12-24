"use client";

import type { Algorithm } from "./checksum";
import type { HashRequest, HashResponse } from "./checksum.worker";
import { msg } from "@/i18n/msg";

type Job = { resolve: (d: Partial<Record<Algorithm, string>>) => void; reject: (e: Error) => void; onProgress?: (done: number, total: number) => void };

/**
 * A hashing worker you can cancel: `cancel()` terminates it (instantly, even
 * mid-file) and the next `hash()` starts a fresh one. Falls back to hashing
 * on the main thread, chunk by chunk, where workers aren't available.
 */
export class HashWorker {
  private worker: Worker | null = null;
  private jobs = new Map<number, Job>();
  private next = 1;
  private stopped = false;

  private get(): Worker | null {
    if (this.worker) return this.worker;
    if (typeof Worker === "undefined") return null;
    try {
      const w = new Worker(new URL("./checksum.worker.ts", import.meta.url), { type: "module" });
      w.onmessage = (e: MessageEvent<HashResponse>) => {
        const m = e.data;
        const job = this.jobs.get(m.id);
        if (!job) return;
        if (m.type === "progress") job.onProgress?.(m.done, m.total);
        else {
          this.jobs.delete(m.id);
          if (m.type === "done") job.resolve(m.digests);
          else job.reject(new Error(m.message));
        }
      };
      w.onerror = (e) => {
        e.preventDefault();
        this.failAll(msg("The hashing worker stopped unexpectedly."));
      };
      this.worker = w;
      return w;
    } catch {
      return null;
    }
  }

  private failAll(message: string) {
    for (const j of this.jobs.values()) j.reject(new Error(message));
    this.jobs.clear();
    this.worker?.terminate();
    this.worker = null;
  }

  hash(file: Blob, algos: Algorithm[], onProgress?: (done: number, total: number) => void): Promise<Partial<Record<Algorithm, string>>> {
    this.stopped = false;
    const w = this.get();
    if (!w) {
      return import("./checksum").then(({ hashBlob }) => hashBlob(file, algos, onProgress, () => this.stopped));
    }
    const id = this.next++;
    return new Promise((resolve, reject) => {
      this.jobs.set(id, { resolve, reject, onProgress });
      w.postMessage({ id, file, algos } satisfies HashRequest);
    });
  }

  cancel() {
    this.stopped = true;
    this.failAll("cancelled");
  }
}
