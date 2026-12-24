"use client";

import { useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import {
  Calendar,
  CheckSquare,
  ChevronDown,
  CircleDot,
  Loader2,
  Signature,
  TextCursor,
  Trash2,
} from "lucide-react";

import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";

import { LiveRegion, ShortcutsHelp, useAnnouncer, type Announce } from "../../core/a11y";
import { msgAdded, msgDeleted, objectName, pageLabel } from "../../core/keyboard";
import { PageViewer } from "../../core/PageViewer";
import { SimplePdfTool } from "../../core/SimplePdfTool";
import { loadPdf, outputName } from "../../core/pdf-io";
import { Checkbox, Field, Notice, NumberInput, OptionsPanel, Select, TextArea, TextInput } from "../../core/ui";
import {
  addFormFields,
  DATE_FORMATS,
  designProblems,
  validFieldName,
  type DesignField,
  type DesignFieldType,
} from "../ops/add-fields";
import { detectXfa, hasAcroFields, listFields } from "../ops/form-fields";
import type { VisualRect } from "../ops/geometry";
import { BoxOverlay, PageNav } from "./BoxOverlay";
import { Inspect, useInspection } from "./inspect";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";

/**
 * The shared form designer behind the six "Add … field" tools: click or drag
 * on a page to place fields of the chosen type, edit their properties, move /
 * resize / delete them, then save real AcroForm fields.
 */

const TYPES: { value: DesignFieldType; label: string; icon: React.ReactNode }[] = [
  { value: "text", label: msg("Text"), icon: <TextCursor size={13} /> },
  { value: "checkbox", label: msg("Checkbox"), icon: <CheckSquare size={13} /> },
  { value: "radio", label: msg("Radio"), icon: <CircleDot size={13} /> },
  { value: "dropdown", label: msg("Dropdown"), icon: <ChevronDown size={13} /> },
  { value: "date", label: msg("Date"), icon: <Calendar size={13} /> },
  { value: "signature", label: msg("Signature"), icon: <Signature size={13} /> },
];

const DEFAULT_SIZE: Record<DesignFieldType, { width: number; height: number }> = {
  text: { width: 180, height: 22 },
  checkbox: { width: 14, height: 14 },
  radio: { width: 14, height: 14 },
  dropdown: { width: 150, height: 22 },
  date: { width: 110, height: 22 },
  signature: { width: 180, height: 50 },
};

const PREFIX: Record<DesignFieldType, string> = {
  text: "text",
  checkbox: "checkbox",
  radio: "choice",
  dropdown: "dropdown",
  date: "date",
  signature: "signature",
};

const INTRO: Record<DesignFieldType, string> = {
  text: msg("Click on the page to add a text box, or drag to draw one."),
  checkbox: msg("Click on the page to add a checkbox."),
  radio:
    msg("Click to add a radio button. With a radio button selected, the next click adds another option to the same group — only one option in a group can be chosen."),
  dropdown: msg("Click to add a dropdown, then list its options."),
  date: msg("Click to add a date field. Adobe Acrobat and Reader check the date format as it's typed; other readers accept any text."),
  signature:
    msg("Click to add a signature field. Acrobat and other signing apps show it as a box to click and sign digitally."),
};

/** "Text field", "Checkbox", "Radio button"… */
const TYPE_NAME: Record<DesignFieldType, string> = {
  text: msg("Text field"),
  checkbox: msg("Checkbox"),
  radio: msg("Radio button"),
  dropdown: msg("Dropdown"),
  date: msg("Date field"),
  signature: msg("Signature field"),
};

/** "3 text fields", for the result summary. */
function typeCount(type: DesignFieldType, count: number, t: Translate): string {
  const one = count === 1;
  switch (type) {
    case "text":
      return one ? t("1 text field") : t("{count} text fields", { count });
    case "checkbox":
      return one ? t("1 checkbox") : t("{count} checkboxes", { count });
    case "radio":
      return one ? t("1 radio button") : t("{count} radio buttons", { count });
    case "dropdown":
      return one ? t("1 dropdown") : t("{count} dropdowns", { count });
    case "date":
      return one ? t("1 date field") : t("{count} date fields", { count });
    case "signature":
      return one ? t("1 signature field") : t("{count} signature fields", { count });
  }
}

function uniqueName(prefix: string, taken: Set<string>): string {
  for (let n = 1; ; n++) {
    const name = `${prefix}_${n}`;
    if (!taken.has(name)) return name;
  }
}

let idCounter = 0;
const newId = () => `f${++idCounter}`;

async function inspect(bytes: Uint8Array): Promise<{ names: string[]; xfaOnly: boolean }> {
  const doc = await loadPdf(bytes);
  const xfa = detectXfa(doc);
  if (xfa.xfaOnly || !hasAcroFields(doc)) return { names: [], xfaOnly: xfa.xfaOnly };
  return { names: listFields(doc).map((f) => f.name), xfaOnly: false };
}

function boxLabel(f: DesignField): string {
  return f.type === "radio" ? `${f.groupName}: ${f.optionValue}` : f.name;
}

/** What a screen reader calls a field: "Text field: text_1". */
function fieldName(f: DesignField, t: Translate): string {
  return objectName(t(TYPE_NAME[f.type]), boxLabel(f));
}

/** Shown by the "Keyboard shortcuts" button. Bindings live in core/keyboard.ts. */
const SHORTCUTS: [string, string][] = [
  ["Tab", msg("With focus on the page: go to the next field (Shift+Tab: previous). Focusing a field selects it.")],
  ["Enter", msg("On the page: add a field of the chosen type in the middle of the page")],
  ["Arrow keys", msg("Move the selected field by 1 point (Shift: 10 points)")],
  ["Alt + Arrow keys", msg("Resize the selected field by 1 point (Shift: 10 points). Option on a Mac.")],
  ["Delete / Backspace", msg("Remove the selected field")],
  ["Escape", msg("Deselect")],
];

function Properties({
  field,
  all,
  update,
  updateGroup,
  remove,
}: {
  field: DesignField;
  all: DesignField[];
  update: (patch: Partial<DesignField>) => void;
  updateGroup: (oldName: string, patch: Partial<DesignField>) => void;
  remove: () => void;
}) {
  const t = useT();
  const nameOk = validFieldName(field.type === "radio" ? field.groupName : field.name);
  const hasFont = field.type === "text" || field.type === "date" || field.type === "dropdown";
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-ink">
          {t("{type} · page {page}", { type: t(TYPE_NAME[field.type]), page: field.pageIndex + 1 })}
        </p>
        <button
          type="button"
          onClick={remove}
          className="inline-flex items-center gap-1 rounded text-xs text-red-600 hover:text-red-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
        >
          <Trash2 size={13} aria-hidden="true" /> {t("Delete")}
        </button>
      </div>
      {field.type === "radio" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={msg("Group name")} htmlFor="fd-group" hint={msg("All options in a group share it.")}>
            <TextInput
              id="fd-group"
              value={field.groupName}
              onChange={(e) => updateGroup(field.groupName, { groupName: e.target.value })}
            />
          </Field>
          <Field label={msg("This option's value")} htmlFor="fd-value">
            <TextInput id="fd-value" value={field.optionValue} onChange={(e) => update({ optionValue: e.target.value })} />
          </Field>
        </div>
      ) : (
        <Field label={msg("Field name")} htmlFor="fd-name" hint={msg("Unique in the document. No dots.")}>
          <TextInput id="fd-name" value={field.name} onChange={(e) => update({ name: e.target.value })} />
        </Field>
      )}
      {!nameOk && <p className="text-[11px] text-red-600">{t("Names can't be empty or contain dots.")}</p>}

      {(field.type === "text" || field.type === "date") && (
        <Field label={msg("Default value")} htmlFor="fd-default">
          <TextInput
            id="fd-default"
            value={field.defaultValue}
            placeholder={field.type === "date" ? field.dateFormat : ""}
            onChange={(e) => update({ defaultValue: e.target.value })}
          />
        </Field>
      )}
      {field.type === "text" && (
        <Checkbox id="fd-multi" checked={field.multiline} onChange={(multiline) => update({ multiline })} label={msg("Multiple lines")} />
      )}
      {field.type === "date" && (
        <Field label={msg("Date format")} htmlFor="fd-dateformat">
          <Select
            id="fd-dateformat"
            value={field.dateFormat}
            onChange={(dateFormat) => update({ dateFormat })}
            options={DATE_FORMATS.map((f) => ({ value: f, label: f }))}
          />
        </Field>
      )}
      {field.type === "dropdown" && (
        <>
          <Field label={msg("Options (one per line)")} htmlFor="fd-options">
            <TextArea
              id="fd-options"
              value={field.options.join("\n")}
              onChange={(e) => update({ options: e.target.value.split("\n") })}
            />
          </Field>
          <Field label={msg("Selected by default")} htmlFor="fd-selected-option">
            <Select
              id="fd-selected-option"
              value={field.defaultValue}
              onChange={(defaultValue) => update({ defaultValue })}
              options={[
                { value: "", label: msg("(none)") },
                ...field.options.map((o) => o.trim()).filter(Boolean).map((o) => ({ value: o, label: o })),
              ]}
            />
          </Field>
        </>
      )}
      {field.type === "checkbox" && (
        <Checkbox id="fd-checked" checked={field.checked} onChange={(checked) => update({ checked })} label={msg("Checked by default")} />
      )}
      {field.type === "radio" && (
        <>
          <Checkbox
            id="fd-selected"
            checked={field.checked}
            onChange={(checked) => update({ checked })}
            label={msg("Selected by default")}
          />
          <p className="text-[11px] text-ink-muted">
            {t("{count} option(s) in this group.", { count: all.filter((f) => f.type === "radio" && f.groupName === field.groupName).length })}
          </p>
        </>
      )}
      <div className="flex flex-wrap items-end gap-6">
        <Checkbox id="fd-required" checked={field.required} onChange={(required) => update({ required })} label={msg("Required")} />
        {hasFont && (
          <Field label={msg("Font size (0 = auto)")} htmlFor="fd-fontsize">
            <NumberInput id="fd-fontsize" value={field.fontSize} onChange={(fontSize) => update({ fontSize: Math.max(0, fontSize) })} min={0} max={72} suffix="pt" />
          </Field>
        )}
      </div>
    </div>
  );
}

