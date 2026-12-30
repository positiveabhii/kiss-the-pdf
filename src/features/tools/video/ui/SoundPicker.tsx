"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Loader2, Pause, Play, Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatSoundDuration, LICENSE_NOTE, librarySoundFile, searchSounds, SOUND_CATEGORIES, type LibrarySound } from "../media/library";
import { Pills } from "./common";

type Kind = "music" | "sfx";

/**
 * Browse the site's sound library: search, filter, preview and pick.
 * `onPick` gets the sound as a File (fetched from this site, not uploaded anywhere).
 */
export function SoundPicker({
  onPick,
  kinds = ["music", "sfx"],
  pickLabel = (s) => `Add ${s.name}`,
  picked,
  maxHeight = "max-h-[340px]",
}: {
  onPick: (file: File, sound: LibrarySound) => void | Promise<void>;
  kinds?: Kind[];
  pickLabel?: (s: LibrarySound) => string;
  picked?: string | null;
  maxHeight?: string;
}) {
  const [kind, setKind] = useState<Kind>(kinds[0]);
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => audio.current?.pause(), []);
  const list = useMemo(() => searchSounds(query, { kind, category: category as never }), [query, kind, category]);
  const cats = SOUND_CATEGORIES.filter((c) => c.kind === kind);

  const preview = (s: LibrarySound) => {
    audio.current?.pause();
    if (playing === s.id) {
      setPlaying(null);
      return;
    }
    const a = new Audio(s.file);
    a.onended = () => setPlaying((p) => (p === s.id ? null : p));
    audio.current = a;
    setPlaying(s.id);
    a.play().catch(() => setPlaying(null));
  };
  const pick = async (s: LibrarySound) => {
    setBusy(s.id);
    setError(null);
    try {
      await onPick(await librarySoundFile(s), s);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-2">
      {kinds.length > 1 && (
        <Pills
          label="Kind of sound"
          value={kind}
          onChange={(k) => {
            setKind(k);
            setCategory("all");
          }}
          options={kinds.map((k) => ({ value: k, label: k === "music" ? "Music" : "Sound effects" }))}
        />
      )}
      <label className="flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2 py-1">
        <Search size={13} className="shrink-0 text-ink-soft" aria-hidden="true" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={kind === "music" ? "Search: calm, upbeat, piano…" : "Search: whoosh, pop, click…"} aria-label="Search sounds" className="min-w-0 flex-1 bg-transparent text-xs text-ink placeholder:text-ink-muted focus:outline-none" />
      </label>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Category">
        {[{ id: "all", label: "All" }, ...cats].map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={category === c.id}
            onClick={() => setCategory(c.id)}
            className={cn("rounded-full border px-2 py-0.5 text-[10.5px] font-semibold", category === c.id ? "border-ink bg-ink text-white underline decoration-2 underline-offset-2" : "border-ink/15 text-ink-soft hover:border-ink")}
          >
            {c.label}
          </button>
        ))}
      </div>
      <ul className={cn("space-y-1 overflow-y-auto pr-0.5", maxHeight)}>
        {list.map((s) => (
          <li key={s.id} className={cn("flex items-center gap-2 rounded-lg border-2 bg-white p-1.5", picked === s.id ? "border-ink" : "border-ink/15")}>
            <button type="button" onClick={() => preview(s)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-mint text-ink" aria-label={`${playing === s.id ? "Stop" : "Play"} ${s.name}`}>
              {playing === s.id ? <Pause size={13} aria-hidden="true" /> : <Play size={13} className="translate-x-px" aria-hidden="true" />}
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-bold text-ink">
                {s.name} <span className="font-mono text-[10px] font-normal text-ink-muted">{formatSoundDuration(s.durationSec)}</span>
              </p>
              <p className="truncate text-[10.5px] text-ink-muted">
                {[s.bpm ? `${s.bpm} bpm` : null, s.loop ? "loops" : null, ...s.tags.slice(0, 3)].filter(Boolean).join(" · ")}
              </p>
            </div>
            <button type="button" onClick={() => void pick(s)} disabled={!!busy} className="rounded-md p-1 text-ink hover:bg-lilac-soft disabled:opacity-40" aria-label={pickLabel(s)} title={pickLabel(s)}>
              {busy === s.id ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : picked === s.id ? <Check size={15} aria-hidden="true" /> : <Plus size={15} aria-hidden="true" />}
            </button>
          </li>
        ))}
        {!list.length && <li className="p-2 text-xs text-ink-muted">No sounds match.</li>}
      </ul>
      {error && <p className="text-[11px] font-semibold text-ink">{error}</p>}
      <p className="text-[10.5px] text-ink-muted">{LICENSE_NOTE}. Made for this site, no credit needed.</p>
    </div>
  );
}
