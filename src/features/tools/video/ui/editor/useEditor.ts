"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { commit, initHistory, redo, replacePresent, undo, type History } from "../../engine/history";
import type { Clip, MediaAsset, MediaClip, Project } from "../../engine/model";
import { addClip, clipById, createProject, isMedia, projectDuration, removeAsset } from "../../engine/model";
import { decodeAudio, peaks } from "../../media/audio-mix";
import { probeFile, type Probed } from "../../media/probe";
import { clearSaved, loadSaved, pruneFiles, saveFile, saveProject } from "../../media/store";

type Action =
  | { type: "commit"; project: Project; key?: string }
  | { type: "replace"; project: Project }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "reset"; project: Project };

function reducer(h: History<Project>, a: Action): History<Project> {
  switch (a.type) {
    case "commit":
      return commit(h, a.project, a.key);
    case "replace":
      return replacePresent(h, a.project);
    case "undo":
      return undo(h);
    case "redo":
      return redo(h);
    case "reset":
      return initHistory(a.project);
  }
}

export interface AssetExtras {
  /** Small JPEG data URL of a frame, for the media bin and clip blocks. */
  thumb?: string;
  /** Waveform peaks (min/max pairs) for audio and video with sound. */
  peaks?: Float32Array;
  note?: string;
  probed?: Probed;
}

