"use client";

import { Loader2 } from "lucide-react";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { loadPdf, outputName, UserFacingError } from "../core/pdf-io";
import { Notice, OptionsPanel } from "../core/ui";
import { Inspect, useInspection } from "./components/inspect";
import { detectXfa, flattenForm, hasAcroFields, listFields, type FieldInfo } from "./ops/form-fields";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

interface Found {
  xfaOnly: boolean;
  fields: FieldInfo[];
}

async function inspect(bytes: Uint8Array): Promise<Found> {
  const doc = await loadPdf(bytes);
  const xfa = detectXfa(doc);
  if (xfa.xfaOnly || !hasAcroFields(doc)) return { xfaOnly: xfa.xfaOnly, fields: [] };
  return { xfaOnly: false, fields: listFields(doc) };
}

export default function FlattenPdfForm() {
  const t = useT();
  const insp = useInspection<Found>();
  return (
    <SimplePdfTool
      actionLabel={msg("Flatten form")}
      processingMessage={msg("Flattening…")}
      onReset={insp.reset}
      batch={{ zipName: "flattened-pdfs.zip" }}
      validate={(doc) => {
        // In a batch each file is checked when it is processed (see `run`).
        if (doc.batch) return null;
        const r = insp.get(doc.bytes);
        if (!r) return msg("Looking for form fields…");
        if (r.error || !r.value) return msg("This PDF couldn't be read.");
        if (r.value.xfaOnly) return msg("XFA forms can't be flattened here.");
        if (r.value.fields.length === 0) return msg("This PDF has no form fields to flatten.");
        return null;
      }}
      options={(doc) => {
        if (doc.batch) {
          // What one file contains says nothing about the others.
          return (
            <OptionsPanel title={msg("Flatten every form")}>
              <p className="text-sm text-ink-soft">
                {t("In each file, every form field's current value is drawn permanently into the page and the field is removed, so it can no longer be edited.")}
              </p>
              <p className="text-[11px] text-ink-muted">
                {t("Files with no form fields, and XFA forms, are reported and left out of the download. A signed signature's visible appearance is kept, but the digital signature itself will no longer validate. Comments and other annotations stay as they are.")}
              </p>
            </OptionsPanel>
          );
        }
        const r = insp.get(doc.bytes);
        const f = r?.value;
        return (
          <>
            <Inspect bytes={doc.bytes} run={inspect} onResult={insp.set} />
            {!r && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 size={14} className="animate-spin" /> {t("Looking for form fields…")}
              </div>
            )}
            {r?.error && <Notice tone="error">{t(r.error)}</Notice>}
            {f?.xfaOnly && (
              <Notice tone="warning">
                {t("This is an XFA form (an Adobe-only format). Its fields aren't standard PDF form fields, so they can't be flattened here. Print it to PDF from Adobe Acrobat/Reader instead.")}
              </Notice>
            )}
            {f && !f.xfaOnly && f.fields.length === 0 && (
              <Notice>{t("This PDF has no fillable form fields, so there's nothing to flatten.")}</Notice>
            )}
            {f && f.fields.length > 0 && (
              <OptionsPanel title={f.fields.length === 1 ? t("1 form field found") : t("{count} form fields found", { count: f.fields.length })}>
                <p className="text-sm text-slate-700">
                  {t("Each field's current value is drawn permanently into the page and the field is removed, so it can no longer be edited.")}
                </p>
                {f.fields.some((x) => x.kind === "signature") && (
                  <p className="text-[11px] text-slate-500">
                    {t("Empty signature fields are removed. A signed signature's visible appearance is kept, but the digital signature itself will no longer validate.")}
                  </p>
                )}
                <p className="text-[11px] text-slate-500">
                  {t("Only form fields are flattened. Comments and other annotations stay as they are.")}
                </p>
              </OptionsPanel>
            )}
          </>
        );
      }}
      run={async ({ file, bytes }) => {
        const { data, stats, xfaOnly } = await flattenForm(bytes);
        // The single-file flow never gets here with nothing to flatten (`validate`); a batch does.
        if (xfaOnly) throw new UserFacingError(msg("This is an XFA form, which can't be flattened here."));
        if (stats.fields === 0) throw new UserFacingError(msg("This PDF has no form fields to flatten."));
        return {
          kind: "file",
          data,
          fileName: outputName(file, "flattened"),
          title: msg("Form flattened"),
          summary: (() => {
            const hidden = stats.removedWithoutDrawing;
            const vars = { count: stats.fields, drawn: stats.drawn, hidden };
            if (stats.fields === 1) {
              return hidden ? t("1 field flattened ({drawn} drawn into the page, {hidden} hidden or empty removed).", vars) : t("1 field flattened ({drawn} drawn into the page).", vars);
            }
            return hidden ? t("{count} fields flattened ({drawn} drawn into the page, {hidden} hidden or empty removed).", vars) : t("{count} fields flattened ({drawn} drawn into the page).", vars);
          })(),
        };
      }}
    />
  );
}
