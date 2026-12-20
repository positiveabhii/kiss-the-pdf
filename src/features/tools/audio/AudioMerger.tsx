"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, Loader2, RotateCcw, X } from "lucide-react";
import { Checkbox, Field, Notice, RangeInput, SecondaryButton } from "@/features/tools/core/ui";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel, Workbench } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { AUDIO_ACCEPT, bufferChannels, channelsToBuffer, toAudioBuffer } from "./engine/decode";
import { ExportBlock, PlayToggle, audioDetail, useAudioFiles, useBufferPlayer, type LoadedAudio } from "./ui/kit";
import { EmptyDrop, Meta, useSpaceKey } from "./ui/tools-kit";
import { matchGains, mixMerge, planMerge } from "./ui/tools-logic";
import { fmtDb, fmtTime } from "./ui/time";
import { loudnessInWorker } from "./worker/client";

/** Stable list keys for loaded files (so reordering moves rows instead of re-creating them). */
const ids = new WeakMap<LoadedAudio, number>();
let nextId = 0;
function idOf(it: LoadedAudio): number {
  let id = ids.get(it);
  if (id === undefined) ids.set(it, (id = ++nextId));
  return id;
}

/** Joins several audio files into one, in the order you set, with crossfades or gaps. */
export default function AudioMerger() {
  const files = useAudioFiles({ multiple: true });
  const items = files.items;
  const [crossfade, setCrossfade] = useState(0);
  const [gap, setGap] = useState(0);
  const [match, setMatch] = useState(false);
  const [lufs, setLufs] = useState<Map<LoadedAudio, number>>(new Map());
  const [measuring, setMeasuring] = useState(false);
  const player = useBufferPlayer();
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const [announce, setAnnounce] = useState("");
  const listRef = useRef<HTMLOListElement>(null);

  const rate = items.reduce((m, it) => Math.max(m, it.buffer.sampleRate), 0);
  const outCh = items.some((it) => it.buffer.numberOfChannels > 1) ? 2 : 1;

  // Measure loudness (in the worker) for files that don't have a reading yet, while Match loudness is on.
  const lufsRef = useRef(lufs);
  useEffect(() => {
    lufsRef.current = lufs;
  }, [lufs]);
  useEffect(() => {
    if (!match) return;
    const todo = items.filter((it) => !lufsRef.current.has(it));
    if (!todo.length) return;
    const ctl = new AbortController();
    setMeasuring(true);
    void (async () => {
      for (const it of todo) {
        try {
          const r = await loudnessInWorker(bufferChannels(it.buffer), it.buffer.sampleRate, ctl.signal);
          setLufs((prev) => new Map(prev).set(it, r.integrated));
        } catch (e) {
          if (e instanceof Error && e.name === "AbortError") return;
          setLufs((prev) => new Map(prev).set(it, NaN));
        }
      }
      setMeasuring(false);
    })();
    return () => {
      ctl.abort();
      setMeasuring(false);
    };
  }, [match, items]);

  const gains = useMemo(() => (match ? matchGains(items.map((it) => lufs.get(it) ?? null)) : items.map(() => 0)), [match, items, lufs]);

  const plan = useMemo(() => {
    if (!rate) return null;
    return planMerge(
      items.map((it) => Math.round(it.buffer.duration * rate)),
      crossfade * rate,
      gap * rate,
    );
  }, [items, crossfade, gap, rate]);
  const total = plan ? plan.total / rate : 0;
  const sumLen = items.reduce((s, it) => s + it.buffer.duration, 0);

  /** The merged audio: files at another rate are resampled to the highest one first. */
  const build = async (onP?: (f: number, l: string) => void) => {
    if (!plan || items.length === 0) throw new Error("Add at least two files first.");
    const inputs = [];
    for (let i = 0; i < items.length; i++) {
      const b = items[i].buffer;
      onP?.(i / items.length, b.sampleRate === rate ? "Preparing" : "Converting sample rates");
      const buf = b.sampleRate === rate ? b : await toAudioBuffer(bufferChannels(b), b.sampleRate, rate);
      inputs.push({ channels: bufferChannels(buf), gainDb: gains[i] });
    }
    // Lengths after resampling can differ by a sample from the plan: re-plan on the real lengths.
    const real = planMerge(inputs.map((x) => x.channels[0].length), crossfade * rate, gap * rate);
    onP?.(1, "Joining");
    return { channels: mixMerge(inputs, real, outCh), sampleRate: rate };
  };

  const [previewBusy, setPreviewBusy] = useState(false);
  const preview = async () => {
    if (player.playing === "merged") return player.stop();
    setPreviewBusy(true);
    try {
      const { channels, sampleRate } = await build();
      void player.play("merged", channelsToBuffer(channels, sampleRate));
    } catch (e) {
      files.setErrors([e instanceof Error ? e.message : String(e)]);
    } finally {
      setPreviewBusy(false);
    }
  };
  useSpaceKey(() => void preview(), items.length > 1);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    player.stop();
    files.setItems((prev) => {
      const next = [...prev];
      const [it] = next.splice(from, 1);
      next.splice(to, 0, it);
      return next;
    });
    setAnnounce(`${items[from].name} moved to position ${to + 1} of ${items.length}.`);
    // Keep keyboard focus on the moved file's handle.
    requestAnimationFrame(() => listRef.current?.querySelectorAll<HTMLElement>("[data-handle]")[to]?.focus());
  };

  if (items.length === 0) {
    return (
      <Workbench>
        <EmptyDrop
          accept={AUDIO_ACCEPT}
          multiple
          onFiles={(f) => void files.add(f)}
          title="Add the audio files to join"
          subtitle="Two or more MP3, WAV, M4A, FLAC or Ogg files (or videos). Drop them here or click to browse; you can reorder them next."
          formatsLabel="Audio · stays on this device"
          busy={files.busy}
          errors={files.errors}
        />
      </Workbench>
    );
  }

  return (
    <Workbench>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Panel
          title={`Files · ${items.length}`}
          actions={
            <SecondaryButton onClick={() => (player.stop(), files.reset(), setLufs(new Map()))}>
              <RotateCcw size={13} /> Start over
            </SecondaryButton>
          }
        >
          <div className="space-y-3">
            <ol ref={listRef} className="kp-scroll max-h-[46vh] space-y-2 overflow-y-auto pr-1 lg:max-h-[360px]" aria-label="Files in merge order">
              {items.map((it, i) => (
                <li
                  key={idOf(it)}
                  draggable
                  onDragStart={(e) => {
                    setDragIdx(i);
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", String(i));
                  }}
                  onDragOver={(e) => {
                    if (dragIdx === null) return;
                    e.preventDefault();
                    setOverIdx(i);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIdx !== null) move(dragIdx, i);
                    setDragIdx(null);
                    setOverIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragIdx(null);
                    setOverIdx(null);
                  }}
                  className={cn(
                    "flex min-w-0 items-center gap-2 rounded-xl border-2 border-ink bg-white px-2 py-2 transition-shadow",
                    dragIdx === i && "opacity-50",
                    overIdx === i && dragIdx !== i && "ring-2 ring-violet",
                  )}
                >
                  <button
                    type="button"
                    data-handle
                    aria-label={`Reorder ${it.name}. Use the up and down arrow keys to move it`}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowUp") {
                        e.preventDefault();
                        move(i, i - 1);
                      }
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        move(i, i + 1);
                      }
                    }}
                    className="cursor-grab rounded-md p-1 text-ink-muted hover:bg-cream hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet active:cursor-grabbing"
                  >
                    <GripVertical size={16} aria-hidden="true" />
                  </button>
                  <span className="w-5 shrink-0 text-center font-mono text-[11px] font-bold text-ink-muted">{i + 1}</span>
                  <PlayToggle size="sm" playing={player.playing === `f${i}`} onPlay={() => void player.play(`f${i}`, it.buffer)} onStop={player.stop} label={it.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">{it.name}</p>
                    <p className="truncate font-mono text-[11px] text-ink-muted">
                      {audioDetail(it)}
                      {match && (
                        <>
                          {" · "}
                          {lufs.has(it) ? (
                            Number.isFinite(lufs.get(it)) ? (
                              <span className="text-ink">
                                {lufs.get(it)!.toFixed(1)} LUFS → {fmtDb(gains[i])} dB
                              </span>
                            ) : (
                              "silent, left as is"
                            )
                          ) : (
                            "measuring…"
                          )}
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center">
                    <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move ${it.name} up`} className="rounded-md p-1 text-ink hover:bg-cream disabled:opacity-30">
                      <ArrowUp size={15} />
                    </button>
                    <button type="button" onClick={() => move(i, i + 1)} disabled={i === items.length - 1} aria-label={`Move ${it.name} down`} className="rounded-md p-1 text-ink hover:bg-cream disabled:opacity-30">
                      <ArrowDown size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        player.stop();
                        files.remove(i);
                      }}
                      aria-label={`Remove ${it.name}`}
                      className="rounded-md p-1 text-ink-muted hover:bg-coral-soft hover:text-ink"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
            <p className="sr-only" aria-live="polite">
              {announce}
            </p>
            <FileDropZone accept={AUDIO_ACCEPT} multiple compact onFiles={(f) => void files.add(f)} title="Add files" subtitle="Drop more audio here or click" disabled={!!files.busy} />
            {files.busy && <Notice>Opening “{files.busy}”…</Notice>}
            {files.errors.map((e) => (
              <Notice key={e} tone="error">
                {e}
              </Notice>
            ))}
            <div className="flex flex-wrap items-center gap-3">
              <SecondaryButton onClick={() => void preview()} disabled={items.length < 2 || previewBusy}>
                {previewBusy ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : null}
                {player.playing === "merged" ? "Stop preview" : "Play the merged result"}
              </SecondaryButton>
              <span className="font-mono text-[12px] font-bold text-ink">
                {fmtTime(player.playing === "merged" ? player.pos : 0)} <span className="text-ink-muted">/ {fmtTime(total)}</span>
              </span>
            </div>
            <p className="text-[11px] text-ink-muted">Drag the handles or use the arrows to set the order. Space plays the merged result.</p>
          </div>
        </Panel>
        <Panel title="Merge">
          <div className="space-y-4">
            <Field label="Crossfade" htmlFor="mg-xf" hint="Equal-power: the outgoing file fades out while the next fades in.">
              <RangeInput id="mg-xf" min={0} max={10} step={0.1} value={crossfade} onChange={setCrossfade} format={(v) => `${v.toFixed(1)} s`} />
            </Field>
            <Field label="Gap" htmlFor="mg-gap" hint={crossfade > 0 ? "Off while a crossfade is set." : "Silence between files."}>
              <div className={crossfade > 0 ? "opacity-45" : ""} inert={crossfade > 0}>
                <RangeInput id="mg-gap" min={0} max={10} step={0.1} value={crossfade > 0 ? 0 : gap} onChange={setGap} format={(v) => `${v.toFixed(1)} s`} />
              </div>
            </Field>
            <div className="space-y-1">
              <Checkbox id="mg-match" checked={match} onChange={setMatch} label="Match loudness" />
              <p className="text-[11px] leading-snug text-ink-muted">
                {measuring ? (
                  <span className="inline-flex items-center gap-1">
                    <Loader2 size={11} className="animate-spin" aria-hidden="true" /> Measuring each file (LUFS)…
                  </span>
                ) : (
                  "Measures each file’s loudness and sets them all to the middle one. Gain only; a −1 dBTP limiter catches any peaks."
                )}
              </p>
            </div>
            <Meta>
              Total: <strong>{fmtTime(total)}</strong>
              {plan && plan.fades.some((f) => f > 0) ? ` (${fmtTime(sumLen)} minus crossfades)` : ""}
              {" · "}
              {outCh === 2 ? "stereo" : "mono"}, {(rate / 1000).toFixed(1)} kHz
            </Meta>
            {items.length < 2 && <Notice>Add at least one more file to merge.</Notice>}
            {new Set(items.map((it) => it.buffer.sampleRate)).size > 1 && <Notice>The files have different sample rates; they are converted to {(rate / 1000).toFixed(1)} kHz.</Notice>}
            <ExportBlock
              duration={total}
              sourceRate={rate}
              sourceChannels={outCh}
              baseName="merged"
              suffix="audio"
              actionLabel="Merge files"
              disabled={items.length < 2 || (match && measuring)}
              run={async (_c, onP) => {
                player.stop();
                const out = await build(onP);
                return { ...out, ceilingDb: match ? -1 : null };
              }}
            />
          </div>
        </Panel>
      </div>
    </Workbench>
  );
}
