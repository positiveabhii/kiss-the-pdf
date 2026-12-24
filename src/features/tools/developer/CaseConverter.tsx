"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import { Eraser, FileUp, Sparkles } from "lucide-react";
import { Checkbox } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { CASES, PROGRAMMER_CASES, convertCase, isCaseId, type CaseId } from "./case-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `getHTTPResponseCode
user_account_id
the lord of the rings: the return of the king
XMLHttpRequest`;

const PROSE_SAMPLE = "the lord of the rings: the return of the king. a step-by-step guide to NASA's iPhone apps";

const btn = "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft";

/** Converts text between every programming and writing case at once. */
export default function CaseConverter({ mode = "camel" }: { mode?: string }) {
  const t = useT();
  const [active, setActive] = useState<CaseId>(isCaseId(mode) ? mode : "camel");
  const [input, setInput] = useState("");
  const [perLine, setPerLine] = useState(true);
  const deferred = useDeferredValue(input);
  const fileRef = useRef<HTMLInputElement>(null);
  const isProse = !PROGRAMMER_CASES.includes(active);

  const results = useMemo(() => {
    const map = new Map<CaseId, string>();
    if (!deferred) return map;
    for (const c of CASES) map.set(c.id, convertCase(deferred, c.id, perLine));
    return map;
  }, [deferred, perLine]);

  const output = results.get(active) ?? "";
  const label = CASES.find((c) => c.id === active)!.label;

  return (
    <div className="grid w-full gap-3 text-left lg:h-[clamp(460px,calc(100dvh-300px),640px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex min-h-0 flex-col gap-3">
        <Panel
          title={msg("Text")}
          bodyClassName="p-0"
          className="h-[240px] lg:h-auto lg:min-h-0 lg:flex-1"
          actions={
            <>
              <button type="button" onClick={() => setInput(isProse ? PROSE_SAMPLE : SAMPLE)} className={btn}>
                <Sparkles size={13} /> {t("Sample")}
              </button>
              <button type="button" onClick={() => fileRef.current?.click()} className={btn}>
                <FileUp size={13} /> {t("Open")}
              </button>
              <button type="button" onClick={() => setInput("")} disabled={!input} aria-label={t("Clear text")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
                <Eraser size={14} />
              </button>
            </>
          }
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("Type or paste words, variable names or a headline…")}
            spellCheck={false}
            aria-label={t("Text to convert")}
            className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </Panel>
        <Panel
          title={label}
          bodyClassName="p-0"
          className="h-[180px] lg:h-[40%] lg:shrink-0"
          actions={
            <>
              <DownloadButton data={output} fileName={`${active}-case.txt`} />
              <CopyButton text={output} />
            </>
          }
        >
          <textarea
            readOnly
            value={output}
            placeholder={t("The converted text appears here.")}
            aria-label={t("{label} result", { label })}
            className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </Panel>
      </div>

      <Panel
        title={msg("All cases")}
        bodyClassName="p-0 flex flex-col"
        className="min-h-0"
        actions={<Checkbox id="case-per-line" label={msg("Each line separately")} checked={perLine} onChange={setPerLine} />}
      >
        <ul className="kp-scroll min-h-0 flex-1 divide-y-2 divide-ink/10 overflow-auto" aria-label={t("Every case")}>
          {CASES.map((c) => {
            const value = results.get(c.id) ?? "";
            const selected = c.id === active;
            return (
              <li key={c.id} className={cn("flex items-center gap-2 px-3 py-2", selected && "bg-butter-soft")}>
                <button type="button" onClick={() => setActive(c.id)} aria-pressed={selected} className="min-w-0 flex-1 text-left">
                  <span className="block font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">{c.label}</span>
                  <span className={cn("block truncate font-mono text-[13px]", value ? "text-ink" : "text-ink-muted")}>{value ? value.split("\n")[0] : c.example}</span>
                </button>
                <CopyButton text={value} size="icon" label={t("Copy {label}", { label: c.label })} />
              </li>
            );
          })}
        </ul>
        <p className="border-t-2 border-ink/10 px-3 py-1.5 text-[11px] text-ink-muted">
          {t("Click a case to show it in full. \"Each line separately\" applies to the identifier cases (camelCase to Train-Case).")}
        </p>
      </Panel>

      <input
        ref={fileRef}
        type="file"
        accept=".txt,.md,.csv,text/plain"
        className="sr-only"
        tabIndex={-1}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) setInput(await f.text());
          e.target.value = "";
        }}
      />
    </div>
  );
}
