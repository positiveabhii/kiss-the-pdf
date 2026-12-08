import { PDFDocument } from "@cantoo/pdf-lib";
import { useState } from "react";
import { View } from "react-native";
import { outputName } from "@web/features/tools/core/pdf-io";
import { detectXfa, fillForm, flattenForm, listFields, type FieldInfo, type FieldValue } from "@web/features/tools/forms/ops/form-fields";
import { infoLabel, readEditableMetadata, readMetadataReport, stripMetadata, writeMetadata, type EditableMetadata, type MetadataReport } from "@web/features/tools/forms/ops/metadata";
import { Card, Field, Notice, Select, T, TextField, Toggle } from "@/ui/primitives";
import { pdfResult } from "../shared/output";
import { SimplePdfTool } from "../shared/pdf-input";

/* ----------------------------------------------------------- remove metadata */

function MetadataSummary({ report }: { report: MetadataReport | null }) {
  if (!report) return null;
  const rows = [...report.info, ...report.xmpFields.filter((x) => !report.info.some((i) => i.value === x.value))];
  return (
    <Card>
      <T variant="bodyBold">What this file says about itself</T>
      {rows.length ? (
        rows.slice(0, 20).map((r, i) => (
          <T key={`${r.key}-${i}`} variant="small">
            {infoLabel(r.key)}: {r.value}
          </T>
        ))
      ) : (
        <T variant="small">No document properties.</T>
      )}
      {report.xmpBytes !== null ? <T variant="small">Embedded XMP metadata: {report.xmpBytes.toLocaleString()} bytes.</T> : null}
      {report.pagesWithMetadata + report.pagesWithPieceInfo > 0 ? <T variant="small">Page-level data on {Math.max(report.pagesWithMetadata, report.pagesWithPieceInfo)} page(s).</T> : null}
    </Card>
  );
}

export function RemovePdfMetadata() {
  const [report, setReport] = useState<MetadataReport | null>(null);
  const [pageLevel, setPageLevel] = useState(true);
  return (
    <SimplePdfTool
      runLabel="Remove metadata"
      onLoaded={async (pdf) => setReport(readMetadataReport(await PDFDocument.load(pdf.bytes, { updateMetadata: false })))}
      options={() => (
        <>
          <MetadataSummary report={report} />
          <Card>
            <Toggle label="Also remove page-level data" hint="Hidden editing data some apps store per page (PieceInfo)." checked={pageLevel} onChange={setPageLevel} />
            <T variant="small">This removes document properties (author, title, app names, dates) and XMP. It doesn't change what's visible on the pages: names printed in the text stay.</T>
          </Card>
        </>
      )}
      run={async (pdf) => {
        const r = await stripMetadata(pdf.bytes, { pageLevel });
        const left = r.after.info.length + (r.after.xmpBytes !== null ? 1 : 0);
        return pdfResult(
          outputName(pdf.file.name, "clean"),
          r.data,
          `Removed ${r.before.info.length} propert${r.before.info.length === 1 ? "y" : "ies"}${r.before.xmpBytes !== null ? " and the XMP block" : ""}.`,
          left ? "A few properties remain because the PDF format needs them or they couldn't be removed safely." : undefined
        );
      }}
    />
  );
}

/* ------------------------------------------------------------- edit metadata */

const TEXT_KEYS: { key: keyof EditableMetadata; label: string }[] = [
  { key: "title", label: "Title" },
  { key: "author", label: "Author" },
  { key: "subject", label: "Subject" },
  { key: "keywords", label: "Keywords" },
  { key: "creator", label: "Creator (app)" },
  { key: "producer", label: "Producer" },
];

export function EditPdfMetadata() {
  const [m, setM] = useState<EditableMetadata | null>(null);
  return (
    <SimplePdfTool
      runLabel="Save properties"
      onLoaded={async (pdf) => setM(readEditableMetadata(await PDFDocument.load(pdf.bytes, { updateMetadata: false })))}
      validate={() => (m ? null : "Reading the file…")}
      options={() =>
        m ? (
          <Card>
            {TEXT_KEYS.map(({ key, label }) => (
              <Field key={key} label={label}>
                <TextField value={m[key] as string} onChangeText={(t) => setM({ ...m, [key]: t })} />
              </Field>
            ))}
            <T variant="small">
              Created: {m.creationDate ? m.creationDate.toLocaleString() : "not set"}. Saving sets Modified to now. Clear a box to remove that property.
            </T>
          </Card>
        ) : null
      }
      run={async (pdf) => {
        if (!m) throw new Error("The file is still being read.");
        const r = await writeMetadata(pdf.bytes, { ...m, modDate: new Date() });
        return pdfResult(outputName(pdf.file.name, "edited"), r.data, r.xmp === "replaced" ? "Properties saved (document info and XMP updated)." : "Properties saved.");
      }}
    />
  );
}

/* ---------------------------------------------------------------- flatten */

