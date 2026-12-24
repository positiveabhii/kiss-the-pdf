"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, Loader2, ShieldAlert, Trash2, XCircle } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Notice } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { bytes as fmtBytes } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { HEAD_BYTES, TAIL_BYTES, checkName, detect, extensionOf, findZipDirectory, firstZipEntry, hexDump, readZipNames, type Check, type Detection } from "./filetype";
import { HashWorker } from "./hash-client";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";

type Result = {
  key: string;
  file: File;
  det?: Detection;
  checks?: Check[];
  head?: Uint8Array;
  zipCount?: number;
  hashes?: { sha256?: string; md5?: string };
  hashing?: boolean;
  error?: string;
};

let seq = 0;

async function analyse(file: File, t: Translate): Promise<Pick<Result, "det" | "checks" | "head" | "zipCount">> {
  const head = new Uint8Array(await file.slice(0, HEAD_BYTES).arrayBuffer());
  const tail = new Uint8Array(await file.slice(Math.max(0, file.size - 66 * 1024)).arrayBuffer());
  let zipEntries: string[] | undefined;
  let zipFirstContent: string | undefined;
  if (head[0] === 0x50 && head[1] === 0x4b) {
    const dir = findZipDirectory(tail, file.size);
    if (dir && dir.size <= 16 * 1024 * 1024) {
      zipEntries = readZipNames(new Uint8Array(await file.slice(dir.offset, dir.offset + dir.size).arrayBuffer()));
    }
    const first = firstZipEntry(head);
    if (first?.name === "mimetype") zipFirstContent = first.content;
  }
  const det = detect(head, { tail: tail.subarray(Math.max(0, tail.length - TAIL_BYTES)), zipEntries, zipFirstContent });
  return { det, checks: checkName(file.name, det, t), head: head.subarray(0, 256), zipCount: zipEntries?.length };
}

const TONE: Record<Check["level"], { bg: string; Icon: typeof Info }> = {
  ok: { bg: "bg-mint-soft", Icon: CheckCircle2 },
  info: { bg: "bg-sky-soft", Icon: Info },
  warning: { bg: "bg-butter-soft", Icon: AlertTriangle },
  danger: { bg: "bg-coral-soft", Icon: ShieldAlert },
};

function verdict(checks: Check[] | undefined) {
  const worst = checks?.some((c) => c.level === "danger") ? "danger" : checks?.some((c) => c.level === "warning") ? "warning" : checks?.some((c) => c.level === "ok") ? "ok" : "info";
  return {
    danger: { text: msg("Suspicious"), cls: "bg-coral" },
    warning: { text: msg("Mismatch"), cls: "bg-butter" },
    ok: { text: msg("Matches"), cls: "bg-mint" },
    info: { text: msg("Unconfirmed"), cls: "bg-sky" },
  }[worst];
}

