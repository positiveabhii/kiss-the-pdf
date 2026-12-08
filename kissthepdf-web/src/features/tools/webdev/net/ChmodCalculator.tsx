"use client";

import { useState } from "react";
import { Checkbox, Field, Notice, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip, CopyButton, Panel, ResultHero } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { chmodAction, type ChmodSuggestion } from "./chmod-ai";
import { PERMS, PRESETS, SETGID, SETUID, STICKY, WHO, applySymbolic, explain, parseOctal, parseSymbolic, toOctal, toSymbolic, umaskDefaults } from "./chmod";

const SPECIALS = [
  { bit: SETUID, label: "Setuid", id: "chmod-suid" },
  { bit: SETGID, label: "Setgid", id: "chmod-sgid" },
  { bit: STICKY, label: "Sticky", id: "chmod-sticky" },
];

const quote = (p: string) => (/^[\w./~-]+$/.test(p) ? p : `'${p.replace(/'/g, "'\\''")}'`);

/** chmod calculator: checkboxes ⇄ octal ⇄ symbolic, symbolic expressions, umask. */
export default function ChmodCalculator() {
  const [mode, setModeRaw] = useState(0o755);
  const [octal, setOctal] = useState("755");
  const [symbolic, setSymbolic] = useState("rwxr-xr-x");
  const [octalErr, setOctalErr] = useState<string | null>(null);
  const [symErr, setSymErr] = useState<string | null>(null);
  const [expr, setExpr] = useState("");
  const [exprErr, setExprErr] = useState<string | null>(null);
  const [target, setTarget] = useState<"file" | "dir">("file");
  const [recursive, setRecursive] = useState(false);
  const [path, setPath] = useState("script.sh");
  const [umask, setUmask] = useState("022");

  const setMode = (m: number) => {
    setModeRaw(m);
    setOctal(toOctal(m));
    setSymbolic(toSymbolic(m));
    setOctalErr(null);
    setSymErr(null);
  };

  const toggle = (bit: number, on: boolean) => setMode(on ? mode | bit : mode & ~bit);

  const applyExpr = () => {
    if (!expr.trim()) return;
    try {
      setMode(applySymbolic(mode, expr, target === "dir"));
      setExprErr(null);
    } catch (err) {
      setExprErr(err instanceof Error ? err.message : String(err));
    }
  };

  const exprPreview = (() => {
    if (!expr.trim()) return null;
    try {
      return applySymbolic(mode, expr, target === "dir");
    } catch {
      return null;
    }
  })();

  const aiActions = [
    {
      ...chmodAction(target, setMode),
      render: (r: ChmodSuggestion) => (
        <div className="space-y-1.5 text-[12.5px] text-ink">
          <p className="font-mono text-base font-bold">
            {r.octal} <span className="text-ink-soft">{r.symbolic}</span>
          </p>
          <ul className="list-disc pl-4 text-ink-soft">
            {r.lines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          {r.explanation && <p className="text-ink-soft">{r.explanation}</p>}
          {r.warning && <p className="font-semibold text-coral">{r.warning}</p>}
        </div>
      ),
    },
  ];

  const command = `chmod ${recursive ? "-R " : ""}${toOctal(mode)} ${quote(path.trim() || "file")}`;
  const special = (mode & SETUID ? "u+s," : "") + (mode & SETGID ? "g+s," : "") + (mode & STICKY ? "+t," : "");
  const symCommand = `chmod ${recursive ? "-R " : ""}u=${sym3(mode, 6)},g=${sym3(mode, 3)},o=${sym3(mode, 0)}${special ? "," + special.slice(0, -1) : ""} ${quote(path.trim() || "file")}`;

  let umaskResult: { file: number; dir: number } | null = null;
  let umaskErr: string | null = null;
  try {
    umaskResult = umaskDefaults(parseOctal(umask));
  } catch (e) {
    umaskErr = e instanceof Error ? e.message : String(e);
  }

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="kp-scroll min-w-0 space-y-3 lg:max-h-[calc(100dvh-200px)] lg:overflow-auto lg:pr-1">
        <Panel title="Permissions" actions={<AiAssist actions={aiActions} title="Permissions from a description" />}>
          <table className="w-full text-sm text-ink">
            <thead>
              <tr>
                <th scope="col" className="pb-2 text-left font-display text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                  Who
                </th>
                {PERMS.map((p) => (
                  <th key={p.key} scope="col" className="pb-2 text-center font-display text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                    {p.label} ({p.bit})
                  </th>
                ))}
                <th scope="col" className="pb-2 text-center font-display text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                  Digit
                </th>
              </tr>
            </thead>
            <tbody>
              {WHO.map((w) => (
                <tr key={w.key} className="border-t border-ink/10">
                  <th scope="row" className="py-2 text-left font-semibold">
                    {w.label}
                  </th>
                  {PERMS.map((p) => {
                    const bit = p.bit << w.shift;
                    return (
                      <td key={p.key} className="py-2 text-center">
                        <input
                          type="checkbox"
                          checked={!!(mode & bit)}
                          onChange={(e) => toggle(bit, e.target.checked)}
                          aria-label={`${w.label} ${p.label.toLowerCase()}`}
                          className="h-5 w-5 cursor-pointer accent-violet"
                        />
                      </td>
                    );
                  })}
                  <td className="py-2 text-center font-mono font-bold">{(mode >> w.shift) & 7}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-3 flex flex-wrap gap-4 border-t border-ink/10 pt-3">
            {SPECIALS.map((s) => (
              <Checkbox key={s.id} id={s.id} label={s.label} checked={!!(mode & s.bit)} onChange={(on) => toggle(s.bit, on)} />
            ))}
          </div>
        </Panel>

        <Panel title="Octal and symbolic">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Octal" htmlFor="chmod-octal" hint="3 or 4 digits, e.g. 644 or 2775">
              <TextInput
                id="chmod-octal"
                value={octal}
                spellCheck={false}
                className="font-mono"
                onChange={(e) => {
                  const v = e.target.value;
                  setOctal(v);
                  try {
                    const m = parseOctal(v);
                    setModeRaw(m);
                    setSymbolic(toSymbolic(m));
                    setOctalErr(null);
                  } catch (err) {
                    setOctalErr(err instanceof Error ? err.message : String(err));
                  }
                }}
              />
            </Field>
            <Field label="Symbolic" htmlFor="chmod-sym" hint="9 characters, e.g. rw-r--r--">
              <TextInput
                id="chmod-sym"
                value={symbolic}
                spellCheck={false}
                className="font-mono"
                onChange={(e) => {
                  const v = e.target.value;
                  setSymbolic(v);
                  try {
                    const m = parseSymbolic(v);
                    setModeRaw(m);
                    setOctal(toOctal(m));
                    setSymErr(null);
                  } catch (err) {
                    setSymErr(err instanceof Error ? err.message : String(err));
                  }
                }}
              />
            </Field>
          </div>
          {(octalErr || symErr) && (
            <div className="mt-2">
              <Notice tone="error">{octalErr ?? symErr}</Notice>
            </div>
          )}
          <div className="mt-3 flex flex-wrap items-end gap-2">
            <div className="min-w-[180px] flex-1">
              <Field label="Apply symbolic change" htmlFor="chmod-expr" hint="e.g. u+x, go-w, a=r, g=u">
                <TextInput
                  id="chmod-expr"
                  value={expr}
                  spellCheck={false}
                  className="font-mono"
                  placeholder="u+x,go-w"
                  onChange={(e) => {
                    setExpr(e.target.value);
                    setExprErr(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") applyExpr();
                  }}
                />
              </Field>
            </div>
            <button
              type="button"
              disabled={!expr.trim()}
              onClick={applyExpr}
              className="mb-[18px] rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-40"
            >
              Apply
            </button>
          </div>
          {exprErr && <Notice tone="error">{exprErr}</Notice>}
          {!exprErr && exprPreview !== null && (
            <p className="font-mono text-xs text-ink-soft">
              {toOctal(mode)} → {toOctal(exprPreview)} ({toSymbolic(exprPreview)})
            </p>
          )}
        </Panel>

        <Panel title="Presets">
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <span key={p.mode} title={p.use}>
                <Chip active={toOctal(mode) === p.mode} onClick={() => setMode(parseOctal(p.mode))}>
                  {p.label}
                </Chip>
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-ink-muted">{PRESETS.find((p) => p.mode === toOctal(mode))?.use ?? "Hover a preset to see what it is for."}</p>
        </Panel>
      </div>

      <div className="kp-scroll min-w-0 space-y-3 lg:max-h-[calc(100dvh-200px)] lg:overflow-auto lg:pr-1">
        <ResultHero
          label="Permission"
          value={
            <span className="flex flex-wrap items-baseline gap-x-4">
              <span>{toOctal(mode)}</span>
              <span className="font-mono text-[0.6em]">
                {target === "dir" ? "d" : "-"}
                {toSymbolic(mode)}
              </span>
            </span>
          }
          sub={explain(mode).slice(0, 3).join(" ")}
          tone={mode & 0o002 ? "bg-coral-soft" : "bg-butter"}
        />

        <Panel title="Command">
          <div className="space-y-3">
            <div className="flex flex-wrap items-end gap-3">
              <SegmentedControl
                label="Applies to"
                size="sm"
                value={target}
                onChange={setTarget}
                options={[
                  { value: "file", label: "File" },
                  { value: "dir", label: "Directory" },
                ]}
              />
              <Checkbox id="chmod-recursive" label="Recursive (-R)" checked={recursive} onChange={setRecursive} />
            </div>
            <Field label="Path" htmlFor="chmod-path">
              <TextInput id="chmod-path" value={path} onChange={(e) => setPath(e.target.value)} spellCheck={false} className="font-mono" />
            </Field>
            {[command, symCommand].map((c) => (
              <div key={c} className="flex items-center gap-2 rounded-lg border-2 border-ink bg-cream px-3 py-2">
                <code className="min-w-0 flex-1 break-all font-mono text-[13px] text-ink">{c}</code>
                <CopyButton text={c} size="icon" label="Copy command" />
              </div>
            ))}
            {recursive && (
              <Notice>
                -R gives files and directories the same mode. To keep files non-executable, use{" "}
                <code className="font-mono">find {quote(path.trim() || ".")} -type d -exec chmod 755 {"{}"} +</code> and{" "}
                <code className="font-mono">find {quote(path.trim() || ".")} -type f -exec chmod 644 {"{}"} +</code>, or capital X: <code className="font-mono">chmod -R u=rwX,go=rX</code>.
              </Notice>
            )}
          </div>
        </Panel>

        <Panel title="What it means">
          <ul className="space-y-1 text-sm text-ink">
            {explain(mode).map((l) => (
              <li key={l} className={cn(l.startsWith("Warning") && "font-semibold text-coral")}>
                {l}
              </li>
            ))}
          </ul>
          {target === "dir" && <p className="mt-2 text-xs text-ink-muted">On a directory, read lists names, write creates and deletes entries, and execute lets you enter it and reach files inside.</p>}
        </Panel>

        <Panel title="Umask">
          <div className="flex flex-wrap items-end gap-4">
            <Field label="Umask" htmlFor="chmod-umask">
              <TextInput id="chmod-umask" value={umask} onChange={(e) => setUmask(e.target.value)} spellCheck={false} className="max-w-[110px] font-mono" />
            </Field>
            {umaskResult && (
              <dl className="flex flex-wrap gap-4 pb-1 font-mono text-sm text-ink">
                <div>
                  <dt className="font-display text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">New files</dt>
                  <dd>
                    {toOctal(umaskResult.file)} ({toSymbolic(umaskResult.file)})
                  </dd>
                </div>
                <div>
                  <dt className="font-display text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">New directories</dt>
                  <dd>
                    {toOctal(umaskResult.dir)} ({toSymbolic(umaskResult.dir)})
                  </dd>
                </div>
              </dl>
            )}
          </div>
          {umaskErr && (
            <div className="mt-2">
              <Notice tone="error">{umaskErr}</Notice>
            </div>
          )}
          <p className="mt-2 text-xs text-ink-muted">The umask removes bits from 666 for files and 777 for directories. 022 is the usual default; 077 keeps new files private.</p>
        </Panel>
      </div>
    </div>
  );
}

function sym3(mode: number, shift: number) {
  const t = (mode >> shift) & 7;
  return (t & 4 ? "r" : "") + (t & 2 ? "w" : "") + (t & 1 ? "x" : "");
}
