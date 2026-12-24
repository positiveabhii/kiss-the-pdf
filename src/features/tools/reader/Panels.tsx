"use client";

import type { ReactNode } from "react";
import { Minus, Music2, Pause, Play, Plus, X } from "lucide-react";

import { SHORTCUTS } from "./keys";
import { FOCUS_SOUNDS } from "./music";
import { THEME_ORDER, THEMES, type ReaderSettings, type Theme } from "./settings";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export function ReaderPanel({ title, onClose, theme, children, wide = false }: { title: string; onClose: () => void; theme: Theme; children: ReactNode; wide?: boolean }) {
  const t = useT();
  return (
    <div
      role="dialog"
      aria-label={t(title)}
      className={`absolute bottom-16 right-2 z-30 flex max-h-[min(70vh,560px)] w-[calc(100%-1rem)] flex-col overflow-hidden rounded-2xl border-2 shadow-[4px_4px_0_0_rgba(0,0,0,0.35)] sm:right-4 ${wide ? "sm:w-[420px]" : "sm:w-[340px]"}`}
      style={{ background: theme.barBg, color: theme.barFg, borderColor: theme.barBorder, backdropFilter: "blur(8px)" }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-2 border-b px-4 py-2.5" style={{ borderColor: theme.barBorder }}>
        <h2 className="font-display text-[15px] font-extrabold">{t(title)}</h2>
        <button type="button" onClick={onClose} aria-label={t("Close {panel}", { panel: t(title).toLowerCase() })} className="rounded-full p-1.5 hover:bg-black/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet">
          <X size={16} />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 text-sm">{children}</div>
    </div>
  );
}

function Seg<T extends string>({ value, options, onChange, theme, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; theme: Theme; label: string }) {
  const t = useT();
  return (
    <div role="radiogroup" aria-label={t(label)} className="flex flex-wrap gap-1.5">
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
            {t(o.label)}
          </button>
        );
      })}
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  const t = useT();
  return (
    <div className="space-y-1.5 py-2">
      <div className="text-[11px] font-bold uppercase tracking-wider opacity-70">{t(label)}</div>
      {children}
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  const t = useT();
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1.5">
      <span>{t(label)}</span>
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
  const t = useT();
  return (
    <ReaderPanel title={msg("Display")} onClose={onClose} theme={theme}>
      <Row label={msg("Theme")}>
        <Seg label={msg("Theme")} theme={theme} value={s.theme} onChange={(v) => set({ theme: v })} options={THEME_ORDER.map((id) => ({ value: id, label: THEMES[id].label }))} />
      </Row>
      <Toggle label={msg("Warm light (less blue)")} checked={s.warm} onChange={(v) => set({ warm: v })} />
      {pdf && <Toggle label={msg("Dark pages in Night theme")} checked={s.darkPages} onChange={(v) => set({ darkPages: v })} />}
      <Row label={msg("Pages")}>
        <Seg label={msg("Pages")} theme={theme} value={s.layout} onChange={(v) => set({ layout: v })} options={[{ value: "auto", label: msg("Auto") }, { value: "double", label: msg("Two pages") }, { value: "single", label: msg("One page") }]} />
      </Row>
      <Row label={msg("Page turn")}>
        <Seg label={msg("Page turn")} theme={theme} value={s.anim} onChange={(v) => set({ anim: v })} options={[{ value: "flip", label: msg("Page flip") }, { value: "slide", label: msg("Gentle slide") }, { value: "none", label: msg("Instant") }]} />
      </Row>
      {flow && (
        <>
          <Row label={t("Text size · {size}px", { size: s.fontSize })}>
            <div className="flex items-center gap-2">
              <button type="button" aria-label={t("Smaller text")} onClick={() => set({ fontSize: Math.max(13, s.fontSize - 1) })} className="rounded-full border-2 p-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet" style={{ borderColor: theme.barBorder }}>
                <Minus size={14} />
              </button>
              <input type="range" min={13} max={32} value={s.fontSize} onChange={(e) => set({ fontSize: Number(e.target.value) })} aria-label={t("Text size")} className="min-w-0 flex-1 accent-violet-600" />
              <button type="button" aria-label={t("Bigger text")} onClick={() => set({ fontSize: Math.min(32, s.fontSize + 1) })} className="rounded-full border-2 p-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet" style={{ borderColor: theme.barBorder }}>
                <Plus size={14} />
              </button>
            </div>
          </Row>
          <Row label={msg("Font")}>
            <Seg label={msg("Font")} theme={theme} value={s.font} onChange={(v) => set({ font: v })} options={[{ value: "serif", label: msg("Serif") }, { value: "sans", label: msg("Sans") }, { value: "publisher", label: msg("Book's own") }]} />
          </Row>
          <Row label={msg("Line spacing")}>
            <Seg
              label={msg("Line spacing")}
              theme={theme}
              value={String(s.lineHeight)}
              onChange={(v) => set({ lineHeight: Number(v) })}
              options={[{ value: "1.35", label: msg("Tight") }, { value: "1.6", label: msg("Normal") }, { value: "1.9", label: msg("Loose") }]}
            />
          </Row>
          <Row label={msg("Margins")}>
            <Seg label={msg("Margins")} theme={theme} value={s.margin} onChange={(v) => set({ margin: v })} options={[{ value: "narrow", label: msg("Narrow") }, { value: "normal", label: msg("Normal") }, { value: "wide", label: msg("Wide") }]} />
          </Row>
          <Toggle label={msg("Justify text")} checked={s.justify} onChange={(v) => set({ justify: v })} />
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
  const t = useT();
  return (
    <ReaderPanel title={msg("Focus music")} onClose={onClose} theme={theme}>
      <p className="pb-2 text-xs opacity-75">{t("Calm loops from this site's own free music library, and noise made on your device. Nothing is streamed from elsewhere.")}</p>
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
                <span className="flex-1 font-semibold">{t(snd.label)}</span>
                <span className="text-[11px] opacity-60">{snd.kind === "track" ? t("Music") : t("Noise")}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <Row label={t("Volume · {percent}%", { percent: Math.round(volume * 100) })}>
        <input type="range" min={0} max={100} value={Math.round(volume * 100)} onChange={(e) => onVolume(Number(e.target.value) / 100)} aria-label={t("Music volume")} className="w-full accent-violet-600" />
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
  const t = useT();
  // The entry being read: the last one that starts at or before the current position.
  let active = -1;
  entries.forEach((e, i) => {
    if (e.target <= currentTarget) active = i;
  });
  return (
    <ReaderPanel title={msg("Contents")} onClose={onClose} theme={theme} wide>
      {loading ? (
        <p className="opacity-70">{t("Reading the contents…")}</p>
      ) : entries.length === 0 ? (
        <p className="opacity-70">{t("This book has no table of contents. Use the page slider or press G to jump to a page.")}</p>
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
  const t = useT();
  return (
    <ReaderPanel title={msg("Keyboard shortcuts")} onClose={onClose} theme={theme}>
      <dl className="space-y-1.5">
        {SHORTCUTS.map((s) => (
          <div key={s.does} className="flex items-baseline justify-between gap-3">
            <dt className="font-mono text-[12px] font-bold">{s.keys}</dt>
            <dd className="text-right text-xs opacity-80">{t(s.does)}</dd>
          </div>
        ))}
      </dl>
      <p className="pt-3 text-xs opacity-75">{t("Click or tap the right or left third of the page to turn it, or swipe on a touch screen. In focus mode the bars hide while you read; move the mouse or tap the middle to bring them back.")}</p>
    </ReaderPanel>
  );
}
