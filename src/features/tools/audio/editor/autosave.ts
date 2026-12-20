import type { Project, SourceInfo } from "../engine/types";

/**
 * Project autosave in this browser's IndexedDB (on this device only): the
 * project as JSON plus each source's samples, saved once when added. Nothing
 * is uploaded. A quota error turns autosave off with a message.
 */
const DB = "kp-audio-editor";
const VERSION = 1;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("sources")) db.createObjectStore("sources");
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  return open().then(
    (db) =>
      new Promise<T | undefined>((resolve, reject) => {
        const t = db.transaction(store, mode);
        const r = fn(t.objectStore(store));
        t.oncomplete = () => {
          resolve(r ? (r.result as T) : undefined);
          db.close();
        };
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      }),
  );
}

export interface SavedProject {
  project: Project;
  savedAt: number;
  sources: SourceInfo[];
}

export async function saveSource(info: SourceInfo, channels: Float32Array[]): Promise<void> {
  await tx("sources", "readwrite", (s) => s.put({ info, channels }, info.id));
}

export async function saveProject(project: Project, sources: SourceInfo[]): Promise<void> {
  const used = new Set(project.clips.map((c) => c.sourceId));
  await tx("meta", "readwrite", (s) => s.put({ project, savedAt: Date.now(), sources: sources.filter((x) => used.has(x.id)) } satisfies SavedProject, "current"));
}

export async function loadSaved(): Promise<SavedProject | null> {
  if (typeof indexedDB === "undefined") return null;
  try {
    const v = await tx<SavedProject>("meta", "readonly", (s) => s.get("current"));
    return v && v.project?.clips?.length ? v : null;
  } catch {
    return null;
  }
}

export async function loadSource(id: string): Promise<{ info: SourceInfo; channels: Float32Array[] } | null> {
  const v = await tx<{ info: SourceInfo; channels: Float32Array[] }>("sources", "readonly", (s) => s.get(id));
  return v ?? null;
}

/** Deletes the saved project and every saved source. */
export async function clearSaved(): Promise<void> {
  await tx("meta", "readwrite", (s) => s.clear());
  await tx("sources", "readwrite", (s) => s.clear());
}

/** Removes saved sources the project no longer uses. */
export async function pruneSources(keep: Set<string>): Promise<void> {
  const keys = (await tx<IDBValidKey[]>("sources", "readonly", (s) => s.getAllKeys())) ?? [];
  const drop = keys.filter((k) => !keep.has(String(k)));
  if (drop.length) await tx("sources", "readwrite", (s) => void drop.forEach((k) => s.delete(k)));
}
