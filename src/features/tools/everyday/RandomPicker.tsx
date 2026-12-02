"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { History, RotateCcw, Shuffle, Trash2, Trophy } from "lucide-react";
import { Checkbox, Field, Notice, RangeInput, TextArea } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { cryptoRng, parseList, segmentAt, shuffle, spinTarget } from "./random-core";
import { ActionButton, audioContext } from "./shared";

const SAMPLES: Record<string, string> = {
  names: "Aarav\nMaya\nNoah\nPriya\nLiam\nSofia\nArjun\nEmma",
  yesno: "Yes\nNo",
  food: "Pizza\nBiryani\nSushi\nTacos\nPasta\nDosa\nBurgers\nRamen",
};

const COLORS = ["--color-violet", "--color-butter", "--color-mint", "--color-coral", "--color-sky", "--color-pink", "--color-teal", "--color-peach", "--color-lime", "--color-lilac"];
const DARK_TEXT_ON = new Set(["--color-violet"]);

/** Segment colour; the last segment never matches the first one it touches. */
function colorFor(i: number, n: number): string {
  let c = i % COLORS.length;
  if (n > 1 && i === n - 1 && c === 0) c = 2;
  return COLORS[c];
}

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

function Wheel({ items, rotation, duration, onEnd }: { items: string[]; rotation: number; duration: number; onEnd: () => void }) {
  const n = Math.max(1, items.length);
  const seg = 360 / n;
  const r = 100;
  const pt = (deg: number, rad = r) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [r + rad * Math.cos(a), r + rad * Math.sin(a)];
  };
  const fontSize = Math.max(5, Math.min(13, 260 / n, 140 / Math.max(...items.map((s) => s.length), 4)));
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[min(420px,52dvh)]">
      <svg viewBox="-4 -4 208 208" className="h-full w-full drop-shadow-[4px_4px_0_var(--color-ink)]" aria-hidden="true">
        <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "100px 100px", transition: duration ? `transform ${duration}ms cubic-bezier(0.12, 0.6, 0.08, 1)` : "none" }} onTransitionEnd={onEnd}>
          {items.length === 0 && <circle cx={r} cy={r} r={r} fill="var(--color-stone-soft)" stroke="var(--color-ink)" strokeWidth="2" />}
          {items.length === 1 && <circle cx={r} cy={r} r={r} fill={`var(${COLORS[0]})`} stroke="var(--color-ink)" strokeWidth="2" />}
          {items.length > 1 &&
            items.map((name, i) => {
              const [x0, y0] = pt(i * seg);
              const [x1, y1] = pt((i + 1) * seg);
              const color = colorFor(i, n);
              return <path key={i} d={`M${r} ${r}L${x0} ${y0}A${r} ${r} 0 ${seg > 180 ? 1 : 0} 1 ${x1} ${y1}Z`} fill={`var(${color})`} stroke="var(--color-ink)" strokeWidth={n > 80 ? 0.4 : 1.2} />;
            })}
          {n <= 120 &&
            items.map((name, i) => {
              const mid = (i + 0.5) * seg;
              const color = colorFor(i, n);
              const label = name.length > 18 ? `${name.slice(0, 17)}…` : name;
              return (
                <text
                  key={`t${i}`}
                  x={2 * r - 10}
                  y={r}
                  transform={`rotate(${mid - 90} ${r} ${r})`}
                  textAnchor="end"
                  dominantBaseline="central"
                  fontSize={fontSize}
                  fontWeight={700}
                  fill={DARK_TEXT_ON.has(color) ? "#ffffff" : "var(--color-ink)"}
                >
                  {label}
                </text>
              );
            })}
          <circle cx={r} cy={r} r={r} fill="none" stroke="var(--color-ink)" strokeWidth="3" />
        </g>
        <circle cx={r} cy={r} r="12" fill="var(--color-cream)" stroke="var(--color-ink)" strokeWidth="3" />
        <path d={`M${r - 9} -3 L${r + 9} -3 L${r} 16 Z`} fill="var(--color-coral)" stroke="var(--color-ink)" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** Random name picker with a spinning wheel, instant draws of several winners, and remove-winner mode. */
