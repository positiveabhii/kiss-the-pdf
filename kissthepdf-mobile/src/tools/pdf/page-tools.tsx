import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { View } from "react-native";
import { MM_TO_PT, outputName, PAGE_SIZES, UserFacingError, type PageSizeName } from "@web/features/tools/core/pdf-io";
import { tryParsePages } from "@web/features/tools/organization/ops/ranges";
import { cropPages } from "@web/features/tools/pages/ops/crop";
import { cropMarginsFor, placeContent, unionMargins, visualSizes } from "@web/features/tools/pages/ops/content";
import { changeOrientation, type OrientationMethod, type OrientationTarget } from "@web/features/tools/pages/ops/orientation";
import { resizePages, type FitMode, type Orientation } from "@web/features/tools/pages/ops/pageSize";
import { removePages } from "@web/features/tools/pages/ops/select";
import { fromPt, roundFor, toPt, type Unit } from "@web/features/tools/pages/ops/units";
import { errorMessage } from "@/lib/files";
import { detectContentBounds, measureInk } from "@/lib/pdf-pixels";
import { canRenderPdf } from "@/lib/pdf-render";
import { Button, Card, Field, Notice, NumberField, Row, Segmented, Select, T, TextField } from "@/ui/primitives";
import { pdfResult } from "../shared/output";
import { SimplePdfTool, type PdfCtx } from "../shared/pdf-input";
import { PageThumb } from "../shared/PageThumb";
import { FULL_RECT, PageNav, PageRectPicker, type FracRect } from "../shared/PageRectPicker";

const all = (n: number) => Array.from({ length: n }, (_, i) => i);
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
const NEEDS_BUILD = "This tool looks at the rendered pages, which needs the full KissThePDF app build (it isn't available in Expo Go).";

/* ------------------------------------------------------------ scope */

type Scope = "all" | "range";

function useScope() {
  const [scope, setScope] = useState<Scope>("all");
  const [range, setRange] = useState("");
  /** 0-based page indices, or an error. */
  const resolve = (pageCount: number): { pages: number[]; error: string | null } => {
    if (scope === "all") return { pages: all(pageCount), error: null };
    if (!range.trim()) return { pages: [], error: "Type the pages to change, e.g. 1-3, 5." };
    const r = tryParsePages(range, pageCount);
    return { pages: r.pages.map((p) => p - 1), error: r.error };
  };
  const picker = (pageCount: number) => (
    <View style={{ gap: 8 }}>
      <Segmented label="Pages" value={scope} onChange={setScope} options={[{ value: "all", label: `All ${pageCount}` }, { value: "range", label: "Some pages" }]} />
      {scope === "range" ? (
        <Field label="Which pages" hint={`1 to ${pageCount}, e.g. 1-3, 5`}>
          <TextField value={range} onChangeText={setRange} placeholder="e.g. 1-3, 5" keyboardType="numbers-and-punctuation" accessibilityLabel="Pages to change" />
        </Field>
      ) : null}
    </View>
  );
  return { resolve, picker, setScope, setRange };
}

