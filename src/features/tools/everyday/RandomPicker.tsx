"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { History, RotateCcw, Shuffle, Trash2, Trophy } from "lucide-react";
import { Checkbox, Field, Notice, RangeInput, TextArea } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { cryptoRng, parseList, segmentAt, shuffle, spinTarget } from "./random-core";
import { ActionButton, audioContext } from "./shared";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { loadFamily } from "@/features/tools/fonts/font-loader";
import { familyFor } from "./theme-fonts";
import { labelColor, segmentColor, WHEEL_BY_ID, WHEEL_THEMES, type WheelTheme } from "./wheel-themes";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLES: Record<string, string> = {
  names: "Aarav\nMaya\nNoah\nPriya\nLiam\nSofia\nArjun\nEmma",
  yesno: "Yes\nNo",
  food: "Pizza\nBiryani\nSushi\nTacos\nPasta\nDosa\nBurgers\nRamen",
};

function tick() {
  try {
    const ctx = audioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 1800;
    o.type = "triangle";
    g.gain.setValueAtTime(0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.03);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.035);
  } catch {
    /* audio unavailable */
  }
}

function Pointer({ t, r }: { t: WheelTheme; r: number }) {
  const common = { fill: t.pointerColor, stroke: t.pointerStroke, strokeWidth: 2.5, strokeLinejoin: "round" as const };
  switch (t.pointer) {
    case "pin":
      return <path d={`M${r - 7} 1a7 7 0 1 1 14 0L${r} 18Z`} {...common} />;
    case "arrow":
      return <path d={`M${r - 10} -3H${r + 10}V4L${r} 20L${r - 10} 4Z`} {...common} />;
    case "notch":
      return <path d={`M${r - 7} -3h14v3l-7 12l-7-12z`} {...common} strokeWidth={1.5} />;
    default:
      return <path d={`M${r - 9} -3 L${r + 9} -3 L${r} 16 Z`} {...common} />;
  }
}

function Hub({ t, r }: { t: WheelTheme; r: number }) {
  switch (t.hub) {
    case "ring":
      return (
        <>
          <circle cx={r} cy={r} r="14" fill={t.hubColor} stroke={t.hubStroke} strokeWidth="2.5" />
          <circle cx={r} cy={r} r="7" fill="none" stroke={t.hubStroke} strokeWidth="1.5" />
        </>
      );
    case "star": {
      const pts = Array.from({ length: 16 }, (_, i) => {
        const a = (i * Math.PI) / 8 - Math.PI / 2;
        const rad = i % 2 ? 8 : 15;
        return `${(r + rad * Math.cos(a)).toFixed(2)},${(r + rad * Math.sin(a)).toFixed(2)}`;
      }).join(" ");
      return <polygon points={pts} fill={t.hubColor} stroke={t.hubStroke} strokeWidth="1.5" strokeLinejoin="round" />;
    }
    case "dot":
      return (
        <>
          <circle cx={r} cy={r} r="10" fill={t.hubColor} stroke={t.hubStroke} strokeWidth="2" />
          <circle cx={r} cy={r} r="3.5" fill={t.hubStroke} />
        </>
      );
    default:
      return <circle cx={r} cy={r} r="12" fill={t.hubColor} stroke={t.hubStroke} strokeWidth="3" />;
  }
}

function Rim({ t, r }: { t: WheelTheme; r: number }) {
  switch (t.rim) {
    case "thick":
      return <circle cx={r} cy={r} r={r - 3} fill="none" stroke={t.rimColor} strokeWidth="6" />;
    case "double":
      return (
        <>
          <circle cx={r} cy={r} r={r} fill="none" stroke={t.rimColor} strokeWidth="3" />
          <circle cx={r} cy={r} r={r - 6} fill="none" stroke={t.rimColor} strokeWidth="1" />
        </>
      );
    case "lights":
      return (
        <>
          <circle cx={r} cy={r} r={r - 4} fill="none" stroke={t.rimColor} strokeWidth="8" />
          {Array.from({ length: 20 }, (_, i) => {
            const a = (i / 20) * Math.PI * 2;
            return <circle key={i} cx={r + (r - 4) * Math.cos(a)} cy={r + (r - 4) * Math.sin(a)} r="1.9" fill={t.lightColor} />;
          })}
        </>
      );
    case "none":
      return null;
    default:
      return <circle cx={r} cy={r} r={r} fill="none" stroke={t.rimColor} strokeWidth="3" />;
  }
}

