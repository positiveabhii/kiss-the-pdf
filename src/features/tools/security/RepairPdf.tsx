"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/i18n/link";
import { FileWarning, ImageIcon, Wrench, X } from "lucide-react";

import { ToolProcessingState } from "@/features/pdf/components/shared/ToolProcessingState";
import { formatFileSize } from "@/features/pdf/utils/format-file-size";
import { UPLOAD_LIMITS } from "@/features/pdf/utils/upload-limits";

import { FileDropZone } from "../core/FileDropZone";
import { outputName, readFileBytes, UserFacingError } from "../core/pdf-io";
import { runQpdf } from "../core/qpdf";
import { ToolResultView, type ToolOutput } from "../core/ToolResult";
import { Checkbox, Field, Notice, OptionsPanel, PrimaryButton, SecondaryButton, Select } from "../core/ui";
import { PasswordInput } from "./components/PasswordInput";
import { pdfJsPageCount, rebuildFromImages, verifyOpens } from "./ops/repair-images";
import { repairPdf, type RepairMethod } from "./ops/repair";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

/**
 * Repair PDF. Unlike other tools it must accept files that strict readers
 * reject, so it doesn't use SimplePdfTool (which refuses unreadable files).
 */

interface Loaded {
  file: File;
  bytes: Uint8Array;
  /** Pages pdf.js can see before repair (null: it can't open the file). */
  pagesBefore: number | null;
  /** The file declares encryption (an /Encrypt entry). */
  encrypted: boolean;
}

type Dpi = "100" | "150" | "200" | "300";

const METHOD_LABEL: Record<RepairMethod, string> = {
  qpdf: msg("Structure rebuilt with qpdf"),
  "pdf-lib": msg("Rebuilt with a tolerant PDF reader"),
  images: msg("Rebuilt from page images"),
};

function declaresEncryption(bytes: Uint8Array): boolean {
  const tail = bytes.subarray(Math.max(0, bytes.length - 256 * 1024));
  let s = "";
  for (let i = 0; i < tail.length; i += 0x8000) s += String.fromCharCode(...tail.subarray(i, i + 0x8000));
  return /\/Encrypt\s/.test(s);
}

