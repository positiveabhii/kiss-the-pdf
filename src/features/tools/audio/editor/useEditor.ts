"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { AudioFileError, baseName, decodeAudioFile, preferredRate, sniffFile } from "../engine/decode";
import { fxKey } from "../engine/fx-chain";
import { canRedo, canUndo, createHistory, push, redo, seal, undo, type History } from "../engine/history";
import * as ops from "../engine/project";
import { AudioStore } from "../engine/store";
import { Transport } from "../engine/transport";
import { newId } from "../engine/ids";
import type { Clip, Project, SourceInfo } from "../engine/types";
import { memoryBudget } from "../engine/memory";

/**
 * All editor state in one place: the project with undo/redo, the audio store,
 * the transport, selection, zoom and scroll. Edits go through `commit`, which
 * records one undo step (or coalesces a drag into one with a key).
 */

export interface TimeRange {
  start: number;
  end: number;
}

export interface View {
  /** Pixels per second. */
  pxPerSec: number;
  /** Timeline time at the left edge. */
  scroll: number;
}

type HistAction =
  | { type: "push"; project: Project; label: string; coalesce?: string }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "seal" }
  | { type: "reset"; project: Project };

function histReducer(h: History<Project>, a: HistAction): History<Project> {
  switch (a.type) {
    case "push":
      return push(h, a.project, a.label, a.coalesce);
    case "undo":
      return undo(h);
    case "redo":
      return redo(h);
    case "seal":
      return seal(h);
    case "reset":
      return createHistory(a.project);
  }
}

