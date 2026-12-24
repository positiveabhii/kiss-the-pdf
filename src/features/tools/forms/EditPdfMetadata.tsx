"use client";

import { useCallback, useState } from "react";
import { Loader2 } from "lucide-react";
import { PDFName } from "pdf-lib";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { loadPdf, outputName } from "../core/pdf-io";
import { Checkbox, Field, Notice, OptionsPanel, TextInput } from "../core/ui";
import { Inspect, useInspection, type Inspection } from "./components/inspect";
import { readEditableMetadata, writeMetadata, type EditableMetadata } from "./ops/metadata";
import { openPdfJs } from "../core/pdfjs";
import { AiAssist } from "../ai-kit/AiAssist";
import { metadataAction, type MetadataSuggestion } from "./forms-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

interface Loaded {
  meta: EditableMetadata;
  hasXmp: boolean;
  /** Text of the first pages, for the optional AI suggestion (read locally, sent only if the person asks). */
  excerpt: string;
}

const EXCERPT_PAGES = 3;
const EXCERPT_CHARS = 12_000;

/** The first pages' text; empty when the PDF has no text layer or pdf.js can't read it. */
async function readExcerpt(bytes: Uint8Array): Promise<string> {
  try {
    const pdf = await openPdfJs(bytes);
    try {
      let text = "";
      for (let p = 1; p <= Math.min(EXCERPT_PAGES, pdf.numPages) && text.length < EXCERPT_CHARS; p++) {
        const content = await (await pdf.getPage(p)).getTextContent();
        for (const item of content.items) if ("str" in item) text += item.str + (item.hasEOL ? "\n" : " ");
        text += "\n\n";
      }
      return text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, EXCERPT_CHARS);
    } finally {
      void pdf.loadingTask.destroy();
    }
  } catch {
    return "";
  }
}

async function inspect(bytes: Uint8Array): Promise<Loaded> {
  const doc = await loadPdf(bytes);
  return { meta: readEditableMetadata(doc), hasXmp: doc.catalog.has(PDFName.of("Metadata")), excerpt: await readExcerpt(bytes) };
}