/** Visible page sizes in points (rotation applied), read once per PDF. */
function usePageSizes(pdf: PdfCtx | null) {
  const [sizes, setSizes] = useState<{ of: PdfCtx; list: { width: number; height: number }[] } | null>(null);
  useEffect(() => {
    if (!pdf || pdf.encrypted) return;
    let alive = true;
    visualSizes(pdf.bytes)
      .then((list) => alive && setSizes({ of: pdf, list }))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [pdf]);
  return sizes && sizes.of === pdf ? sizes.list : null;
}

/* ------------------------------------------------------------- crop */

function CropOptions({ pdf, rect, setRect, page, setPage, unit, setUnit, scope }: {
  pdf: PdfCtx;
  rect: FracRect;
  setRect: Dispatch<SetStateAction<FracRect>>;
  page: number;
  setPage: (p: number) => void;
  unit: Unit;
  setUnit: (u: Unit) => void;
  scope: ReturnType<typeof useScope>;
}) {
  const sizes = usePageSizes(pdf);
  const size = sizes?.[page] ?? null;
  const side = (k: keyof FracRect) => {
    if (!size) return 0;
    const pt = k === "left" ? rect.left * size.width : k === "right" ? (1 - rect.right) * size.width : k === "top" ? rect.top * size.height : (1 - rect.bottom) * size.height;
    return roundFor(unit, fromPt(pt, unit));
  };
  const setSide = (k: keyof FracRect, v: number) => {
    if (!size || !Number.isFinite(v) || v < 0) return;
    const pt = toPt(v, unit);
    const next = { ...rect };
    if (k === "left") next.left = Math.min(pt / size.width, rect.right - 0.02);
    if (k === "right") next.right = Math.max(1 - pt / size.width, rect.left + 0.02);
    if (k === "top") next.top = Math.min(pt / size.height, rect.bottom - 0.02);
    if (k === "bottom") next.bottom = Math.max(1 - pt / size.height, rect.top + 0.02);
    setRect(next);
  };
  return (
    <>
      <Card>
        <T variant="small">Drag the corners to choose what stays. The dimmed part is hidden in the new PDF (it's kept in the file, not deleted).</T>
        {canRenderPdf ? (
          <>
            <PageRectPicker uri={pdf.file.uri} index={page} value={rect} onChange={setRect} accessibilityLabel={`Crop area on page ${page + 1}. Use the margin fields below to set it exactly.`} />
            <PageNav index={page} count={pdf.pageCount} onChange={setPage} />
          </>
        ) : (
          <Notice tone="info">Page previews need the full app build. You can still crop with the margin fields below.</Notice>
        )}
        <Row wrap>
          <Button small kind="ghost" title="Reset" onPress={() => setRect(FULL_RECT)} />
        </Row>
      </Card>
      <Card>
        <Segmented label="Unit" value={unit} onChange={setUnit} options={[{ value: "mm", label: "mm" }, { value: "in", label: "inch" }, { value: "pt", label: "pt" }]} />
        {size ? (
          (["top", "bottom", "left", "right"] as const).map((k) => (
            <Field key={`${k}-${unit}-${page}`} label={`Cut from ${k}`}>
              <NumberField value={side(k)} suffix={unit} onChange={(v) => setSide(k, v)} />
            </Field>
          ))
        ) : (
          <T variant="small">Reading page sizes…</T>
        )}
        {scope.picker(pdf.pageCount)}
        <T variant="small">The same margins are cut from every chosen page, measured from its own edges.</T>
      </Card>
    </>
  );
}

export function CropPdf() {
  const [rect, setRect] = useState<FracRect>({ left: 0.08, top: 0.08, right: 0.92, bottom: 0.92 });
  const [page, setPage] = useState(0);
  const [unit, setUnit] = useState<Unit>("mm");
  const scope = useScope();
  return (
    <SimplePdfTool
      runLabel="Crop PDF"
      onLoaded={() => {
        setPage(0);
        setRect({ left: 0.08, top: 0.08, right: 0.92, bottom: 0.92 });
      }}
      validate={(pdf) => {
        const s = scope.resolve(pdf.pageCount);
        if (s.error) return s.error;
        if (rect.left <= 0.001 && rect.top <= 0.001 && rect.right >= 0.999 && rect.bottom >= 0.999) return "Drag a corner inwards (or type a margin) to choose what to cut.";
        return null;
      }}
      options={(pdf) => <CropOptions pdf={pdf} rect={rect} setRect={setRect} page={page} setPage={setPage} unit={unit} setUnit={setUnit} scope={scope} />}
      run={async (pdf) => {
        const sizes = await visualSizes(pdf.bytes);
        const ref = sizes[page] ?? sizes[0];
        const margins = { left: rect.left * ref.width, right: (1 - rect.right) * ref.width, top: rect.top * ref.height, bottom: (1 - rect.bottom) * ref.height };
        const r = await cropPages(pdf.bytes, scope.resolve(pdf.pageCount).pages, margins);
        return pdfResult(outputName(pdf.file.name, "cropped"), r.bytes, `${plural(r.cropped, "page")} cropped. Text stays sharp and selectable; the hidden parts are still in the file, so don't rely on cropping to remove private details.`);
      }}
    />
  );
}

/* ------------------------------------------------- resize / custom size */

function SizeTool({ startCustom }: { startCustom?: boolean }) {
  const [size, setSize] = useState<PageSizeName | "custom">(startCustom ? "custom" : "A4");
  const [unit, setUnit] = useState<Unit>("mm");
  const [w, setW] = useState(210);
  const [h, setH] = useState(297);
  const [orientation, setOrientation] = useState<Orientation>("auto");
  const [fit, setFit] = useState<FitMode>("fit");
  const scope = useScope();
  const custom = { width: toPt(w, unit), height: toPt(h, unit) };
  const paper = size === "custom" ? custom : PAGE_SIZES[size];
  const label = size === "custom" ? `${w} × ${h} ${unit}` : size;
  const sizeError =
    size !== "custom"
      ? null
      : !Number.isFinite(custom.width) || !Number.isFinite(custom.height)
        ? "Enter a width and a height."
        : custom.width < 36 || custom.height < 36
          ? "The custom size must be at least 0.5 in (12.7 mm) each way."
          : custom.width > 14400 || custom.height > 14400
            ? "PDF pages can be at most 200 in (5080 mm) each way."
            : null;
  const changeUnit = (u: Unit) => {
    setW(roundFor(u, fromPt(toPt(w, unit), u)));
    setH(roundFor(u, fromPt(toPt(h, unit), u)));
    setUnit(u);
  };
  return (
    <SimplePdfTool
      runLabel={`Resize to ${label}`}
      validate={(pdf) => sizeError ?? scope.resolve(pdf.pageCount).error}
      options={(pdf) => (
        <Card>
          <Field label="Page size">
            <Select
              title="Page size"
              value={size}
              onChange={setSize}
              options={[
                ...(Object.keys(PAGE_SIZES) as PageSizeName[]).map((k) => ({ value: k, label: `${k} (${Math.round((PAGE_SIZES[k].width / 72) * 25.4)} × ${Math.round((PAGE_SIZES[k].height / 72) * 25.4)} mm)` })),
                { value: "custom" as const, label: "Custom size" },
              ]}
            />
          </Field>
          {size === "custom" ? (
            <>
              <Segmented label="Unit" value={unit} onChange={changeUnit} options={[{ value: "mm", label: "mm" }, { value: "in", label: "inch" }, { value: "pt", label: "pt" }]} />
              <Row>
                <View style={{ flex: 1 }}>
                  <Field label="Width">
                    <NumberField key={`w-${unit}`} value={w} suffix={unit} onChange={setW} />
                  </Field>
                </View>
                <View style={{ flex: 1 }}>
                  <Field label="Height">
                    <NumberField key={`h-${unit}`} value={h} suffix={unit} onChange={setH} />
                  </Field>
                </View>
              </Row>
            </>
          ) : null}
          <Segmented label="Orientation" value={orientation} onChange={setOrientation} options={[{ value: "auto", label: "Match page" }, { value: "portrait", label: "Portrait" }, { value: "landscape", label: "Landscape" }]} />
          <Segmented label="Content" value={fit} onChange={setFit} options={[{ value: "fit", label: "Fit" }, { value: "stretch", label: "Stretch" }, { value: "actual", label: "Actual size" }]} />
          <T variant="small">Fit keeps proportions with white space around; Stretch fills the page and may distort; Actual size centres the content without scaling (big pages get cut off).</T>
          {scope.picker(pdf.pageCount)}
        </Card>
      )}
      run={async (pdf) => {
        const r = await resizePages(pdf.bytes, scope.resolve(pdf.pageCount).pages, { paper, orientation, fit });
        if (r.changed === 0) throw new UserFacingError(`Every chosen page is already ${label}, so nothing changed.`);
        return pdfResult(outputName(pdf.file.name, size === "custom" ? "resized" : size.toLowerCase()), r.bytes, `${plural(r.changed, "page")} put on ${label}${r.unchanged ? `; ${r.unchanged} already were` : ""}. Text stays vector.`);
      }}
    />
  );
}
export const ResizePdf = () => <SizeTool />;
export const CustomPageSize = () => <SizeTool startCustom />;

/* ------------------------------------------------------- orientation */

export function ChangePageOrientation() {
  const [target, setTarget] = useState<OrientationTarget>("landscape");
  const [method, setMethod] = useState<OrientationMethod>("rotate");
  const [direction, setDirection] = useState<90 | 270>(90);
  const scope = useScope();
  return (
    <SimplePdfTool
      runLabel={`Make pages ${target}`}
      validate={(pdf) => scope.resolve(pdf.pageCount).error}
      options={(pdf) => (
        <Card>
          <Segmented label="Make pages" value={target} onChange={setTarget} options={[{ value: "portrait", label: "Portrait" }, { value: "landscape", label: "Landscape" }]} />
          <Segmented label="How" value={method} onChange={setMethod} options={[{ value: "rotate", label: "Turn the page" }, { value: "relayout", label: "Keep content upright" }]} />
          <T variant="small">
            {method === "rotate" ? "The page turns 90° and its content turns with it, like rotating a sheet of paper." : "The paper turns 90° but the content stays upright, scaled down to fit."}
          </T>
          {method === "rotate" ? <Segmented label="Direction" value={direction} onChange={setDirection} options={[{ value: 90, label: "Clockwise" }, { value: 270, label: "Anticlockwise" }]} /> : null}
          {scope.picker(pdf.pageCount)}
        </Card>
      )}
      run={async (pdf) => {
        const r = await changeOrientation(pdf.bytes, scope.resolve(pdf.pageCount).pages, { target, method, direction });
        if (r.changed === 0) throw new UserFacingError(`Every chosen page is already ${target} (or square), so nothing changed.`);
        return pdfResult(outputName(pdf.file.name, target), r.bytes, `${plural(r.changed, "page")} changed to ${target}${r.alreadyOk ? `; ${r.alreadyOk} already were` : ""}.`);
      }}
    />
  );
}

/* ---------------------------------------------- content-based tools */

type ContentKind = "remove-margins" | "center" | "fit";
const COPY: Record<ContentKind, { action: string; suffix: string; intro: string }> = {
  "remove-margins": { action: "Remove margins", suffix: "no-margins", intro: "Finds where the content is on each page and crops the empty border around it." },
  center: { action: "Center content", suffix: "centered", intro: "Finds the content on each page and moves it to the middle, at the same size." },
  fit: { action: "Fit content to page", suffix: "fitted", intro: "Finds the content on each page and enlarges (or shrinks) it to fill the page inside a margin." },
};

function ContentTool({ kind }: { kind: ContentKind }) {
  const [tolerance, setTolerance] = useState(24);
  const [paddingMm, setPaddingMm] = useState(3);
  const [fitMarginMm, setFitMarginMm] = useState(10);
  const [union, setUnion] = useState<"each" | "union">("each");
  const [progress, setProgress] = useState("");
  const scope = useScope();
  const copy = COPY[kind];
  if (!canRenderPdf) return <Notice tone="warning">{NEEDS_BUILD}</Notice>;
  return (
    <SimplePdfTool
      runLabel={progress ? `Checking pages… ${progress}` : copy.action}
      validate={(pdf) => scope.resolve(pdf.pageCount).error ?? (kind === "fit" && !(fitMarginMm >= 0) ? "Enter a margin of 0 or more." : kind === "remove-margins" && !(paddingMm >= 0) ? "Enter a border of 0 or more." : null)}
      options={(pdf) => (
        <Card>
          <T variant="small">{copy.intro} Pages are measured from a picture of each page; text and images stay sharp.</T>
          {kind === "remove-margins" ? (
            <>
              <Field label="Border to keep around the content">
                <NumberField value={paddingMm} suffix="mm" onChange={setPaddingMm} />
              </Field>
              <Segmented label="Crop" value={union} onChange={setUnion} options={[{ value: "each", label: "Each page to its content" }, { value: "union", label: "Same crop for all" }]} />
              {union === "union" ? <T variant="small">One crop that keeps every page's content, so pages stay the same size.</T> : null}
            </>
          ) : null}
          {kind === "fit" ? (
            <Field label="Margin around the content">
              <NumberField value={fitMarginMm} suffix="mm" onChange={setFitMarginMm} />
            </Field>
          ) : null}
          <Segmented label="Background tolerance" value={tolerance} onChange={setTolerance} options={[{ value: 12, label: "Strict" }, { value: 24, label: "Normal" }, { value: 48, label: "Loose" }]} />
          <T variant="small">Loose ignores faint scanner shadows and off-white paper; Strict keeps very light marks.</T>
          {scope.picker(pdf.pageCount)}
        </Card>
      )}
      run={async (pdf) => {
        try {
          const pages = scope.resolve(pdf.pageCount).pages;
          const sizes = await visualSizes(pdf.bytes);
          const bounds = await detectContentBounds(pdf.file.uri, pages, sizes, tolerance, (i, n) => setProgress(`${i}/${n}`));
          const withContent = pages.filter((i) => bounds.get(i));
          const blank = pages.length - withContent.length;
          if (!withContent.length) throw new UserFacingError(pages.length === 1 ? "No content was found on that page: it looks blank." : "No content was found on the chosen pages: they look blank.");
          const blankNote = blank ? ` ${plural(blank, "blank page")} left as ${blank === 1 ? "it was" : "they were"}.` : "";
          if (kind === "remove-margins") {
            const padding = paddingMm * MM_TO_PT;
            const own = new Map(withContent.map((i) => [i, cropMarginsFor(bounds.get(i)!, sizes[i].width, sizes[i].height, padding)]));
            const shared = union === "union" ? unionMargins([...own.values()]) : null;
            const pick = (i: number) => (own.has(i) ? (shared ?? own.get(i)!) : null);
            const trims = withContent.filter((i) => {
              const m = pick(i)!;
              return Math.max(m.left, m.right, m.top, m.bottom) >= 1;
            });
            if (!trims.length) throw new UserFacingError("The content already reaches the edges of the page (within the border you chose), so there are no margins to remove.");
            const r = await cropPages(pdf.bytes, trims, (i) => pick(i));
            return pdfResult(outputName(pdf.file.name, copy.suffix), r.bytes, `${plural(r.cropped, "page")} cropped to their content.${blankNote}`);
          }
          const r = await placeContent(pdf.bytes, bounds, kind === "fit" ? { kind: "fit", margin: fitMarginMm * MM_TO_PT } : { kind: "center" });
          return pdfResult(outputName(pdf.file.name, copy.suffix), r.bytes, `${plural(r.changed, "page")} ${kind === "fit" ? "fitted to the page" : "centred"}.${blankNote}`);
        } finally {
          setProgress("");
        }
      }}
    />
  );
}
export const RemoveMargins = () => <ContentTool kind="remove-margins" />;
export const CenterPageContent = () => <ContentTool kind="center" />;
export const FitContentToPage = () => <ContentTool kind="fit" />;

/* ---------------------------------------------------- blank pages */

const STEPS = [0, 0.001, 0.005, 0.01, 0.05, 0.2, 1];
const pct = (p: number) => `${p}%`;

type Scan = { of: PdfCtx; coverage: number[] | null; done: number; error: string | null };

function BlankReview({ pdf, scan, setScan, threshold, setThreshold, overrides, setOverrides }: {
  pdf: PdfCtx;
  scan: Scan | null;
  setScan: (s: Scan) => void;
  threshold: number;
  setThreshold: (n: number) => void;
  overrides: Map<number, boolean>;
  setOverrides: (m: Map<number, boolean>) => void;
}) {
  const current = scan?.of === pdf ? scan : null;
  useEffect(() => {
    if (current) return;
    let alive = true;
    (async () => {
      try {
        const sizes = await visualSizes(pdf.bytes);
        const coverage = await measureInk(pdf.file.uri, sizes, (i) => alive && setScan({ of: pdf, coverage: null, done: i, error: null }));
        if (alive) setScan({ of: pdf, coverage, done: sizes.length, error: null });
      } catch (e) {
        if (alive) setScan({ of: pdf, coverage: null, done: 0, error: errorMessage(e) });
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdf]);

  if (current?.error) return <Notice tone="error">{current.error}</Notice>;
  if (!current?.coverage) return <Notice tone="info">{`Checking each page for content… ${current?.done ?? 0} / ${pdf.pageCount}`}</Notice>;
  const coverage = current.coverage;
  const marked = coverage.map((c, i) => overrides.get(i) ?? c * 100 <= threshold);
  const count = marked.filter(Boolean).length;
  return (
    <Card>
      <Segmented label="Counts as blank up to" value={threshold} onChange={setThreshold} options={STEPS.map((s) => ({ value: s, label: pct(s) }))} />
      <T variant="small">The share of a page that may have ink and still count as blank. Raise it to catch scanner dust or a stray page number.</T>
      <T variant="bodyBold">{count === 0 ? "No blank pages found at this setting." : `${count} of ${pdf.pageCount} pages will be removed (ticked).`}</T>
      <T variant="small">Tap a page to tick or untick it.</T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {coverage.slice(0, 300).map((c, i) => (
          <PageThumb
            key={i}
            uri={pdf.file.uri}
            index={i}
            selected={marked[i]}
            label={`${i + 1} · ${(c * 100).toFixed(c * 100 < 1 ? 2 : 1)}%`}
            onPress={() => {
              const n = new Map(overrides);
              n.set(i, !marked[i]);
              setOverrides(n);
            }}
          />
        ))}
      </View>
      {overrides.size ? <Button small kind="ghost" title="Undo my changes" onPress={() => setOverrides(new Map())} /> : null}
    </Card>
  );
}

export function RemoveBlankPages() {
  const [scan, setScan] = useState<Scan | null>(null);
  const [threshold, setThreshold] = useState(0.01);
  const [overrides, setOverrides] = useState<Map<number, boolean>>(new Map());
  if (!canRenderPdf) return <Notice tone="warning">{NEEDS_BUILD}</Notice>;
  const marked = (pdf: PdfCtx) => {
    const cov = scan?.of === pdf ? scan.coverage : null;
    return cov ? cov.map((c, i) => (overrides.get(i) ?? c * 100 <= threshold ? i : -1)).filter((i) => i >= 0) : null;
  };
  return (
    <SimplePdfTool
      runLabel="Remove ticked pages"
      onLoaded={() => setOverrides(new Map())}
      validate={(pdf) => {
        const m = marked(pdf);
        if (!m) return "Checking the pages…";
        if (!m.length) return "No pages are ticked for removal.";
        if (m.length === pdf.pageCount) return "Every page is ticked. Keep at least one page.";
        return null;
      }}
      options={(pdf) => <BlankReview pdf={pdf} scan={scan} setScan={setScan} threshold={threshold} setThreshold={setThreshold} overrides={overrides} setOverrides={setOverrides} />}
      run={async (pdf) => {
        const remove = marked(pdf) ?? [];
        const data = await removePages(pdf.bytes, pdf.pageCount, remove);
        return pdfResult(outputName(pdf.file.name, "no-blank-pages"), data, `Removed ${plural(remove.length, "page")}: ${remove.map((i) => i + 1).join(", ")}. ${plural(pdf.pageCount - remove.length, "page")} left.`);
      }}
    />
  );
}
