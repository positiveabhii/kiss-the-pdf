import { useState } from "react";
import { View } from "react-native";
import { FileDown, FolderOpen } from "lucide-react-native";
import { errorMessage, pickDocuments, readText } from "@/lib/files";
import { Button, Card, Field, Notice, NumberField, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { pdfResult, ResultPanel, type ToolOutput } from "../shared/output";
import { loadBundledFont } from "./font-assets";
import { bundledFontPath } from "./font-paths";
import { PAGE_FONTS } from "./text-pdf/page-fonts";
import { PAGE_SIZES, type PageSize } from "./text-pdf/pdf-layout";
import { DEFAULT_TEXT_PDF, PDF_FONTS, buildTextPdf, type PdfFont, type PdfFooter, type PdfHeader, type TextPdfOptions } from "./text-pdf/text-pdf";
import { TEXT_PDF_STYLES, applyTextPdfStyle, matchTextPdfStyle } from "./text-pdf/text-pdf-styles";
import { AccentPicker } from "./ui";

/**
 * Text to PDF, the website's engine (copied) with the page fonts that ship in
 * the app. Fonts and page styles that need a font the app doesn't bundle are
 * left out of the lists rather than swapped for a different look.
 */

const fontAvailable = (k: PdfFont) => {
  const f = PAGE_FONTS[k];
  return !!f.standard || (!!f.files && !!bundledFontPath(f.files.regular) && !!bundledFontPath(f.files.bold));
};
const FONTS = PDF_FONTS.filter((f) => fontAvailable(f.value));
const STYLES = TEXT_PDF_STYLES.filter((s) => fontAvailable(s.options.font));
const MISSING_STYLES = TEXT_PDF_STYLES.length - STYLES.length;

const HEADERS: { value: PdfHeader; label: string }[] = [
  { value: "plain", label: "Plain" },
  { value: "rule", label: "Bold + rule" },
  { value: "band", label: "Colour band" },
  { value: "center", label: "Centred" },
];
const FOOTERS: { value: PdfFooter; label: string }[] = [
  { value: "center", label: "1 / 3 centred" },
  { value: "page-of", label: "Page 1 of 3" },
  { value: "right", label: "1 at right" },
  { value: "dash", label: "- 1 - centred" },
];
const SIZES = (Object.keys(PAGE_SIZES) as PageSize[]).map((k) => ({ value: k, label: PAGE_SIZES[k].label }));
const ACCENTS = ["#6b6b78", "#1d4ed8", "#1e3a8a", "#0f766e", "#047857", "#6d28d9", "#9f1239", "#c2410c", "#111827"];

const clamp = (v: number, lo: number, hi: number, d: number) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d);

