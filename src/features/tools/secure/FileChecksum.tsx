"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, FilePlus2, Loader2, RotateCcw, Square, Trash2, XCircle } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Checkbox, Field, Notice, SecondaryButton, TextArea } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { bytes as fmtBytes, num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { ALGORITHMS, ALGO_LABEL, checksumFile, parseExpected, verify, type Algorithm } from "./checksum";
import { HashWorker } from "./hash-client";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Status = "queued" | "hashing" | "done" | "error" | "cancelled";
type Item = { key: string; file: File; status: Status; done: number; digests: Partial<Record<Algorithm, string>>; error?: string; startedAt?: number; ms?: number };

let seq = 0;

function parseAlgos(s: string | undefined): Algorithm[] {
  const list = (s ?? "").split(",").map((x) => x.trim().toLowerCase()).filter((x): x is Algorithm => (ALGORITHMS as readonly string[]).includes(x));
  return list.length ? list : ["md5", "sha1", "sha256"];
}

export default function FileChecksum({ algorithms }: { algorithms?: string }) {
  const t = useT();
  const [selected, setSelected] = useState<Algorithm[]>(() => parseAlgos(algorithms));
  const [upper, setUpper] = useState(false);
  const [expectedText, setExpectedText] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const worker = useRef<HashWorker | null>(null);
  const addRef = useRef<HTMLInputElement>(null);

  const expected = useMemo(() => parseExpected(expectedText, t), [expectedText, t]);
  // Algorithms named by the expected hashes are computed too, so a pasted SHA-512 just works.
  const algos = useMemo(() => {
    const set = new Set<Algorithm>([...selected, ...expected.entries.map((e) => e.algo)]);
    return ALGORITHMS.filter((a) => set.has(a));
  }, [selected, expected.entries]);

  useEffect(() => () => worker.current?.cancel(), []);

  // Files that lack a digest for a newly chosen algorithm are hashed again.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- re-queue files when the algorithm set grows
    setItems((list) => {
      let changed = false;
      const next = list.map((it) => {
        if (it.status === "done" && algos.some((a) => !it.digests[a])) {
          changed = true;
          return { ...it, status: "queued" as const, done: 0 };
        }
        return it;
      });
      return changed ? next : list;
    });
  }, [algos]);

  // Process the queue one file at a time.
  const busy = items.some((i) => i.status === "hashing");
  const nextQueued = items.find((i) => i.status === "queued");
  useEffect(() => {
    if (busy || !nextQueued) return;
    const key = nextQueued.key;
    const want = algos;
    const patch = (p: Partial<Item>) => setItems((list) => list.map((it) => (it.key === key ? { ...it, ...p } : it)));
    patch({ status: "hashing", done: 0, error: undefined, startedAt: performance.now() });
    worker.current ??= new HashWorker();
    worker.current
      .hash(nextQueued.file, want, (done) => patch({ done }))
      .then((digests) =>
        setItems((list) => list.map((it) => (it.key === key ? { ...it, status: "done", digests, done: it.file.size, ms: performance.now() - (it.startedAt ?? performance.now()) } : it)))
      )
      .catch((e: Error) => {
        if (e.message === "cancelled") return;
        patch({ status: "error", error: e.message });
      });
  }, [busy, nextQueued, algos]);

  const addFiles = (files: File[]) => {
    setItems((list) => [...list, ...files.map((file) => ({ key: `f${++seq}`, file, status: "queued" as const, done: 0, digests: {} }))]);
  };

  const cancel = () => {
    worker.current?.cancel();
    setItems((list) => list.map((it) => (it.status === "hashing" || it.status === "queued" ? { ...it, status: "cancelled", done: 0 } : it)));
  };
  const resume = () => setItems((list) => list.map((it) => (it.status === "cancelled" || it.status === "error" ? { ...it, status: "queued", done: 0 } : it)));
  const clear = () => {
    worker.current?.cancel();
    setItems([]);
  };

  const finished = items.filter((i) => i.status === "done");
  const shown = (h: string) => (upper ? h.toUpperCase() : h);
  const fileText = () => checksumFile(finished.map((i) => ({ name: i.file.name, digests: i.digests })), algos, upper);
  const pending = items.filter((i) => i.status === "queued" || i.status === "hashing").length;
  const stopped = items.some((i) => i.status === "cancelled" || i.status === "error");

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <h2 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Options")}</h2>
        <fieldset className="space-y-2">
          <legend className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Algorithms")}</legend>
          <div className="grid grid-cols-2 gap-2">
            {ALGORITHMS.map((a) => (
              <Checkbox
                key={a}
                id={`ck-${a}`}
                label={ALGO_LABEL[a]}
                checked={selected.includes(a)}
                onChange={(v) => setSelected((s) => (v ? [...s, a] : s.length > 1 ? s.filter((x) => x !== a) : s))}
              />
            ))}
          </div>
        </fieldset>
        <Checkbox id="ck-upper" label={msg("Uppercase hex")} checked={upper} onChange={setUpper} />
        <Field label={msg("Expected hash (optional)")} htmlFor="ck-expected" hint={msg("Paste a hash, a sha256sum line or a whole checksum file. Lines that name a file are matched to that file.")}>
          <TextArea
            id="ck-expected"
            value={expectedText}
            onChange={(e) => setExpectedText(e.target.value)}
            spellCheck={false}
            placeholder="e3b0c442…  ubuntu.iso"
            className="min-h-[96px] font-mono text-[12px]"
          />
        </Field>
        {expected.errors.length > 0 && <Notice tone="warning">{expected.errors.slice(0, 3).join(" ")}</Notice>}
        {expected.entries.length > 0 && (
          <p className="text-[11px] text-ink-muted">
            {expected.entries.length === 1 ? t("1 expected hash") : t("{count} expected hashes", { count: expected.entries.length })} ({[...new Set(expected.entries.map((e) => ALGO_LABEL[e.algo]))].join(", ")}).
          </p>
        )}
        <Notice>
          {t("MD5 and SHA-1 still catch corrupted downloads but can be forged on purpose. To check a file hasn't been tampered with, compare SHA-256 or longer from a source you trust.")}
        </Notice>
      </div>

      <div className="min-w-0 space-y-3">
        {items.length === 0 ? (
          <FileDropZone
            multiple
            accept=""
            onFiles={addFiles}
            title={msg("Choose files to hash")}
            subtitle={msg("Any type and size, as many as you like")}
            formatsLabel={msg("Any file · Hashed on your device")}
          />
        ) : (
          <Panel
            title={t("Files · {count}", { count: items.length })}
            bodyClassName="p-0"
            actions={
              <>
                {pending > 0 ? (
                  <SecondaryButton onClick={cancel}>
                    <Square size={12} /> {t("Cancel")}
                  </SecondaryButton>
                ) : stopped ? (
                  <SecondaryButton onClick={resume}>
                    <RotateCcw size={12} /> {t("Resume")}
                  </SecondaryButton>
                ) : null}
                <button type="button" onClick={() => addRef.current?.click()} aria-label={t("Add files")} title={t("Add files")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft">
                  <FilePlus2 size={15} />
                </button>
                <button type="button" onClick={clear} aria-label={t("Remove all files")} title={t("Remove all")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft">
                  <Trash2 size={15} />
                </button>
                {finished.length > 0 && <DownloadButton data={fileText} fileName={algos.length === 1 ? `${algos[0].toUpperCase()}SUMS` : "CHECKSUMS.txt"} label={msg("Save")} />}
                {finished.length > 0 && <CopyButton text={fileText} label={msg("Copy all")} />}
              </>
            }
          >
            <ul className="kp-scroll max-h-[min(62vh,600px)] divide-y-2 divide-ink/10 overflow-auto">
              {items.map((it) => {
                const v = it.status === "done" ? verify(it.file.name, it.digests, expected.entries) : { status: "none" as const };
                const pct = it.file.size ? (it.done / it.file.size) * 100 : 100;
                return (
                  <li key={it.key} className="space-y-2 px-3 py-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="min-w-0 flex-1 truncate font-display text-[14px] font-bold text-ink" title={it.file.name}>
                        {it.file.name}
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted">{fmtBytes(it.file.size)}</span>
                      {it.status === "done" && it.ms !== undefined && it.file.size > 8 << 20 && (
                        <span className="font-mono text-[11px] text-ink-muted">{num(it.file.size / 1048576 / Math.max(it.ms / 1000, 0.001), 0)} MB/s</span>
                      )}
                      <button
                        type="button"
                        aria-label={t("Remove {name}", { name: it.file.name })}
                        onClick={() => {
                          if (it.status === "hashing") worker.current?.cancel();
                          setItems((list) => list.filter((x) => x.key !== it.key));
                        }}
                        className="rounded-md p-1 text-ink-muted hover:bg-butter-soft hover:text-ink"
                      >
                        <XCircle size={14} />
                      </button>
                    </div>

                    {(it.status === "queued" || it.status === "hashing") && (
                      <div className="flex items-center gap-2" aria-live="polite">
                        {it.status === "hashing" && <Loader2 size={13} className="shrink-0 animate-spin text-ink" />}
                        <div className="h-2 flex-1 overflow-hidden rounded-full border-2 border-ink bg-cream" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={t("Hashing {name}", { name: it.file.name })}>
                          <div className="h-full bg-violet transition-[width]" style={{ width: `${it.status === "hashing" ? pct : 0}%` }} />
                        </div>
                        <span className="w-24 text-right font-mono text-[11px] text-ink-muted">{it.status === "queued" ? t("Waiting") : `${num(pct, 0)}%`}</span>
                      </div>
                    )}
                    {it.status === "cancelled" && <p className="text-xs text-ink-muted">{t("Cancelled. Click Resume to hash it.")}</p>}
                    {it.status === "error" && <Notice tone="error">{t(it.error ?? "")}</Notice>}

                    {it.status === "done" && (
                      <>
                        {v.status !== "none" && (
                          <div
                            className={cn("flex items-start gap-2 rounded-lg border-2 border-ink px-3 py-2 text-xs font-semibold text-ink", v.status === "match" ? "bg-mint" : "bg-coral")}
                            role="status"
                          >
                            {v.status === "match" ? <CheckCircle2 size={15} className="mt-px shrink-0" /> : <XCircle size={15} className="mt-px shrink-0" />}
                            <span>
                              {v.status === "match"
                                ? t("Match: the {algorithm} is identical to the expected hash.", { algorithm: ALGO_LABEL[v.algo] })
                                : t("No match: the {algorithm} differs from the expected hash. The file is corrupted, modified, or the hash belongs to a different file.", { algorithm: ALGO_LABEL[v.algo] })}
                            </span>
                          </div>
                        )}
                        <dl className="space-y-1">
                          {algos
                            .filter((a) => it.digests[a])
                            .map((a) => (
                              <div key={a} className="group flex items-start gap-2 rounded-md bg-cream/60 px-2 py-1">
                                <dt className="w-16 shrink-0 pt-0.5 font-mono text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">{ALGO_LABEL[a]}</dt>
                                <dd className={cn("min-w-0 flex-1 select-all break-all font-mono text-[12px] text-ink", v.status !== "none" && v.algo === a && (v.status === "match" ? "text-emerald-700" : "text-red-700"))}>
                                  {shown(it.digests[a]!)}
                                </dd>
                                <CopyButton text={shown(it.digests[a]!)} size="icon" label={t("Copy {label}", { label: ALGO_LABEL[a] })} />
                              </div>
                            ))}
                        </dl>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </Panel>
        )}
        {items.length > 0 && <FileDropZone compact multiple accept="" onFiles={addFiles} title={msg("Drop or choose more files")} />}
        <input
          ref={addRef}
          type="file"
          multiple
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            if (e.target.files?.length) addFiles(Array.from(e.target.files));
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
