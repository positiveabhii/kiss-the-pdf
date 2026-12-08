import bcrypt from "bcryptjs";
import type { BcryptJob } from "@web/features/tools/secure/bcrypt-core";

/*
 * Mobile stand-in for the website's bcrypt.worker.ts. React Native has no web
 * workers, so bcryptjs runs its async API on the JS thread: it works in short
 * slices and yields between them (setImmediate), so the screen stays usable
 * and the progress bar moves. Pure: tests import this file directly.
 */

/**
 * Gives bcryptjs a random source for salts. Hermes may have no
 * crypto.getRandomValues and there's no Node crypto module, so the screen
 * passes expo-crypto's getRandomBytes (the OS secure generator) here.
 */
export function installBcryptRandom(getBytes: (n: number) => Uint8Array): void {
  bcrypt.setRandomFallback((n: number) => Array.from(getBytes(n)));
}

export type BcryptResult = { result: string | boolean; ms: number };

const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

/** Hashes or verifies, reporting progress from 0 to 1. Verification compares in constant time (bcryptjs). */
export function runBcrypt(job: BcryptJob, onProgress: (p: number) => void = () => {}): Promise<BcryptResult> {
  const start = now();
  return new Promise((resolve, reject) => {
    const done = (err: Error | null, result?: string | boolean) => {
      if (err || result === undefined) reject(err ?? new Error("bcrypt failed."));
      else resolve({ result, ms: now() - start });
    };
    try {
      if (job.op === "hash") bcrypt.hash(job.password, job.cost, (err, h) => done(err, h), onProgress);
      else bcrypt.compare(job.password, job.hash, (err, ok) => done(err, ok), onProgress);
    } catch (e) {
      reject(e instanceof Error ? e : new Error(String(e)));
    }
  });
}