export function useEditor() {
  const [hist, dispatch] = useReducer(histReducer, undefined, () => createHistory(ops.emptyProject(48000)));
  const project = hist.present;
  const projectRef = useRef(project);
  projectRef.current = project;

  const storeRef = useRef<AudioStore | null>(null);
  if (!storeRef.current) storeRef.current = new AudioStore();
  const store = storeRef.current;
  const storeVersion = useSyncExternalStore(
    (fn) => store.subscribe(fn),
    () => store.version,
    () => 0,
  );

  const transportRef = useRef<Transport | null>(null);
  const getTransport = useCallback(() => {
    if (!transportRef.current) {
      transportRef.current = new Transport(projectRef.current.sampleRate);
      transportRef.current.onEnded = () => setPlaying(false);
    }
    return transportRef.current;
  }, []);

  const [playing, setPlaying] = useState(false);
  const [playhead, setPlayheadState] = useState(0);
  const playheadRef = useRef(0);
  const [selectedClips, setSelectedClips] = useState<Set<string>>(new Set());
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);
  const [range, setRange] = useState<TimeRange | null>(null);
  const [loop, setLoop] = useState(false);
  const [snap, setSnap] = useState(true);
  const [ripple, setRipple] = useState(true);
  const [view, setView] = useState<View>({ pxPerSec: 40, scroll: 0 });
  const [busy, setBusy] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const bufferFor = useCallback((c: Clip) => store.playable(c.sourceId, c.fx)?.audio.buffer, [store]);

  const commit = useCallback((next: Project, label: string, coalesce?: string) => {
    dispatch({ type: "push", project: next, label, coalesce });
  }, []);
  const sealHistory = useCallback(() => dispatch({ type: "seal" }), []);

  // Keep playback in step with edits and with processed audio becoming ready.
  const lastMix = useRef<Project | null>(null);
  useEffect(() => {
    const t = transportRef.current;
    if (!t) return;
    const prev = lastMix.current;
    lastMix.current = project;
    t.setSource(project, bufferFor);
    if (!t.playing) return;
    // Only mixer changes (volume, pan, mute, solo, master)? Update in place, no restart.
    if (prev && prev.clips === project.clips && prev.markers === project.markers && mixOnlyChange(prev, project) && t.liveMix(project)) return;
    void t.refresh(project, bufferFor);
  }, [project, storeVersion, bufferFor]);

  // Free processed copies no clip uses any more.
  useEffect(() => {
    const live = new Set(project.clips.map((c) => fxKey(c.sourceId, c.fx)));
    store.prune(live);
  }, [project.clips, store]);

  // Playhead animation while playing.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const step = () => {
      const t = transportRef.current;
      if (t) {
        playheadRef.current = t.position();
        setPlayheadState(playheadRef.current);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => () => transportRef.current?.dispose(), []);

  const duration = useMemo(() => ops.projectDuration(project), [project]);

  // ---- transport

  const play = useCallback(
    async (from?: number) => {
      const t = getTransport();
      t.setSource(projectRef.current, bufferFor);
      const start = from ?? (playheadRef.current >= ops.projectDuration(projectRef.current) - 0.01 ? 0 : playheadRef.current);
      await t.play(start, loop && range ? range : null);
      setPlaying(true);
    },
    [getTransport, bufferFor, loop, range],
  );
  const pause = useCallback(() => {
    const t = transportRef.current;
    if (!t) return;
    t.pause();
    playheadRef.current = t.position();
    setPlayheadState(playheadRef.current);
    setPlaying(false);
  }, []);
  const togglePlay = useCallback(() => (playing ? pause() : void play()), [playing, pause, play]);
  const seek = useCallback(
    (t: number) => {
      const x = Math.max(0, t);
      playheadRef.current = x;
      setPlayheadState(x);
      transportRef.current?.seek(x);
    },
    [],
  );
  useEffect(() => {
    const t = transportRef.current;
    if (t?.playing) t.setLoop(loop && range ? range : null);
  }, [loop, range]);

  // ---- import

  const sourceDuration = useCallback((id: string) => store.source(id)?.info.duration ?? 0, [store]);

  const addBuffer = useCallback(
    (name: string, buffer: AudioBuffer, opts: { trackId?: string; at?: number; newTrack?: string } = {}) => {
      const info: SourceInfo = { id: newId("src"), name, sampleRate: buffer.sampleRate, channelCount: buffer.numberOfChannels, duration: buffer.duration };
      store.addSource(info, buffer);
      let p = projectRef.current;
      let trackId = opts.trackId;
      if (!trackId || !p.tracks.some((t) => t.id === trackId)) {
        const r = ops.addTrack(p, opts.newTrack ?? baseName(name));
        p = r.project;
        trackId = r.track.id;
      }
      const clip = ops.makeClip(info, trackId, opts.at ?? 0);
      p = ops.addClip(p, clip);
      if (p.name === "Untitled project") p = { ...p, name: baseName(name) };
      commit(p, `Add ${name}`);
      setSelectedClips(new Set([clip.id]));
      setSelectedTrack(trackId);
      return clip;
    },
    [commit, store],
  );

  const importFiles = useCallback(
    async (files: File[], opts: { trackId?: string; at?: number } = {}) => {
      setErrors([]);
      let at = opts.at;
      let first = projectRef.current.clips.length === 0;
      for (const file of files) {
        setBusy(`Opening ${file.name}`);
        try {
          if (first) {
            // The first file sets the project's sample rate (its own, when common).
            const rate = preferredRate(await sniffFile(file));
            if (rate !== projectRef.current.sampleRate) {
              dispatch({ type: "reset", project: { ...projectRef.current, sampleRate: rate } });
              projectRef.current = { ...projectRef.current, sampleRate: rate };
              transportRef.current?.dispose();
              transportRef.current = null;
            }
            first = false;
          }
          const buffer = await decodeAudioFile(file, { sampleRate: projectRef.current.sampleRate, usedBytes: store.usedBytes() });
          const clip = addBuffer(file.name, buffer, { trackId: files.length === 1 ? opts.trackId : undefined, at });
          if (at !== undefined && opts.trackId) at = clip.start + clip.duration;
        } catch (e) {
          setErrors((x) => [...x, e instanceof AudioFileError ? e.message : `“${file.name}” couldn't be opened: ${e instanceof Error ? e.message : String(e)}`]);
        }
      }
      setBusy(null);
    },
    [addBuffer, store],
  );

  // ---- edits (each one undo step)

  const selected = useCallback(() => [...selectedClips].filter((id) => projectRef.current.clips.some((c) => c.id === id)), [selectedClips]);

  const split = useCallback(() => {
    const p = projectRef.current;
    const t = playheadRef.current;
    const ids = selected();
    const onlyIds = ids.length ? ids.filter((id) => ops.clipsAt(p, t).some((c) => c.id === id)) : undefined;
    const next = ops.splitAt(p, t, onlyIds && onlyIds.length ? { clipIds: onlyIds } : selectedTrack ? { trackIds: [selectedTrack] } : {});
    if (next.clips.length === p.clips.length) {
      setNotice("Nothing to split at the playhead: move it over a clip.");
      return;
    }
    commit(next, "Split");
  }, [commit, selected, selectedTrack]);

  const deleteSelection = useCallback(
    (forceRipple?: boolean) => {
      const p = projectRef.current;
      const rip = forceRipple ?? ripple;
      if (range && range.end - range.start > 0.0005) {
        commit(ops.deleteRanges(p, [range], { ripple: rip }), rip ? "Ripple delete range" : "Delete range");
        setRange(null);
        if (rip) seek(range.start);
        return;
      }
      const ids = selected();
      if (!ids.length) return;
      commit(rip ? ops.rippleDeleteClips(p, ids) : ops.deleteClips(p, ids), rip ? "Ripple delete" : "Delete");
      setSelectedClips(new Set());
    },
    [commit, range, ripple, selected, seek],
  );

  const cutRanges = useCallback(
    (ranges: TimeRange[], label = "Cut") => {
      if (!ranges.length) return;
      commit(ops.deleteRanges(projectRef.current, ranges, { ripple: true }), label);
    },
    [commit],
  );

  const duplicate = useCallback(() => {
    const ids = selected();
    if (!ids.length) return;
    const r = ops.duplicateClips(projectRef.current, ids);
    commit(r.project, "Duplicate");
    setSelectedClips(new Set(r.ids));
  }, [commit, selected]);

  const insertSilence = useCallback(
    (sec: number) => {
      commit(ops.insertSilence(projectRef.current, playheadRef.current, sec, selectedTrack ? undefined : undefined), `Insert ${sec} s of silence`);
    },
    [commit, selectedTrack],
  );

  const muteRange = useCallback(() => {
    if (!range) return;
    commit(ops.muteRange(projectRef.current, range.start, range.end), "Mute range");
  }, [commit, range]);

  const group = useCallback(() => {
    const ids = selected();
    if (ids.length < 2) return setNotice("Select two or more clips (Shift+click) to group them.");
    commit(ops.groupClips(projectRef.current, ids), "Group");
  }, [commit, selected]);
  const ungroup = useCallback(() => commit(ops.ungroupClips(projectRef.current, selected()), "Ungroup"), [commit, selected]);

  const addMarker = useCallback(
    (time = playheadRef.current, label?: string) => {
      commit(ops.addMarker(projectRef.current, time, label).project, "Add marker");
    },
    [commit],
  );
  const addMarkers = useCallback(
    (list: { time: number; label: string }[]) => {
      let p = projectRef.current;
      for (const m of list) p = ops.addMarker(p, m.time, m.label).project;
      commit(p, "Add markers");
    },
    [commit],
  );

  const addTrack = useCallback(() => {
    const r = ops.addTrack(projectRef.current);
    commit(r.project, "Add track");
    setSelectedTrack(r.track.id);
    return r.track.id;
  }, [commit]);

  const fitView = useCallback((width: number) => {
    const d = Math.max(5, ops.projectDuration(projectRef.current) * 1.05);
    setView({ pxPerSec: Math.max(0.01, width / d), scroll: 0 });
  }, []);

  const zoom = useCallback((factor: number, anchorTime?: number, width = 1000) => {
    setView((v) => {
      const sr = projectRef.current.sampleRate;
      const px = Math.min(sr * 8, Math.max(0.005, v.pxPerSec * factor));
      const a = anchorTime ?? playheadRef.current;
      const anchorX = (a - v.scroll) * v.pxPerSec;
      const inView = anchorX >= 0 && anchorX <= width;
      const x = inView ? anchorX : width / 2;
      return { pxPerSec: px, scroll: Math.max(0, a - x / px) };
    });
  }, []);

  const loadProject = useCallback((p: Project) => dispatch({ type: "reset", project: p }), []);

  return {
    project,
    commit,
    sealHistory,
    undo: () => dispatch({ type: "undo" }),
    redo: () => dispatch({ type: "redo" }),
    canUndo: canUndo(hist),
    canRedo: canRedo(hist),
    undoLabel: hist.labels[hist.labels.length - 1],
    store,
    storeVersion,
    bufferFor,
    sourceDuration,
    getTransport,
    playing,
    play,
    pause,
    togglePlay,
    seek,
    playhead,
    playheadRef,
    duration,
    selectedClips,
    setSelectedClips,
    selectedTrack,
    setSelectedTrack,
    range,
    setRange,
    loop,
    setLoop,
    snap,
    setSnap,
    ripple,
    setRipple,
    view,
    setView,
    zoom,
    fitView,
    busy,
    setBusy,
    errors,
    setErrors,
    notice,
    setNotice,
    importFiles,
    addBuffer,
    split,
    deleteSelection,
    cutRanges,
    duplicate,
    insertSilence,
    muteRange,
    group,
    ungroup,
    addMarker,
    addMarkers,
    addTrack,
    loadProject,
    memoryBudget: memoryBudget(),
  };
}

export type Editor = ReturnType<typeof useEditor>;

function mixOnlyChange(a: Project, b: Project): boolean {
  if (a.tracks.length !== b.tracks.length) return false;
  return a.tracks.every((t, i) => {
    const u = b.tracks[i];
    return t.id === u.id && t.fx === u.fx;
  });
}
