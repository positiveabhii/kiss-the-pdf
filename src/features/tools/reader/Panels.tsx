"use client";

import type { ReactNode } from "react";
import { Minus, Music2, Pause, Play, Plus, X } from "lucide-react";

import { SHORTCUTS } from "./keys";
import { FOCUS_SOUNDS } from "./music";
import { THEME_ORDER, THEMES, type ReaderSettings, type Theme } from "./settings";

export function ReaderPanel({ title, onClose, theme, children, wide = false }: { title: string; onClose: () => void; theme: Theme; children: ReactNode; wide?: boolean }) {
  return (
    <div
      role="dialog"
      aria-label={title}
      className={`absolute bottom-16 right-2 z-30 flex max-h-[min(70vh,560px)] w-[calc(100%-1rem)] flex-col overflow-hidden rounded-2xl border-2 shadow-[4px_4px_0_0_rgba(0,0,0,0.35)] sm:right-4 ${wide ? "sm:w-[420px]" : "sm:w-[340px]"}`}
      style={{ background: theme.barBg, color: theme.barFg, borderColor: theme.barBorder, backdropFilter: "blur(8px)" }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-2 border-b px-4 py-2.5" style={{ borderColor: theme.barBorder }}>
        <h2 className="font-display text-[15px] font-extrabold">{title}</h2>
        <button type="button" onClick={onClose} aria-label={`Close ${title.toLowerCase()}`} className="rounded-full p-1.5 hover:bg-black/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet">
          <X size={16} />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 text-sm">{children}</div>
    </div>
  );
}

function Seg<T extends string>({ value, options, onChange, theme, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; theme: Theme; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className="rounded-full border-2 px-3 py-1 text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            style={{ borderColor: theme.barBorder, background: on ? theme.barFg : "transparent", color: on ? theme.page : theme.barFg }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5 py-2">
      <div className="text-[11px] font-bold uppercase tracking-wider opacity-70">{label}</div>
      {children}
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1.5">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-violet-600" />
    </label>
  );
}

export function DisplayPanel({
  s,
  set,
  theme,
  flow,
  pdf,
  onClose,
}: {
  s: ReaderSettings;
  set: (patch: Partial<ReaderSettings>) => void;
  theme: Theme;
  flow: boolean;
  pdf: boolean;
  onClose: () => void;
}) {
  return (
    <ReaderPanel title="Display" onClose={onClose} theme={theme}>
      <Row label="Theme">
        <Seg label="Theme" theme={theme} value={s.theme} onChange={(v) => set({ theme: v })} options={THEME_ORDER.map((id) => ({ value: id, label: THEMES[id].label }))} />
      </Row>
      <Toggle label="Warm light (less blue)" checked={s.warm} onChange={(v) => set({ warm: v })} />
      {pdf && <Toggle label="Dark pages in Night theme" checked={s.darkPages} onChange={(v) => set({ darkPages: v })} />}
      <Row label="Pages">
        <Seg label="Pages" theme={theme} value={s.layout} onChange={(v) => set({ layout: v })} options={[{ value: "auto", label: "Auto" }, { value: "double", label: "Two pages" }, { value: "single", label: "One page" }]} />
      </Row>
      <Row label="Page turn">
        <Seg label="Page turn" theme={theme} value={s.anim} onChange={(v) => set({ anim: v })} options={[{ value: "flip", label: "Page flip" }, { value: "slide", label: "Gentle slide" }, { value: "none", label: "Instant" }]} />
      </Row>
      {flow && (
        <>
          <Row label={`Text size · ${s.fontSize}px`}>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Smaller text" onClick={() => set({ fontSize: Math.max(13, s.fontSize - 1) })} className="rounded-full border-2 p-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet" style={{ borderColor: theme.barBorder }}>
                <Minus size={14} />
              </button>
              <input type="range" min={13} max={32} value={s.fontSize} onChange={(e) => set({ fontSize: Number(e.target.value) })} aria-label="Text size" className="min-w-0 flex-1 accent-violet-600" />
              <button type="button" aria-label="Bigger text" onClick={() => set({ fontSize: Math.min(32, s.fontSize + 1) })} className="rounded-full border-2 p-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet" style={{ borderColor: theme.barBorder }}>
                <Plus size={14} />
              </button>
            </div>
          </Row>
          <Row label="Font">
            <Seg label="Font" theme={theme} value={s.font} onChange={(v) => set({ font: v })} options={[{ value: "serif", label: "Serif" }, { value: "sans", label: "Sans" }, { value: "publisher", label: "Book's own" }]} />
          </Row>
          <Row label="Line spacing">
            <Seg
              label="Line spacing"
              theme={theme}
              value={String(s.lineHeight)}
              onChange={(v) => set({ lineHeight: Number(v) })}
              options={[{ value: "1.35", label: "Tight" }, { value: "1.6", label: "Normal" }, { value: "1.9", label: "Loose" }]}
            />
          </Row>
          <Row label="Margins">
            <Seg label="Margins" theme={theme} value={s.margin} onChange={(v) => set({ margin: v })} options={[{ value: "narrow", label: "Narrow" }, { value: "normal", label: "Normal" }, { value: "wide", label: "Wide" }]} />
          </Row>
          <Toggle label="Justify text" checked={s.justify} onChange={(v) => set({ justify: v })} />
        </>
      )}
    </ReaderPanel>
  );
}

export function MusicPanel({
  current,
  loading,
  selected,
  volume,
  theme,
  onPick,
  onStop,
  onVolume,
  onClose,
}: {
  current: string | null;
  loading: string | null;
  selected: string;
  volume: number;
  theme: Theme;
  onPick: (id: string) => void;
  onStop: () => void;
  onVolume: (v: number) => void;
  onClose: () => void;
}) {
  return (
    <ReaderPanel title="Focus music" onClose={onClose} theme={theme}>
      <p className="pb-2 text-xs opacity-75">Calm loops from this site&apos;s own free music library, and noise made on your device. Nothing is streamed from elsewhere.</p>
      <ul className="space-y-1">
        {FOCUS_SOUNDS.map((snd) => {
          const playing = current === snd.id;
          return (
            <li key={snd.id}>
              <button
                type="button"
                onClick={() => (playing ? onStop() : onPick(snd.id))}
                aria-pressed={playing}
                className="flex w-full items-center gap-2.5 rounded-xl border-2 px-3 py-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                style={{ borderColor: playing || selected === snd.id ? theme.barBorder : "transparent" }}
              >
                {playing ? <Pause size={15} /> : loading === snd.id ? <Music2 size={15} className="animate-pulse" /> : <Play size={15} />}
                <span className="flex-1 font-semibold">{snd.label}</span>
                <span className="text-[11px] opacity-60">{snd.kind === "track" ? "Music" : "Noise"}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <Row label={`Volume · ${Math.round(volume * 100)}%`}>
        <input type="range" min={0} max={100} value={Math.round(volume * 100)} onChange={(e) => onVolume(Number(e.target.value) / 100)} aria-label="Music volume" className="w-full accent-violet-600" />
      </Row>
    </ReaderPanel>
  );
}

export function ContentsPanel({
  entries,
  loading,
  currentTarget,
  theme,
  onPick,
  onClose,
}: {
  entries: { label: string; depth: number; key: string; target: number }[];
  loading: boolean;
  currentTarget: number;
  theme: Theme;
  onPick: (i: number) => void;
  onClose: () => void;
}) {
  // The entry being read: the last one that starts at or before the current position.
  let active = -1;
  entries.forEach((e, i) => {
    if (e.target <= currentTarget) active = i;
  });
  return (
    <ReaderPanel title="Contents" onClose={onClose} theme={theme} wide>
      {loading ? (
        <p className="opacity-70">Reading the contents…</p>
      ) : entries.length === 0 ? (
        <p className="opacity-70">This book has no table of contents. Use the page slider or press G to jump to a page.</p>
      ) : (
        <ol className="space-y-0.5">
          {entries.map((e, i) => (
            <li key={e.key}>
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-current={i === active ? "true" : undefined}
                className="w-full rounded-lg px-2 py-1.5 text-left hover:bg-black/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                style={{ paddingLeft: 8 + Math.min(e.depth, 4) * 14, fontWeight: i === active ? 800 : 500 }}
              >
                {e.label}
              </button>
            </li>
          ))}
        </ol>
      )}
    </ReaderPanel>
  );
}

export function HelpPanel({ theme, onClose }: { theme: Theme; onClose: () => void }) {
  return (
    <ReaderPanel title="Keyboard shortcuts" onClose={onClose} theme={theme}>
      <dl className="space-y-1.5">
        {SHORTCUTS.map((s) => (
          <div key={s.does} className="flex items-baseline justify-between gap-3">
            <dt className="font-mono text-[12px] font-bold">{s.keys}</dt>
            <dd className="text-right text-xs opacity-80">{s.does}</dd>
          </div>
        ))}
      </dl>
      <p className="pt-3 text-xs opacity-75">Click or tap the right or left third of the page to turn it, or swipe on a touch screen. In focus mode the bars hide while you read; move the mouse or tap the middle to bring them back.</p>
    </ReaderPanel>
  );
}
