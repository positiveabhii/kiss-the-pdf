import { useState } from "react";
import { View } from "react-native";
import { RotateCcw, RotateCw } from "lucide-react-native";
import { outputName, PAGE_SIZES, type PageSizeName } from "@web/features/tools/core/pdf-io";
import { rotatePages } from "@web/features/tools/pages/ops/rotate";
import { keepPages, oddEvenIndices } from "@web/features/tools/pages/ops/select";
import { resizePages, type FitMode, type Orientation } from "@web/features/tools/pages/ops/pageSize";
import { addMargins, type MarginMode } from "@web/features/tools/pages/ops/margins";
import { scalePages, type ScaleMode, type ScaleAnchor } from "@web/features/tools/pages/ops/scale";
import { toPt, type Unit } from "@web/features/tools/pages/ops/units";
import { reorderPages } from "@web/features/tools/organization/ops/pages";
import { Button, Card, Field, NumberField, Row, Segmented, Select, T, Toggle } from "@/ui/primitives";
import { pdfResult } from "../shared/output";
import { SimplePdfTool, type PdfCtx } from "../shared/pdf-input";
import { PageThumb } from "../shared/PageThumb";

const all = (n: number) => Array.from({ length: n }, (_, i) => i);

/* ----------------------------------------------------------- rotate */

export function RotatePdf() {
  const [turns, setTurns] = useState<Map<number, number>>(new Map());
  const bump = (i: number, d: number) =>
    setTurns((m) => {
      const n = new Map(m);
      n.set(i, (((n.get(i) ?? 0) + d) % 360 + 360) % 360);
      return n;
    });
  return (
    <SimplePdfTool
      runLabel="Save rotated PDF"
      onLoaded={() => setTurns(new Map())}
      validate={() => ([...turns.values()].some((v) => v % 360 !== 0) ? null : "Tap a page to turn it 90°, or use Rotate all.")}
      options={(pdf: PdfCtx) => (
        <Card>
          <Row wrap>
            <Button small kind="secondary" icon={RotateCcw} title="All left" onPress={() => all(pdf.pageCount).forEach((i) => bump(i, -90))} />
            <Button small kind="secondary" icon={RotateCw} title="All right" onPress={() => all(pdf.pageCount).forEach((i) => bump(i, 90))} />
            <Button small kind="ghost" title="Reset" onPress={() => setTurns(new Map())} />
          </Row>
          <T variant="small">Tap a page to turn it 90° clockwise.</T>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {all(Math.min(pdf.pageCount, 300)).map((i) => (
              <PageThumb key={i} uri={pdf.file.uri} index={i} rotate={turns.get(i) ?? 0} selected={(turns.get(i) ?? 0) !== 0} onPress={() => bump(i, 90)} />
            ))}
          </View>
        </Card>
      )}
      run={async (pdf) => {
        const r = await rotatePages(pdf.bytes, turns);
        return pdfResult(outputName(pdf.file.name, "rotated"), r.bytes, `Rotated ${r.rotated} page${r.rotated === 1 ? "" : "s"}. Text stays selectable; nothing is re-rendered.`);
      }}
    />
  );
}

export function RotateEntirePdf() {
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  return (
    <SimplePdfTool
      runLabel="Rotate every page"
      options={() => (
        <Card>
          <Segmented label="Turn every page" value={angle} onChange={setAngle} options={[{ value: 90, label: "90° right" }, { value: 180, label: "180°" }, { value: 270, label: "90° left" }]} />
        </Card>
      )}
      run={async (pdf) => {
        const r = await rotatePages(pdf.bytes, () => angle);
        return pdfResult(outputName(pdf.file.name, "rotated"), r.bytes, `Rotated all ${r.rotated} pages.`);
      }}
    />
  );
}

/* ------------------------------------------------- reverse / odd / even */

export function ReversePages() {
  return (
    <SimplePdfTool
      runLabel="Reverse page order"
      validate={(pdf) => (pdf.pageCount < 2 ? "This PDF has one page, so there's nothing to reverse." : null)}
      run={async (pdf) => {
        const r = await reorderPages(pdf.bytes, all(pdf.pageCount).reverse());
        return pdfResult(outputName(pdf.file.name, "reversed"), r.data, `${r.pageCount} pages, last page first.`);
      }}
    />
  );
}

function OddEven({ which }: { which: "odd" | "even" }) {
  return (
    <SimplePdfTool
      runLabel={`Keep ${which} pages`}
      validate={(pdf) => (which === "even" && pdf.pageCount < 2 ? "This PDF has only one page, so it has no even pages." : null)}
      run={async (pdf) => {
        const idx = oddEvenIndices(pdf.pageCount, which);
        const data = await keepPages(pdf.bytes, idx);
        return pdfResult(outputName(pdf.file.name, `${which}-pages`), data, `${idx.length} ${which} pages.`);
      }}
    />
  );
}
export const ExtractOddPages = () => <OddEven which="odd" />;
export const ExtractEvenPages = () => <OddEven which="even" />;

/* ------------------------------------------------------- page size */