export function FlattenPdfForm() {
  return (
    <SimplePdfTool
      runLabel="Flatten form"
      options={() => (
        <Card>
          <T variant="small">Turns filled-in form fields into ordinary page content, so they can't be changed and look the same in every app.</T>
        </Card>
      )}
      run={async (pdf) => {
        const r = await flattenForm(pdf.bytes);
        if (r.xfaOnly) throw new Error("This is an XFA form (made with Adobe LiveCycle). Its fields aren't standard PDF fields, so they can't be flattened here.");
        if (r.stats.fields === 0) throw new Error("This PDF has no form fields, so there's nothing to flatten.");
        return pdfResult(outputName(pdf.file.name, "flattened"), r.data, `Flattened ${r.stats.fields} field${r.stats.fields === 1 ? "" : "s"}.`);
      }}
    />
  );
}

/* ------------------------------------------------------------------- fill */

function FieldInput({ f, value, onChange }: { f: FieldInfo; value: FieldValue; onChange: (v: FieldValue) => void }) {
  const label = `${f.name}${f.required ? " *" : ""}${f.readOnly ? " (read-only)" : ""}`;
  if (f.kind === "checkbox") return <Toggle label={label} checked={value === true} onChange={onChange} />;
  if ((f.kind === "radio" || f.kind === "dropdown") && f.options.length) {
    return (
      <Field label={label}>
        <Select title={f.name} value={String(value)} onChange={onChange} options={[{ value: "", label: "(none)" }, ...f.options.map((o) => ({ value: o, label: o }))]} />
      </Field>
    );
  }
  if (f.kind === "optionlist") {
    const sel = Array.isArray(value) ? value : [];
    return (
      <Field label={label}>
        {f.options.map((o) => (
          <Toggle key={o} label={o} checked={sel.includes(o)} onChange={(on) => onChange(on ? [...sel, o] : sel.filter((x) => x !== o))} />
        ))}
      </Field>
    );
  }
  return (
    <Field label={label} hint={f.maxLength ? `Up to ${f.maxLength} characters.` : undefined}>
      <TextField value={String(value)} editable={!f.readOnly} multiline={f.multiline} maxLength={f.maxLength ?? undefined} onChangeText={onChange} />
    </Field>
  );
}

export function FillPdfForms() {
  const [fields, setFields] = useState<FieldInfo[] | null>(null);
  const [values, setValues] = useState<Record<string, FieldValue>>({});
  const [xfaOnly, setXfaOnly] = useState(false);
  const [flatten, setFlatten] = useState(false);
  const fillable = (fields ?? []).filter((f) => f.kind !== "signature" && f.kind !== "button");

  return (
    <SimplePdfTool
      runLabel="Save filled PDF"
      onLoaded={async (pdf) => {
        const doc = await PDFDocument.load(pdf.bytes, { updateMetadata: false });
        const xfa = detectXfa(doc);
        setXfaOnly(xfa.xfaOnly);
        const list = xfa.xfaOnly ? [] : listFields(doc);
        setFields(list);
        setValues(Object.fromEntries(list.map((f) => [f.name, f.value])));
      }}
      validate={() => (xfaOnly ? "This is an XFA form (made with Adobe LiveCycle). It can't be filled here; open it in Adobe Acrobat Reader." : fields && !fillable.length ? "This PDF has no fillable form fields. To write on a plain PDF, use the website's PDF editor." : fields ? null : "Reading the form…")}
      options={() => (
        <View style={{ gap: 12 }}>
          {fillable.length ? (
            <Card>
              {fillable.map((f) => (
                <FieldInput key={f.name} f={f} value={values[f.name] ?? ""} onChange={(v) => setValues((x) => ({ ...x, [f.name]: v }))} />
              ))}
            </Card>
          ) : null}
          {fillable.length ? <Toggle label="Flatten after filling" hint="Locks the answers into the page so they can't be edited." checked={flatten} onChange={setFlatten} /> : null}
          {fields && fields.some((f) => f.kind === "signature") ? <Notice>Signature fields are left as they are. Use Draw Signature to sign the page.</Notice> : null}
        </View>
      )}
      run={async (pdf) => {
        const changedValues = Object.fromEntries(fillable.filter((f) => !f.readOnly && JSON.stringify(values[f.name]) !== JSON.stringify(f.value)).map((f) => [f.name, values[f.name]]));
        if (!Object.keys(changedValues).length && !flatten) throw new Error("Nothing changed yet. Fill in at least one field.");
        const r = await fillForm(pdf.bytes, changedValues, { flatten });
        return pdfResult(
          outputName(pdf.file.name, "filled"),
          r.data,
          `Filled ${r.changed} field${r.changed === 1 ? "" : "s"}${r.flattened ? " and flattened the form" : ""}.`,
          r.viewerRendered ? "Some answers use characters the form's font can't draw here; most PDF apps will still show them when the file is opened." : undefined
        );
      }}
    />
  );
}
