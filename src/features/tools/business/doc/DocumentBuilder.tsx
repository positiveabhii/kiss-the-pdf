"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, CopyPlus, Download, FilePlus2, FolderOpen, ImagePlus, LayoutTemplate, Loader2, Plus, Printer, Save, Trash2, X } from "lucide-react";
import { Checkbox, Field, Notice, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { openPdfJs, releaseCanvas, renderPageToCanvas } from "@/features/tools/core/pdfjs";
import { Chip, downloadFile } from "@/features/tools/kit/ui";
import { CURRENCIES, defaultCurrency, isoDate } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import {
  ACCENTS,
  addDays,
  applyTemplate,
  computeTotals,
  defaultTitle,
  createDoc,
  defaultTaxRate,
  EXPENSE_CATEGORIES,
  GST_STATES,
  isDefaultTitle,
  isInterState,
  KINDS,
  newItem,
  nextNumber,
  normalizeDoc,
  stateName,
  validateGstin,
  type DocData,
  type DocKind,
  type Item,
  type Party,
  type TaxMode,
} from "./model";
import { currencySymbol, docMoney, renderDocument } from "./pdf";
import { sampleDoc, sampleName } from "./samples";
import { EXTRA_FIELDS, getTemplate, templateFields, templatesFor, type DocTemplate } from "./templates";
import { TemplateThumb } from "./TemplateThumb";
import { GST_ALL_RATES } from "../commerce/gst-rates";
import { GstRatesSource } from "../commerce/GstRatesSource";
import { AiAssist } from "../../ai-kit/AiAssist";
import { appendItems, docAiActions, type DraftItems, type DraftWording, type TemplatePick } from "./doc-ai";
import {
  deleteDraft,
  imageToDataUrl,
  listDrafts,
  loadCurrent,
  loadProfile,
  profileFrom,
  saveCurrent,
  saveDraft,
  saveProfile,
  clearProfile,
  type Draft,
} from "./storage";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const VAT_PRESETS = [0, 5, 7, 10, 15, 20, 21, 25];
const PAYMENT_METHODS = ["Cash", "UPI", "Card", "Bank transfer", "Cheque", "PayPal", "Wallet"];

const inputCls =
  "w-full min-w-0 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

/** Number input that keeps what you type ("1.", "") while editing and reports a number. */
function NumInput({ value, onChange, id, label, min = 0, step = "any", className }: { value: number; onChange: (v: number) => void; id: string; label?: string; min?: number; step?: string | number; className?: string }) {
  const [text, setText] = useState(Number.isFinite(value) ? String(value) : "");
  const [prev, setPrev] = useState(value);
  // Sync when the value changes from outside (sample, preset, reset) — React's "adjust state on prop change" pattern.
  if (prev !== value) {
    setPrev(value);
    if (Number(text) !== value) setText(Number.isFinite(value) ? String(value) : "");
  }
  return (
    <input
      id={id}
      aria-label={label}
      type="number"
      inputMode="decimal"
      min={min}
      step={step}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        const n = e.target.value.trim() === "" ? 0 : Number(e.target.value);
        if (Number.isFinite(n)) onChange(n);
      }}
      className={cn(inputCls, "font-mono", className)}
    />
  );
}

function Section({ title, open, onToggle, children, aside }: { title: string; open: boolean; onToggle: () => void; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="border-b-2 border-ink/10 last:border-b-0">
      <div className="flex items-center gap-2 py-2.5">
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <ChevronDown size={15} className={cn("shrink-0 transition-transform", !open && "-rotate-90")} aria-hidden="true" />
          <h3 className="truncate font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{title}</h3>
        </button>
        {aside}
      </div>
      {open && <div className="space-y-3 pb-4">{children}</div>}
    </section>
  );
}

function ImagePick({ label, value, onChange, onError, id }: { label: string; value: string; onChange: (v: string) => void; onError: (m: string) => void; id: string }) {
  const t = useT();
  const name = t(label).toLowerCase();
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-3">
      <div className="kp-checker flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-ink bg-white">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={t("{name} preview", { name: t(label) })} className="max-h-full max-w-full object-contain" />
        ) : (
          <ImagePlus size={18} className="text-ink-muted" aria-hidden="true" />
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          ref={ref}
          id={id}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="sr-only"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            try {
              onChange(await imageToDataUrl(f));
            } catch (err) {
              onError(err instanceof Error ? t(err.message) : t("Couldn't read that image."));
            }
          }}
        />
        <button type="button" onClick={() => ref.current?.click()} className="rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft">
          {value ? t("Change {name}", { name }) : t("Upload {name}", { name })}
        </button>
        {value && (
          <button type="button" onClick={() => onChange("")} className="rounded-lg px-2 py-1 text-xs font-bold text-ink hover:bg-coral-soft">
            {t("Remove")}
          </button>
        )}
      </div>
    </div>
  );
}

function taxIdLabel(mode: TaxMode) {
  return mode === "gst" ? "GSTIN" : mode === "vat" ? msg("VAT number") : msg("Tax ID");
}

function PartyFields({ p, onChange, prefix, mode, compact }: { p: Party; onChange: (patch: Partial<Party>) => void; prefix: string; mode: TaxMode; compact?: boolean }) {
  const t = useT();
  const gst = mode === "gst" ? validateGstin(p.taxId, t) : { ok: true };
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={msg("Name")} htmlFor={`${prefix}-name`}>
        <TextInput id={`${prefix}-name`} value={p.name} onChange={(e) => onChange({ name: e.target.value })} placeholder={t("Business or person")} autoComplete="organization" />
      </Field>
      <Field label={taxIdLabel(mode)} htmlFor={`${prefix}-tax`} hint={mode === "gst" ? (gst.ok ? msg("Optional for customers who aren't registered.") : undefined) : msg("Optional")}>
        <TextInput
          id={`${prefix}-tax`}
          value={p.taxId}
          onChange={(e) => {
            const v = e.target.value.toUpperCase();
            const g = mode === "gst" ? validateGstin(v) : { ok: false as const, state: undefined };
            onChange(g.ok && g.state && !p.state ? { taxId: v, state: g.state } : { taxId: v });
          }}
          className="font-mono"
          aria-invalid={!gst.ok}
        />
      </Field>
      {!gst.ok && (
        <div className="sm:col-span-2">
          <Notice tone="warning">{"message" in gst ? gst.message : ""}</Notice>
        </div>
      )}
      <div className="sm:col-span-2">
        <Field label={msg("Address")} htmlFor={`${prefix}-addr`}>
          <TextArea id={`${prefix}-addr`} value={p.address} onChange={(e) => onChange({ address: e.target.value })} rows={compact ? 2 : 3} className="min-h-[60px]" placeholder={t("Street\nCity, State, PIN / ZIP")} />
        </Field>
      </div>
      {mode === "gst" && (
        <Field label={msg("State (for GST)")} htmlFor={`${prefix}-state`}>
          <Select id={`${prefix}-state`} value={p.state} onChange={(v) => onChange({ state: v })} options={[{ value: "", label: msg("Choose state") }, ...GST_STATES.map(([c, n]) => ({ value: c, label: `${n} (${c})` }))]} />
        </Field>
      )}
      <Field label={msg("Email")} htmlFor={`${prefix}-email`}>
        <TextInput id={`${prefix}-email`} type="email" value={p.email} onChange={(e) => onChange({ email: e.target.value })} />
      </Field>
      <Field label={msg("Phone")} htmlFor={`${prefix}-phone`}>
        <TextInput id={`${prefix}-phone`} type="tel" value={p.phone} onChange={(e) => onChange({ phone: e.target.value })} />
      </Field>
    </div>
  );
}

