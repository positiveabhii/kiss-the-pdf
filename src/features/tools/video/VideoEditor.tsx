"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bookmark, Copy, Download, Redo2, RotateCcw, Scissors, Trash2, Undo2, ZoomIn, ZoomOut, ArrowLeftToLine, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { Notice } from "@/features/tools/core/ui";
import { ShortcutsHelp } from "@/features/tools/core/a11y";
import { isEditableTarget } from "@/features/tools/core/keyboard";
import { addMarker, deleteClip, duplicateClip, nextEdit, splitAllAt, splitClip } from "./engine/model";
import { snapToFrame } from "./engine/time";
import { PreviewPlayer } from "./media/player";
import { hasWebCodecs } from "./media/support";
import { IconBtn } from "./ui/common";
import { AiAssist } from "../ai-kit/AiAssist";
import { editorAiActions } from "./ui/editor/ai-actions";
import { ExportDialog } from "./ui/editor/ExportDialog";
import { Inspector, type MediaTab } from "./ui/editor/Inspector";
import { SidePanel, type SideTab } from "./ui/editor/SidePanel";
import { Stage } from "./ui/editor/Stage";
import { Timeline } from "./ui/editor/Timeline";
import { useEditor } from "./ui/editor/useEditor";

const SHORTCUTS: [string, string][] = [
  ["Space / K", "Play or pause"],
  ["← / →", "One frame back / forward (Shift: 1 second)"],
  ["↑ / ↓", "Previous / next edit point"],
  ["Home / End", "Start / end"],
  ["S", "Split at the playhead (selected clip, or every clip there)"],
  ["Delete", "Delete the selected clip"],
  ["Shift + Delete", "Ripple delete (close the gap on every track)"],
  ["Ctrl/Cmd + D", "Duplicate the selected clip"],
  ["Ctrl/Cmd + Z", "Undo"],
  ["Ctrl/Cmd + Shift + Z or Ctrl + Y", "Redo"],
  ["M", "Add a marker"],
  ["L", "Loop playback"],
  ["+ / −", "Zoom the timeline (or Ctrl/Cmd + scroll)"],
  ["F", "Full screen editor"],
  ["Esc", "Deselect"],
];

