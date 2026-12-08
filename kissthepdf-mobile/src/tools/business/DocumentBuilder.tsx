import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { CopyPlus, FilePlus2, FileText, Plus, Sparkles, Trash2 } from "lucide-react-native";
import { GST_ALL_RATES } from "@web/features/tools/business/commerce/gst-rates";
import {
  ACCENTS,
  addDays,
  applyTemplate,
  computeTotals,
  createDoc,
  defaultTaxRate,
  defaultTitle,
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
  type Bank,
  type DocData,
  type DocKind,
  type Item,
  type Party,
  type TaxMode,
} from "@web/features/tools/business/doc/model";
import { currencySymbol, docMoney, renderDocument } from "@web/features/tools/business/doc/pdf";
import { sampleDoc } from "@web/features/tools/business/doc/samples";
import { EXTRA_FIELDS, getTemplate, templateFields, templatesFor } from "@web/features/tools/business/doc/templates";
import { CURRENCIES, defaultCurrency, isoDate } from "@/kit/format";
import { errorMessage } from "@/lib/files";
import { useTheme } from "@/theme/theme";
import { Button, Card, Chip, Divider, Field, IconButton, Notice, NumberField, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { pdfResult, ResultPanel, type ToolOutput } from "../shared/output";
import { loadBundledFont } from "./font-assets";
import { AccentPicker, DateInput, Half, ImagePick, Pair, Section, store, useAutosave, useSections, useStatus } from "./ui";

/**
 * Business documents on the phone: the website's document builder (same data
 * model, templates and PDF engine, copied from kissthepdf-web) with a
 * phone-sized form. The PDF is drawn on the device with the fonts bundled in
 * the app; nothing is uploaded.
 */

const VAT_PRESETS = [0, 5, 7, 10, 15, 20, 21, 25];
const PAYMENT_METHODS = ["Cash", "UPI", "Card", "Bank transfer", "Cheque", "PayPal", "Wallet"];

type Profile = { from: Party; bank: Bank; logo: string; signature: string; signatory: string; currency: string; template: string; accent: string };
const PROFILE_KEY = "kissthepdf.business.profile.v1";
const currentKey = (kind: DocKind) => `kissthepdf.business.current.${kind}.v1`;

/** Numbers in the form: blank while typing means 0 in the document. */
const n0 = (v: number) => (Number.isFinite(v) ? v : 0);

function taxIdLabel(mode: TaxMode) {
  return mode === "gst" ? "GSTIN" : mode === "vat" ? "VAT number" : "Tax ID";
}

function PartyFields({ p, onChange, mode, compact }: { p: Party; onChange: (patch: Partial<Party>) => void; mode: TaxMode; compact?: boolean }) {
  const gst = mode === "gst" ? validateGstin(p.taxId) : { ok: true as const };
  return (
    <View style={{ gap: 12 }}>
      <Field label="Name">
        <TextField value={p.name} onChangeText={(v) => onChange({ name: v })} placeholder="Business or person" textContentType="organizationName" />
      </Field>
      <Field label={taxIdLabel(mode)} hint={mode === "gst" ? (gst.ok ? "Optional for customers who aren't registered." : undefined) : "Optional"}>
        <TextField
          value={p.taxId}
          mono
          autoCapitalize="characters"
          autoCorrect={false}
          onChangeText={(raw) => {
            const v = raw.toUpperCase();
            const g = mode === "gst" ? validateGstin(v) : { ok: false as const, state: undefined };
            onChange(g.ok && g.state && !p.state ? { taxId: v, state: g.state } : { taxId: v });
          }}
        />
      </Field>
      {!gst.ok && "message" in gst ? <Notice tone="warning">{gst.message}</Notice> : null}
      <Field label="Address">
        <TextField value={p.address} onChangeText={(v) => onChange({ address: v })} multiline numberOfLines={compact ? 2 : 3} placeholder={"Street\nCity, State, PIN / ZIP"} />
      </Field>
      {mode === "gst" ? (
        <Field label="State (for GST)">
          <Select title="State" value={p.state} onChange={(v) => onChange({ state: v })} options={[{ value: "", label: "Choose state" }, ...GST_STATES.map(([code, name]) => ({ value: code, label: `${name} (${code})` }))]} />
        </Field>
      ) : null}
      <Pair>
        <Half>
          <Field label="Email">
            <TextField value={p.email} onChangeText={(v) => onChange({ email: v })} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
          </Field>
        </Half>
        <Half>
          <Field label="Phone">
            <TextField value={p.phone} onChangeText={(v) => onChange({ phone: v })} keyboardType="phone-pad" />
          </Field>
        </Half>
      </Pair>
    </View>
  );
}

function hasContent(d: DocData) {
  return !!(d.to.name.trim() || d.items.some((it) => it.description.trim() || it.rate));
}

export function DocumentBuilder({ kind }: { kind: DocKind }) {
  const c = useTheme();
  const cfg = KINDS[kind];
  const [doc, setDoc] = useState<DocData | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [hourly, setHourly] = useState(NaN);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [out, setOut] = useState<ToolOutput | null>(null);
  const sec = useSections({ doc: true, from: true, to: true, items: true, tax: true });
  const status = useStatus();

  const fresh = (p: Profile | null, number?: string): DocData => {
    const currency = p?.currency || defaultCurrency();
    let d = createDoc(kind, { currency, today: isoDate() });
    if (p) {
      d = applyTemplate(d, p.template);
      d = { ...d, from: { ...d.from, ...p.from }, bank: { ...d.bank, ...p.bank }, logo: p.logo, signature: p.signature, signatory: p.signatory, accent: p.accent || d.accent };
    }
    if (number) d.number = number;
    return d;
  };

  // Load the saved working copy and "my business details" (this device only).
  useEffect(() => {
    let live = true;
    (async () => {
      const [p, saved] = await Promise.all([store.get<Profile>(PROFILE_KEY), store.get<Partial<DocData>>(currentKey(kind))]);
      if (!live) return;
      setProfile(p);
      setDoc(saved ? normalizeDoc(saved, kind, defaultCurrency(), isoDate()) : fresh(p));
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  useAutosave(currentKey(kind), doc, doc !== null);

  const totals = useMemo(() => (doc ? computeTotals(doc) : null), [doc]);
  const templates = useMemo(() => templatesFor(kind), [kind]);

  if (!doc || !totals) return <T variant="small">Loading…</T>;
  if (out)
    return (
      <View style={{ gap: 12 }}>
        <ResultPanel output={out} />
        <Button kind="secondary" title="Back to editing" onPress={() => setOut(null)} />
      </View>
    );

  const tpl = getTemplate(doc.template, kind);
  const tplFields = templateFields(tpl, kind);
  const taxOn = cfg.taxes && doc.taxMode !== "none";
  const mode = cfg.itemMode;
  const sym = currencySymbol(doc.currency);
  const money = (v: number) => docMoney(v, doc.currency);

  const set = (patch: Partial<DocData>) => setDoc((d) => (d ? { ...d, ...patch } : d));
  const setParty = (key: "from" | "to" | "shipTo") => (patch: Partial<Party>) => setDoc((d) => (d ? { ...d, [key]: { ...d[key], ...patch } } : d));
  const setItem = (id: string, patch: Partial<Item>) => setDoc((d) => (d ? { ...d, items: d.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) } : d));
  const setBank = (patch: Partial<Bank>) => setDoc((d) => (d ? { ...d, bank: { ...d.bank, ...patch } } : d));

  const setTaxMode = (m: TaxMode) =>
    setDoc((d) => {
      if (!d) return d;
      const title = isDefaultTitle(d.title) ? defaultTitle(kind, m, getTemplate(d.template, kind)) : d.title;
      const rate = defaultTaxRate(m);
      const oldDefault = defaultTaxRate(d.taxMode);
      return { ...d, taxMode: m, title, items: d.items.map((it) => (it.taxPct === oldDefault ? { ...it, taxPct: rate } : it)), roundOff: m === "gst" && d.currency === "INR" ? true : d.roundOff };
    });

  const addItem = () => setDoc((d) => (d ? { ...d, items: [...d.items, newItem(d, mode === "time" ? n0(hourly) : 0)] } : d));
  const removeItem = (id: string) => setDoc((d) => (d ? { ...d, items: d.items.filter((it) => it.id !== id) } : d));
  const dupItem = (id: string) =>
    setDoc((d) => {
      if (!d) return d;
      const i = d.items.findIndex((it) => it.id === id);
      const copy = { ...d.items[i], id: newItem(d).id };
      return { ...d, items: [...d.items.slice(0, i + 1), copy, ...d.items.slice(i + 1)] };
    });

  const inter = doc.taxMode === "gst" && isInterState(doc);
  const placeOfSupply = (doc.showShipTo && doc.shipTo.state) || doc.to.state;
  const slabs: readonly number[] = doc.taxMode === "gst" ? GST_ALL_RATES : doc.taxMode === "vat" ? VAT_PRESETS : [];
  const fileName = `${cfg.fileStem}-${(doc.number || "draft").replace(/[^\w.-]+/g, "-")}.pdf`;
  const datesOk = /^\d{4}-\d{2}-\d{2}$/.test(doc.issueDate) && (!cfg.dueLabel || doc.dueDate === "" || /^\d{4}-\d{2}-\d{2}$/.test(doc.dueDate));

  const makePdf = async () => {
    setBusy(true);
    setErr(null);
    try {
      const r = await renderDocument(doc, totals, loadBundledFont);
      const warn = r.missing.length
        ? `Some characters aren't in the document's fonts and were left out: ${r.missing.slice(0, 12).join(" ")}. Check the PDF before you send it.`
        : undefined;
      setOut(pdfResult(fileName, r.bytes, `${doc.title || cfg.title} ${doc.number}, ${r.pages} page${r.pages === 1 ? "" : "s"}${mode === "packing" ? "" : `, ${cfg.totalLabel.toLowerCase()} ${money(totals.total)}`}.`, warn));
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const itemRow = (it: Item, i: number) => {
    const line = totals.lines[i];
    const codeLabel = mode === "time" ? tpl.codeLabel : doc.taxMode === "gst" ? "HSN/SAC" : (tpl.codeLabel ?? "Item code");
    return (
      <View key={it.id} style={{ gap: 10 }}>
        {i > 0 ? <Divider /> : null}
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="bodyBold">
            {mode === "time" ? "Entry" : mode === "expense" ? "Expense" : "Item"} {i + 1}
          </T>
          <Row gap={4}>
            <IconButton icon={CopyPlus} label={`Duplicate line ${i + 1}`} onPress={() => dupItem(it.id)} />
            <IconButton icon={Trash2} label={`Remove line ${i + 1}`} color={c.danger} onPress={() => removeItem(it.id)} />
          </Row>
        </Row>
        {mode === "time" || mode === "expense" ? (
          <Field label="Date">
            <DateInput value={it.date} onChange={(v) => setItem(it.id, { date: v })} allowEmpty />
          </Field>
        ) : null}
        {mode === "expense" ? (
          <>
            <Field label="Category">
              <Select title="Category" value={it.category} onChange={(v) => setItem(it.id, { category: v })} options={[...new Set([...EXPENSE_CATEGORIES, it.category])].filter(Boolean).map((x) => ({ value: x, label: x }))} />
            </Field>
            <Field label="Description / merchant">
              <TextField value={it.description} onChangeText={(v) => setItem(it.id, { description: v })} placeholder="e.g. Taxi to airport" />
            </Field>
            <Field label={`Amount (${sym})`}>
              <NumberField value={it.rate} onChange={(v) => setItem(it.id, { rate: n0(v) })} />
            </Field>
          </>
        ) : (
          <Field label={mode === "time" ? "Work done" : mode === "packing" ? "Item" : "Description"}>
            <TextField value={it.description} onChangeText={(v) => setItem(it.id, { description: v })} placeholder={mode === "time" ? "Task or milestone" : "Product or service"} />
          </Field>
        )}
        {mode === "packing" ? (
          <>
            {tpl.binColumn ? (
              <Field label="Bin / location">
                <TextField value={it.category} onChangeText={(v) => setItem(it.id, { category: v })} placeholder="A-04-02" mono />
              </Field>
            ) : null}
            <Pair>
              <Half>
                <Field label="SKU / code">
                  <TextField value={it.code} onChangeText={(v) => setItem(it.id, { code: v })} mono autoCapitalize="characters" />
                </Field>
              </Half>
              <Half>
                <Field label="Qty">
                  <NumberField value={it.qty} onChange={(v) => setItem(it.id, { qty: n0(v) })} />
                </Field>
              </Half>
              <Half>
                <Field label="Unit">
                  <TextField value={it.unit} onChangeText={(v) => setItem(it.id, { unit: v })} placeholder="pcs" />
                </Field>
              </Half>
            </Pair>
          </>
        ) : null}
        {mode === "standard" || mode === "time" ? (
          <>
            <Pair>
              {mode === "standard" || tpl.codeLabel ? (
                <Half>
                  <Field label={codeLabel ?? "Code"}>
                    <TextField value={it.code} onChangeText={(v) => setItem(it.id, { code: v })} placeholder="Optional" mono />
                  </Field>
                </Half>
              ) : null}
              <Half>
                <Field label={mode === "time" ? "Hours" : "Qty"}>
                  <NumberField value={it.qty} onChange={(v) => setItem(it.id, { qty: n0(v) })} />
                </Field>
              </Half>
              {mode === "standard" ? (
                <Half>
                  <Field label="Unit">
                    <TextField value={it.unit} onChangeText={(v) => setItem(it.id, { unit: v })} placeholder="pcs" />
                  </Field>
                </Half>
              ) : null}
            </Pair>
            <Pair>
              <Half>
                <Field label={`${mode === "time" ? "Rate / hr" : "Rate"} (${sym})`}>
                  <NumberField value={it.rate} onChange={(v) => setItem(it.id, { rate: n0(v) })} />
                </Field>
              </Half>
              {mode === "standard" ? (
                <Half>
                  <Field label="Disc. %">
                    <NumberField value={it.discountPct} onChange={(v) => setItem(it.id, { discountPct: Math.min(100, n0(v)) })} />
                  </Field>
                </Half>
              ) : null}
              {taxOn ? (
                <Half>
                  <Field label={doc.taxMode === "gst" ? "GST %" : doc.taxMode === "vat" ? "VAT %" : "Tax %"}>
                    <NumberField value={it.taxPct} onChange={(v) => setItem(it.id, { taxPct: n0(v) })} />
                  </Field>
                </Half>
              ) : null}
            </Pair>
          </>
        ) : null}
        {mode !== "packing" && line ? (
          <T variant="small" style={{ textAlign: "right" }}>
            {line.discount > 0 ? `${money(line.gross)} − ${money(line.discount)} discount · ` : ""}
            {taxOn && line.tax > 0 ? `tax ${money(line.tax)} · ` : ""}
            Line total <T variant="bodyBold">{money(line.amount)}</T>
          </T>
        ) : null}
      </View>
    );
  };

  const totalRows: [string, string, boolean?][] = [];
  if (mode !== "packing") {
    if (totals.discount > 0) totalRows.push(["Discount", `− ${money(totals.discount)}`]);
    totalRows.push([taxOn ? "Taxable value" : "Subtotal", money(totals.taxable)]);
    for (const r of totals.taxRows) totalRows.push([r.label, money(r.amount)]);
    if (totals.shipping) totalRows.push(["Shipping / other", money(totals.shipping)]);
    if (totals.roundOff) totalRows.push(["Round off", money(totals.roundOff)]);
    totalRows.push([cfg.totalLabel, money(totals.total), true]);
    if (cfg.paidLabel && totals.paid) {
      totalRows.push([cfg.paidLabel, `− ${money(totals.paid)}`]);
      totalRows.push([cfg.balanceLabel, money(totals.balance), true]);
    }
  } else totalRows.push([cfg.totalLabel, String(totals.qty), true]);

  return (
    <View style={{ gap: 14 }}>
      <Card>
        <Field label="Template" hint={tpl.description}>
          <Select
            title={`${cfg.title} templates`}
            value={tpl.id}
            onChange={(id) => {
              setDoc((d) => (d ? applyTemplate(d, id) : d));
              status.say(`${getTemplate(id, kind).name} template applied. Your details are unchanged.`);
            }}
            options={templates.map((t) => ({ value: t.id, label: `${t.name} · ${t.group}` }))}
          />
        </Field>
        <T variant="small">
          {templates.length} templates for this document. The website shows a thumbnail of each; open the PDF to see how yours looks.
        </T>
        <Field label="Accent colour">
          <AccentPicker colors={[...new Set([tpl.accent, ...ACCENTS])]} value={doc.accent} onChange={(v) => set({ accent: v })} />
        </Field>
        {tpl.style.roll ? (
          <T variant="small">Prints on a {tpl.style.roll} mm thermal roll.</T>
        ) : (
          <Segmented label="Paper" value={doc.pageSize} onChange={(v) => set({ pageSize: v })} options={[{ value: "A4", label: "A4" }, { value: "Letter", label: "Letter" }]} />
        )}
        <Row wrap>
          <Button
            small
            kind="secondary"
            icon={Sparkles}
            title="Fill with sample data"
            onPress={() => {
              setDoc((d) => (d ? sampleDoc(d) : d));
              status.say("Sample data filled in. Replace it with your own details.");
            }}
          />
          <Button
            small
            kind="secondary"
            icon={FilePlus2}
            title={`New ${cfg.title.toLowerCase()}`}
            onPress={() => {
              const had = hasContent(doc);
              setDoc(fresh(profile, nextNumber(doc.number)));
              status.say(had ? `New ${cfg.title.toLowerCase()} started with the next number.` : `New ${cfg.title.toLowerCase()} started.`);
            }}
          />
        </Row>
      </Card>

      {status.msg ? <Notice tone="success">{status.msg}</Notice> : null}

      <Section title={`${cfg.title} details`} open={sec.open("doc")} onToggle={() => sec.toggle("doc")}>
        <Field label="Document title">
          <TextField value={doc.title} onChangeText={(v) => set({ title: v })} />
        </Field>
        <Field label={cfg.numberLabel}>
          <TextField value={doc.number} onChangeText={(v) => set({ number: v })} mono autoCapitalize="characters" autoCorrect={false} />
        </Field>
        <Pair>
          <Half>
            <Field label={cfg.dateLabel}>
              <DateInput
                value={doc.issueDate}
                onChange={(v) => setDoc((d) => (d ? { ...d, issueDate: v, dueDate: cfg.dueLabel && d.dueDate === addDays(d.issueDate, cfg.dueDays) && /^\d{4}-\d{2}-\d{2}$/.test(v) ? addDays(v, cfg.dueDays) : d.dueDate } : d))}
              />
            </Field>
          </Half>
          {cfg.dueLabel ? (
            <Half>
              <Field label={cfg.dueLabel}>
                <DateInput value={doc.dueDate} onChange={(v) => set({ dueDate: v })} allowEmpty />
              </Field>
            </Half>
          ) : null}
        </Pair>
        <Field label="Currency">
          <Select title="Currency" value={doc.currency} onChange={(v) => set({ currency: v })} options={[...new Set([...CURRENCIES, doc.currency])].map((x) => ({ value: x, label: `${x} (${currencySymbol(x)})` }))} />
        </Field>
        {cfg.referenceLabel ? (
          <Field label={cfg.referenceLabel} hint="Optional">
            <TextField value={doc.reference} onChangeText={(v) => set({ reference: v })} />
          </Field>
        ) : null}
        {cfg.extra1Label ? (
          <Field label={cfg.extra1Label}>
            <TextField value={doc.extra1} onChangeText={(v) => set({ extra1: v })} />
            {/payment/i.test(cfg.extra1Label) ? (
              <Row wrap gap={6}>
                {PAYMENT_METHODS.map((m) => (
                  <Chip key={m} label={m} active={doc.extra1 === m} onPress={() => set({ extra1: m })} />
                ))}
              </Row>
            ) : null}
          </Field>
        ) : null}
        {cfg.extra2Label ? (
          <Field label={cfg.extra2Label}>
            <TextField value={doc.extra2} onChangeText={(v) => set({ extra2: v })} />
          </Field>
        ) : null}
      </Section>

      {tplFields.length ? (
        <Section title={`${tpl.name} fields`} open={!sec.open("tplfClosed")} onToggle={() => sec.toggle("tplfClosed")}>
          {tplFields.map((k) => {
            const f = EXTRA_FIELDS[k];
            const value = doc.extras[k] ?? "";
            const onChange = (v: string) => setDoc((d) => (d ? { ...d, extras: { ...d.extras, [k]: v } } : d));
            return (
              <Field key={k} label={f.label} hint={"hint" in f ? f.hint : undefined}>
                {k === "weekEnding" ? <DateInput value={value} onChange={onChange} allowEmpty /> : <TextField value={value} onChangeText={onChange} multiline={f.place === "box"} />}
              </Field>
            );
          })}
        </Section>
      ) : null}

      <Section title={kind === "expense-report" ? "Employee" : `Your business (${cfg.fromLabel.toLowerCase()})`} open={sec.open("from")} onToggle={() => sec.toggle("from")}>
        <PartyFields p={doc.from} onChange={setParty("from")} mode={cfg.taxes ? doc.taxMode : "none"} />
        {kind !== "expense-report" ? (
          <Field label="Logo">
            <ImagePick label="Logo" value={doc.logo} onChange={(v) => set({ logo: v })} onError={(m) => setErr(m)} maxSide={600} />
          </Field>
        ) : null}
        <Row wrap>
          <Button
            small
            kind="secondary"
            title="Save my details"
            onPress={async () => {
              const p: Profile = { from: doc.from, bank: doc.bank, logo: doc.logo, signature: doc.signature, signatory: doc.signatory, currency: doc.currency, template: doc.template, accent: doc.accent };
              if (await store.set(PROFILE_KEY, p)) {
                setProfile(p);
                status.say("Your business details are saved on this phone and will fill in new documents.");
              } else setErr("Couldn't save your details on this phone. Try removing the logo.");
            }}
          />
          {profile ? (
            <Button
              small
              kind="secondary"
              title="Use saved details"
              onPress={() => {
                set({ from: { ...doc.from, ...profile.from }, bank: { ...doc.bank, ...profile.bank }, logo: profile.logo, signature: profile.signature, signatory: profile.signatory });
                status.say("Filled in your saved business details.");
              }}
            />
          ) : null}
          {profile ? (
            <Button
              small
              kind="ghost"
              title="Forget saved details"
              onPress={async () => {
                await store.remove(PROFILE_KEY);
                setProfile(null);
                status.say("Saved details removed from this phone.");
              }}
            />
          ) : null}
        </Row>
        <T variant="small">&quot;Save my details&quot; keeps your name, address, logo, bank details and signature on this phone only, so new documents start filled in. Nothing is uploaded.</T>
      </Section>

      <Section title={cfg.toLabel} open={sec.open("to")} onToggle={() => sec.toggle("to")}>
        <PartyFields p={doc.to} onChange={setParty("to")} mode={cfg.taxes ? doc.taxMode : "none"} compact />
        {cfg.shipToLabel ? (
          <>
            <Toggle label={`Add a separate "${cfg.shipToLabel}" address`} checked={doc.showShipTo} onChange={(v) => set({ showShipTo: v })} />
            {doc.showShipTo ? <PartyFields p={doc.shipTo} onChange={setParty("shipTo")} mode={cfg.taxes ? doc.taxMode : "none"} compact /> : null}
          </>
        ) : null}
      </Section>

      <Section title={mode === "time" ? `Time entries (${doc.items.length})` : mode === "expense" ? `Expenses (${doc.items.length})` : `Items (${doc.items.length})`} open={sec.open("items")} onToggle={() => sec.toggle("items")}>
        {mode === "time" ? (
          <Row style={{ alignItems: "flex-end" }}>
            <View style={{ flex: 1 }}>
              <Field label={`Hourly rate (${sym})`}>
                <NumberField value={hourly} onChange={setHourly} />
              </Field>
            </View>
            <Button small kind="secondary" title="Apply to all" disabled={!Number.isFinite(hourly)} onPress={() => setDoc((d) => (d ? { ...d, items: d.items.map((it) => ({ ...it, rate: n0(hourly) })) } : d))} />
          </Row>
        ) : null}
        {doc.items.map(itemRow)}
        {doc.items.length === 0 ? <T variant="small">No lines yet.</T> : null}
        <Button kind="secondary" icon={Plus} title={mode === "time" ? "Add time entry" : mode === "expense" ? "Add expense" : "Add item"} onPress={addItem} />
      </Section>

      {mode !== "packing" ? (
        <Section title={cfg.taxes ? "Tax and totals" : "Totals"} open={sec.open("tax")} onToggle={() => sec.toggle("tax")}>
          {cfg.taxes ? (
            <>
              <Field label="Tax">
                <Select
                  title="Tax"
                  value={doc.taxMode}
                  onChange={setTaxMode}
                  options={[
                    { value: "gst", label: "GST (India)" },
                    { value: "vat", label: "VAT" },
                    { value: "sales", label: "Sales tax" },
                    { value: "none", label: "No tax" },
                  ]}
                />
              </Field>
              {doc.taxMode === "gst" ? (
                <>
                  <Field label="GST type">
                    <Select
                      title="GST type"
                      value={doc.gstSplit}
                      onChange={(v) => set({ gstSplit: v })}
                      options={[
                        { value: "auto", label: "Automatic (from the states)" },
                        { value: "intra", label: "Same state: CGST + SGST" },
                        { value: "inter", label: "Different state: IGST" },
                      ]}
                    />
                  </Field>
                  <T variant="small">
                    {doc.gstSplit === "auto"
                      ? doc.from.state && placeOfSupply
                        ? `${stateName(doc.from.state)} to ${stateName(placeOfSupply)}: ${inter ? "IGST applies" : "CGST + SGST apply"}.`
                        : "Choose your state and the customer's state (or enter GSTINs) to pick CGST + SGST or IGST. Until then CGST + SGST is used."
                      : inter
                        ? "IGST is charged on inter-state supplies."
                        : "CGST and SGST are each half of the GST rate."}
                  </T>
                </>
              ) : null}
              {doc.taxMode === "sales" ? (
                <Field label="Tax name" hint="Shown on the document, e.g. Sales tax, GST, HST, QST.">
                  <TextField value={doc.taxLabel} onChangeText={(v) => set({ taxLabel: v })} />
                </Field>
              ) : null}
              {taxOn && slabs.length ? (
                <Field label="Set every line to">
                  <Row wrap gap={6}>
                    {slabs.map((r) => (
                      <Chip key={r} label={`${r}%`} active={doc.items.length > 0 && doc.items.every((it) => it.taxPct === r)} onPress={() => setDoc((d) => (d ? { ...d, items: d.items.map((it) => ({ ...it, taxPct: r })) } : d))} />
                    ))}
                  </Row>
                </Field>
              ) : null}
              {taxOn ? <Toggle label="Rates already include tax" hint="Tax-inclusive prices" checked={doc.pricesIncludeTax} onChange={(v) => set({ pricesIncludeTax: v })} /> : null}
            </>
          ) : null}
          {mode !== "expense" ? (
            <Field label={`Shipping / other charges (${sym})`} hint="Added after tax.">
              <NumberField value={doc.shipping} onChange={(v) => set({ shipping: n0(v) })} />
            </Field>
          ) : null}
          {cfg.paidLabel ? (
            <Field label={`${cfg.paidLabel} (${sym})`}>
              <NumberField value={doc.amountPaid} onChange={(v) => set({ amountPaid: n0(v) })} />
              {mode !== "expense" ? <Button small kind="secondary" title="Paid in full" onPress={() => set({ amountPaid: totals.total })} /> : null}
            </Field>
          ) : null}
          {mode !== "expense" ? <Toggle label="Round the total to the nearest whole amount" checked={doc.roundOff} onChange={(v) => set({ roundOff: v })} /> : null}
        </Section>
      ) : null}

      {cfg.bank ? (
        <Section title={kind === "expense-report" ? "Reimbursement account" : "Payment details"} open={sec.open("bank")} onToggle={() => sec.toggle("bank")}>
          <Toggle label="Show on the document" checked={doc.showBank} onChange={(v) => set({ showBank: v })} />
          <Field label="Account name">
            <TextField value={doc.bank.accountName} onChangeText={(v) => setBank({ accountName: v })} />
          </Field>
          <Field label="Bank">
            <TextField value={doc.bank.bankName} onChangeText={(v) => setBank({ bankName: v })} />
          </Field>
          <Field label="Account number / IBAN">
            <TextField value={doc.bank.accountNumber} onChangeText={(v) => setBank({ accountNumber: v })} mono autoCapitalize="characters" autoCorrect={false} />
          </Field>
          <Field label="Bank codes" hint="One per line, as Label: value. For example IFSC: SBIN0001234, SWIFT: …, Sort code: …, Routing: …">
            <TextField value={doc.bank.code} onChangeText={(v) => setBank({ code: v })} multiline mono autoCorrect={false} />
          </Field>
          <Field label="UPI ID" hint="India: e.g. name@okbank">
            <TextField value={doc.bank.upi} onChangeText={(v) => setBank({ upi: v })} autoCapitalize="none" autoCorrect={false} />
          </Field>
        </Section>
      ) : null}

      <Section title="Notes and terms" open={sec.open("notes")} onToggle={() => sec.toggle("notes")}>
        <Field label="Notes">
          <TextField value={doc.notes} onChangeText={(v) => set({ notes: v })} multiline />
        </Field>
        <Field label={kind === "packing-slip" || kind === "expense-report" ? "Other details" : "Terms and conditions"}>
          <TextField value={doc.terms} onChangeText={(v) => set({ terms: v })} multiline />
        </Field>
        <Field label="Declaration" hint="Optional boxed statement, e.g. an LUT export note, an 80G note or a challan statement. Leave empty to hide it.">
          <TextField value={doc.declaration} onChangeText={(v) => set({ declaration: v })} multiline />
        </Field>
      </Section>

      <Section title="Signature and extras" open={sec.open("sign")} onToggle={() => sec.toggle("sign")}>
        <Field label="Signature image" hint="A photo of your signature on white paper works; draw one with the Draw Signature tool and save it as an image.">
          <ImagePick label="Signature" value={doc.signature} onChange={(v) => set({ signature: v })} onError={(m) => setErr(m)} maxSide={600} />
        </Field>
        <Field label={kind === "expense-report" ? "Employee name (under the signature)" : "Signatory name"}>
          <TextField value={doc.signatory} onChangeText={(v) => set({ signatory: v })} />
        </Field>
        {mode !== "packing" ? <Toggle label="Show the total in words" checked={doc.showWords} onChange={(v) => set({ showWords: v })} /> : null}
      </Section>

      <Card tint={c.accentSoft}>
        {totalRows.map(([label, value, strong]) => (
          <Row key={label} style={{ justifyContent: "space-between" }}>
            <T variant={strong ? "bodyBold" : "small"}>{label}</T>
            <T variant={strong ? "bodyBold" : "small"}>{value}</T>
          </Row>
        ))}
      </Card>

      {!datesOk ? <Notice tone="warning">Check the dates: use the form 2026-12-31.</Notice> : null}
      {err ? <Notice tone="error">{err}</Notice> : null}
      <Button icon={FileText} title="Make PDF" busy={busy} disabled={!datesOk || doc.items.length === 0} onPress={makePdf} />
      <T variant="small">The PDF is drawn on this phone with fonts built into the app. Your draft is kept on this phone so you can come back to it.</T>
    </View>
  );
}

export const InvoiceGenerator = () => <DocumentBuilder kind="invoice" />;
export const ReceiptGenerator = () => <DocumentBuilder kind="receipt" />;
export const QuotationGenerator = () => <DocumentBuilder kind="quotation" />;
export const BillGenerator = () => <DocumentBuilder kind="bill" />;
export const ProformaInvoiceGenerator = () => <DocumentBuilder kind="proforma" />;
export const PurchaseOrderGenerator = () => <DocumentBuilder kind="purchase-order" />;
export const CreditNoteGenerator = () => <DocumentBuilder kind="credit-note" />;
export const PackingSlipGenerator = () => <DocumentBuilder kind="packing-slip" />;
export const ExpenseReportGenerator = () => <DocumentBuilder kind="expense-report" />;
export const TimesheetToInvoice = () => <DocumentBuilder kind="timesheet" />;
