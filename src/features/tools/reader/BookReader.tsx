"use client";

import { useCallback, useEffect, useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";

import { formatFileSize } from "@/features/pdf/utils/format-file-size";

import { FileDropZone } from "../core/FileDropZone";
import { readFileBytes, UserFacingError } from "../core/pdf-io";
import { openPdfJs } from "../core/pdfjs";
import { Notice, PrimaryButton } from "../core/ui";
import type { OpenBook } from "./book-types";
import { openEpub } from "./epub";
import { Reader } from "./Reader";
import { openTxt } from "./txt-book";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

export const MAX_BOOK_BYTES = 200 * 1024 * 1024;
const ACCEPT = ".pdf,.epub,.txt,application/pdf,application/epub+zip,text/plain";

type Kind = "pdf" | "epub" | "txt";

/** What a file is, from its first bytes (and its name for plain text). */
export function sniffKind(head: Uint8Array, name: string, type: string): Kind | null {
  const ascii = String.fromCharCode(...head.slice(0, 64));
  if (ascii.includes("%PDF-")) return "pdf";
  if (head[0] === 0x50 && head[1] === 0x4b) return "epub";
  if (/\.txt$/i.test(name) || type === "text/plain") return "txt";
  return null;
}

function stripExt(name: string) {
  return name.replace(/\.[^.]+$/, "") || name;
}

interface PendingPdf {
  file: File;
  bytes: Uint8Array;
  wrong: boolean;
}

export default function BookReader() {
  const t = useT();
  const [book, setBook] = useState<OpenBook | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [locked, setLocked] = useState<PendingPdf | null>(null);
  const [password, setPassword] = useState("");

  // Release the previous book's resources whenever it changes or the tool closes.
  useEffect(() => () => book?.dispose(), [book]);

  const openPdf = useCallback(async (file: File, bytes: Uint8Array, pw?: string) => {
    try {
      const doc = await openPdfJs(bytes, pw);
      let title = stripExt(file.name);
      try {
        const meta = await doc.getMetadata();
        const metaTitle = (meta.info as { Title?: unknown } | undefined)?.Title;
        if (typeof metaTitle === "string" && metaTitle.trim().length > 1 && !/^untitled|^microsoft word/i.test(metaTitle.trim())) title = metaTitle.trim();
      } catch {
        /* no metadata */
      }
      setLocked(null);
      setPassword("");
      setBook({ kind: "pdf", title, doc, fileName: file.name, fileSize: file.size, dispose: () => void doc.loadingTask.destroy() });
    } catch (e) {
      const err = e as { name?: string; code?: number };
      if (err?.name === "PasswordException") {
        setLocked({ file, bytes, wrong: !!pw });
        return;
      }
      throw new UserFacingError(msg("This file couldn't be opened as a PDF. It may be damaged or not a real PDF."));
    }
  }, []);

  const open = useCallback(
    async (file: File) => {
      setError(null);
      setLocked(null);
      if (file.size > MAX_BOOK_BYTES) {
        setError(t('"{name}" is {size}. Books up to {limit} open here.', { name: file.name, size: formatFileSize(file.size), limit: formatFileSize(MAX_BOOK_BYTES) }));
        return;
      }
      setBusy(t("Reading the file…"));
      try {
        const bytes = await readFileBytes(file);
        const kind = sniffKind(bytes.subarray(0, 1024), file.name, file.type);
        if (!kind) throw new UserFacingError(t('"{name}" isn\'t a PDF, EPUB or plain-text file.', { name: file.name }));
        if (kind === "pdf") {
          setBusy(t("Opening the PDF…"));
          await openPdf(file, bytes);
        } else if (kind === "epub") {
          setBusy(t("Opening the EPUB…"));
          const flow = await openEpub(bytes, (done, total) => setBusy(t("Preparing chapters… {done} of {total}", { done, total })));
          setBook({ ...flow, fileName: file.name, fileSize: file.size });
        } else {
          setBook({ ...openTxt(bytes, file.name), fileName: file.name, fileSize: file.size });
        }
      } catch (e) {
        setError(e instanceof UserFacingError ? e.message : msg("This file couldn't be opened. It may be damaged."));
      } finally {
        setBusy(null);
      }
    },
    [openPdf, t]
  );

  if (book) return <Reader key={`${book.fileName}:${book.fileSize}`} book={book} onClose={() => setBook(null)} />;

  return (
    <div className="space-y-4">
      {locked ? (
        <form
          className="kp-card space-y-3 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!password) return;
            setBusy(t("Opening the PDF…"));
            void openPdf(locked.file, locked.bytes, password)
              .catch((err: unknown) => setError(err instanceof Error ? err.message : msg("Couldn't open this PDF.")))
              .finally(() => setBusy(null));
          }}
        >
          <div className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
            <KeyRound size={18} aria-hidden="true" /> {t("“{name}” needs a password", { name: locked.file.name })}
          </div>
          <p className="text-sm text-ink-soft">{t("The password is checked here in your browser and isn't sent or saved anywhere.")}</p>
          <input
            type="password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-label={t("PDF password")}
            className="w-full rounded-xl border-2 border-ink bg-white px-3 py-2 text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          />
          {locked.wrong && <Notice tone="error">{t("That password is incorrect. Check Caps Lock and try again.")}</Notice>}
          <div className="flex flex-wrap gap-2">
            <PrimaryButton type="submit" className="!w-auto">
              {t("Open the book")}
            </PrimaryButton>
            <button type="button" onClick={() => setLocked(null)} className="rounded-full border-2 border-ink px-4 py-2 text-sm font-bold text-ink">
              {t("Choose another file")}
            </button>
          </div>
        </form>
      ) : (
        <FileDropZone
          accept={ACCEPT}
          onFiles={(files) => files[0] && void open(files[0])}
          onRejected={(files) => setError(t('"{name}" isn\'t a PDF, EPUB or TXT file.', { name: files[0]?.name ?? t("That file") }))}
          title={msg("Open a book")}
          subtitle={msg("Drop a PDF, EPUB or TXT file, or click to choose one")}
          formatsLabel={msg("PDF · EPUB · TXT · up to 200 MB · stays on your device")}
          disabled={!!busy}
        />
      )}
      {busy && (
        <div className="flex items-center gap-2 text-sm text-ink-soft" role="status">
          <Loader2 size={16} className="animate-spin" aria-hidden="true" /> {busy}
        </div>
      )}
      {error && <Notice tone="error">{t(error)}</Notice>}
      <Notice>
        {rich(t("Opens as a book with two pages side by side and a page-turn animation. Press <b>F</b> for focus mode, <b>→</b> or <b>Space</b> to turn, <b>M</b> for calm focus music and <b>?</b> for every shortcut. Your place is remembered on this device; the book itself is never uploaded or stored."), {
          b: (c) => <b>{c}</b>,
        })}
      </Notice>
    </div>
  );
}