export default function VideoEditor() {
  const ed = useEditor();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const player = useRef<PreviewPlayer | null>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [pps, setPps] = useState(40);
  const [loop, setLoop] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [sideTab, setSideTab] = useState<SideTab>("media");
  const [inspectorTab, setInspectorTab] = useState<MediaTab>("clip");
  const [dropping, setDropping] = useState(false);
  const [noCodecs] = useState(() => typeof window !== "undefined" && !hasWebCodecs());
  const fitDone = useRef(false);

  // Player lifecycle.
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const pl = new PreviewPlayer(c, ed.project);
    player.current = pl;
    const off = pl.onTick((t, pl2) => {
      setTime(t);
      setPlaying(pl2);
    });
    return () => {
      off();
      pl.dispose();
      player.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one player for the editor's life
  }, []);

  useEffect(() => {
    const pl = player.current;
    if (!pl) return;
    for (const [id, f] of ed.files) pl.setFile(id, f);
    pl.setProject(ed.project);
  }, [ed.project, ed.filesVersion, ed.files]);

  useEffect(() => {
    player.current?.setLoop(loop && ed.duration > 0 ? [0, ed.duration] : null);
  }, [loop, ed.duration]);

  // Fit the timeline to the first content.
  useEffect(() => {
    if (fitDone.current || ed.duration <= 0) return;
    fitDone.current = true;
    setPps(Math.max(6, Math.min(120, 900 / Math.max(5, ed.duration))));
  }, [ed.duration]);

  const seek = useCallback((t: number) => {
    void player.current?.seek(t);
    setTime(t);
  }, []);
  const fps = ed.project.canvas.fps;
  const step = useCallback((frames: number) => seek(Math.max(0, snapToFrame((player.current?.currentTime ?? 0) + frames / fps, fps))), [fps, seek]);
  const jump = useCallback(
    (dir: 1 | -1) => {
      const t = nextEdit(ed.project, player.current?.currentTime ?? 0, dir);
      if (t !== null) seek(t);
    },
    [ed.project, seek]
  );

  const split = useCallback(() => {
    const t = player.current?.currentTime ?? time;
    if (ed.selection) {
      const r = splitClip(ed.project, ed.selection, t);
      if (r) {
        ed.apply(r.project);
        ed.setSelection(r.right);
      }
    } else ed.apply(splitAllAt(ed.project, t));
  }, [ed, time]);

  const remove = useCallback(
    (ripple: boolean) => {
      if (!ed.selection) return;
      ed.apply(deleteClip(ed.project, ed.selection, ripple));
      ed.setSelection(null);
    },
    [ed]
  );

  const duplicate = useCallback(() => {
    if (!ed.selection) return;
    const r = duplicateClip(ed.project, ed.selection);
    if (r) {
      ed.apply(r.project);
      ed.setSelection(r.clip.id);
    }
  }, [ed]);

  // Keyboard shortcuts (ignored while typing in a field).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (exporting || isEditableTarget(e.target)) return;
      if ((e.target as HTMLElement | null)?.closest?.("[role='dialog']")) return;
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key;
      if (mod && k.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) ed.redo();
        else ed.undo();
        return;
      }
      if (mod && k.toLowerCase() === "y") {
        e.preventDefault();
        ed.redo();
        return;
      }
      if (mod && k.toLowerCase() === "d") {
        e.preventDefault();
        duplicate();
        return;
      }
      if (mod || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const onControl = target && (target.tagName === "BUTTON" || target.getAttribute("role") === "slider" || target.getAttribute("role") === "tab");
      switch (k) {
        case " ":
          if (onControl && target?.tagName === "BUTTON") return;
          e.preventDefault();
          player.current?.toggle();
          break;
        case "k":
        case "K":
          player.current?.toggle();
          break;
        case "ArrowLeft":
          if (onControl && target?.getAttribute("role") === "slider") return;
          e.preventDefault();
          step(e.shiftKey ? -fps : -1);
          break;
        case "ArrowRight":
          if (onControl && target?.getAttribute("role") === "slider") return;
          e.preventDefault();
          step(e.shiftKey ? fps : 1);
          break;
        case "ArrowUp":
          if (onControl && target?.getAttribute("role") === "slider") return;
          e.preventDefault();
          jump(-1);
          break;
        case "ArrowDown":
          if (onControl && target?.getAttribute("role") === "slider") return;
          e.preventDefault();
          jump(1);
          break;
        case "Home":
          e.preventDefault();
          seek(0);
          break;
        case "End":
          e.preventDefault();
          seek(ed.duration);
          break;
        case "s":
        case "S":
          e.preventDefault();
          split();
          break;
        case "Delete":
        case "Backspace":
          if (!ed.selection) return;
          e.preventDefault();
          remove(e.shiftKey);
          break;
        case "m":
        case "M":
          ed.update((p) => addMarker(p, player.current?.currentTime ?? 0));
          break;
        case "l":
        case "L":
          setLoop((v) => !v);
          break;
        case "+":
        case "=":
          setPps((v) => Math.min(600, v * 1.25));
          break;
        case "-":
        case "_":
          setPps((v) => Math.max(4, v / 1.25));
          break;
        case "f":
        case "F":
          setFullscreen((v) => !v);
          break;
        case "Escape":
          if (fullscreen) setFullscreen(false);
          else ed.setSelection(null);
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ed, duplicate, exporting, fps, fullscreen, jump, remove, seek, split, step]);

  // Lock page scroll in full screen.
  useEffect(() => {
    if (!fullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [fullscreen]);

  const onTransition = (clipId: string) => {
    ed.setSelection(clipId);
    setInspectorTab("transition");
  };

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-2 text-left",
        fullscreen ? "fixed inset-0 z-50 overflow-y-auto bg-cream p-2 sm:p-3" : "relative"
      )}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes("Files")) {
          e.preventDefault();
          setDropping(true);
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDropping(false);
      }}
      onDrop={(e) => {
        if (!e.dataTransfer.files.length) return;
        e.preventDefault();
        setDropping(false);
        void ed.importFiles([...e.dataTransfer.files], { at: player.current?.currentTime ?? 0 });
      }}
    >
      {noCodecs && (
        <Notice tone="warning">This browser has no WebCodecs, which the editor needs to read and save video. Use a current Chrome, Edge, Firefox (130+) or Safari (17+) on a computer.</Notice>
      )}
      {ed.restored && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-ink bg-butter-soft px-3 py-2 text-xs text-ink">
          <Info size={14} aria-hidden="true" />
          <span className="min-w-0 flex-1">
            Restored your last project from this browser{ed.restored.missing.length ? `. ${ed.restored.missing.length} file${ed.restored.missing.length > 1 ? "s weren't" : " wasn't"} kept; add ${ed.restored.missing.length > 1 ? "them" : "it"} again from the Media tab.` : "."}
          </span>
          <button type="button" onClick={ed.dismissRestored} className="font-bold underline">
            OK
          </button>
          <button type="button" onClick={() => void ed.startOver()} className="inline-flex items-center gap-1 font-bold underline">
            <RotateCcw size={12} aria-hidden="true" /> Start a new project
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 rounded-xl border-2 border-ink bg-white px-1.5 py-1" role="toolbar" aria-label="Edit">
        <IconBtn label="Undo" shortcut="Ctrl+Z" onClick={ed.undo} disabled={!ed.canUndo}>
          <Undo2 size={16} />
        </IconBtn>
        <IconBtn label="Redo" shortcut="Ctrl+Shift+Z" onClick={ed.redo} disabled={!ed.canRedo}>
          <Redo2 size={16} />
        </IconBtn>
        <span className="mx-1 h-5 w-px bg-ink/15" aria-hidden="true" />
        <IconBtn label="Split at playhead" shortcut="S" onClick={split} disabled={!ed.project.clips.length}>
          <Scissors size={16} />
          <span className="hidden text-xs font-bold md:inline">Split</span>
        </IconBtn>
        <IconBtn label="Delete clip" shortcut="Delete" onClick={() => remove(false)} disabled={!ed.selection}>
          <Trash2 size={16} />
        </IconBtn>
        <IconBtn label="Ripple delete" shortcut="Shift+Delete" onClick={() => remove(true)} disabled={!ed.selection}>
          <ArrowLeftToLine size={16} />
          <span className="hidden text-xs font-bold md:inline">Ripple</span>
        </IconBtn>
        <IconBtn label="Duplicate clip" shortcut="Ctrl+D" onClick={duplicate} disabled={!ed.selection}>
          <Copy size={16} />
        </IconBtn>
        <IconBtn label="Add marker" shortcut="M" onClick={() => ed.update((p) => addMarker(p, player.current?.currentTime ?? 0))} disabled={!ed.project.clips.length}>
          <Bookmark size={16} />
        </IconBtn>
        <span className="mx-1 h-5 w-px bg-ink/15" aria-hidden="true" />
        <IconBtn label="Zoom out timeline" shortcut="−" onClick={() => setPps((v) => Math.max(4, v / 1.25))}>
          <ZoomOut size={16} />
        </IconBtn>
        <IconBtn label="Zoom in timeline" shortcut="+" onClick={() => setPps((v) => Math.min(600, v * 1.25))}>
          <ZoomIn size={16} />
        </IconBtn>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="hidden max-w-[200px] truncate text-xs font-bold text-ink-soft lg:inline" title={ed.project.name}>
            {ed.project.name}
          </span>
          <AiAssist actions={editorAiActions(ed)} title="AI for this video" label="AI" />
          <button
            type="button"
            onClick={() => {
              player.current?.pause();
              setExporting(true);
            }}
            disabled={!ed.project.clips.length}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-violet px-3.5 py-1.5 font-display text-[13px] font-bold text-white shadow-chunky-sm hover:bg-violet-deep disabled:opacity-40"
          >
            <Download size={14} aria-hidden="true" /> Export
          </button>
        </div>
      </div>

      {/* Workspace */}
      <div className={cn("grid gap-2", fullscreen ? "lg:h-[calc(100dvh-330px)]" : "lg:h-[480px]", "lg:grid-cols-[250px_minmax(0,1fr)_270px]")}>
        <div className="order-2 flex min-h-[260px] flex-col overflow-hidden rounded-xl border-2 border-ink bg-white lg:order-1 lg:min-h-0">
          <SidePanel ed={ed} time={time} tab={sideTab} onTab={setSideTab} />
        </div>
        <div className="order-1 flex min-h-[260px] min-w-0 sm:min-h-[340px] lg:order-2 lg:min-h-0">
          <Stage
            ed={ed}
            canvasRef={canvasRef}
            time={time}
            playing={playing}
            onToggle={() => player.current?.toggle()}
            onSeek={seek}
            onStep={step}
            onJump={jump}
            loop={loop}
            onLoop={() => setLoop((v) => !v)}
            fullscreen={fullscreen}
            onFullscreen={() => setFullscreen((v) => !v)}
          />
        </div>
        <div className="kp-scroll order-3 min-h-0 overflow-y-auto rounded-xl border-2 border-ink bg-white p-2.5">
          <Inspector ed={ed} tab={inspectorTab} onTab={setInspectorTab} />
        </div>
      </div>

      <Timeline ed={ed} time={time} onSeek={seek} pps={pps} onZoom={setPps} playing={playing} onTransition={onTransition} />

      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <ShortcutsHelp items={SHORTCUTS} note="Shortcuts work when the focus isn't in a text box." />
        <p className="text-[11px] text-ink-muted">Saved automatically in this browser. Files never leave your device.</p>
      </div>

      {dropping && (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center rounded-xl border-4 border-dashed border-violet bg-lilac-soft/70 text-sm font-bold text-ink">Drop to add to the project</div>
      )}
      {exporting && <ExportDialog ed={ed} onClose={() => setExporting(false)} />}
    </div>
  );
}
