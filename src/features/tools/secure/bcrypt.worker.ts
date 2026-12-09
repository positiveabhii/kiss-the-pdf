/// <reference lib="webworker" />
import bcrypt from "bcryptjs";
import type { BcryptRequest, BcryptResponse } from "./bcrypt-core";

/**
 * Runs bcrypt off the main thread. bcryptjs takes its salt from
 * crypto.getRandomValues; its compare() checks the result in constant time.
 */
const ctx = self as unknown as DedicatedWorkerGlobalScope;
const post = (m: BcryptResponse) => ctx.postMessage(m);

ctx.onmessage = (e: MessageEvent<BcryptRequest>) => {
  const req = e.data;
  const start = performance.now();
  const progress = (value: number) => post({ id: req.id, type: "progress", value });
  const done = (err: Error | null, result?: string | boolean) => {
    if (err || result === undefined) post({ id: req.id, type: "error", message: err?.message ?? "bcrypt failed." });
    else post({ id: req.id, type: "done", result, ms: performance.now() - start });
  };
  try {
    if (req.op === "hash") bcrypt.hash(req.password, req.cost, (err, h) => done(err, h), progress);
    else bcrypt.compare(req.password, req.hash, (err, ok) => done(err, ok), progress);
  } catch (err) {
    done(err instanceof Error ? err : new Error(String(err)));
  }
};
