"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Eraser, Sparkles } from "lucide-react";
import { Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { Chip, CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { CATEGORIES, CATEGORY_LABEL, TYPE_INFO, redactText, type Category, type MaskStyle, type RedactType } from "./text-redact";
import { AiAssist } from "../ai-kit/AiAssist";
import { aiRedactAction, type AiFinding } from "./redact-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

function FindingList({ found }: { found: AiFinding[] }) {
  const t = useT();
  if (!found.length) return <p className="text-xs text-ink-soft">{t("Nothing new found beyond what the patterns already masked.")}</p>;
  return (
    <ul className="space-y-1 text-xs">
      {found.map((f) => (
        <li key={f.text} className="flex items-baseline justify-between gap-3">
          <span className="break-all font-mono text-ink">{f.text}</span>
          <span className="shrink-0 text-ink-muted">{f.kind}</span>
        </li>
      ))}
    </ul>
  );
}

const SAMPLE = `Hi team,

Customer: Priya Sharma, priya.sharma@example.com, +91 98765 43210
Billing: card 4111 1111 1111 1111 (exp 08/27), IBAN GB82 WEST 1234 5698 7654 32
KYC: PAN ABCPE1234F, Aadhaar 4987 1234 5679
US contact: (555) 123-4567, SSN 123-45-6789

Logs from 192.168.1.20 and 2001:db8::8a2e:370:7334 show the deploy used
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE and password = "S3cr3t-Pa55word!".

Thanks, Rahul`;

const STYLES: { value: MaskStyle; label: string }[] = [
  { value: "label", label: msg("Type label: [EMAIL]") },
  { value: "pseudonym", label: msg("Numbered: [EMAIL_1]") },
  { value: "redacted", label: "[REDACTED]" },
  { value: "block", label: msg("Black bars: ████") },
  { value: "partial", label: msg("Partial: ****1111") },
];

export default function TextRedactor() {
  const t = useT();
  const [input, setInput] = useState("");
  const [cats, setCats] = useState<Category[]>([...CATEGORIES]);
  const [style, setStyle] = useState<MaskStyle>("label");
  const [words, setWords] = useState("");
  const [regex, setRegex] = useState("");
  const deferred = useDeferredValue(input);
  const dWords = useDeferredValue(words);
  const dRegex = useDeferredValue(regex);

  const result = useMemo(() => redactText(deferred, { categories: cats, style, customWords: dWords, customRegex: dRegex }), [deferred, cats, style, dWords, dRegex]);
  const toggle = (c: Category) => setCats((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));
  const countEntries = Object.entries(result.counts) as [RedactType, number][];
  const paneH = "h-[clamp(220px,calc(100dvh-550px),560px)]";

  return (
    <div className="w-full space-y-3 text-left">
      <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t("What to find")}>
          <span className="mr-1 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Find")}</span>
          {CATEGORIES.map((c) => (
            <Chip key={c} active={cats.includes(c)} onClick={() => toggle(c)}>
              {t(CATEGORY_LABEL[c])}
            </Chip>
          ))}
          <span className="ml-auto">
            <AiAssist
              label={msg("Find more with AI")}
              title={msg("AI redaction pass")}
              actions={[{ ...aiRedactAction(input, result.output, words, setWords), render: (found: AiFinding[]) => <FindingList found={found} /> }]}
            />
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={msg("Mask style")} htmlFor="rd-style">
            <Select id="rd-style" value={style} onChange={setStyle} options={STYLES} />
          </Field>
          <Field label={msg("Custom words")} htmlFor="rd-words" hint={msg("Comma-separated, whole words, any case")}>
            <TextInput id="rd-words" value={words} onChange={(e) => setWords(e.target.value)} placeholder="Project Falcon, Acme Ltd" />
          </Field>
          <Field label={msg("Custom regex")} htmlFor="rd-regex" hint={msg("JavaScript syntax, no slashes")}>
            <TextInput id="rd-regex" value={regex} onChange={(e) => setRegex(e.target.value)} placeholder="ORD-\d{6}" className="font-mono" spellCheck={false} />
          </Field>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel
          title={msg("Original text")}
          bodyClassName="p-0"
          className={paneH}
          actions={
            <>
              <button type="button" onClick={() => setInput(SAMPLE)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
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
            placeholder={t("Paste an email, chat log, support ticket or config…")}
            spellCheck={false}
            aria-label={t("Original text")}
            className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </Panel>
        <Panel
          title={result.findings.length ? t("Redacted · {count} masked", { count: result.findings.length }) : msg("Redacted")}
          bodyClassName="p-0"
          className={paneH}
          actions={
            <>
              <DownloadButton data={result.output} fileName="redacted.txt" />
              <CopyButton text={result.output} />
            </>
          }
        >
          <div className="kp-scroll h-full overflow-auto whitespace-pre-wrap break-words p-3 font-mono text-[13px] leading-relaxed text-ink" aria-label={t("Redacted text")} aria-live="polite">
            {result.output ? (
              result.segments.map((s, i) =>
                s.finding ? (
                  <mark key={i} title={t(TYPE_INFO[s.finding.type].label)} className="rounded-sm bg-butter px-0.5 text-ink">
                    {s.text}
                  </mark>
                ) : (
                  <span key={i}>{s.text}</span>
                )
              )
            ) : (
              <span className="text-ink-muted">{t("The redacted text appears here as you type.")}</span>
            )}
          </div>
        </Panel>
      </div>

      {result.warning && <Notice tone="warning">{t(result.warning)}</Notice>}

      {input && (
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Panel title={msg("What was found")} bodyClassName="p-0">
            {result.findings.length ? (
              <div className="kp-scroll max-h-40 overflow-auto">
                <table className="w-full border-collapse text-left text-[12px]">
                  <thead className="sticky top-0 bg-butter-soft">
                    <tr>
                      {[msg("Type"), msg("Original"), msg("Replaced with")].map((h) => (
                        <th key={h} scope="col" className="border-b-2 border-ink px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-wide text-ink">
                          {t(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.findings.map((f, i) => (
                      <tr key={i} className="border-b border-ink/10 odd:bg-white even:bg-cream/60 align-top">
                        <td className="whitespace-nowrap px-3 py-1 font-semibold text-ink">{t(TYPE_INFO[f.type].label)}</td>
                        <td className="max-w-[16rem] break-all px-3 py-1 font-mono text-ink">{f.value.length > 80 ? `${f.value.slice(0, 80)}…` : f.value}</td>
                        <td className="break-all px-3 py-1 font-mono text-ink-soft">{f.replacement.length > 40 ? `${f.replacement.slice(0, 40)}…` : f.replacement}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="p-3 text-sm text-ink-soft">{t("Nothing matched the selected types.")}</p>
            )}
          </Panel>
          <div className="space-y-2">
            {countEntries.length > 0 && (
              <ul className="flex flex-wrap gap-1.5" aria-label={t("Counts by type")}>
                {countEntries.map(([type, n]) => (
                  <li key={type} className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-xs font-bold text-ink">
                    {t(TYPE_INFO[type].label)} <span className="text-ink-muted">{n}</span>
                  </li>
                ))}
              </ul>
            )}
            <Notice tone="warning">
              {t("Pattern matching finds structured data (numbers with checksums, emails, keys). It does not find names, addresses, dates of birth or anything written in free form. Read the result before you share it, and add missed terms as custom words, or use Find more with AI (optional; it sends the already-redacted text to your own AI provider).")}
            </Notice>
            <p className="text-[11px] text-ink-muted">{t("Your text is processed in this tab only. Nothing is uploaded or saved, unless you use the optional AI pass.")}</p>
          </div>
        </div>
      )}
    </div>
  );
}
