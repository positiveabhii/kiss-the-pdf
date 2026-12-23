"use client";

import { useEffect, useState } from "react";
import { runRegexJob, type RegexJob, type RegexJobResult } from "./regex-core";
import type { TranslateVars } from "@/i18n/format";
import { msg } from "@/i18n/msg";
import { UiError } from "./ui-error";

/** How long one regex job may run before the worker is killed. */
export const REGEX_TIMEOUT_MS = 2000;

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, { resolve: (r: RegexJobResult) => void; reject: (e: Error) => void }>();

function getWorker(): Worker | null {
  if (typeof Worker === "undefined") return null;
  if (!worker) {
    try {
      worker = new Worker(new URL("./regex.worker.ts", import.meta.url), { type: "module" });
    } catch {
      return null;
    }
    worker.onmessage = (e: MessageEvent<{ id: number; ok: boolean; result?: RegexJobResult; error?: string; source?: string; vars?: TranslateVars }>) => {
      const p = pending.get(e.data.id);
      if (!p) return;
      pending.delete(e.data.id);
      if (e.data.ok) p.resolve(e.data.result as RegexJobResult);
      else p.reject(e.data.source ? new UiError(e.data.source, e.data.vars) : new Error(e.data.error));
    };
  }
  return worker;
}

/** Kills the worker (and every job on it); the next job starts a fresh one. */
function killWorker() {
  worker?.terminate();
  worker = null;
  for (const [, p] of pending) p.reject(new Error("cancelled"));
  pending.clear();
}

/**
 * Runs a regex job in a Web Worker with a time limit, so catastrophic
 * backtracking (e.g. (a+)+$ on a long string) can't freeze the page.
 */
export function runRegex(job: RegexJob, timeoutMs = REGEX_TIMEOUT_MS): Promise<RegexJobResult> {
  // A job still running is stale now (its input changed): drop it rather than queue behind it.
  if (pending.size) killWorker();
  const w = getWorker();
  if (!w) return Promise.resolve().then(() => runRegexJob(job));
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      killWorker();
      reject(
        new UiError(
          msg("Stopped after {seconds} seconds. The pattern is probably backtracking catastrophically, which usually comes from nested quantifiers such as (a+)+ or (.*)* that can match the same text in many ways. Remove the nesting or make the inner part more specific, for example write (a+)+ as a+."),
          { seconds: timeoutMs / 1000 }
        )
      );
    }, timeoutMs);
    pending.set(id, {
      resolve: (r) => {
        clearTimeout(timer);
        resolve(r);
      },
      reject: (e) => {
        clearTimeout(timer);
        reject(e);
      },
    });
    w.postMessage({ id, job });
  });
}

/**
 * React hook: runs `job` (memoise it; a new object starts a new run) and
 * returns the latest finished result. While a new run is busy the previous
 * result stays available; `job` on the result says which input it belongs to.
 */
export function useRegexJob<T extends RegexJobResult>(job: RegexJob | null): { data: T | null; error: Error | null; busy: boolean; job: RegexJob | null } {
  const [state, setState] = useState<{ job: RegexJob | null; data: T | null; error: Error | null }>({ job: null, data: null, error: null });
  useEffect(() => {
    if (!job) return;
    let live = true;
    runRegex(job).then(
      (data) => live && setState({ job, data: data as T, error: null }),
      (e: Error) => live && e.message !== "cancelled" && setState({ job, data: null, error: e })
    );
    return () => {
      live = false;
    };
  }, [job]);
  if (!job) return { data: null, error: null, busy: false, job: null };
  const current = state.job === job;
  return { data: state.data, error: current ? state.error : null, busy: !current, job: state.job };
}
