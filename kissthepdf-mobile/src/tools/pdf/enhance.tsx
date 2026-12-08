import { useState } from "react";
import { View } from "react-native";
import { outputName } from "@web/features/tools/core/pdf-io";
import { tryParsePages } from "@web/features/tools/organization/ops/ranges";
import { FONT_CHOICES, type FontChoice } from "@web/features/tools/enhancement/ops/page-draw";
import { addHeaderFooter, addPageNumbers, type HAlign, type VAlign } from "@web/features/tools/enhancement/ops/stamp-text";
import { addWatermark, type ImagePosition } from "@web/features/tools/enhancement/ops/watermark";
import { readBytes, type PickedFile } from "@/lib/files";
import { encodeImage } from "@/lib/images";
import { Card, Field, NumberField, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { pdfResult } from "../shared/output";
import { SimplePdfTool } from "../shared/pdf-input";
import { ImageSourceButtons, useImageInput } from "../image/ImageTools";

const COLORS = [
  { value: "#111111", label: "Black" },
  { value: "#555555", label: "Grey" },
  { value: "#1d4ed8", label: "Blue" },
  { value: "#b91c1c", label: "Red" },
];

const REPLACED = "Some characters can't be drawn with the built-in PDF fonts and were replaced with \"?\". The standard fonts cover English and Western European letters only.";

function rangeError(range: string, count: number) {
  return range.trim() ? tryParsePages(range, count).error : null;
}

/* ------------------------------------------------------------ page numbers */

const NUMBER_FORMATS = [
  { value: "{page}", label: "1, 2, 3" },
  { value: "Page {page}", label: "Page 1" },
  { value: "Page {page} of {total}", label: "Page 1 of 9" },
  { value: "{page} / {total}", label: "1 / 9" },
  { value: "- {page} -", label: "- 1 -" },
];

export function PageNumbers() {
  const [template, setTemplate] = useState("{page}");
  const [valign, setValign] = useState<VAlign>("bottom");
  const [halign, setHalign] = useState<HAlign>("center");
  const [size, setSize] = useState(11);
  const [font, setFont] = useState<FontChoice>("Helvetica");
  const [color, setColor] = useState("#111111");
  const [start, setStart] = useState(1);
  const [skip, setSkip] = useState(0);
  const [range, setRange] = useState("");
  const [mirror, setMirror] = useState(false);

  return (
    <SimplePdfTool
      runLabel="Add page numbers"
      validate={(pdf) => rangeError(range, pdf.pageCount) || (!(size >= 4 && size <= 72) ? "Choose a text size between 4 and 72." : null)}
      options={(pdf) => (
        <Card>
          <Field label="Style">
            <Select title="Number style" value={template} onChange={setTemplate} options={NUMBER_FORMATS} />
          </Field>
          <Segmented label="Position" value={valign} onChange={setValign} options={[{ value: "top", label: "Top" }, { value: "bottom", label: "Bottom" }]} />
          <Segmented value={halign} onChange={setHalign} options={[{ value: "left", label: "Left" }, { value: "center", label: "Centre" }, { value: "right", label: "Right" }]} />
          {halign !== "center" ? <Toggle label="Mirror on even pages" hint="Puts numbers on the outer edge, like a printed book." checked={mirror} onChange={setMirror} /> : null}
          <Row>
            <View style={{ flex: 1 }}>
              <Field label="Start at">
                <NumberField value={start} integer onChange={(v) => setStart(Number.isFinite(v) ? v : 1)} />
              </Field>
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Skip first">
                <NumberField value={skip} integer suffix="pages" onChange={(v) => setSkip(Number.isFinite(v) ? Math.max(0, v) : 0)} />
              </Field>
            </View>
          </Row>
          <Field label="Only these pages" hint={`Blank = all ${pdf.pageCount} pages.`}>
            <TextField value={range} onChangeText={setRange} placeholder="e.g. 2-10" keyboardType="numbers-and-punctuation" />
          </Field>
          <Row>
            <View style={{ flex: 1 }}>
              <Field label="Text size">
                <NumberField value={size} suffix="pt" onChange={setSize} />
              </Field>
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Font">
                <Select title="Font" value={font} onChange={setFont} options={FONT_CHOICES} />
              </Field>
            </View>
          </Row>
          <Segmented label="Colour" value={color} onChange={setColor} options={COLORS} />
        </Card>
      )}
      run={async (pdf) => {
        const pages = range.trim() ? tryParsePages(range, pdf.pageCount).pages : [];
        const r = await addPageNumbers(pdf.bytes, { template, valign, halign, size, font, color, startNumber: start, skipFirst: skip, pages, margin: 28, mirror });
        return pdfResult(outputName(pdf.file.name, "numbered"), r.bytes, `Numbered ${r.stamped} page${r.stamped === 1 ? "" : "s"}.`, r.replacedChars ? REPLACED : undefined);
      }}
    />
  );
}

/* ----------------------------------------------------------- header/footer */

export function HeaderFooter() {
  const [header, setHeader] = useState<Record<HAlign, string>>({ left: "", center: "", right: "" });
  const [footer, setFooter] = useState<Record<HAlign, string>>({ left: "", center: "", right: "Page {page} of {total}" });
  const [size, setSize] = useState(10);
  const [font, setFont] = useState<FontChoice>("Helvetica");
  const [color, setColor] = useState("#555555");
  const [divider, setDivider] = useState(false);
  const [skipFirst, setSkipFirst] = useState(false);

  const slots = (label: string, value: Record<HAlign, string>, set: (v: Record<HAlign, string>) => void) => (
    <Field label={label}>
      {(["left", "center", "right"] as const).map((h) => (
        <TextField key={h} value={value[h]} onChangeText={(t) => set({ ...value, [h]: t })} placeholder={h === "center" ? "Centre" : h === "left" ? "Left" : "Right"} />
      ))}
    </Field>
  );

  return (
    <SimplePdfTool
      runLabel="Add header and footer"
      validate={() => ([...Object.values(header), ...Object.values(footer)].some((t) => t.trim()) ? null : "Type some header or footer text first.")}
      options={() => (
        <Card>
          <T variant="small">Use {"{page}"}, {"{total}"}, {"{date}"} and {"{filename}"} in any box.</T>
          {slots("Header", header, setHeader)}
          {slots("Footer", footer, setFooter)}
          <Row>
            <View style={{ flex: 1 }}>
              <Field label="Text size">
                <NumberField value={size} suffix="pt" onChange={setSize} />
              </Field>
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Font">
                <Select title="Font" value={font} onChange={setFont} options={FONT_CHOICES} />
              </Field>
            </View>
          </Row>
          <Segmented label="Colour" value={color} onChange={setColor} options={COLORS} />
          <Toggle label="Divider line" checked={divider} onChange={setDivider} />
          <Toggle label="Skip the first page" hint="For a cover page." checked={skipFirst} onChange={setSkipFirst} />
        </Card>
      )}
      run={async (pdf) => {
        const r = await addHeaderFooter(pdf.bytes, {
          header,
          footer,
          size,
          font,
          color,
          marginX: 36,
          marginY: 24,
          divider,
          skipFirstPage: skipFirst,
          date: new Date().toLocaleDateString(),
          filename: pdf.file.name,
        });
        return pdfResult(outputName(pdf.file.name, "header-footer"), r.bytes, `Added to ${r.stamped} page${r.stamped === 1 ? "" : "s"}.`, r.replacedChars ? REPLACED : undefined);
      }}
    />
  );
}

/* --------------------------------------------------------------- watermark */

export function WatermarkPdf() {
  const [kind, setKind] = useState<"text" | "image">("text");
  const [text, setText] = useState("CONFIDENTIAL");
  const [font, setFont] = useState<FontChoice>("Helvetica-Bold");
  const [color, setColor] = useState("#b91c1c");
  const [opacity, setOpacity] = useState(0.25);
  const [angle, setAngle] = useState(45);
  const [layout, setLayout] = useState<"center" | "tiled">("center");
  const [position, setPosition] = useState<ImagePosition>("center");
  const [scale, setScale] = useState(0.5);
  const [layer, setLayer] = useState<"over" | "under">("over");
  const [range, setRange] = useState("");
  const image = useImageInput(false);
  const logo: PickedFile | undefined = image.files[0];

  return (
    <SimplePdfTool
      runLabel="Add watermark"
      validate={(pdf) => rangeError(range, pdf.pageCount) || (kind === "text" ? (text.trim() ? null : "Type the watermark text.") : logo ? null : "Choose an image for the watermark.")}
      options={(pdf) => (
        <Card>
          <Segmented label="Watermark" value={kind} onChange={setKind} options={[{ value: "text", label: "Text" }, { value: "image", label: "Image / logo" }]} />
          {kind === "text" ? (
            <>
              <Field label="Text">
                <TextField value={text} onChangeText={setText} />
              </Field>
              <Field label="Font">
                <Select title="Font" value={font} onChange={setFont} options={FONT_CHOICES} />
              </Field>
              <Segmented label="Colour" value={color} onChange={setColor} options={COLORS} />
              <Segmented label="Angle" value={angle} onChange={setAngle} options={[{ value: 0, label: "0°" }, { value: 30, label: "30°" }, { value: 45, label: "45°" }, { value: 90, label: "90°" }]} />
              <Segmented label="Layout" value={layout} onChange={setLayout} options={[{ value: "center", label: "Once, centred" }, { value: "tiled", label: "Tiled" }]} />
            </>
          ) : (
            <>
              {logo ? <T variant="small">Image: {logo.name}</T> : null}
              <ImageSourceButtons input={image} label={logo ? "Change image" : "Choose image"} />
              <Segmented label="Size" value={scale} onChange={setScale} options={[{ value: 0.25, label: "Small" }, { value: 0.5, label: "Medium" }, { value: 0.8, label: "Large" }]} />
              <Field label="Position">
                <Select
                  title="Position"
                  value={position}
                  onChange={setPosition}
                  options={[
                    { value: "center", label: "Centre" },
                    { value: "top-left", label: "Top left" },
                    { value: "top-right", label: "Top right" },
                    { value: "bottom-left", label: "Bottom left" },
                    { value: "bottom-right", label: "Bottom right" },
                    { value: "tiled", label: "Tiled" },
                  ]}
                />
              </Field>
            </>
          )}
          <Segmented label="Opacity" value={opacity} onChange={setOpacity} options={[{ value: 0.15, label: "15%" }, { value: 0.25, label: "25%" }, { value: 0.5, label: "50%" }, { value: 1, label: "100%" }]} />
          <Segmented label="Layer" value={layer} onChange={setLayer} options={[{ value: "over", label: "On top" }, { value: "under", label: "Behind content" }]} />
          {layer === "under" ? <T variant="small">Behind content can be hidden on scanned pages, because a scan is one solid picture.</T> : null}
          <Field label="Pages" hint={`Blank = all ${pdf.pageCount} pages.`}>
            <TextField value={range} onChangeText={setRange} placeholder="e.g. 1-3" keyboardType="numbers-and-punctuation" />
          </Field>
        </Card>
      )}
      run={async (pdf) => {
        const pages = range.trim() ? tryParsePages(range, pdf.pageCount).pages : [];
        let mark;
        if (kind === "text") {
          mark = { kind: "text" as const, text, font, size: "auto" as const, color, opacity, angle, layout };
        } else {
          if (!logo) throw new Error("Choose an image for the watermark.");
          const png = /png/i.test(logo.mimeType);
          // Re-encode HEIC/WebP etc. to something PDF can hold; keep PNG for transparency.
          const enc = await encodeImage(logo.uri, { maxSide: 1600, format: png ? "png" : "jpeg", quality: 0.9 });
          mark = { kind: "image" as const, bytes: await readBytes(enc.uri), mime: png ? ("image/png" as const) : ("image/jpeg" as const), scale, opacity, position };
        }
        const r = await addWatermark(pdf.bytes, { mark, layer, pages });
        return pdfResult(outputName(pdf.file.name, "watermarked"), r.bytes, `Watermarked ${r.pages} page${r.pages === 1 ? "" : "s"}.`, r.replacedChars ? REPLACED : undefined);
      }}
    />
  );
}