/** First frame (at 10% in) as a small data URL. */
async function thumbnail(file: Blob, kind: MediaAsset["kind"], duration: number): Promise<string | undefined> {
  const url = URL.createObjectURL(file);
  try {
    if (kind === "image") {
      const b = await createImageBitmap(file);
      const c = document.createElement("canvas");
      const k = 160 / Math.max(b.width, b.height);
      c.width = Math.max(1, Math.round(b.width * k));
      c.height = Math.max(1, Math.round(b.height * k));
      c.getContext("2d")!.drawImage(b, 0, 0, c.width, c.height);
      b.close();
      return c.toDataURL("image/png");
    }
    if (kind !== "video") return undefined;
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";
    v.src = url;
    await new Promise<void>((res, rej) => {
      v.onloadeddata = () => res();
      v.onerror = () => rej(new Error("no frame"));
      setTimeout(() => res(), 4000);
    });
    await new Promise<void>((res) => {
      v.onseeked = () => res();
      v.currentTime = Math.min(duration * 0.1, 2);
      setTimeout(res, 2000);
    });
    const c = document.createElement("canvas");
    const k = 160 / Math.max(v.videoWidth || 160, v.videoHeight || 90);
    c.width = Math.max(1, Math.round((v.videoWidth || 160) * k));
    c.height = Math.max(1, Math.round((v.videoHeight || 90) * k));
    c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
    v.removeAttribute("src");
    v.load();
    return c.toDataURL("image/jpeg", 0.7);
  } catch {
    return undefined;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function useEditor() {
  const [history, dispatch] = useReducer(reducer, undefined, () => initHistory(createProject()));
  const project = history.present;
  // One Map for the editor's life (mutated in place; `filesVersion` signals changes).
  const [files] = useState(() => new Map<string, Blob>());
  const [extras, setExtras] = useState<Record<string, AssetExtras>>({});
  const [selection, setSelection] = useState<string | null>(null);
  const [importing, setImporting] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [restored, setRestored] = useState<{ at: number; missing: string[] } | null>(null);
  const [storageNote, setStorageNote] = useState<string>("");
  const [filesVersion, bumpFiles] = useReducer((n: number) => n + 1, 0);
  const projectRef = useRef(project);
  useEffect(() => {
    projectRef.current = project;
  }, [project]);

  // Keep the ref current immediately, so several edits in one event (or an async import loop) build on each other.
  const apply = useCallback((next: Project, key?: string) => {
    projectRef.current = next;
    dispatch({ type: "commit", project: next, key });
  }, []);
  const update = useCallback((fn: (p: Project) => Project, key?: string) => apply(fn(projectRef.current), key), [apply]);

  const analyse = useCallback(async (asset: MediaAsset, file: Blob) => {
    const thumb = await thumbnail(file, asset.kind, asset.duration);
    setExtras((e) => ({ ...e, [asset.id]: { ...e[asset.id], thumb } }));
    if (asset.kind === "audio" || (asset.kind === "video" && asset.hasAudio)) {
      // Waveforms for files under ~40 minutes; longer ones would take a lot of memory just for a drawing.
      if (asset.duration < 40 * 60) {
        const buf = await decodeAudio(file).catch(() => null);
        if (buf) {
          const pk = peaks(buf, Math.min(4000, Math.max(200, Math.round(asset.duration * 25))));
          setExtras((e) => ({ ...e, [asset.id]: { ...e[asset.id], peaks: pk } }));
        }
      }
    }
  }, []);

  /** Opens files, adds them to the media bin and (optionally) the timeline. */
  const importFiles = useCallback(
    async (list: File[], opts: { toTimeline?: boolean; at?: number; clip?: Partial<MediaClip>; select?: boolean } = {}) => {
      const errs: string[] = [];
      for (const file of list) {
        setImporting((s) => [...s, file.name]);
        try {
          const probed = await probeFile(file);
          const asset = probed.asset;
          files.set(asset.id, file);
          bumpFiles();
          setExtras((e) => ({ ...e, [asset.id]: { ...e[asset.id], note: probed.note, probed } }));
          let next = projectRef.current;
          const first = next.assets.length === 0 && asset.kind === "video";
          if (opts.toTimeline !== false) {
            const added = addClip(next, asset, { at: opts.at ?? 0, clip: opts.clip });
            next = added.project;
            if (opts.select) setSelection(added.clip.id);
            // The first video sets the canvas shape when the timeline was empty.
            if (first && next.clips.length === 1) {
              const even = (v: number) => Math.max(16, Math.round(v / 2) * 2);
              const short = Math.min(asset.width, asset.height);
              const k = short > 2160 ? 2160 / short : 1;
              next = { ...next, name: file.name.replace(/\.[^.]+$/, "") || next.name, canvas: { ...next.canvas, width: even(asset.width * k), height: even(asset.height * k), fps: asset.fps && asset.fps <= 60 ? Math.round(asset.fps) : 30 } };
            }
          } else next = { ...next, assets: [...next.assets, asset] };
          apply(next);
          void analyse(asset, file);
          saveFile(asset.id, file).then((ok) => {
            if (!ok) setStorageNote("This browser didn't allow enough storage to keep the media files, so after a reload you'll need to add them again. The edit itself is still saved.");
          });
        } catch (e) {
          errs.push(e instanceof Error ? e.message : `${file.name} couldn't be opened.`);
        } finally {
          setImporting((s) => s.filter((n) => n !== file.name));
        }
      }
      if (errs.length) setErrors((x) => [...x, ...errs]);
    },
    [analyse, apply, files]
  );

  /** Replaces a missing file after a restore (matched to the asset by the person). */
  const relink = useCallback(
    async (assetId: string, file: File) => {
      files.set(assetId, file);
      bumpFiles();
      setRestored((r) => (r ? { ...r, missing: r.missing.filter((id) => id !== assetId) } : r));
      const asset = projectRef.current.assets.find((a) => a.id === assetId);
      if (asset) void analyse(asset, file);
      void saveFile(assetId, file);
    },
    [analyse, files]
  );

  const deleteAsset = useCallback(
    (id: string) => {
      apply(removeAsset(projectRef.current, id));
      files.delete(id);
      bumpFiles();
    },
    [apply, files]
  );

  // Restore the last session once.
  const restoredOnce = useRef(false);
  useEffect(() => {
    if (restoredOnce.current) return;
    restoredOnce.current = true;
    loadSaved().then((r) => {
      if (!r || !r.saved.project.clips.length) return;
      for (const [id, f] of r.files) files.set(id, f);
      bumpFiles();
      projectRef.current = r.saved.project;
      dispatch({ type: "reset", project: r.saved.project });
      const missing = r.saved.project.assets.filter((a) => !r.files.has(a.id)).map((a) => a.id);
      setRestored({ at: r.saved.savedAt, missing });
      for (const a of r.saved.project.assets) {
        const f = r.files.get(a.id);
        if (f) void analyse(a, f);
      }
    });
  }, [analyse, files]);

  // Autosave (debounced).
  useEffect(() => {
    const t = setTimeout(() => {
      void saveProject(project).then(() => pruneFiles(project)).catch(() => undefined);
    }, 800);
    return () => clearTimeout(t);
  }, [project]);

  const startOver = useCallback(async () => {
    await clearSaved();
    files.clear();
    bumpFiles();
    setExtras({});
    setSelection(null);
    setRestored(null);
    const fresh = createProject();
    projectRef.current = fresh;
    dispatch({ type: "reset", project: fresh });
  }, [files]);

  const selected: Clip | undefined = selection ? clipById(project, selection) : undefined;
  const duration = useMemo(() => projectDuration(project), [project]);
  const missing = useMemo(() => new Set(project.assets.filter((a) => !files.has(a.id)).map((a) => a.id)), [project.assets, filesVersion, files]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    project,
    history,
    files: files,
    filesVersion,
    extras,
    selection,
    setSelection,
    selected,
    selectedMedia: selected && isMedia(selected) ? selected : undefined,
    duration,
    apply,
    update,
    replace: (p: Project) => {
      projectRef.current = p;
      dispatch({ type: "replace", project: p });
    },
    undo: () => dispatch({ type: "undo" }),
    redo: () => dispatch({ type: "redo" }),
    /** The latest project, including edits not rendered yet. */
    latest: () => projectRef.current,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    importFiles,
    importing,
    errors,
    dismissError: (i: number) => setErrors((e) => e.filter((_, k) => k !== i)),
    restored,
    dismissRestored: () => setRestored(null),
    relink,
    deleteAsset,
    missing,
    storageNote,
    startOver,
  };
}

export type Editor = ReturnType<typeof useEditor>;