/** Date ↔ <input type="datetime-local"> (local time, to the second). */
function toLocalInput(d: Date | null): string {
  if (!d) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
function fromLocalInput(s: string): Date | null {
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

type Form = Omit<EditableMetadata, "creationDate" | "modDate"> & { created: string; modified: string };

const TEXT_FIELDS: { key: keyof Omit<Form, "created" | "modified">; label: string; hint?: string }[] = [
  { key: "title", label: msg("Title"), hint: msg("Shown in the window title / tab of many readers.") },
  { key: "author", label: msg("Author") },
  { key: "subject", label: msg("Subject") },
  { key: "keywords", label: msg("Keywords"), hint: msg("Comma- or space-separated.") },
  { key: "creator", label: msg("Creator"), hint: msg("The app the document was made in.") },
  { key: "producer", label: msg("Producer"), hint: msg("The app that wrote the PDF.") },
];

export default function EditPdfMetadata() {
  const t = useT();
  const insp = useInspection<Loaded>();
  const [form, setForm] = useState<{ bytes: Uint8Array; values: Form } | null>(null);
  const [touchModified, setTouchModified] = useState(true);

  const setInspection = insp.set;
  const onResult = useCallback(
    (r: Inspection<Loaded>) => {
      setInspection(r);
      if (r.value) {
        const m = r.value.meta;
        setForm({
          bytes: r.bytes,
          values: {
            title: m.title,
            author: m.author,
            subject: m.subject,
            keywords: m.keywords,
            creator: m.creator,
            producer: m.producer,
            created: toLocalInput(m.creationDate),
            modified: toLocalInput(m.modDate),
          },
        });
      }
    },
    [setInspection]
  );

  const set = (patch: Partial<Form>) => setForm((f) => (f ? { ...f, values: { ...f.values, ...patch } } : f));

  return (
    <SimplePdfTool
      actionLabel={msg("Save metadata")}
      processingMessage={msg("Saving…")}
      onReset={() => {
        insp.reset();
        setForm(null);
      }}
      validate={(doc) => (form?.bytes === doc.bytes ? null : msg("Reading metadata…"))}
      options={(doc) => {
        const r = insp.get(doc.bytes);
        const v = form?.bytes === doc.bytes ? form.values : null;
        return (
          <>
            <Inspect bytes={doc.bytes} run={inspect} onResult={onResult} />
            {!r && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 size={14} className="animate-spin" /> {t("Reading metadata…")}
              </div>
            )}
            {r?.error && <Notice tone="error">{t(r.error)}</Notice>}
            {v && (
              <OptionsPanel title={msg("Document properties")}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] text-ink-muted">{t("Optional: let AI suggest the title, subject and keywords from the first pages.")}</p>
                  <AiAssist
                    title={msg("AI for document properties")}
                    actions={[
                      {
                        ...metadataAction(r?.value?.excerpt ?? "", (m) =>
                          set({ ...(m.title ? { title: m.title } : {}), ...(m.subject ? { subject: m.subject } : {}), ...(m.keywords ? { keywords: m.keywords } : {}) })
                        ),
                        render: (m: MetadataSuggestion) => (
                          <dl className="space-y-2 text-xs">
                            {(["title", "subject", "keywords"] as const).map((k) => (
                              <div key={k}>
                                <dt className="font-semibold capitalize text-ink">{k === "title" ? t("Title") : k === "subject" ? t("Subject") : t("Keywords")}</dt>
                                <dd className="break-words text-ink-soft">{m[k] || "—"}</dd>
                              </div>
                            ))}
                          </dl>
                        ),
                      },
                    ]}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {TEXT_FIELDS.map((f) => (
                    <Field key={f.key} label={f.label} hint={f.hint} htmlFor={`md-${f.key}`}>
                      <TextInput
                        id={`md-${f.key}`}
                        value={v[f.key]}
                        onChange={(e) => set({ [f.key]: e.target.value })}
                      />
                    </Field>
                  ))}
                  <Field label={msg("Created")} htmlFor="md-created">
                    <TextInput
                      id="md-created"
                      type="datetime-local"
                      step={1}
                      value={v.created}
                      onChange={(e) => set({ created: e.target.value })}
                    />
                  </Field>
                  <Field label={msg("Modified")} htmlFor="md-modified">
                    <TextInput
                      id="md-modified"
                      type="datetime-local"
                      step={1}
                      value={v.modified}
                      disabled={touchModified}
                      onChange={(e) => set({ modified: e.target.value })}
                    />
                    <Checkbox
                      id="md-now"
                      checked={touchModified}
                      onChange={setTouchModified}
                      label={msg("Set to the time I save")}
                    />
                  </Field>
                </div>
                <p className="text-[11px] text-slate-500">
                  {t("Leave a field empty to remove it.")}{" "}
                  {r?.value?.hasXmp
                    ? t("This PDF also has an XMP metadata packet; it will be rewritten to match, so readers that prefer XMP don't keep showing the old values.")
                    : ""}
                </p>
              </OptionsPanel>
            )}
          </>
        );
      }}
      run={async ({ file, bytes }) => {
        if (!form || form.bytes !== bytes) throw new Error(t("Metadata not loaded yet."));
        const v = form.values;
        const { data, xmp } = await writeMetadata(bytes, {
          title: v.title,
          author: v.author,
          subject: v.subject,
          keywords: v.keywords,
          creator: v.creator,
          producer: v.producer,
          creationDate: fromLocalInput(v.created),
          modDate: touchModified ? new Date() : fromLocalInput(v.modified),
        });
        return {
          kind: "file",
          data,
          fileName: outputName(file, "metadata"),
          title: msg("Metadata saved"),
          summary:
            xmp === "replaced"
              ? msg("Document properties updated, and the XMP packet rewritten to match.")
              : msg("Document properties updated."),
        };
      }}
    />
  );
}
