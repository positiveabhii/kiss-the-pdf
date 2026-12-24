"use client";

import { useRef, useState } from "react";
import { Ban, Keyboard } from "lucide-react";
import { Checkbox } from "@/features/tools/core/ui";
import { CopyButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { comboLabel, jsCondition, keyLabel, locationName, logLine, logText, type KeyInfo } from "./keyboard-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const MAX_LOG = 200;
const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

function toInfo(e: React.KeyboardEvent): KeyInfo {
  const n = e.nativeEvent;
  return {
    type: e.type,
    key: e.key,
    code: e.code,
    keyCode: n.keyCode,
    which: n.which,
    charCode: n.charCode,
    location: e.location,
    ctrlKey: e.ctrlKey,
    shiftKey: e.shiftKey,
    altKey: e.altKey,
    metaKey: e.metaKey,
    repeat: e.repeat,
    isComposing: n.isComposing,
    time: performance.now(),
  };
}

/** Shows everything a KeyboardEvent carries, with a log of recent events. */
export default function KeyboardEventTester() {
  const t = useT();
  const [last, setLast] = useState<KeyInfo | null>(null);
  const [log, setLog] = useState<KeyInfo[]>([]);
  const [block, setBlock] = useState(false);
  const [showKeyup, setShowKeyup] = useState(true);
  const [showKeypress, setShowKeypress] = useState(false);
  const [focused, setFocused] = useState(false);
  const lastEsc = useRef(0);
  const areaRef = useRef<HTMLDivElement>(null);
  const mac = isMac();

  const record = (e: React.KeyboardEvent) => {
    const info = toInfo(e);
    if (block) {
      // Two quick presses of Escape always release the keyboard.
      if (e.type === "keydown" && e.key === "Escape") {
        if (info.time - lastEsc.current < 600) {
          areaRef.current?.blur();
          return;
        }
        lastEsc.current = info.time;
      }
      e.preventDefault();
    }
    if (e.type === "keyup" && !showKeyup) return;
    if (e.type === "keypress" && !showKeypress) return;
    if (e.type !== "keyup") setLast(info);
    setLog((l) => {
      const next = [info, ...l];
      return next.length > MAX_LOG ? next.slice(0, MAX_LOG) : next;
    });
  };

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className="min-w-0 space-y-3">
        <div
          ref={areaRef}
          tabIndex={0}
          role="textbox"
          aria-label={t("Keyboard capture area. Press any key.")}
          aria-readonly="true"
          onKeyDown={record}
          onKeyUp={record}
          onKeyPress={record}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={cn(
            "relative flex min-h-[190px] cursor-text flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-ink p-4 text-center shadow-chunky-sm transition-colors focus:outline-none",
            focused ? "bg-butter" : "bg-butter-soft"
          )}
        >
          <div className="kp-dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
          {last ? (
            <>
              <p className="relative font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft">event.key</p>
              <p className="relative break-all font-display text-[clamp(2.2rem,7vw,4rem)] font-extrabold leading-none text-ink" aria-live="polite">
                {last.key === "" ? t("(empty)") : keyLabel(last.key)}
              </p>
              <p className="relative mt-2 font-mono text-sm font-bold text-ink">{comboLabel(last, mac)}</p>
            </>
          ) : (
            <>
              <Keyboard size={36} className="relative mb-2 text-ink" aria-hidden="true" />
              <p className="relative font-display text-lg font-extrabold text-ink">{focused ? t("Press any key") : t("Click here, then press any key")}</p>
            </>
          )}
          <p className="relative mt-3 text-[11px] font-semibold text-ink-soft">
            {focused ? (block ? t("Browser shortcuts are blocked. Press Esc twice to release the keyboard.") : t("Listening. Shortcuts like Ctrl + W still reach the browser.")) : t("Not focused")}
          </p>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <Checkbox id="kb-block" label={msg("Block browser shortcuts (preventDefault)")} checked={block} onChange={setBlock} />
          <Checkbox id="kb-up" label={msg("Log keyup")} checked={showKeyup} onChange={setShowKeyup} />
          <Checkbox id="kb-press" label={msg("Log keypress (deprecated)")} checked={showKeypress} onChange={setShowKeypress} />
        </div>

        {last && (
          <>
            <StatGrid
              columns={3}
              items={[
                { label: "key", value: JSON.stringify(last.key) },
                { label: "code", value: last.code || t("(empty)") },
                { label: "keyCode", value: String(last.keyCode), hint: msg("Deprecated") },
                { label: "which", value: String(last.which), hint: msg("Deprecated") },
                { label: "location", value: `${last.location} · ${locationName(last.location, t)}` },
                { label: msg("Modifiers"), value: [last.ctrlKey && "Ctrl", last.altKey && "Alt", last.shiftKey && "Shift", last.metaKey && "Meta"].filter(Boolean).join(" + ") || t("None"), copy: false },
                { label: "repeat", value: String(last.repeat), copy: false },
                { label: "isComposing", value: String(last.isComposing), hint: msg("True during IME input"), copy: false },
                { label: msg("Event"), value: last.type, copy: false },
              ]}
            />
            <div className="flex min-w-0 items-center gap-2 rounded-lg border-2 border-ink bg-white px-3 py-2">
              <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-ink">if ({jsCondition(last)})</code>
              <CopyButton text={`if (${jsCondition(last)}) {\n  // …\n}`} size="icon" label={msg("Copy condition")} />
            </div>
          </>
        )}
      </div>

      <Panel
        title={t("Event log ({count})", { count: log.length })}
        bodyClassName="p-0"
        className="h-[clamp(260px,calc(100dvh-240px),680px)]"
        actions={
          <>
            <CopyButton text={() => logText([...log].reverse())} label={msg("Copy")} />
            <button type="button" onClick={() => { setLog([]); setLast(null); }} disabled={!log.length} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft disabled:opacity-30">
              <Ban size={13} /> {t("Clear")}
            </button>
          </>
        }
      >
        <div className="kp-scroll h-full overflow-auto">
          {log.length === 0 ? (
            <p className="p-3 text-sm text-ink-muted">{t("Events appear here, newest first.")}</p>
          ) : (
            <table className="w-full border-collapse text-left font-mono text-[11.5px]">
              <thead className="sticky top-0 bg-butter-soft">
                <tr>
                  {[t("Event"), "key", "code", "keyCode", t("Loc."), t("Mods")].map((h) => (
                    <th key={h} scope="col" className="whitespace-nowrap border-b-2 border-ink px-2 py-1.5 font-display text-[10.5px] font-bold uppercase text-ink">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {log.map((e, i) => (
                  <tr key={`${e.time}-${e.type}-${i}`} title={logLine(e)} className={cn("border-b border-ink/10", e.type === "keydown" ? "bg-white" : "bg-cream/60 text-ink-soft")}>
                    <td className="whitespace-nowrap px-2 py-1">{e.type}{e.repeat ? " ↻" : ""}</td>
                    <td className="max-w-[90px] truncate px-2 py-1 font-bold">{keyLabel(e.key)}</td>
                    <td className="whitespace-nowrap px-2 py-1">{e.code}</td>
                    <td className="px-2 py-1">{e.keyCode}</td>
                    <td className="px-2 py-1">{locationName(e.location, t).slice(0, 3)}</td>
                    <td className="whitespace-nowrap px-2 py-1">{[e.ctrlKey && "C", e.altKey && "A", e.shiftKey && "S", e.metaKey && "M"].filter(Boolean).join("") || "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Panel>
    </div>
  );
}