export default function FileTypeChecker() {
  const t = useT();
  const [results, setResults] = useState<Result[]>([]);
  const [dumpLen, setDumpLen] = useState<128 | 256>(128);
  const worker = useRef<HashWorker | null>(null);
  const chain = useRef<Promise<void>>(Promise.resolve());
  const alive = useRef(new Set<string>());

  useEffect(() => () => worker.current?.cancel(), []);

  const patch = (key: string, p: Partial<Result>) => setResults((list) => list.map((r) => (r.key === key ? { ...r, ...p } : r)));

  const addFiles = (files: File[]) => {
    const added = files.map((file) => ({ key: `t${++seq}`, file }));
    setResults((list) => [...added, ...list]);
    for (const a of added) alive.current.add(a.key);
    for (const { key, file } of added) {
      // Identify immediately; hash one file at a time behind it.
      analyse(file, t)
        .then((a) => patch(key, a))
        .catch((e: unknown) => patch(key, { error: e instanceof Error ? e.message : msg("This file couldn't be read.") }));
      chain.current = chain.current.then(async () => {
        if (!alive.current.has(key)) return;
        patch(key, { hashing: true });
        try {
          worker.current ??= new HashWorker();
          const h = await worker.current.hash(file, ["md5", "sha256"]);
          patch(key, { hashes: h, hashing: false });
        } catch {
          patch(key, { hashing: false });
        }
      });
    }
  };

  const clear = () => {
    worker.current?.cancel();
    alive.current.clear();
    setResults([]);
  };

  if (!results.length) {
    return (
      <div className="w-full space-y-3 text-left">
        <FileDropZone multiple accept="" onFiles={addFiles} title={msg("Choose files to check")} subtitle={msg("Any file. Only its own bytes are read")} formatsLabel={msg("Any file · Checked on your device")} />
      </div>
    );
  }

  return (
    <div className="w-full space-y-3 text-left">
      <Panel
        title={t("Files · {count}", { count: results.length })}
        bodyClassName="p-0"
        actions={
          <>
            <SegmentedControl size="sm" options={[{ value: 128, label: "128 B" }, { value: 256, label: "256 B" }]} value={dumpLen} onChange={setDumpLen} />
            <button type="button" onClick={clear} aria-label={t("Remove all files")} title={t("Remove all")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft">
              <Trash2 size={15} />
            </button>
          </>
        }
      >
        <ul className="kp-scroll max-h-[min(64vh,640px)] divide-y-2 divide-ink/15 overflow-auto">
          {results.map((r) => {
            const v = verdict(r.checks);
            const ext = extensionOf(r.file.name);
            return (
              <li key={r.key} className="grid gap-3 p-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)]">
                <div className="min-w-0 space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="min-w-0 flex-1 break-all font-display text-[15px] font-bold text-ink">{r.file.name}</span>
                    {r.det && <span className={cn("shrink-0 rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-extrabold text-ink", v.cls)}>{t(v.text)}</span>}
                    <button
                      type="button"
                      aria-label={t("Remove {name}", { name: r.file.name })}
                      onClick={() => {
                        alive.current.delete(r.key);
                        setResults((list) => list.filter((x) => x.key !== r.key));
                      }}
                      className="shrink-0 rounded-md p-1 text-ink-muted hover:bg-butter-soft hover:text-ink"
                    >
                      <XCircle size={14} />
                    </button>
                  </div>
                  {r.error && <Notice tone="error">{t(r.error)}</Notice>}
                  {!r.det && !r.error && (
                    <p className="flex items-center gap-2 text-xs text-ink-muted">
                      <Loader2 size={13} className="animate-spin" /> {t("Reading the header…")}
                    </p>
                  )}
                  {r.det && (
                    <>
                      <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs sm:grid-cols-[auto_minmax(0,1fr)]">
                        <dt className="font-mono text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">{t("Detected")}</dt>
                        <dd className="font-semibold text-ink">
                          {r.det.label}
                          {r.det.detail ? <span className="font-normal text-ink-soft"> · {r.det.detail}</span> : null}
                          {r.zipCount !== undefined ? <span className="font-normal text-ink-soft"> · {r.zipCount === 1 ? t("1 entry") : t("{count} entries", { count: r.zipCount })}</span> : null}
                        </dd>
                        <dt className="font-mono text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">{t("MIME type")}</dt>
                        <dd className="break-all font-mono text-ink">{r.det.mime}</dd>
                        <dt className="font-mono text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">{t("Extension")}</dt>
                        <dd className="font-mono text-ink">
                          {ext ? `.${ext}` : t("none")}
                          {r.det.exts.filter(Boolean).length > 0 && <span className="text-ink-muted"> {t("(expected {list})", { list: r.det.exts.filter(Boolean).slice(0, 4).map((e) => `.${e}`).join(", ") })}</span>}
                        </dd>
                        <dt className="font-mono text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">{t("Size")}</dt>
                        <dd className="font-mono text-ink">
                          {fmtBytes(r.file.size)} <span className="text-ink-muted">{t("({count} bytes)", { count: r.file.size })}</span>
                        </dd>
                        {r.file.type && (
                          <>
                            <dt className="font-mono text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">{t("Browser says")}</dt>
                            <dd className="break-all font-mono text-ink-soft">{r.file.type} {t("(from the name)")}</dd>
                          </>
                        )}
                      </dl>
                      <ul className="space-y-1.5">
                        {r.checks?.map((c, i) => {
                          const { bg, Icon } = TONE[c.level];
                          return (
                            <li key={i} className={cn("flex items-start gap-2 rounded-lg border-2 border-ink px-2.5 py-1.5 text-xs text-ink", bg)}>
                              <Icon size={14} className="mt-px shrink-0" aria-hidden="true" />
                              <span>{c.message}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </>
                  )}
                  <div className="space-y-1">
                    {(["sha256", "md5"] as const).map((a) => (
                      <div key={a} className="flex items-start gap-2">
                        <span className="w-14 shrink-0 pt-0.5 font-mono text-[10.5px] font-bold uppercase text-ink-muted">{a === "sha256" ? "SHA-256" : "MD5"}</span>
                        {r.hashes?.[a] ? (
                          <>
                            <span className="min-w-0 flex-1 select-all break-all font-mono text-[11.5px] text-ink">{r.hashes[a]}</span>
                            <CopyButton text={r.hashes[a]!} size="icon" label={t("Copy {label}", { label: a })} />
                          </>
                        ) : (
                          <span className="text-[11.5px] text-ink-muted">{r.hashing ? t("Hashing…") : t("Waiting…")}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                {r.head && (
                  <div className="min-w-0">
                    <p className="mb-1 font-mono text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">{t("First {count} bytes", { count: Math.min(dumpLen, r.head.length) })}</p>
                    <pre className="kp-scroll overflow-x-auto rounded-lg border-2 border-ink bg-cream/60 p-2 font-mono text-[11px] leading-[1.45] text-ink">
                      {hexDump(r.head, dumpLen) || t("(empty)")}
                    </pre>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Panel>
      <FileDropZone compact multiple accept="" onFiles={addFiles} title={msg("Drop or choose more files")} />
      <p className="text-[11px] text-ink-muted">
        {t("A matching signature doesn't make a file safe, and this isn't a virus scan: it tells you what the file really is so you can decide whether to open it.")}
      </p>
    </div>
  );
}