function Wheel({ items, rotation, duration, onEnd, theme: t, compact = false }: { items: string[]; rotation: number; duration: number; onEnd?: () => void; theme: WheelTheme; compact?: boolean }) {
  const n = Math.max(1, items.length);
  const seg = 360 / n;
  const r = 100;
  const pt = (deg: number, rad = r) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [r + rad * Math.cos(a), r + rad * Math.sin(a)];
  };
  const fontSize = Math.max(5, Math.min(13, 260 / n, 140 / Math.max(...items.map((s) => s.length), 4)));
  const inset = t.rim === "thick" || t.rim === "lights" ? 15 : 10;
  return (
    <div className={cn("relative mx-auto aspect-square w-full", !compact && "max-w-[min(420px,52dvh)]")}>
      <svg viewBox="-4 -4 208 208" className={cn("h-full w-full", t.shadow && (compact ? "drop-shadow-[2px_2px_0_var(--color-ink)]" : "drop-shadow-[4px_4px_0_var(--color-ink)]"))} aria-hidden="true">
        <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "100px 100px", transition: duration ? `transform ${duration}ms cubic-bezier(0.12, 0.6, 0.08, 1)` : "none" }} onTransitionEnd={onEnd}>
          {items.length <= 1 && <circle cx={r} cy={r} r={r} fill={items.length ? t.colors[0] : "#e7e5e4"} stroke={t.stroke} strokeWidth="2" />}
          {items.length > 1 &&
            items.map((name, i) => {
              const [x0, y0] = pt(i * seg);
              const [x1, y1] = pt((i + 1) * seg);
              return <path key={i} d={`M${r} ${r}L${x0} ${y0}A${r} ${r} 0 ${seg > 180 ? 1 : 0} 1 ${x1} ${y1}Z`} fill={segmentColor(t, i, n)} stroke={t.stroke} strokeWidth={n > 80 ? 0.4 : t.strokeWidth} />;
            })}
          {!compact &&
            n <= 120 &&
            items.map((name, i) => {
              const mid = (i + 0.5) * seg;
              const label = name.length > 18 ? `${name.slice(0, 17)}…` : name;
              return (
                <text
                  key={`t${i}`}
                  x={2 * r - inset}
                  y={r}
                  transform={`rotate(${mid - 90} ${r} ${r})`}
                  textAnchor="end"
                  dominantBaseline="central"
                  fontSize={fontSize}
                  fontWeight={700}
                  fontFamily={familyFor(t.font)}
                  fill={labelColor(items.length > 1 ? segmentColor(t, i, n) : t.colors[0])}
                >
                  {label}
                </text>
              );
            })}
          <Rim t={t} r={r} />
        </g>
        <Hub t={t} r={r} />
        <Pointer t={t} r={r} />
      </svg>
    </div>
  );
}

