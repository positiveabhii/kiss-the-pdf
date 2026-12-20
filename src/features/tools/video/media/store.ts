"use client";

/**
 * Autosave for the Video Editor: the project (a small JSON edit list) and the
 * media files it uses, in this browser's IndexedDB on this device only. Files
 * are stored as Blobs; when the browser refuses the space, only the project is
 * kept and the person is asked to add the files again.
 */

import type { Project } from "../engine/model";
import { isProject } from "../engine/model";

const DB = "kp-video-editor";
const STORE = "kv";
const PROJECT_KEY = "project";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await open();
  try {
    return await new Promise<T | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      let result: T | undefined;
      if (req) req.onsuccess = () => (result = req.result);
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export interface Saved {
  project: Project;
  savedAt: number;
}

export async function saveProject(project: Project): Promise<void> {
  await run("readwrite", (s) => s.put({ project, savedAt: Date.now() } satisfies Saved, PROJECT_KEY));
}

/** Stores a file once per asset id. Returns false when the browser refused the space. */
export async function saveFile(assetId: string, file: Blob): Promise<boolean> {
  try {
    const have = await run<IDBValidKey | undefined>("readonly", (s) => s.getKey(`file:${assetId}`));
    if (have) return true;
    await run("readwrite", (s) => s.put(file, `file:${assetId}`));
    return true;
  } catch {
    return false;
  }
}

export async function loadSaved(): Promise<{ saved: Saved; files: Map<string, Blob> } | null> {
  try {
    const saved = (await run<Saved>("readonly", (s) => s.get(PROJECT_KEY))) ?? null;
    if (!saved || !isProject(saved.project)) return null;
    const files = new Map<string, Blob>();
    for (const a of saved.project.assets) {
      const f = await run<Blob>("readonly", (s) => s.get(`file:${a.id}`));
      if (f) files.set(a.id, f);
    }
    return { saved, files };
  } catch {
    return null;
  }
}

/** Deletes files no longer used by the project. */
export async function pruneFiles(project: Project): Promise<void> {
  try {
    const keep = new Set(project.assets.map((a) => `file:${a.id}`));
    const keys = (await run<IDBValidKey[]>("readonly", (s) => s.getAllKeys())) ?? [];
    const drop = keys.filter((k) => typeof k === "string" && k.startsWith("file:") && !keep.has(k));
    if (drop.length) await run("readwrite", (s) => void drop.forEach((k) => s.delete(k)));
  } catch {
    /* best effort */
  }
}

export async function clearSaved(): Promise<void> {
  try {
    await run("readwrite", (s) => s.clear());
  } catch {
    /* nothing to clear */
  }
}