type Preview = { urls: string[]; pages: number; missing: string[]; error?: string };

function hasContent(d: DocData) {
  return !!(d.to.name.trim() || d.items.some((it) => it.description.trim() || it.rate));
}

export default function DocumentBuilder({ kind, taxMode: presetTax }: { kind: DocKind; taxMode?: string }) {
  const t = useT();
  const cfg = KINDS[kind];
  const docName = t(cfg.title).toLowerCase();
  const preset = (["gst", "vat", "sales", "none"].includes(presetTax ?? "") ? presetTax : undefined) as TaxMode | undefined;
  const slot = preset ? `${kind}-${preset}` : kind;

  const fresh = useCallback(
    (number?: string): DocData => {
      const profile = loadProfile();
      const currency = profile?.currency || defaultCurrency();
      let d = createDoc(kind, { currency, today: isoDate(), taxMode: preset });
      if (profile) {
        d = applyTemplate(d, profile.template);
        d = { ...d, from: { ...d.from, ...profile.from }, bank: { ...d.bank, ...profile.bank }, logo: profile.logo, signature: profile.signature, signatory: profile.signatory, accent: profile.accent || d.accent };
      }
      if (number) d.number = number;
      return d;
    },
    [kind, preset]
  );

  const [doc, setDoc] = useState<DocData>(() => {
    const saved = loadCurrent(slot);
    return saved ? normalizeDoc(saved, kind, defaultCurrency(), isoDate()) : fresh();
  });
  const [draftId, setDraftId] = useState<string | undefined>();
  const [open, setOpen] = useState<Record<string, boolean>>({ doc: true, from: true, to: true, items: true, tax: true });
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState<"" | "pdf" | "print">("");
  const [drafts, setDrafts] = useState<Draft[] | null>(null);
  const [hasProfile, setHasProfile] = useState(() => !!loadProfile());
  const [preview, setPreview] = useState<Preview>({ urls: [], pages: 0, missing: [] });
  const [rendering, setRendering] = useState(true);
  const [hourly, setHourly] = useState(0);
  const [gallery, setGallery] = useState(false);
  const statusTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const totals = useMemo(() => computeTotals(doc), [doc]);
  const tpl = getTemplate(doc.template, kind);
  const kindTemplates = useMemo(() => templatesFor(kind), [kind]);
  const tplFields = templateFields(tpl, kind);
  const otherExtras = Object.entries(doc.extras).filter(([k, v]) => v?.trim() && !tplFields.includes(k as keyof typeof EXTRA_FIELDS) && k in EXTRA_FIELDS).length;
  const taxOn = cfg.taxes && doc.taxMode !== "none";
  const mode = cfg.itemMode;
  const money = (v: number) => docMoney(v, doc.currency);

  const say = useCallback((m: string) => {
    setStatus(m);
    clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setStatus(""), 3200);
  }, []);
  useEffect(() => () => clearTimeout(statusTimer.current), []);

  const set = useCallback((patch: Partial<DocData>) => setDoc((d) => ({ ...d, ...patch })), []);
  const setParty = (key: "from" | "to" | "shipTo") => (patch: Partial<Party>) => setDoc((d) => ({ ...d, [key]: { ...d[key], ...patch } }));
  const setItem = (id: string, patch: Partial<Item>) => setDoc((d) => ({ ...d, items: d.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) }));
  const toggle = (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  // Autosave the working document (this browser only).
  useEffect(() => {
    const timer = setTimeout(() => saveCurrent(slot, doc), 500);
    return () => clearTimeout(timer);
  }, [doc, slot]);

  // Live preview: lay out the real PDF, then rasterise its pages with pdf.js.
  useEffect(() => {
    let cancelled = false;
    const made: string[] = [];
    const timer = setTimeout(async () => {
      setRendering(true);
      try {
        const r = await renderDocument(doc, totals);
        const pdf = await openPdfJs(r.bytes);
        for (let i = 1; i <= pdf.numPages && !cancelled; i++) {
          const page = await pdf.getPage(i);
          const canvas = await renderPageToCanvas(page, 1.8);
          const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
          releaseCanvas(canvas);
          if (blob) made.push(URL.createObjectURL(blob));
        }
        void pdf.loadingTask.destroy();
        if (!cancelled) setPreview({ urls: made, pages: r.pages, missing: r.missing });
      } catch (e) {
        if (!cancelled) setPreview((p) => ({ ...p, error: e instanceof Error ? e.message : msg("Couldn't draw the preview.") }));
      } finally {
        if (!cancelled) setRendering(false);
      }
    }, 380);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [doc, totals]);
  // Free the previous page images when new ones arrive.
  const shown = useRef<string[]>([]);
  useEffect(() => {
    const old = shown.current;
    shown.current = preview.urls;
    for (const u of old) if (!preview.urls.includes(u)) URL.revokeObjectURL(u);
  }, [preview.urls]);
  useEffect(() => () => shown.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const fileName = `${cfg.fileStem}-${(doc.number || "draft").replace(/[^\w.-]+/g, "-")}.pdf`;

  async function downloadPdf() {
    setBusy("pdf");
    try {
      const r = await renderDocument(doc, totals);
      downloadFile(r.bytes, fileName, "application/pdf");
    } catch (e) {
      say(t(e instanceof Error ? e.message : msg("Couldn't create the PDF.")));
    } finally {
      setBusy("");
    }
  }

  async function print() {
    setBusy("print");
    try {
      const r = await renderDocument(doc, totals);
      const pdf = await openPdfJs(r.bytes);
      const urls: string[] = [];
      const vp = (await pdf.getPage(1)).getViewport({ scale: 1 });
      const mm = (pt: number) => `${((pt * 25.4) / 72).toFixed(1)}mm`;
      for (let i = 1; i <= pdf.numPages; i++) {
        const canvas = await renderPageToCanvas(await pdf.getPage(i), 2.6);
        urls.push(canvas.toDataURL("image/png"));
        releaseCanvas(canvas);
      }
      void pdf.loadingTask.destroy();
      const frame = document.createElement("iframe");
      frame.setAttribute("aria-hidden", "true");
      frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
      document.body.appendChild(frame);
      const fd = frame.contentDocument!;
      const size = `${mm(vp.width)} ${mm(vp.height)}`;
      fd.open();
      fd.write(
        `<!doctype html><html><head><title>${fileName.replace(/</g, "")}</title><style>@page{size:${size};margin:0}html,body{margin:0;padding:0}img{display:block;width:100%;height:auto;break-after:page;page-break-after:always}img:last-child{break-after:auto;page-break-after:auto}</style></head><body>${urls.map((u) => `<img src="${u}" alt="">`).join("")}</body></html>`
      );
      fd.close();
      await Promise.all([...fd.images].map((im) => (im.complete ? Promise.resolve() : new Promise((res) => (im.onload = im.onerror = res)))));
      frame.contentWindow!.focus();
      frame.contentWindow!.print();
      setTimeout(() => frame.remove(), 60_000);
    } catch (e) {
      say(t(e instanceof Error ? e.message : msg("Couldn't prepare the print view.")));
    } finally {
      setBusy("");
    }
  }

  function saveAsDraft() {
    const r = saveDraft(doc, draftId);
    if (r.ok) {
      setDraftId(r.id);
      say(t("Draft saved in this browser."));
    } else say(t("Couldn't save: this browser's storage is full or blocked. Try removing the logo or old drafts."));
  }

  function newDoc() {
    if (hasContent(doc)) saveDraft(doc, draftId);
    setDoc(fresh(nextNumber(doc.number)));
    setDraftId(undefined);
    say(t(hasContent(doc) ? msg("New {document} started. The previous one is in Drafts.") : msg("New {document} started."), { document: docName }));
  }

  function duplicate() {
    saveDraft(doc, draftId);
    const today = isoDate();
    setDoc((d) => ({ ...d, number: nextNumber(d.number), issueDate: today, dueDate: cfg.dueLabel ? addDays(today, cfg.dueDays) : "", amountPaid: 0, items: d.items.map((it) => ({ ...it, id: newItem(d).id })) }));
    setDraftId(undefined);
    say(t("Duplicated as {number}. The original is in Drafts.", { number: nextNumber(doc.number) }));
  }

  function rememberProfile() {
    if (saveProfile(profileFrom(doc))) {
      setHasProfile(true);
      say(t("Your business details are saved in this browser and will fill in new documents."));
    } else say(t("Couldn't save: this browser's storage is full or blocked."));
  }

  function useProfile() {
    const p = loadProfile();
    if (!p) return;
    set({ from: { ...doc.from, ...p.from }, bank: { ...doc.bank, ...p.bank }, logo: p.logo, signature: p.signature, signatory: p.signatory });
    say(t("Filled in your saved business details."));
  }

  function setTaxMode(m: TaxMode) {
    setDoc((d) => {
      const title = isDefaultTitle(d.title) ? defaultTitle(kind, m, getTemplate(d.template, kind)) : d.title;
      const rate = defaultTaxRate(m);
      const oldDefault = defaultTaxRate(d.taxMode);
      return { ...d, taxMode: m, title, items: d.items.map((it) => (it.taxPct === oldDefault ? { ...it, taxPct: rate } : it)), roundOff: m === "gst" && d.currency === "INR" ? true : d.roundOff };
    });
  }

  function chooseTemplate(next: DocTemplate) {
    setDoc((d) => applyTemplate(d, next.id));
    setGallery(false);
    setTab("preview");
    say(t("{name} template applied. Your details are unchanged.", { name: next.name }));
  }

  const addItem = () => setDoc((d) => ({ ...d, items: [...d.items, newItem(d, mode === "time" ? hourly : 0)] }));
  const removeItem = (id: string) => setDoc((d) => ({ ...d, items: d.items.filter((it) => it.id !== id) }));
  const dupItem = (id: string) => setDoc((d) => {
    const i = d.items.findIndex((it) => it.id === id);
    const copy = { ...d.items[i], id: newItem(d).id };
    return { ...d, items: [...d.items.slice(0, i + 1), copy, ...d.items.slice(i + 1)] };
  });

  const inter = doc.taxMode === "gst" && isInterState(doc);
  const placeOfSupply = (doc.showShipTo && doc.shipTo.state) || doc.to.state;
  const sym = currencySymbol(doc.currency);

  // Optional AI assist: drafts lines or wording from a description; the person reviews and applies.
  const aiActions = docAiActions(doc, {
    hourly,
    t,
    addItems: (items) => {
      setDoc((d) => appendItems(d, items));
      setOpen((o) => ({ ...o, items: true }));
      say(t(items.length === 1 ? msg("Added {count} line from AI. Check them before you send.") : msg("Added {count} lines from AI. Check them before you send."), { count: items.length }));
    },
    applyWording: (w) => {
      setDoc((d) => ({ ...d, notes: w.notes || d.notes, terms: w.terms || d.terms, ...(d.kind === "credit-note" && w.reason ? { extra1: w.reason } : {}) }));
      setOpen((o) => ({ ...o, notes: true }));
      say(t("Notes updated from AI. Edit them as you like."));
    },
    applyTemplate: chooseTemplate,
  }).map((a) =>
    a.id === "wording"
      ? { ...a, render: (w: DraftWording) => <AiWording w={w} kind={kind} /> }
      : a.id === "template"
        ? { ...a, render: (r: TemplatePick) => <p className="text-[13px] text-ink"><span className="font-bold">{r.template.name}</span> ({r.template.group}). {r.reason || r.template.description}</p> }
        : { ...a, render: (r: DraftItems) => <AiItems r={r} currency={doc.currency} mode={mode} /> }
  );

  // ---------------- Items editor ----------------
  function itemRow(it: Item, i: number) {
    const id = `it-${it.id}`;
    const line = totals.lines[i];
    const remove = (
      <div className="flex shrink-0 items-center">
        <button type="button" onClick={() => dupItem(it.id)} aria-label={t("Duplicate line {number}", { number: i + 1 })} title={t("Duplicate line")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft">
          <CopyPlus size={14} />
        </button>
        <button type="button" onClick={() => removeItem(it.id)} aria-label={t("Remove line {number}", { number: i + 1 })} title={t("Remove line")} className="rounded-md p-1.5 text-ink hover:bg-coral-soft">
          <Trash2 size={14} />
        </button>
      </div>
    );
    const lab = "mb-1 block font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted";
    return (
      <li key={it.id} className="rounded-lg border-2 border-ink bg-cream/40 p-2.5">
        <div className="flex items-start gap-2">
          <span className="mt-2 w-5 shrink-0 font-mono text-[11px] font-bold text-ink-muted">{i + 1}</span>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex gap-2">
              {(mode === "time" || mode === "expense") && (
                <div className="w-[8.6rem] shrink-0">
                  <label htmlFor={`${id}-date`} className={lab}>{t("Date")}</label>
                  <input id={`${id}-date`} type="date" value={it.date} onChange={(e) => setItem(it.id, { date: e.target.value })} className={cn(inputCls, "px-2 font-mono text-xs")} />
                </div>
              )}
              {mode === "expense" && (
                <div className="min-w-0 flex-1">
                  <label htmlFor={`${id}-cat`} className={lab}>{t("Category")}</label>
                  <select id={`${id}-cat`} value={it.category} onChange={(e) => setItem(it.id, { category: e.target.value })} className={cn(inputCls, "cursor-pointer")}>
                    {[...new Set([...EXPENSE_CATEGORIES, it.category])].filter(Boolean).map((c) => <option key={c} value={c}>{t(c)}</option>)}
                  </select>
                </div>
              )}
              {mode !== "expense" && (
                <div className="min-w-0 flex-1">
                  <label htmlFor={`${id}-desc`} className={lab}>{mode === "time" ? t("Work done") : mode === "packing" ? t("Item") : t("Description")}</label>
                  <input id={`${id}-desc`} value={it.description} onChange={(e) => setItem(it.id, { description: e.target.value })} placeholder={mode === "time" ? t("Task or milestone") : t("Product or service")} className={inputCls} />
                </div>
              )}
              <div className="pt-4">{remove}</div>
            </div>
            {mode === "expense" && (
              <div className="flex gap-2">
                <div className="min-w-0 flex-1">
                  <label htmlFor={`${id}-desc`} className={lab}>{t("Description / merchant")}</label>
                  <input id={`${id}-desc`} value={it.description} onChange={(e) => setItem(it.id, { description: e.target.value })} placeholder={t("e.g. Taxi to airport")} className={inputCls} />
                </div>
                <div className="w-28 shrink-0">
                  <label htmlFor={`${id}-rate`} className={lab}>{t("Amount")} ({sym})</label>
                  <NumInput id={`${id}-rate`} value={it.rate} onChange={(v) => setItem(it.id, { rate: v })} />
                </div>
              </div>
            )}
            {mode === "packing" && (
              <div className={cn("grid gap-2", tpl.binColumn ? "grid-cols-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)]" : "grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)]")}>
                {tpl.binColumn && (
                  <div>
                    <label htmlFor={`${id}-bin`} className={lab}>{t("Bin / location")}</label>
                    <input id={`${id}-bin`} value={it.category} onChange={(e) => setItem(it.id, { category: e.target.value })} placeholder="A-04-02" className={cn(inputCls, "font-mono")} />
                  </div>
                )}
                <div>
                  <label htmlFor={`${id}-code`} className={lab}>{t("SKU / code")}</label>
                  <input id={`${id}-code`} value={it.code} onChange={(e) => setItem(it.id, { code: e.target.value })} className={cn(inputCls, "font-mono")} />
                </div>
                <div>
                  <label htmlFor={`${id}-qty`} className={lab}>{t("Qty")}</label>
                  <NumInput id={`${id}-qty`} value={it.qty} onChange={(v) => setItem(it.id, { qty: v })} />
                </div>
                <div>
                  <label htmlFor={`${id}-unit`} className={lab}>{t("Unit")}</label>
                  <input id={`${id}-unit`} value={it.unit} onChange={(e) => setItem(it.id, { unit: e.target.value })} placeholder="pcs" className={inputCls} />
                </div>
              </div>
            )}
            {(mode === "standard" || mode === "time") && (
              <div className={cn("grid gap-2", mode === "standard" ? "grid-cols-3 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,1.1fr)_minmax(0,0.7fr)_minmax(0,0.7fr)]" : tpl.codeLabel ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3")}>
                {(mode === "standard" || tpl.codeLabel) && (
                  <div>
                    <label htmlFor={`${id}-code`} className={lab}>{mode === "time" ? t(tpl.codeLabel ?? "") : doc.taxMode === "gst" ? "HSN/SAC" : t(tpl.codeLabel ?? msg("Item code"))}</label>
                    <input id={`${id}-code`} value={it.code} onChange={(e) => setItem(it.id, { code: e.target.value })} className={cn(inputCls, "px-2 font-mono")} placeholder={t("Optional")} />
                  </div>
                )}
                <div>
                  <label htmlFor={`${id}-qty`} className={lab}>{mode === "time" ? t("Hours") : t("Qty")}</label>
                  <NumInput id={`${id}-qty`} value={it.qty} onChange={(v) => setItem(it.id, { qty: v })} step={mode === "time" ? 0.25 : "any"} className="px-2" />
                </div>
                {mode === "standard" && (
                  <div>
                    <label htmlFor={`${id}-unit`} className={lab}>{t("Unit")}</label>
                    <input id={`${id}-unit`} value={it.unit} onChange={(e) => setItem(it.id, { unit: e.target.value })} placeholder="pcs" className={cn(inputCls, "px-2")} />
                  </div>
                )}
                <div>
                  <label htmlFor={`${id}-rate`} className={lab}>{mode === "time" ? t("Rate / hr") : t("Rate")} ({sym})</label>
                  <NumInput id={`${id}-rate`} value={it.rate} onChange={(v) => setItem(it.id, { rate: v })} />
                </div>
                {mode === "standard" && (
                  <div>
                    <label htmlFor={`${id}-disc`} className={lab}>{t("Disc. %")}</label>
                    <NumInput id={`${id}-disc`} value={it.discountPct} onChange={(v) => setItem(it.id, { discountPct: Math.min(100, v) })} />
                  </div>
                )}
                {taxOn ? (
                  <div>
                    <label htmlFor={`${id}-tax`} className={lab}>{doc.taxMode === "gst" ? "GST %" : doc.taxMode === "vat" ? "VAT %" : t("Tax %")}</label>
                    <NumInput id={`${id}-tax`} value={it.taxPct} onChange={(v) => setItem(it.id, { taxPct: v })} />
                  </div>
                ) : mode === "time" ? <div /> : null}
              </div>
            )}
            {mode !== "packing" && line && (
              <p className="text-right font-mono text-[11.5px] text-ink-soft">
                {line.discount > 0 && <span className="mr-2 text-ink-muted">−{t("{amount} disc.", { amount: money(line.discount) })}</span>}
                {line.tax > 0 && <span className="mr-2 text-ink-muted">+{t("{amount} tax", { amount: money(line.tax) })}</span>}
                <span className="font-bold text-ink">{money(mode === "expense" ? line.gross : line.amount)}</span>
              </p>
            )}
          </div>
        </div>
      </li>
    );
  }

  const slabs: readonly number[] = doc.taxMode === "gst" ? GST_ALL_RATES : doc.taxMode === "vat" ? VAT_PRESETS : [];

  const editor = (
    <div className="px-3">
      {/* Document details */}
      <Section title={t("{document} details", { document: t(cfg.title) })} open={open.doc} onToggle={() => toggle("doc")}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={msg("Document title")} htmlFor="d-title">
            <TextInput id="d-title" value={doc.title} onChange={(e) => set({ title: e.target.value })} />
          </Field>
          <Field label={cfg.numberLabel} htmlFor="d-number">
            <TextInput id="d-number" value={doc.number} onChange={(e) => set({ number: e.target.value })} className="font-mono" />
          </Field>
          <Field label={cfg.dateLabel} htmlFor="d-date">
            <TextInput
              id="d-date"
              type="date"
              value={doc.issueDate}
              onChange={(e) => {
                const v = e.target.value;
                setDoc((d) => ({ ...d, issueDate: v, dueDate: cfg.dueLabel && d.dueDate === addDays(d.issueDate, cfg.dueDays) ? addDays(v, cfg.dueDays) : d.dueDate }));
              }}
              className="font-mono"
            />
          </Field>
          {cfg.dueLabel && (
            <Field label={cfg.dueLabel} htmlFor="d-due">
              <TextInput id="d-due" type="date" value={doc.dueDate} onChange={(e) => set({ dueDate: e.target.value })} className="font-mono" />
            </Field>
          )}
          <Field label={msg("Currency")} htmlFor="d-cur">
            <Select id="d-cur" value={doc.currency} onChange={(v) => set({ currency: v })} options={[...new Set([...CURRENCIES, doc.currency])].map((c) => ({ value: c, label: `${c} (${currencySymbol(c)})` }))} />
          </Field>
          {cfg.referenceLabel && (
            <Field label={cfg.referenceLabel} htmlFor="d-ref" hint={msg("Optional")}>
              <TextInput id="d-ref" value={doc.reference} onChange={(e) => set({ reference: e.target.value })} />
            </Field>
          )}
          {cfg.extra1Label && (
            <Field label={cfg.extra1Label} htmlFor="d-x1">
              <TextInput id="d-x1" value={doc.extra1} onChange={(e) => set({ extra1: e.target.value })} list={/payment/i.test(cfg.extra1Label) ? "d-methods" : undefined} />
            </Field>
          )}
          {cfg.extra2Label && (
            <Field label={cfg.extra2Label} htmlFor="d-x2">
              <TextInput id="d-x2" value={doc.extra2} onChange={(e) => set({ extra2: e.target.value })} />
            </Field>
          )}
          <datalist id="d-methods">
            {PAYMENT_METHODS.map((m) => <option key={m} value={m} />)}
          </datalist>
        </div>
      </Section>

      {/* Template-specific fields */}
      {tplFields.length > 0 && (
        <Section title={t("{name} fields", { name: tpl.name })} open={open.tplf ?? true} onToggle={() => setOpen((o) => ({ ...o, tplf: !(o.tplf ?? true) }))}>
          <div className="grid gap-3 sm:grid-cols-2">
            {tplFields.map((k) => {
              const f = EXTRA_FIELDS[k];
              const value = doc.extras[k] ?? "";
              const onChange = (v: string) => setDoc((d) => ({ ...d, extras: { ...d.extras, [k]: v } }));
              return (
                <div key={k} className={cn(f.place === "box" && "sm:col-span-2")}>
                  <Field label={f.label} htmlFor={`x-${k}`} hint={"hint" in f ? f.hint : undefined}>
                    {f.place === "box" ? (
                      <TextArea id={`x-${k}`} value={value} onChange={(e) => onChange(e.target.value)} rows={2} />
                    ) : k === "weekEnding" ? (
                      <TextInput id={`x-${k}`} type="date" value={value} onChange={(e) => onChange(e.target.value)} className="font-mono" />
                    ) : (
                      <TextInput id={`x-${k}`} value={value} onChange={(e) => onChange(e.target.value)} />
                    )}
                  </Field>
                </div>
              );
            })}
          </div>
          {otherExtras > 0 && (
            <p className="text-[11px] text-ink-muted">
              {t(
                otherExtras === 1
                  ? msg("{count} field from another template is kept in this document but not printed by {name}. Switch back to show it.")
                  : msg("{count} fields from another template are kept in this document but not printed by {name}. Switch back to show them."),
                { count: otherExtras, name: tpl.name }
              )}
            </p>
          )}
        </Section>
      )}

      {/* From */}
      <Section
        title={kind === "expense-report" ? t("Employee") : t("Your business ({role})", { role: t(cfg.fromLabel).toLowerCase() })}
        open={open.from}
        onToggle={() => toggle("from")}
        aside={
          <div className="flex shrink-0 gap-1">
            {hasProfile && (
              <button type="button" onClick={useProfile} className="rounded-md px-2 py-1 text-[11px] font-bold text-ink hover:bg-butter-soft">{t("Use saved")}</button>
            )}
            <button type="button" onClick={rememberProfile} className="rounded-md border-2 border-ink bg-white px-2 py-0.5 text-[11px] font-bold text-ink hover:bg-butter-soft">{t("Save my details")}</button>
          </div>
        }
      >
        <PartyFields p={doc.from} onChange={setParty("from")} prefix="from" mode={cfg.taxes ? doc.taxMode : "none"} />
        {kind !== "expense-report" && (
          <Field label={msg("Logo")} htmlFor="d-logo">
            <ImagePick id="d-logo" label={msg("Logo")} value={doc.logo} onChange={(v) => set({ logo: v })} onError={say} />
          </Field>
        )}
        <p className="text-[11px] text-ink-muted">
          {t("“Save my details” keeps your name, address, logo, bank details and signature in this browser only (localStorage) so new documents start filled in. Nothing is uploaded.")}
          {hasProfile && (
            <>
              {" "}
              <button type="button" className="font-bold underline" onClick={() => { clearProfile(); setHasProfile(false); say(t("Saved business details removed from this browser.")); }}>
                {t("Forget saved details")}
              </button>
            </>
          )}
        </p>
      </Section>

      {/* To */}
      <Section title={t(cfg.toLabel)} open={open.to} onToggle={() => toggle("to")}>
        <PartyFields p={doc.to} onChange={setParty("to")} prefix="to" mode={cfg.taxes ? doc.taxMode : "none"} compact />
        {cfg.shipToLabel && (
          <>
            <Checkbox id="d-ship" label={t('Add a separate "{label}" address', { label: t(cfg.shipToLabel) })} checked={doc.showShipTo} onChange={(v) => set({ showShipTo: v })} />
            {doc.showShipTo && <PartyFields p={doc.shipTo} onChange={setParty("shipTo")} prefix="ship" mode={cfg.taxes ? doc.taxMode : "none"} compact />}
          </>
        )}
      </Section>

      {/* Items */}
      <Section title={t(mode === "time" ? msg("Time entries ({count})") : mode === "expense" ? msg("Expenses ({count})") : msg("Items ({count})"), { count: doc.items.length })} open={open.items} onToggle={() => toggle("items")}>
        {mode === "time" && (
          <div className="flex flex-wrap items-end gap-2">
            <div className="w-36">
              <Field label={t("Hourly rate ({symbol})", { symbol: sym })} htmlFor="d-hourly">
                <NumInput id="d-hourly" value={hourly} onChange={setHourly} />
              </Field>
            </div>
            <button type="button" onClick={() => setDoc((d) => ({ ...d, items: d.items.map((it) => ({ ...it, rate: hourly })) }))} className="mb-0.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft">
              {t("Apply to all entries")}
            </button>
            <p className="w-full text-[11px] text-ink-muted">{t("New entries use this rate. Hours accept decimals: 1.5 = 1 h 30 min, 0.25 = 15 min.")}</p>
          </div>
        )}
        <ul className="space-y-2">{doc.items.map(itemRow)}</ul>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={addItem} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-dashed border-ink bg-white px-3 py-1.5 text-xs font-bold text-ink hover:bg-butter-soft">
            <Plus size={14} /> {mode === "time" ? t("Add time entry") : mode === "expense" ? t("Add expense") : t("Add item")}
          </button>
          <AiAssist actions={aiActions} title={t("AI for this {document}", { document: docName })} label={mode === "time" || mode === "expense" ? msg("Fill with AI") : msg("Draft with AI")} className="!py-1 !text-xs" />
        </div>
      </Section>

      {/* Tax & totals */}
      {mode !== "packing" && (
        <Section title={cfg.taxes ? t("Tax and totals") : t("Totals")} open={open.tax} onToggle={() => toggle("tax")}>
          {cfg.taxes && (
            <>
              <SegmentedControl
                label={msg("Tax")}
                size="sm"
                value={doc.taxMode}
                onChange={setTaxMode}
                options={[
                  { value: "gst", label: msg("GST (India)") },
                  { value: "vat", label: msg("VAT") },
                  { value: "sales", label: msg("Sales tax") },
                  { value: "none", label: msg("No tax") },
                ]}
              />
              {doc.taxMode === "gst" && (
                <div className="space-y-2">
                  <Field label={msg("GST type")} htmlFor="d-split">
                    <Select
                      id="d-split"
                      value={doc.gstSplit}
                      onChange={(v) => set({ gstSplit: v })}
                      options={[
                        { value: "auto", label: msg("Automatic (from the states)") },
                        { value: "intra", label: msg("Same state: CGST + SGST") },
                        { value: "inter", label: msg("Different state: IGST") },
                      ]}
                    />
                  </Field>
                  <p className="text-[11px] text-ink-muted">
                    {doc.gstSplit === "auto"
                      ? doc.from.state && placeOfSupply
                        ? t(inter ? msg("{from} to {to}: IGST applies.") : msg("{from} to {to}: CGST + SGST apply."), { from: stateName(doc.from.state), to: stateName(placeOfSupply) })
                        : t("Choose your state and the customer's state (or enter GSTINs) to pick CGST + SGST or IGST. Until then CGST + SGST is used.")
                      : inter
                        ? t("IGST is charged on inter-state supplies.")
                        : t("CGST and SGST are each half of the GST rate.")}
                  </p>
                </div>
              )}
              {doc.taxMode === "sales" && (
                <Field label={msg("Tax name")} htmlFor="d-taxlabel" hint={msg("Shown on the document, e.g. Sales tax, GST, HST, QST.")}>
                  <TextInput id="d-taxlabel" value={doc.taxLabel} onChange={(e) => set({ taxLabel: e.target.value })} />
                </Field>
              )}
              {taxOn && slabs.length > 0 && (
                <div>
                  <span className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Set every line to")}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {slabs.map((r) => (
                      <Chip key={r} active={doc.items.length > 0 && doc.items.every((it) => it.taxPct === r)} onClick={() => setDoc((d) => ({ ...d, items: d.items.map((it) => ({ ...it, taxPct: r })) }))}>
                        {r}%
                      </Chip>
                    ))}
                  </div>
                  {doc.taxMode === "gst" && (
                    <div className="mt-1.5">
                      <GstRatesSource />
                    </div>
                  )}
                </div>
              )}
              {taxOn && <Checkbox id="d-incl" label={msg("Rates already include tax (tax-inclusive prices)")} checked={doc.pricesIncludeTax} onChange={(v) => set({ pricesIncludeTax: v })} />}
            </>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {mode !== "expense" && (
              <Field label={t("Shipping / other charges ({symbol})", { symbol: sym })} htmlFor="d-ship-amt" hint={msg("Added after tax.")}>
                <NumInput id="d-ship-amt" value={doc.shipping} onChange={(v) => set({ shipping: v })} />
              </Field>
            )}
            {cfg.paidLabel && (
              <Field label={`${t(cfg.paidLabel)} (${sym})`} htmlFor="d-paid">
                <div className="flex gap-2">
                  <NumInput id="d-paid" value={doc.amountPaid} onChange={(v) => set({ amountPaid: v })} />
                  {mode !== "expense" && (
                    <button type="button" onClick={() => set({ amountPaid: totals.total })} className="shrink-0 rounded-lg border-2 border-ink bg-white px-2 text-[11px] font-bold text-ink hover:bg-butter-soft">
                      {t("Paid in full")}
                    </button>
                  )}
                </div>
              </Field>
            )}
          </div>
          {mode !== "expense" && <Checkbox id="d-round" label={msg("Round the total to the nearest whole amount")} checked={doc.roundOff} onChange={(v) => set({ roundOff: v })} />}
          <dl className="space-y-1 rounded-lg border-2 border-ink bg-white p-3 text-sm">
            {mode === "time" && <div className="flex justify-between"><dt className="text-ink-muted">{t("Total hours")}</dt><dd className="font-mono">{totals.qty}</dd></div>}
            {mode !== "expense" && <div className="flex justify-between"><dt className="text-ink-muted">{t("Subtotal")}</dt><dd className="font-mono">{money(totals.gross)}</dd></div>}
            {totals.discount > 0 && <div className="flex justify-between"><dt className="text-ink-muted">{t("Discount")}</dt><dd className="font-mono">−{money(totals.discount)}</dd></div>}
            {totals.taxRows.map((r) => <div key={r.label} className="flex justify-between"><dt className="text-ink-muted">{r.label}</dt><dd className="font-mono">{money(r.amount)}</dd></div>)}
            {totals.shipping > 0 && <div className="flex justify-between"><dt className="text-ink-muted">{t("Shipping")}</dt><dd className="font-mono">{money(totals.shipping)}</dd></div>}
            {totals.roundOff !== 0 && <div className="flex justify-between"><dt className="text-ink-muted">{t("Round off")}</dt><dd className="font-mono">{totals.roundOff > 0 ? "+" : "−"}{money(Math.abs(totals.roundOff))}</dd></div>}
            <div className="flex justify-between border-t-2 border-ink pt-1 font-bold"><dt>{t(cfg.totalLabel)}</dt><dd className="font-mono">{money(totals.total)}</dd></div>
            {cfg.paidLabel && totals.paid > 0 && <div className="flex justify-between font-bold"><dt>{t(cfg.balanceLabel)}</dt><dd className="font-mono">{money(totals.balance)}</dd></div>}
          </dl>
        </Section>
      )}

      {/* Payment details */}
      {cfg.bank && (
        <Section title={kind === "expense-report" ? t("Reimbursement account") : t("Payment details")} open={!!open.bank} onToggle={() => toggle("bank")}>
          <Checkbox id="d-showbank" label={msg("Show on the document")} checked={doc.showBank} onChange={(v) => set({ showBank: v })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={msg("Account name")} htmlFor="b-name"><TextInput id="b-name" value={doc.bank.accountName} onChange={(e) => set({ bank: { ...doc.bank, accountName: e.target.value } })} /></Field>
            <Field label={msg("Bank")} htmlFor="b-bank"><TextInput id="b-bank" value={doc.bank.bankName} onChange={(e) => set({ bank: { ...doc.bank, bankName: e.target.value } })} /></Field>
            <Field label={msg("Account number / IBAN")} htmlFor="b-acc"><TextInput id="b-acc" value={doc.bank.accountNumber} onChange={(e) => set({ bank: { ...doc.bank, accountNumber: e.target.value } })} className="font-mono" /></Field>
            <Field label={msg("UPI ID")} htmlFor="b-upi" hint={msg("India: e.g. name@okbank")}><TextInput id="b-upi" value={doc.bank.upi} onChange={(e) => set({ bank: { ...doc.bank, upi: e.target.value } })} className="font-mono" /></Field>
            <div className="sm:col-span-2">
              <Field label={msg("Bank codes")} htmlFor="b-code" hint={msg("One per line, as Label: value. For example IFSC: SBIN0001234, SWIFT: …, Sort code: …, Routing: …")}>
                <TextArea id="b-code" value={doc.bank.code} onChange={(e) => set({ bank: { ...doc.bank, code: e.target.value } })} rows={2} className="min-h-[56px] font-mono" />
              </Field>
            </div>
          </div>
        </Section>
      )}

      {/* Notes */}
      <Section title={t("Notes and terms")} open={!!open.notes} onToggle={() => toggle("notes")}>
        <Field label={msg("Notes")} htmlFor="d-notes"><TextArea id="d-notes" value={doc.notes} onChange={(e) => set({ notes: e.target.value })} rows={2} /></Field>
        <Field label={kind === "packing-slip" || kind === "expense-report" ? msg("Other details") : msg("Terms and conditions")} htmlFor="d-terms"><TextArea id="d-terms" value={doc.terms} onChange={(e) => set({ terms: e.target.value })} rows={3} /></Field>
        <Field label={msg("Declaration")} htmlFor="d-decl" hint={msg("Optional boxed statement, e.g. an LUT export note, an 80G note or a challan statement. Leave empty to hide it.")}><TextArea id="d-decl" value={doc.declaration} onChange={(e) => set({ declaration: e.target.value })} rows={2} /></Field>
      </Section>

      {/* Signature */}
      <Section title={t("Signature and extras")} open={!!open.sign} onToggle={() => toggle("sign")}>
        <Field label={msg("Signature image")} htmlFor="d-sig">
          <ImagePick id="d-sig" label={msg("Signature")} value={doc.signature} onChange={(v) => set({ signature: v })} onError={say} />
        </Field>
        <Field label={kind === "expense-report" ? msg("Employee name (under the signature)") : msg("Signatory name")} htmlFor="d-signatory">
          <TextInput id="d-signatory" value={doc.signatory} onChange={(e) => set({ signatory: e.target.value })} />
        </Field>
        {mode !== "packing" && <Checkbox id="d-words" label={msg("Show the total in words")} checked={doc.showWords} onChange={(v) => set({ showWords: v })} />}
      </Section>
    </div>
  );

  const previewPane = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b-2 border-ink bg-cream px-3 py-2">
        <button
          type="button"
          onClick={() => setGallery((g) => !g)}
          aria-expanded={gallery}
          className="inline-flex min-w-0 max-w-[14rem] items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft"
        >
          <LayoutTemplate size={13} className="shrink-0" aria-hidden="true" />
          <span className="truncate">{gallery ? t("Close templates") : t("Template: {name}", { name: tpl.name })}</span>
        </button>
        <div className="flex gap-1" role="group" aria-label={t("Accent colour")}>
          {ACCENTS.map((c) => (
            <button key={c} type="button" onClick={() => set({ accent: c })} aria-label={t("Accent {colour}", { colour: c })} aria-pressed={doc.accent === c} className={cn("h-5 w-5 rounded-full border-2 border-ink", doc.accent === c && "ring-2 ring-ink ring-offset-1")} style={{ background: c }} />
          ))}
          <label className="relative h-5 w-5 cursor-pointer overflow-hidden rounded-full border-2 border-ink" style={{ background: "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)" }} title={t("Custom colour")}>
            <span className="sr-only">{t("Custom accent colour")}</span>
            <input type="color" value={doc.accent} onChange={(e) => set({ accent: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" />
          </label>
        </div>
        {tpl.style.roll ? (
          <span className="ml-auto font-mono text-[11px] font-bold text-ink-soft">{t("{width} mm roll", { width: tpl.style.roll })}</span>
        ) : (
          <div className="ml-auto flex gap-1" role="group" aria-label={t("Page size")}>
            {(["A4", "Letter"] as const).map((s) => (
              <Chip key={s} active={doc.pageSize === s} onClick={() => set({ pageSize: s })}>{s}</Chip>
            ))}
          </div>
        )}
      </div>
      {gallery && (
        <div className="kp-scroll min-h-0 flex-1 overflow-auto bg-cream/60 p-3">
          <TemplateGallery
            templates={kindTemplates}
            selectedId={tpl.id}
            onSelect={chooseTemplate}
            title={t("{document} templates", { document: t(cfg.title) })}
            columns="grid-cols-2 sm:grid-cols-3"
            previewClassName={kindTemplates.length ? "aspect-[12/17]" : undefined}
            renderPreview={(item) => <TemplateThumb tpl={item} kind={kind} title={defaultTitle(kind, doc.taxMode, item)} name={sampleName(item.sample)} />}
          />
          <p className="mt-3 text-[11px] text-ink-muted">{t("Switching keeps everything you typed. Fill sample shows each template with data for its use case.")}</p>
        </div>
      )}
      <div
        role="region"
        aria-label={t("{name} preview", { name: t(cfg.title) })}
        tabIndex={0}
        className={cn("kp-scroll relative min-h-0 flex-1 overflow-auto bg-stone-soft/60 p-3", gallery && "hidden")}
      >
        {rendering && (
          <span className="absolute right-4 top-4 z-10 inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2 py-0.5 text-[11px] font-bold text-ink">
            <Loader2 size={12} className="animate-spin" aria-hidden="true" /> {t("Updating")}
          </span>
        )}
        {preview.error && <Notice tone="error">{t(preview.error)}</Notice>}
        <div className="space-y-3">
          {preview.urls.map((u, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={u} src={u} alt={t("{title} preview, page {page} of {total}", { title: doc.title, page: i + 1, total: preview.urls.length })} className={cn("mx-auto block w-full border-2 border-ink bg-white shadow-chunky-sm", tpl.style.roll ? "max-w-[300px]" : "max-w-[640px]")} />
          ))}
          {!preview.urls.length && !preview.error && <div className="mx-auto aspect-[1/1.414] w-full max-w-[640px] animate-pulse border-2 border-ink/20 bg-white" />}
        </div>
      </div>
    </div>
  );

  const btn = "inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 text-xs font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-40";

  return (
    <div className="w-full space-y-3 text-left">
      {/* Action bar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <button type="button" className={btn} aria-expanded={drafts !== null} onClick={() => setDrafts(drafts === null ? listDrafts().filter((x) => x.kind === kind) : null)}>
            <FolderOpen size={14} /> {t("Drafts")}
          </button>
          {drafts !== null && (
            <div className="absolute left-0 top-full z-30 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-xl border-2 border-ink bg-white p-2 shadow-chunky">
              <div className="flex items-center justify-between px-1 pb-1">
                <p className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink">{t("Saved in this browser")}</p>
                <button type="button" aria-label={t("Close drafts")} onClick={() => setDrafts(null)} className="rounded-md p-1 hover:bg-butter-soft"><X size={14} /></button>
              </div>
              {drafts.length === 0 ? (
                <p className="px-1 py-3 text-xs text-ink-muted">{t("No drafts yet. Use Save draft, New or Duplicate and they appear here. Drafts stay in this browser only.")}</p>
              ) : (
                <ul className="kp-scroll max-h-72 space-y-1 overflow-auto">
                  {drafts.map((dr) => {
                    const sums = computeTotals(normalizeDoc(dr.data, kind, dr.data.currency, isoDate()));
                    return (
                      <li key={dr.id} className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-cream">
                        <button
                          type="button"
                          className="min-w-0 flex-1 text-left"
                          onClick={() => {
                            if (hasContent(doc)) saveDraft(doc, draftId);
                            setDoc(normalizeDoc(dr.data, kind, defaultCurrency(), isoDate()));
                            setDraftId(dr.id);
                            setDrafts(null);
                            say(t("Opened {number}.", { number: dr.data.number }));
                          }}
                        >
                          <span className="block truncate text-sm font-bold text-ink">{dr.data.number || t("Untitled")} · {dr.data.to?.name || t("No client")}</span>
                          <span className="block font-mono text-[11px] text-ink-muted">{docMoney(sums.total, dr.data.currency)} · {t("saved {date}", { date: new Date(dr.savedAt).toLocaleString() })}</span>
                        </button>
                        <button type="button" aria-label={t("Delete draft {number}", { number: dr.data.number })} onClick={() => { deleteDraft(dr.id); setDrafts(listDrafts().filter((x) => x.kind === kind)); }} className="rounded-md p-1.5 hover:bg-coral-soft">
                          <Trash2 size={13} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
        <button type="button" className={btn} onClick={saveAsDraft}><Save size={14} /> {t("Save draft")}</button>
        <button type="button" className={btn} onClick={newDoc}><FilePlus2 size={14} /> {t("New")}</button>
        <button type="button" className={btn} onClick={duplicate}><CopyPlus size={14} /> {t("Duplicate")}</button>
        <button type="button" className={btn} onClick={() => { setDoc((d) => sampleDoc(d)); say(t("Filled with {name} sample data.", { name: tpl.name })); }}>{t("Fill sample")}</button>
        <button type="button" className={btn} aria-expanded={gallery} onClick={() => { setGallery((g) => !g); setTab("preview"); }}><LayoutTemplate size={14} /> {t("Templates")}</button>
        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-ink-soft" role="status" aria-live="polite">{status}</span>
        <button type="button" className={btn} onClick={print} disabled={busy !== ""}>
          {busy === "print" ? <Loader2 size={14} className="animate-spin" /> : <Printer size={14} />} {t("Print")}
        </button>
        <button
          type="button"
          onClick={downloadPdf}
          disabled={busy !== ""}
          className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-1.5 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50"
        >
          {busy === "pdf" ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {t("Download PDF")}
        </button>
      </div>

      {preview.missing.length > 0 && (
        <Notice tone="warning">
          {t("These characters can't be drawn in the PDF and show as “?”: {characters}. The PDF font covers Latin, Greek and Cyrillic letters and currency symbols such as ₹ € £ ¥; Hindi and other Indian scripts, Arabic, Chinese and emoji are not supported yet. Write those fields in English letters.", { characters: preview.missing.slice(0, 12).join(" ") })}
        </Notice>
      )}

      {/* Mobile tabs */}
      <div className="flex gap-1.5 lg:hidden" role="group" aria-label={t("View")}>
        <Chip active={tab === "edit"} onClick={() => setTab("edit")}>{t("Edit")}</Chip>
        <Chip active={tab === "preview"} onClick={() => setTab("preview")}>{t("Preview")} · {money(totals.total)}</Chip>
      </div>

      <div className="grid gap-4 lg:h-[calc(100vh-232px)] lg:min-h-[540px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className={cn("min-h-0 flex-col overflow-hidden rounded-xl border-2 border-ink bg-white shadow-chunky-sm lg:flex", tab === "edit" ? "flex" : "hidden")}>
          <div className="flex items-center justify-between border-b-2 border-ink bg-cream px-3 py-2">
            <h2 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Edit {document}", { document: docName })}</h2>
            <span className="font-mono text-[11px] font-bold text-ink-soft">{t("Auto-saved in this browser")}</span>
          </div>
          <div className="kp-scroll min-h-0 flex-1 overflow-auto">{editor}</div>
          {mode !== "packing" && (
            <div className="flex items-center justify-between border-t-2 border-ink bg-butter px-3 py-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-ink">{t(cfg.paidLabel && totals.paid > 0 ? cfg.balanceLabel : cfg.totalLabel)}</span>
              <span className="font-display text-lg font-extrabold text-ink" aria-live="polite">{money(cfg.paidLabel && totals.paid > 0 ? totals.balance : totals.total)}</span>
            </div>
          )}
        </div>
        <div className={cn("h-[75vh] min-h-0 overflow-hidden rounded-xl border-2 border-ink bg-white shadow-chunky-sm lg:block lg:h-auto", tab === "preview" ? "block" : "hidden")}>
          {previewPane}
        </div>
      </div>
    </div>
  );
}

/** AI result previews (the drawer shows these before anything is applied). */
function AiItems({ r, currency, mode }: { r: DraftItems; currency: string; mode: string }) {
  const t = useT();
  if (!r.items.length) return <p className="text-sm text-ink-soft">{t("No lines found in that description. Try describing each item with a quantity.")}</p>;
  return (
    <div className="space-y-2">
      <ul className="divide-y divide-ink/10 text-[13px]">
        {r.items.map((it) => (
          <li key={it.id} className="flex items-start justify-between gap-3 py-1.5">
            <span className="min-w-0">
              <span className="block text-ink">{it.description}</span>
              <span className="block font-mono text-[11px] text-ink-muted">
                {[it.date, mode === "expense" ? t(it.category) : `${it.qty} ${it.unit}`.trim(), it.code].filter(Boolean).join(" · ")}
              </span>
            </span>
            {mode !== "packing" && (
              <span className={cn("shrink-0 font-mono text-[12px]", it.rate ? "text-ink" : "text-amber-700")}>{it.rate ? docMoney(it.rate, currency) : t("no price")}</span>
            )}
          </li>
        ))}
      </ul>
      {r.unpriced > 0 && (
        <p className="text-xs text-amber-700">
          {t(
            r.unpriced === 1
              ? msg("{count} line has no price because the description didn't give one. Fill it in after adding.")
              : msg("{count} lines have no price because the description didn't give one. Fill it in after adding."),
            { count: r.unpriced }
          )}
        </p>
      )}
      {r.note && <p className="text-xs text-ink-soft">{r.note}</p>}
    </div>
  );
}

function AiWording({ w, kind }: { w: DraftWording; kind: DocKind }) {
  const t = useT();
  const other = kind === "packing-slip" || kind === "expense-report" ? t("Other details") : t("Terms");
  return (
    <div className="space-y-2 text-[13px] text-ink">
      {kind === "credit-note" && w.reason && (
        <p>
          <span className="font-bold">{t("Reason:")} </span>
          {w.reason}
        </p>
      )}
      <div>
        <p className="font-bold">{t("Notes")}</p>
        <p className="whitespace-pre-wrap text-ink-soft">{w.notes || t("(empty)")}</p>
      </div>
      <div>
        <p className="font-bold">{other}</p>
        <p className="whitespace-pre-wrap text-ink-soft">{w.terms || t("(empty)")}</p>
      </div>
    </div>
  );
}