/** Random name picker with a spinning wheel, instant draws of several winners, and remove-winner mode. */
export default function RandomPicker({ view = "wheel", preset = "names" }: { view?: string; preset?: string }) {
  const t = useT();
  const [text, setText] = useState(SAMPLES[preset] ?? SAMPLES.names);
  const [mode, setMode] = useState<"wheel" | "instant">(view === "instant" ? "instant" : "wheel");
  const [removeWinner, setRemoveWinner] = useState(false);
  const [sound, setSound] = useState(true);
  const [howMany, setHowMany] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [duration, setDuration] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [pending, setPending] = useState<number | null>(null);
  const [winners, setWinners] = useState<string[]>([]);
  const [themeId, setThemeId] = useState("classic");
  const theme = WHEEL_BY_ID.get(themeId) ?? WHEEL_THEMES[0];
  useEffect(() => {
    void loadFamily(theme.font);
  }, [theme]);

  const [history, setHistory] = useState<string[]>([]);
  const [drawn, setDrawn] = useState<string[]>([]);
  const lastSeg = useRef(-1);
  const raf = useRef(0);
  const start = useRef({ t: 0, from: 0, to: 0 });

  const items = useMemo(() => parseList(text), [text]);
  // Thumbnails show the visitor's own wheel (up to 12 segments) in each theme.
  const thumbItems = useMemo(() => (items.length >= 2 ? items.slice(0, 12) : Array.from({ length: 8 }, (_, i) => String(i))), [items]);
  const duplicates = items.length - new Set(items).size;

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const spin = () => {
    if (items.length < 2 || spinning) return;
    const index = cryptoRng(items.length);
    const fraction = 0.15 + cryptoRng(700) / 1000;
    const turns = reduced ? 1 : 6 + cryptoRng(3);
    const to = spinTarget(rotation, index, items.length, turns, fraction);
    const ms = reduced ? 600 : 4800 + cryptoRng(1200);
    setPending(index);
    setSpinning(true);
    setDuration(ms);
    setRotation(to);
    // Tick as each segment passes the pointer (estimates the eased angle over time).
    if (sound && !reduced) {
      start.current = { t: performance.now(), from: rotation, to };
      lastSeg.current = segmentAt(rotation, items.length);
      const loop = () => {
        const p = Math.min(1, (performance.now() - start.current.t) / ms);
        const eased = 1 - Math.pow(1 - p, 4);
        const ang = start.current.from + (start.current.to - start.current.from) * eased;
        const s = segmentAt(ang, items.length);
        if (s !== lastSeg.current) {
          lastSeg.current = s;
          tick();
        }
        if (p < 1) raf.current = requestAnimationFrame(loop);
      };
      raf.current = requestAnimationFrame(loop);
    }
  };

  const finish = () => {
    if (pending === null) return;
    cancelAnimationFrame(raf.current);
    const name = items[pending];
    setWinners([name]);
    setHistory((h) => [name, ...h].slice(0, 50));
    setSpinning(false);
    setPending(null);
    setDuration(0);
    if (removeWinner) {
      // Remove one occurrence of the winner; normalise rotation so the wheel doesn't jump.
      const list = items.slice();
      list.splice(pending, 1);
      setText(list.join("\n"));
      setRotation((r) => r % 360);
    }
  };

  const drawInstant = () => {
    if (!items.length) return;
    const n = Math.min(howMany, items.length);
    const picked = shuffle(items).slice(0, n);
    setDrawn(picked);
    setHistory((h) => [...picked, ...h].slice(0, 50));
    if (removeWinner) {
      const list = items.slice();
      for (const p of picked) list.splice(list.indexOf(p), 1);
      setText(list.join("\n"));
    }
  };

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="kp-scroll min-w-0 space-y-3 lg:max-h-[calc(100dvh-170px)] lg:overflow-auto lg:pr-1">
        <Panel
          title={t("Entries · {count}", { count: items.length })}
          actions={
            <>
              <button type="button" onClick={() => setText(shuffle(items).join("\n"))} disabled={items.length < 2} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft disabled:opacity-30">
                <Shuffle size={13} />{" "}{t("Shuffle")}
              </button>
              <button type="button" onClick={() => setText([...items].sort((a, b) => a.localeCompare(b)).join("\n"))} disabled={items.length < 2} className="rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft disabled:opacity-30">
                A–Z
              </button>
            </>
          }
        >
          <TextArea id="rp-list" aria-label={t("Entries, one per line")} rows={9} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("One name per line\n(or paste a comma-separated list)")} className="kp-scroll font-mono text-[13px]" />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {Object.entries({ names: msg("Names"), yesno: msg("Yes / No"), food: msg("Food") }).map(([k, label]) => (
              <button key={k} type="button" onClick={() => setText(SAMPLES[k])} className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-[11px] font-bold text-ink hover:bg-butter-soft">
                {t(label)}
              </button>
            ))}
            {duplicates > 0 && (
              <button type="button" onClick={() => setText([...new Set(items)].join("\n"))} className="rounded-full border-2 border-ink bg-butter-soft px-2.5 py-0.5 text-[11px] font-bold text-ink">
                {duplicates > 1 ? t("Remove {count} duplicates", { count: duplicates }) : t("Remove 1 duplicate")}
              </button>
            )}
            <button type="button" onClick={() => setText("")} className="ml-auto inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold text-ink-muted hover:text-ink">
              <Trash2 size={12} />{" "}{t("Clear")}
            </button>
          </div>
        </Panel>
        <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <SegmentedControl
            size="sm"
            label={msg("Mode")}
            value={mode}
            onChange={setMode}
            options={[
              { value: "wheel", label: msg("Spin the wheel") },
              { value: "instant", label: msg("Instant draw") },
            ]}
          />
          {mode === "instant" && (
            <Field label={msg("How many winners")} htmlFor="rp-n">
              <RangeInput id="rp-n" min={1} max={Math.max(1, Math.min(50, items.length))} value={Math.min(howMany, Math.max(1, items.length))} onChange={setHowMany} />
            </Field>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Checkbox id="rp-remove" label={msg("Remove winner from the list")} checked={removeWinner} onChange={setRemoveWinner} />
            {mode === "wheel" && <Checkbox id="rp-sound" label={msg("Tick sound")} checked={sound} onChange={setSound} />}
          </div>
        </div>
        {mode === "wheel" && (
          <Panel title={msg("Wheel themes")}>
            <div>
              <TemplateGallery
                title={msg("Wheel themes")}
                templates={WHEEL_THEMES}
                selectedId={themeId}
                onSelect={(th) => setThemeId(th.id)}
                columns="grid-cols-3"
                previewClassName="aspect-square p-2"
                renderPreview={(th) => (
                  <div className="h-full w-full rounded-lg p-1" style={{ background: th.bg }}>
                    <Wheel items={thumbItems} rotation={0} duration={0} theme={th} compact />
                  </div>
                )}
              />
              <p className="mt-2 text-[11px] text-ink-muted">{t("Themes change only the look. The odds stay equal for every entry.")}</p>
            </div>
          </Panel>
        )}
      </div>

      <div className="min-w-0 space-y-3">
        {mode === "wheel" ? (
          <div className="rounded-xl border-2 border-ink p-4 shadow-chunky-sm" style={{ background: theme.bg, color: theme.fg }}>
            <button type="button" onClick={spin} disabled={items.length < 2 || spinning} aria-label={t("Spin the wheel")} className="block w-full cursor-pointer disabled:cursor-default">
              <Wheel items={items} rotation={rotation} duration={duration} onEnd={finish} theme={theme} />
            </button>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <ActionButton onClick={spin} disabled={items.length < 2 || spinning} className="min-w-40">
                {spinning ? t("Spinning…") : t("Spin")}
              </ActionButton>
            </div>
            <p className="mt-3 min-h-[2.25rem] text-center font-display text-2xl font-extrabold" style={{ color: theme.fg }} aria-live="assertive">
              {!spinning && winners[0] ? (
                <span className="inline-flex items-center gap-2" style={{ fontFamily: familyFor(theme.font) }}>
                  <Trophy size={22} aria-hidden="true" /> {winners[0]}
                </span>
              ) : spinning ? (
                ""
              ) : items.length < 2 ? (
                <span className="text-sm font-semibold">{t("Add at least two entries to spin.")}</span>
              ) : (
                <span className="text-sm font-semibold">{t("Click the wheel or press Spin.")}</span>
              )}
            </p>
          </div>
        ) : (
          <Panel title={drawn.length ? t("Winners · {count}", { count: drawn.length }) : msg("Winners")} actions={drawn.length ? <CopyButton text={drawn.map((d, i) => `${i + 1}. ${d}`).join("\n")} label={msg("Copy")} /> : undefined}>
            <ActionButton onClick={drawInstant} disabled={!items.length} className="w-full">
              <Shuffle size={16} /> {t("Draw {count}", { count: Math.min(howMany, Math.max(1, items.length)) })}
            </ActionButton>
            <ol className="kp-scroll mt-3 max-h-[45vh] space-y-1.5 overflow-auto" aria-live="polite">
              {drawn.map((d, i) => (
                <li key={`${d}-${i}`} className={cn("flex items-center gap-3 rounded-lg border-2 border-ink px-3 py-2", i === 0 ? "bg-butter" : "bg-white")}>
                  <span className="font-mono text-xs font-bold text-ink-muted">{i + 1}</span>
                  <span className="font-display text-lg font-extrabold text-ink">{d}</span>
                </li>
              ))}
            </ol>
          </Panel>
        )}
        {history.length > 0 && (
          <Panel
            title={
              <span className="inline-flex items-center gap-1.5">
                <History size={13} />{" "}{t("History")}
              </span>
            }
            actions={
              <button type="button" onClick={() => setHistory([])} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                <RotateCcw size={12} />{" "}{t("Clear")}
              </button>
            }
          >
            <p className="kp-scroll max-h-20 overflow-auto text-sm text-ink">{history.map((h, i) => `${history.length - i}. ${h}`).join("  ·  ")}</p>
          </Panel>
        )}
        <Notice>{t("Winners are chosen with your browser's cryptographic random generator before the wheel starts, so every entry has exactly the same chance. Nothing is uploaded.")}</Notice>
      </div>
    </div>
  );
}