export default function RandomPicker({ view = "wheel", preset = "names" }: { view?: string; preset?: string }) {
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
  const [history, setHistory] = useState<string[]>([]);
  const [drawn, setDrawn] = useState<string[]>([]);
  const lastSeg = useRef(-1);
  const raf = useRef(0);
  const start = useRef({ t: 0, from: 0, to: 0 });

  const items = useMemo(() => parseList(text), [text]);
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
      <div className="min-w-0 space-y-3">
        <Panel
          title={`Entries · ${items.length}`}
          actions={
            <>
              <button type="button" onClick={() => setText(shuffle(items).join("\n"))} disabled={items.length < 2} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft disabled:opacity-30">
                <Shuffle size={13} /> Shuffle
              </button>
              <button type="button" onClick={() => setText([...items].sort((a, b) => a.localeCompare(b)).join("\n"))} disabled={items.length < 2} className="rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft disabled:opacity-30">
                A–Z
              </button>
            </>
          }
        >
          <TextArea id="rp-list" aria-label="Entries, one per line" rows={9} value={text} onChange={(e) => setText(e.target.value)} placeholder={"One name per line\n(or paste a comma-separated list)"} className="kp-scroll font-mono text-[13px]" />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {Object.entries({ names: "Names", yesno: "Yes / No", food: "Food" }).map(([k, label]) => (
              <button key={k} type="button" onClick={() => setText(SAMPLES[k])} className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-[11px] font-bold text-ink hover:bg-butter-soft">
                {label}
              </button>
            ))}
            {duplicates > 0 && (
              <button type="button" onClick={() => setText([...new Set(items)].join("\n"))} className="rounded-full border-2 border-ink bg-butter-soft px-2.5 py-0.5 text-[11px] font-bold text-ink">
                Remove {duplicates} duplicate{duplicates > 1 ? "s" : ""}
              </button>
            )}
            <button type="button" onClick={() => setText("")} className="ml-auto inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold text-ink-muted hover:text-ink">
              <Trash2 size={12} /> Clear
            </button>
          </div>
        </Panel>
        <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <SegmentedControl
            size="sm"
            label="Mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "wheel", label: "Spin the wheel" },
              { value: "instant", label: "Instant draw" },
            ]}
          />
          {mode === "instant" && (
            <Field label="How many winners" htmlFor="rp-n">
              <RangeInput id="rp-n" min={1} max={Math.max(1, Math.min(50, items.length))} value={Math.min(howMany, Math.max(1, items.length))} onChange={setHowMany} />
            </Field>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Checkbox id="rp-remove" label="Remove winner from the list" checked={removeWinner} onChange={setRemoveWinner} />
            {mode === "wheel" && <Checkbox id="rp-sound" label="Tick sound" checked={sound} onChange={setSound} />}
          </div>
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        {mode === "wheel" ? (
          <div className="rounded-xl border-2 border-ink bg-cream p-4 shadow-chunky-sm">
            <button type="button" onClick={spin} disabled={items.length < 2 || spinning} aria-label="Spin the wheel" className="block w-full cursor-pointer disabled:cursor-default">
              <Wheel items={items} rotation={rotation} duration={duration} onEnd={finish} />
            </button>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <ActionButton onClick={spin} disabled={items.length < 2 || spinning} className="min-w-40">
                {spinning ? "Spinning…" : "Spin"}
              </ActionButton>
            </div>
            <p className="mt-3 min-h-[2.25rem] text-center font-display text-2xl font-extrabold text-ink" aria-live="assertive">
              {!spinning && winners[0] ? (
                <span className="inline-flex items-center gap-2">
                  <Trophy size={22} className="text-violet" aria-hidden="true" /> {winners[0]}
                </span>
              ) : spinning ? (
                ""
              ) : items.length < 2 ? (
                <span className="text-sm font-semibold text-ink-muted">Add at least two entries to spin.</span>
              ) : (
                <span className="text-sm font-semibold text-ink-muted">Click the wheel or press Spin.</span>
              )}
            </p>
          </div>
        ) : (
          <Panel title={drawn.length ? `Winners · ${drawn.length}` : "Winners"} actions={drawn.length ? <CopyButton text={drawn.map((d, i) => `${i + 1}. ${d}`).join("\n")} label="Copy" /> : undefined}>
            <ActionButton onClick={drawInstant} disabled={!items.length} className="w-full">
              <Shuffle size={16} /> Draw {Math.min(howMany, Math.max(1, items.length))}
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
                <History size={13} /> History
              </span>
            }
            actions={
              <button type="button" onClick={() => setHistory([])} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                <RotateCcw size={12} /> Clear
              </button>
            }
          >
            <p className="kp-scroll max-h-20 overflow-auto text-sm text-ink">{history.map((h, i) => `${history.length - i}. ${h}`).join("  ·  ")}</p>
          </Panel>
        )}
        <Notice>Winners are chosen with your browser&apos;s cryptographic random generator before the wheel starts, so every entry has exactly the same chance. Nothing is uploaded.</Notice>
      </div>
    </div>
  );
}