function Canvas({
  pdf,
  pageCount,
  page,
  setPage,
  fields,
  selectedId,
  setSelectedId,
  onCreate,
  onMove,
  onDelete,
  announce,
  containerRef,
}: {
  pdf: PDFDocumentProxy;
  pageCount: number;
  page: number;
  setPage: (p: number) => void;
  fields: DesignField[];
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  onCreate: (rect: VisualRect | null, at: { x: number; y: number }, pageW: number, pageH: number) => void;
  onMove: (id: string, rect: VisualRect) => void;
  onDelete: (id: string) => void;
  announce: Announce;
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const t = useT();
  return (
    <div ref={containerRef} className="space-y-2">
      <PageNav page={page} count={pageCount} onChange={setPage} />
      <PageViewer doc={pdf} pageNumber={page} maxWidth={760}>
        {(geom) => (
          <BoxOverlay
            geom={geom}
            ariaLabel={t("Form layout, {page}", { page: pageLabel(page, pageCount, t).toLowerCase() })}
            announce={announce}
            boxes={fields
              .filter((f) => f.pageIndex === page - 1)
              .map((f) => ({ id: f.id, rect: f.rect, label: boxLabel(f), name: fieldName(f, t), tone: "field" as const }))}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onChange={onMove}
            onDelete={onDelete}
            onCreate={(r, at) => onCreate(r, at, geom.width / geom.scale, geom.height / geom.scale)}
          />
        )}
      </PageViewer>
    </div>
  );
}

export function FormDesigner({ initialType }: { initialType: DesignFieldType }) {
  const t = useT();
  const insp = useInspection<{ names: string[]; xfaOnly: boolean }>();
  const [type, setType] = useState<DesignFieldType>(initialType);
  const [design, setDesign] = useState<{ bytes: Uint8Array; fields: DesignField[] } | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const { message, announce } = useAnnouncer();
  const canvasRef = useRef<HTMLDivElement>(null);
  /**
   * Deleting from a panel removes the button that was pressed; put keyboard
   * focus on the page instead of letting it fall back to the top.
   */
  const focusPage = () => canvasRef.current?.querySelector<HTMLElement>("[role='application']")?.focus({ preventScroll: true });

  const fieldsFor = (bytes: Uint8Array) => (design?.bytes === bytes ? design.fields : []);

  return (
    <SimplePdfTool
      preview
      actionLabel={msg("Save form fields")}
      processingMessage={msg("Creating form fields…")}
      onReset={() => {
        setDesign(null);
        setSelectedId(null);
        setPage(1);
        insp.reset();
      }}
      validate={(doc) => {
        const r = insp.get(doc.bytes);
        if (!r) return msg("Reading the PDF…");
        if (r.value?.xfaOnly) return msg("XFA forms can't be edited here.");
        const fields = fieldsFor(doc.bytes);
        if (fields.length === 0) return msg("Place at least one field on the page.");
        return designProblems(fields, r.value?.names ?? [], t)[0] ?? null;
      }}
      options={(doc) => {
        const r = insp.get(doc.bytes);
        const existing = r?.value?.names ?? [];
        const fields = fieldsFor(doc.bytes);
        const selected = fields.find((f) => f.id === selectedId) ?? null;
        const setFields = (fn: (fs: DesignField[]) => DesignField[]) =>
          setDesign((d) => ({ bytes: doc.bytes, fields: fn(d?.bytes === doc.bytes ? d.fields : []) }));
        const update = (id: string, patch: Partial<DesignField>) =>
          setFields((fs) =>
            fs.map((f) => {
              if (f.id === id) return { ...f, ...patch };
              // One default-selected option per radio group.
              const me = fs.find((x) => x.id === id);
              if (patch.checked && me?.type === "radio" && f.type === "radio" && f.groupName === me.groupName) {
                return { ...f, checked: false };
              }
              return f;
            })
          );
        const updateGroup = (oldName: string, patch: Partial<DesignField>) =>
          setFields((fs) => fs.map((f) => (f.type === "radio" && f.groupName === oldName ? { ...f, ...patch } : f)));
        const remove = (id: string) => {
          const gone = fields.find((f) => f.id === id);
          setFields((fs) => fs.filter((f) => f.id !== id));
          setSelectedId(null);
          if (gone) announce(msgDeleted(fieldName(gone, t), t));
        };

        const onCreate = (rect: VisualRect | null, at: { x: number; y: number }, pageW: number, pageH: number) => {
          const size = DEFAULT_SIZE[type];
          let rr: VisualRect = rect ?? { x: at.x - size.width / 2, y: at.y - size.height / 2, ...size };
          if ((type === "checkbox" || type === "radio") && rect) {
            const side = Math.max(8, Math.min(rect.width, rect.height));
            rr = { x: rect.x, y: rect.y, width: side, height: side };
          }
          rr = {
            ...rr,
            x: Math.min(Math.max(0, rr.x), pageW - rr.width),
            y: Math.min(Math.max(0, rr.y), pageH - rr.height),
          };
          const taken = new Set([
            ...existing,
            ...fields.map((f) => (f.type === "radio" ? f.groupName : f.name)),
          ]);
          const base: DesignField = {
            id: newId(),
            type,
            pageIndex: page - 1,
            rect: rr,
            name: "",
            required: false,
            fontSize: 0,
            defaultValue: "",
            multiline: false,
            checked: false,
            options: type === "dropdown" ? ["Option 1", "Option 2", "Option 3"] : [],
            groupName: "",
            optionValue: "",
            dateFormat: "yyyy-mm-dd",
          };
          if (type === "radio") {
            const last = selected?.type === "radio" ? selected : null;
            const group = last ? last.groupName : uniqueName(PREFIX.radio, taken);
            const n = fields.filter((f) => f.type === "radio" && f.groupName === group).length + 1;
            base.groupName = group;
            base.optionValue = `Option ${n}`;
            if (last && !rect) {
              // Line the new option up with the previous one.
              base.rect = { ...last.rect, x: rr.x, y: rr.y };
            }
          } else {
            base.name = uniqueName(PREFIX[type], taken);
          }
          setFields((fs) => [...fs, base]);
          setSelectedId(base.id);
          announce(msgAdded(fieldName(base, t), page, t));
        };

        return (
          <>
            <Inspect bytes={doc.bytes} run={inspect} onResult={insp.set} />
            {r?.value?.xfaOnly && (
              <Notice tone="warning">
                {t("This PDF is an XFA form (an Adobe-only format). Adding standard form fields would break it; edit it in Adobe Acrobat instead.")}
              </Notice>
            )}
            {r?.error && <Notice tone="error">{t(r.error)}</Notice>}
            <LiveRegion message={message} />
            <OptionsPanel title={msg("Field type")}>
              <SegmentedControl options={TYPES} value={type} onChange={setType} />
              <p className="text-[11px] text-ink-muted">{t(INTRO[type])}</p>
              <ShortcutsHelp items={SHORTCUTS} note={msg("Positions are announced in points from the top-left corner of the page.")} />
              {existing.length > 0 && (
                <p className="text-[11px] text-ink-muted">
                  {existing.length === 1
                    ? t("This PDF already has 1 form field; it is kept.")
                    : t("This PDF already has {count} form fields; they are kept.", { count: existing.length })}
                </p>
              )}
            </OptionsPanel>

            {doc.pdfjs ? (
              <Canvas
                pdf={doc.pdfjs}
                pageCount={doc.pageCount}
                page={page}
                setPage={(p) => {
                  setPage(p);
                  setSelectedId(null);
                  announce(pageLabel(p, doc.pageCount, t));
                }}
                fields={fields}
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                onCreate={onCreate}
                onMove={(id, rect) => update(id, { rect })}
                onDelete={remove}
                announce={announce}
                containerRef={canvasRef}
              />
            ) : (
              <div role="status" className="flex items-center justify-center py-16 text-ink-muted">
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span className="sr-only">{t("Loading page")}</span>
              </div>
            )}

            {selected && (
              <OptionsPanel title={msg("Selected field")}>
                <Properties
                  field={selected}
                  all={fields}
                  update={(patch) => update(selected.id, patch)}
                  updateGroup={updateGroup}
                  remove={() => {
                    remove(selected.id);
                    focusPage();
                  }}
                />
              </OptionsPanel>
            )}

            {fields.length > 0 && (
              <OptionsPanel title={fields.length === 1 ? t("1 new field") : t("{count} new fields", { count: fields.length })}>
                <ul className="divide-y divide-ink/10 text-xs">
                  {fields.map((f) => (
                    <li key={f.id} className="flex items-center gap-2 py-1.5">
                      <button
                        type="button"
                        aria-current={f.id === selectedId ? "true" : undefined}
                        onClick={() => {
                          setPage(f.pageIndex + 1);
                          setSelectedId(f.id);
                        }}
                        className={`flex-1 min-w-0 rounded text-left truncate focus:outline-none focus-visible:ring-2 focus-visible:ring-violet ${f.id === selectedId ? "font-semibold text-ink" : "text-ink-soft hover:text-ink"}`}
                      >
                        {boxLabel(f)}
                        <span className="text-ink-muted">
                          {" "}
                          · {t(TYPES.find((option) => option.value === f.type)!.label)} · {t("p.{page}", { page: f.pageIndex + 1 })}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label={t("Delete {name}", { name: boxLabel(f) })}
                        onClick={() => {
                          remove(f.id);
                          focusPage();
                        }}
                        className="rounded p-1 text-ink-muted hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                      >
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </OptionsPanel>
            )}
          </>
        );
      }}
      run={async ({ file, bytes }) => {
        const fields = fieldsFor(bytes);
        const { data, created, xfaRemoved } = await addFormFields(bytes, fields);
        const counts = new Map<DesignFieldType, number>();
        for (const c of created) counts.set(c.type, (counts.get(c.type) ?? 0) + 1);
        const parts = [...counts.entries()].map(([kind, n]) => typeCount(kind, n, t));
        return {
          kind: "file",
          data,
          fileName: outputName(file, "form"),
          title: msg("Form fields added"),
          summary: `${t("Added {list}.", { list: parts.join(", ") })}${xfaRemoved ? ` ${t("The old XFA form layer was removed.")}` : ""}`,
        };
      }}
    />
  );
}