export default function RepairPdf() {
  const t = useT();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const [password, setPassword] = useState("");
  const [allowImages, setAllowImages] = useState(false);
  const [dpi, setDpi] = useState<Dpi>("150");
  const [phase, setPhase] = useState<"idle" | "processing" | "done">("idle");
  const [message, setMessage] = useState<string>(msg("Repairing…"));
  const [progress, setProgress] = useState<{ current: number; total: number } | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [canRebuild, setCanRebuild] = useState(false);
  const [output, setOutput] = useState<ToolOutput | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function load(file: File) {
    setLoadError(null);
    setError(null);
    setCanRebuild(false);
    setOutput(null);
    setPhase("idle");
    if (file.size > UPLOAD_LIMITS.maxPdfSizeBytes) {
      setLoadError(
        t("\"{name}\" is {size}. The limit is {limit} so your browser doesn't run out of memory.", { name: file.name, size: formatFileSize(file.size), limit: formatFileSize(UPLOAD_LIMITS.maxPdfSizeBytes) })
      );
      return;
    }
    setOpening(true);
    try {
      const bytes = await readFileBytes(file);
      if (bytes.length === 0) throw new UserFacingError(msg("This file is empty (0 bytes), so there is nothing to repair."));
      const encrypted = declaresEncryption(bytes);
      setPassword("");
      setLoaded({ file, bytes, encrypted, pagesBefore: await pdfJsPageCount(bytes) });
    } catch (e) {
      setLoaded(null);
      setLoadError(e instanceof UserFacingError ? e.message : msg("This file couldn't be read."));
    } finally {
      setOpening(false);
    }
  }

  function reset() {
    abortRef.current?.abort();
    setLoaded(null);
    setOutput(null);
    setError(null);
    setCanRebuild(false);
    setPhase("idle");
    setPassword("");
  }

  function report(
    doc: Loaded,
    data: Uint8Array,
    method: RepairMethod,
    pagesAfter: number,
    issues: string[],
    clean: boolean,
    extra?: string
  ): ToolOutput {
    const fileName = outputName(doc.file, "repaired");
    const rows: [string, string, string][] = [
      [t("File size"), formatFileSize(doc.bytes.length), formatFileSize(data.length)],
      [t("Pages"), doc.pagesBefore === null ? t("couldn't be read") : String(doc.pagesBefore), String(pagesAfter)],
    ];
    return {
      kind: "report",
      title: clean ? msg("No problems found; file was rewritten cleanly") : msg("PDF repaired"),
      summary: `${t(METHOD_LABEL[method])} · ${fileName}`,
      download: { data, fileName, label: msg("Download repaired PDF") },
      content: (
        <div className="space-y-4 text-left">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-slate-500">
                <th className="py-1 text-left font-medium" />
                <th className="py-1 text-left font-medium">{t("Before")}</th>
                <th className="py-1 text-left font-medium">{t("After")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([k, a, b]) => (
                <tr key={k} className="border-t border-slate-100">
                  <td className="py-1.5 text-slate-500">{k}</td>
                  <td className="py-1.5 font-mono text-slate-700">{a}</td>
                  <td className="py-1.5 font-mono text-slate-900">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {issues.length > 0 ? (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{t("What was fixed")}</p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                {issues.map((i) => (
                  <li key={i}>{t(i)}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm text-slate-600">{t("The structure was already sound. It has been rewritten in a clean, consistent form.")}</p>
          )}
          {method === "images" && (
            <Notice tone="warning">{t("Pages were rebuilt as images, so text can no longer be selected or searched.")}</Notice>
          )}
          {extra && <Notice>{t(extra)}</Notice>}
          {doc.pagesBefore !== null && pagesAfter < doc.pagesBefore && method !== "images" && (
            <Notice tone="warning">
              {t("{count} page(s) couldn't be recovered. Try \"Rebuild from page images\" to keep what can be displayed.", { count: doc.pagesBefore - pagesAfter })}
            </Notice>
          )}
        </div>
      ),
    };
  }

  async function rebuild(doc: Loaded, controller: AbortController, why?: string) {
    setMessage(msg("Rebuilding pages as images…"));
    const r = await rebuildFromImages(doc.bytes, {
      dpi: Number(dpi),
      password,
      signal: controller.signal,
      onProgress: (current, total) => setProgress({ current, total }),
    });
    const pagesAfter = await verifyOpens(r.data);
    const issues = [
      ...(why ? [why] : []),
      t("Every page was redrawn as an image at {dpi} DPI.", { dpi }),
      ...(r.skipped.length ? [t("Pages that couldn't be drawn and were left out: {pages}.", { pages: r.skipped.join(", ") })] : []),
    ];
    return report(doc, r.data, "images", pagesAfter, issues, false);
  }

  async function execute(imagesOnly = false) {
    if (!loaded) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase("processing");
    setError(null);
    setCanRebuild(false);
    setProgress(undefined);
    setMessage(msg("Repairing…"));
    try {
      let out: ToolOutput;
      if (imagesOnly) {
        out = await rebuild(loaded, controller);
      } else {
        try {
          const r = await repairPdf(loaded.bytes, { password, encrypted: loaded.encrypted, run: runQpdf });
          let pagesAfter: number;
          try {
            pagesAfter = await verifyOpens(r.data, password);
          } catch (e) {
            if (!allowImages) throw e;
            out = await rebuild(loaded, controller, msg("The structural repair didn't produce a readable file, so pages were rebuilt."));
            if (!controller.signal.aborted) {
              setOutput(out);
              setPhase("done");
            }
            return;
          }
          out = report(
            loaded,
            r.data,
            r.method,
            pagesAfter,
            r.issues,
            r.clean,
            loaded.encrypted ? msg("The file's password protection was kept as it was.") : undefined
          );
        } catch (e) {
          if (!(e instanceof UserFacingError) || /password/i.test(e.message) || !allowImages) throw e;
          out = await rebuild(loaded, controller, msg("The file's structure was beyond repair, so pages were rebuilt."));
        }
      }
      if (controller.signal.aborted) return;
      setOutput(out);
      setPhase("done");
    } catch (e) {
      if (controller.signal.aborted) return;
      if (!(e instanceof UserFacingError)) console.error(e);
      const reason = e instanceof Error ? e.message : String(e);
      setError(e instanceof UserFacingError ? reason : t("Something went wrong: {message}", { message: reason }));
      setCanRebuild(!/password/i.test(reason));
      setPhase("idle");
    }
  }

  if (phase === "processing") {
    return (
      <ToolProcessingState
        message={message}
        progress={progress}
        onCancel={() => {
          abortRef.current?.abort();
          setPhase("idle");
        }}
      />
    );
  }

  if (phase === "done" && output) {
    return <ToolResultView output={output} onStartOver={reset} startOverLabel={msg("Repair another file")} />;
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5">
      {!loaded ? (
        <>
          <FileDropZone
            accept="application/pdf,.pdf"
            title={opening ? msg("Opening…") : msg("Select a damaged PDF")}
            subtitle={msg("Files that won't open, show blank pages or report errors")}
            formatsLabel={msg("PDF · Repaired locally in your browser")}
            disabled={opening}
            onFiles={([f]) => void load(f)}
            onRejected={([f]) => setLoadError(t('"{name}" isn\'t a PDF.', { name: f.name }))}
          />
          {loadError && <Notice tone="error">{t(loadError)}</Notice>}
          <Notice>
            {t("Repair rebuilds a PDF's internal structure: broken cross-reference tables, wrong stream lengths, truncated downloads and junk around the file. Everything happens in your browser; the file is never uploaded.")}
          </Notice>
        </>
      ) : (
        <>
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
            <FileWarning size={18} className="shrink-0 text-slate-400" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{loaded.file.name}</p>
              <p className="text-xs text-slate-500">
                {formatFileSize(loaded.bytes.length)} ·{" "}
                {loaded.pagesBefore === null ? t("can't be opened as-is") : loaded.pagesBefore === 1 ? t("1 page readable") : t("{count} pages readable", { count: loaded.pagesBefore })}
              </p>
            </div>
            <button type="button" onClick={reset} className="rounded p-1 text-slate-400 hover:text-slate-900" aria-label={t("Remove file")}>
              <X size={16} />
            </button>
          </div>

          {loaded.encrypted && (
            <OptionsPanel title={msg("Password")}>
              <Field
                label={msg("Password (only if the PDF asks for one to open)")}
                htmlFor="repair-pw"
                hint={msg("Leave empty for files that open without a password. The protection is kept in the repaired file.")}
              >
                <PasswordInput id="repair-pw" value={password} onChange={setPassword} />
              </Field>
              <p className="text-[11px] text-slate-500">
                {rich(t("Prefer an unprotected copy? Use <a>Remove PDF Password</a> after repairing."), {
                  a: (c) => (
                    <Link href="/remove-pdf-password" className="font-medium text-blue-700 hover:underline">
                      {c}
                    </Link>
                  ),
                })}
              </p>
            </OptionsPanel>
          )}

          <OptionsPanel title={msg("If the structure can't be saved")}>
            <Checkbox
              id="repair-images"
              checked={allowImages}
              onChange={setAllowImages}
              label={msg("Rebuild from page images as a last resort")}
            />
            {allowImages && (
              <>
                <Field label={msg("Image quality")} htmlFor="repair-dpi">
                  <Select
                    id="repair-dpi"
                    value={dpi}
                    onChange={setDpi}
                    options={[
                      { value: "100", label: msg("100 DPI (smallest)") },
                      { value: "150", label: msg("150 DPI (recommended)") },
                      { value: "200", label: msg("200 DPI") },
                      { value: "300", label: msg("300 DPI (print quality, large file)") },
                    ]}
                  />
                </Field>
                <Notice tone="warning">
                  {t("Rebuilt pages are pictures: text won't be selectable or searchable, and links and form fields are lost.")}
                </Notice>
              </>
            )}
          </OptionsPanel>

          {error && <Notice tone="error">{t(error)}</Notice>}

          <PrimaryButton onClick={() => void execute(false)}>
            <Wrench size={16} /> {t("Repair PDF")}
          </PrimaryButton>
          {canRebuild && (
            <div className="flex justify-center">
              <SecondaryButton onClick={() => void execute(true)}>
                <ImageIcon size={14} /> {t("Rebuild from page images")}
              </SecondaryButton>
            </div>
          )}
        </>
      )}
    </div>
  );
}
