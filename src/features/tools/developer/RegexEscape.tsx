"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowDownUp, Eraser, Sparkles } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { escapeRegex, jsString, pyString, unescapeRegex, type EscapeStyle } from "./regex-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

const SAMPLE = "Price: $9.99 (incl. tax) [promo*] 50% off? a/b\\c";

const STYLE_NOTE: Record<EscapeStyle, string> = {
  js: msg("Escapes . * + ? ^ $ { } ( ) | [ ] \\ and /, so the text is safe in new RegExp() and in a /…/ literal, with or without the u flag."),
  python: msg("Same rules as Python 3.7+ re.escape(): regex operators, spaces, # & ~ and - get a backslash; letters, digits and _ do not."),
  posix: msg("POSIX extended regex (grep -E, sed -E, awk): escapes . [ ] ( ) * + ? { } | ^ $ and \\."),
  class: msg("For use inside [ … ]: only \\ ] [ ^ and - need escaping there."),
};

function snippet(out: string, style: EscapeStyle): string {
  switch (style) {
    case "js":
      return `const re = /${out}/g;\nconst re2 = new RegExp(${jsString(out)}, "g");`;
    case "python":
      return `pattern = re.compile(${pyString(out)})`;
    case "posix":
      return `grep -E '${out.replace(/'/g, "'\\''")}' file.txt`;
    case "class":
      return `const re = /[${out}]/g;`;
  }
}

const textClass =
  "kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none";

/** Escape literal text for a regex (JS, Python, POSIX, character class) or unescape it. */
export default function RegexEscape({ mode = "escape" }: { mode?: string }) {
  const t = useT();
  const [direction, setDirection] = useState<"escape" | "unescape">(mode === "unescape" ? "unescape" : "escape");
  const [style, setStyle] = useState<EscapeStyle>("js");
  const [input, setInput] = useState("");
  const dInput = useDeferredValue(input);

  const result = useMemo(() => {
    if (!dInput) return { output: "", error: null as string | null };
    try {
      return { output: direction === "escape" ? escapeRegex(dInput, style) : unescapeRegex(dInput), error: null };
    } catch (e) {
      return { output: "", error: errorText(e, t) };
    }
  }, [dInput, direction, style, t]);

  const escapedCount = direction === "escape" && result.output ? result.output.length - dInput.length : 0;
  const code = direction === "escape" && result.output ? snippet(result.output, style) : "";

  return (
    <Workbench className="space-y-3">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <SegmentedControl
          label={msg("Direction")}
          size="sm"
          value={direction}
          onChange={setDirection}
          options={[
            { value: "escape", label: msg("Escape") },
            { value: "unescape", label: msg("Unescape") },
          ]}
        />
        {direction === "escape" && (
          <SegmentedControl
            label={msg("Syntax")}
            size="sm"
            value={style}
            onChange={setStyle}
            options={[
              { value: "js", label: "JavaScript" },
              { value: "python", label: "Python re.escape" },
              { value: "posix", label: "POSIX ERE" },
              { value: "class", label: msg("Inside [ ]") },
            ]}
          />
        )}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel
          title={direction === "escape" ? msg("Literal text") : msg("Escaped pattern")}
          bodyClassName="p-0"
          className="h-[clamp(180px,calc(100dvh-560px),520px)]"
          actions={
            <>
              <button type="button" onClick={() => setInput(direction === "escape" ? SAMPLE : escapeRegex(SAMPLE, "js"))} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                <Sparkles size={13} /> {t("Sample")}
              </button>
              <button type="button" onClick={() => setInput("")} disabled={!input} aria-label={t("Clear input")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
                <Eraser size={14} />
              </button>
            </>
          }
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            aria-label={direction === "escape" ? t("Literal text") : t("Escaped pattern")}
            placeholder={direction === "escape" ? t("Type the exact text you want to match, e.g. $9.99 (USD)") : t("Paste an escaped pattern, e.g. \\$9\\.99 \\(USD\\)")}
            className={textClass}
          />
        </Panel>
        <Panel
          title={direction === "escape" ? msg("Escaped for regex") : msg("Literal text")}
          bodyClassName="p-0"
          className="h-[clamp(180px,calc(100dvh-560px),520px)]"
          actions={
            <>
              <button
                type="button"
                onClick={() => {
                  setInput(result.output);
                  setDirection(direction === "escape" ? "unescape" : "escape");
                }}
                disabled={!result.output}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft disabled:opacity-30"
              >
                <ArrowDownUp size={13} /> {t("Reverse")}
              </button>
              <CopyButton text={result.output} />
            </>
          }
        >
          <textarea readOnly value={result.output} aria-label={t("Result")} placeholder={t("The result appears here as you type.")} className={textClass} />
        </Panel>
      </div>

      {result.error ? (
        <Notice tone="error">{result.error}</Notice>
      ) : direction === "escape" ? (
        <Notice>
          {escapedCount > 0 ? `${escapedCount === 1 ? t("{count} character escaped.", { count: escapedCount }) : t("{count} characters escaped.", { count: escapedCount })} ` : ""}
          {t(STYLE_NOTE[style])}
        </Notice>
      ) : (
        <Notice>{t("Unescape removes backslashes and turns \\n, \\t, \\xHH, \\uHHHH and \\u{…} into the characters they stand for. Classes like \\d can't be unescaped because they match many characters.")}</Notice>
      )}

      {direction === "escape" && (
        <Panel title={msg("Ready to paste")} bodyClassName="p-0" actions={<CopyButton text={code} />}>
          <pre className="kp-scroll max-h-[96px] overflow-auto whitespace-pre p-3 font-mono text-[12.5px] leading-relaxed text-ink">{code || <span className="text-ink-muted">{t("Code using the escaped text appears here.")}</span>}</pre>
        </Panel>
      )}
    </Workbench>
  );
}