function PageSizeTool({ preset }: { preset?: PageSizeName }) {
  const [paper, setPaper] = useState<PageSizeName>(preset ?? "A4");
  const [orientation, setOrientation] = useState<Orientation>("auto");
  const [fit, setFit] = useState<FitMode>("fit");
  return (
    <SimplePdfTool
      runLabel={`Convert to ${paper}`}
      options={() => (
        <Card>
          {!preset ? (
            <Field label="Paper size">
              <Select
                title="Paper size"
                value={paper}
                onChange={setPaper}
                options={(Object.keys(PAGE_SIZES) as PageSizeName[]).map((k) => ({ value: k, label: `${k} (${Math.round((PAGE_SIZES[k].width / 72) * 25.4)} × ${Math.round((PAGE_SIZES[k].height / 72) * 25.4)} mm)` }))}
              />
            </Field>
          ) : null}
          <Segmented label="Orientation" value={orientation} onChange={setOrientation} options={[{ value: "auto", label: "Match page" }, { value: "portrait", label: "Portrait" }, { value: "landscape", label: "Landscape" }]} />
          <Segmented label="Content" value={fit} onChange={setFit} options={[{ value: "fit", label: "Fit" }, { value: "stretch", label: "Stretch" }, { value: "actual", label: "Actual size" }]} />
        </Card>
      )}
      run={async (pdf) => {
        const r = await resizePages(pdf.bytes, all(pdf.pageCount), { paper: PAGE_SIZES[paper], orientation, fit });
        if (r.changed === 0) throw new Error(`Every page is already ${paper}, so nothing changed.`);
        return pdfResult(outputName(pdf.file.name, paper.toLowerCase()), r.bytes, `${r.changed} page${r.changed === 1 ? "" : "s"} put on ${paper}${r.unchanged ? `; ${r.unchanged} already were` : ""}. Text stays vector.`);
      }}
    />
  );
}
export const ChangePageSize = () => <PageSizeTool />;
export const A4Pdf = () => <PageSizeTool preset="A4" />;
export const A3Pdf = () => <PageSizeTool preset="A3" />;
export const LetterPdf = () => <PageSizeTool preset="Letter" />;
export const LegalPdf = () => <PageSizeTool preset="Legal" />;

/* ----------------------------------------------------------- margins */

export function AddMarginsTool() {
  const [unit, setUnit] = useState<Unit>("mm");
  const [size, setSize] = useState(10);
  const [same, setSame] = useState(true);
  const [m, setM] = useState({ top: 10, right: 10, bottom: 10, left: 10 });
  const [mode, setMode] = useState<MarginMode>("enlarge");
  const margins = same ? { top: size, right: size, bottom: size, left: size } : m;
  return (
    <SimplePdfTool
      runLabel="Add margins"
      validate={() => (Object.values(margins).every((v) => Number.isFinite(v) && v >= 0) && Object.values(margins).some((v) => v > 0) ? null : "Enter a margin above zero.")}
      options={() => (
        <Card>
          <Segmented label="Unit" value={unit} onChange={setUnit} options={[{ value: "mm", label: "mm" }, { value: "in", label: "inch" }, { value: "pt", label: "pt" }]} />
          <Toggle label="Same margin on every side" checked={same} onChange={setSame} />
          {same ? (
            <Field label="Margin">
              <NumberField value={size} suffix={unit} onChange={setSize} />
            </Field>
          ) : (
            (["top", "right", "bottom", "left"] as const).map((k) => (
              <Field key={k} label={k}>
                <NumberField value={m[k]} suffix={unit} onChange={(v) => setM((x) => ({ ...x, [k]: v }))} />
              </Field>
            ))
          )}
          <Segmented label="Page size" value={mode} onChange={setMode} options={[{ value: "enlarge", label: "Grow the page" }, { value: "shrink", label: "Keep size, shrink content" }]} />
        </Card>
      )}
      run={async (pdf) => {
        const pt = { top: toPt(margins.top, unit), right: toPt(margins.right, unit), bottom: toPt(margins.bottom, unit), left: toPt(margins.left, unit) };
        const r = await addMargins(pdf.bytes, all(pdf.pageCount), { margins: pt, mode, color: null });
        return pdfResult(outputName(pdf.file.name, "margins"), r.bytes, `Margins added to ${r.changed} pages.`);
      }}
    />
  );
}

/* ------------------------------------------------------------- scale */

export function ScalePdf() {
  const [percent, setPercent] = useState(90);
  const [mode, setMode] = useState<ScaleMode>("content");
  const [anchor, setAnchor] = useState<ScaleAnchor>("center");
  return (
    <SimplePdfTool
      runLabel={`Scale to ${percent}%`}
      validate={() => (percent >= 10 && percent <= 400 ? (percent === 100 ? "100% leaves the pages as they are." : null) : "Choose between 10% and 400%.")}
      options={() => (
        <Card>
          <Field label="Scale">
            <NumberField value={percent} suffix="%" onChange={setPercent} />
          </Field>
          <Segmented label="What changes" value={mode} onChange={setMode} options={[{ value: "content", label: "Content only" }, { value: "page", label: "Page and content" }]} />
          {mode === "content" ? <Segmented label="Anchor" value={anchor} onChange={setAnchor} options={[{ value: "center", label: "Centre" }, { value: "top-left", label: "Top left" }]} /> : null}
        </Card>
      )}
      run={async (pdf) => {
        const r = await scalePages(pdf.bytes, all(pdf.pageCount), { percent, mode, anchor });
        return pdfResult(outputName(pdf.file.name, `scaled-${percent}`), r.bytes, `Scaled ${r.changed} pages.`);
      }}
    />
  );
}