export function TextToPdf() {
  const [text, setText] = useState("");
  const [o, setO] = useState<TextPdfOptions>(DEFAULT_TEXT_PDF);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [out, setOut] = useState<ToolOutput | null>(null);
  const set = <K extends keyof TextPdfOptions>(k: K, v: TextPdfOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const styleId = matchTextPdfStyle(o) ?? "custom";

  if (out)
    return (
      <View style={{ gap: 12 }}>
        <ResultPanel output={out} />
        <Button kind="secondary" title="Back to the text" onPress={() => setOut(null)} />
      </View>
    );

  const name = `${(o.title || "text").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 60) || "text"}.pdf`;

  return (
    <View style={{ gap: 14 }}>
      <Card>
        <Field label="Text">
          <TextField value={text} onChangeText={setText} multiline placeholder="Type or paste the text for your PDF, or open a .txt file." style={{ minHeight: 180 }} />
        </Field>
        <Row wrap>
          <Button
            small
            kind="secondary"
            icon={FolderOpen}
            title="Open a text file"
            onPress={async () => {
              setErr(null);
              try {
                const [f] = await pickDocuments({ types: ["text/plain", "text/*", "public.plain-text"], multiple: false });
                if (f) {
                  setText(await readText(f.uri));
                  if (!o.title) set("title", f.name.replace(/\.[^.]+$/, ""));
                }
              } catch (e) {
                setErr(errorMessage(e));
              }
            }}
          />
          {text ? <Button small kind="ghost" title="Clear" onPress={() => setText("")} /> : null}
        </Row>
        <T variant="small">{text ? `${text.length.toLocaleString()} characters, ${text.split("\n").length.toLocaleString()} lines.` : "Long lines wrap automatically and pages get numbers."}</T>
      </Card>

      <Card>
        <Field label="Page style" hint={MISSING_STYLES ? `${STYLES.length} styles. ${MISSING_STYLES} more on the website use fonts the app doesn't include.` : undefined}>
          <Select
            title="Page style"
            value={styleId}
            onChange={(id) => {
              const s = STYLES.find((x) => x.id === id);
              if (s) setO((p) => applyTextPdfStyle(p, s));
            }}
            options={[...(styleId === "custom" ? [{ value: "custom", label: "Custom settings" }] : []), ...STYLES.map((s) => ({ value: s.id, label: `${s.name} · ${s.group}` }))]}
          />
        </Field>
        <Field label="Title (header)">
          <TextField value={o.title} onChangeText={(v) => set("title", v)} placeholder="Optional" />
        </Field>
        <Field label="Page size">
          <Select title="Page size" value={o.size} onChange={(v) => set("size", v)} options={SIZES} />
        </Field>
        <Field label="Font">
          <Select title="Font" value={o.font} onChange={(v) => set("font", v)} options={FONTS} />
        </Field>
        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Font size (pt)">
              <NumberField value={o.fontSize} onChange={(v) => set("fontSize", clamp(v, 6, 36, DEFAULT_TEXT_PDF.fontSize))} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Margin (mm)">
              <NumberField value={o.margin} onChange={(v) => set("margin", clamp(v, 5, 60, DEFAULT_TEXT_PDF.margin))} />
            </Field>
          </View>
        </Row>
        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Line spacing">
              <NumberField value={o.lineHeight} onChange={(v) => set("lineHeight", clamp(v, 1, 3, DEFAULT_TEXT_PDF.lineHeight))} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Paragraph indent">
              <NumberField value={o.indent} integer onChange={(v) => set("indent", clamp(v, 0, 12, 0))} />
            </Field>
          </View>
        </Row>
        <Field label="Title style">
          <Select title="Title style" value={o.header} onChange={(v) => set("header", v)} options={HEADERS} />
        </Field>
        <Field label="Number style">
          <Select title="Number style" value={o.footer} onChange={(v) => set("footer", v)} options={FOOTERS} />
        </Field>
        <Field label="Accent colour">
          <AccentPicker colors={[...new Set([o.accent, ...ACCENTS])]} value={o.accent} onChange={(v) => set("accent", v)} />
        </Field>
        <Segmented label="Orientation" value={o.landscape ? "l" : "p"} onChange={(v) => set("landscape", v === "l")} options={[{ value: "p", label: "Portrait" }, { value: "l", label: "Landscape" }]} />
        <Toggle label="Page numbers" checked={o.pageNumbers} onChange={(v) => set("pageNumbers", v)} />
        <Toggle label="Line numbers" checked={o.lineNumbers} onChange={(v) => set("lineNumbers", v)} />
        <Toggle label="Ruled lines" checked={o.ruled} onChange={(v) => set("ruled", v)} />
        <Toggle label="Page border" checked={o.frame} onChange={(v) => set("frame", v)} />
      </Card>

      {err ? <Notice tone="error">{err}</Notice> : null}
      <Button
        icon={FileDown}
        title="Create PDF"
        busy={busy}
        disabled={!text.trim()}
        onPress={async () => {
          setBusy(true);
          setErr(null);
          try {
            const r = await buildTextPdf(text, o, loadBundledFont);
            const warning =
              r.replaced > 0
                ? `${r.replaced} character${r.replaced === 1 ? "" : "s"} (${r.missing.join(" ")}) aren't in this font and were replaced with "?". ${o.font !== "noto" ? "Switch to Noto Sans for accented, Cyrillic or Greek letters." : "Hindi, Chinese, Arabic and emoji can't be drawn by this tool."}`
                : undefined;
            setOut(pdfResult(name, r.bytes, `${r.pages} page${r.pages === 1 ? "" : "s"}.`, warning));
          } catch (e) {
            setErr(errorMessage(e));
          } finally {
            setBusy(false);
          }
        }}
      />
    </View>
  );
}
