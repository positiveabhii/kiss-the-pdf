import { useEffect, useState } from "react";
import { View } from "react-native";
import { ArrowDown, ArrowUp, IndentDecrease, IndentIncrease, Plus, Trash2 } from "lucide-react-native";
import { PDFDocument } from "@cantoo/pdf-lib";
import { outputName, UserFacingError } from "@web/features/tools/core/pdf-io";
import { KIND_LABEL, linksToCsv } from "@web/features/tools/enhancement/ops/extract-links";
import { addLinks, normalizeUrl, type LinkStyle, type NewLink } from "@web/features/tools/enhancement/ops/links";
import { loadOutline, moveItem, removeItem, saveWithOutline, shiftLevel, type OutlineEntry } from "@web/features/tools/enhancement/ops/outline";
import { visibleBox } from "@web/features/tools/enhancement/ops/page-draw";
import { removeWatermarks } from "@web/features/tools/enhancement/ops/remove-watermark";
import { DEFAULT_TOC_STYLE, insertToc, type TocEntry, type TocFamily, type TocLeader, type TocNumbering } from "@web/features/tools/enhancement/ops/toc";
import { baseName, errorMessage, writeResult } from "@/lib/files";
import { extractLinksFromPdf } from "@/lib/pdf-links";
import { canRenderPdf } from "@/lib/pdf-render";
import { useTheme } from "@/theme/theme";
import { Button, Card, Field, IconButton, Notice, NumberField, Row, Segmented, T, TextField } from "@/ui/primitives";
import { pdfResult } from "../shared/output";
import { SimplePdfTool, type PdfCtx } from "../shared/pdf-input";
import { PageNav, PageRectPicker, type FracRect } from "../shared/PageRectPicker";

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

/* ------------------------------------------------------- outline editor */

export interface EditorItem {
  id: string;
  title: string;
  /** 1-based target page, or null when it points outside this document. */
  page: number | null;
  level: number;
  sourceRef?: string;
  sourcePageIndex?: number | null;
  open?: boolean;
}

let seq = 0;
const newId = () => `b${++seq}`;

export function toEntries(items: EditorItem[]): OutlineEntry[] {
  return items.map((it) => ({
    title: it.title.trim() || "Untitled",
    pageIndex: it.page === null ? null : it.page - 1,
    level: it.level,
    sourceRef: it.sourceRef,
    sourcePageIndex: it.sourcePageIndex,
    open: it.open,
  }));
}

const fromEntries = (entries: OutlineEntry[]): EditorItem[] =>
  entries.map((e) => ({ id: newId(), title: e.title, page: e.pageIndex === null ? null : e.pageIndex + 1, level: e.level, sourceRef: e.sourceRef, sourcePageIndex: e.sourcePageIndex, open: e.open }));

function OutlineList({ items, onChange, pageCount }: { items: EditorItem[]; onChange: (i: EditorItem[]) => void; pageCount: number }) {
  const c = useTheme();
  const patch = (i: number, p: Partial<EditorItem>) => onChange(items.map((it, k) => (k === i ? { ...it, ...p } : it)));
  return (
    <View style={{ gap: 8 }}>
      {items.map((it, i) => (
        <View key={it.id} style={{ marginLeft: Math.min(it.level, 4) * 14, gap: 6, padding: 8, borderRadius: 8, borderWidth: 1, borderColor: c.borderSubtle }}>
          <Row>
            <View style={{ flex: 1 }}>
              <TextField value={it.title} onChangeText={(title) => patch(i, { title })} placeholder="Bookmark title" accessibilityLabel={`Bookmark ${i + 1} title`} />
            </View>
            <View style={{ width: 84 }}>
              <NumberField value={it.page ?? NaN} integer placeholder="page" onChange={(v) => patch(i, { page: Number.isFinite(v) ? Math.round(v) : null })} />
            </View>
          </Row>
          <Row gap={2} wrap>
            <IconButton icon={ArrowUp} label={`Move ${it.title || "bookmark"} up`} onPress={() => onChange(moveItem(items, i, -1))} />
            <IconButton icon={ArrowDown} label={`Move ${it.title || "bookmark"} down`} onPress={() => onChange(moveItem(items, i, 1))} />
            <IconButton icon={IndentDecrease} label="Outdent" onPress={() => onChange(shiftLevel(items, i, -1))} />
            <IconButton icon={IndentIncrease} label="Indent under the one above" onPress={() => onChange(shiftLevel(items, i, 1))} />
            <IconButton icon={Trash2} label={`Delete ${it.title || "bookmark"}`} onPress={() => onChange(removeItem(items, i))} />
            {it.page !== null && (it.page < 1 || it.page > pageCount) ? <T variant="small" color={c.danger}>{`Page must be 1–${pageCount}`}</T> : null}
            {it.page === null ? <T variant="small">Points outside this PDF</T> : null}
          </Row>
        </View>
      ))}
      <Button
        small
        kind="secondary"
        icon={Plus}
        title="Add bookmark"
        onPress={() => onChange([...items, { id: newId(), title: "", page: Math.min(pageCount, (items[items.length - 1]?.page ?? 0) + 1) || 1, level: items[items.length - 1]?.level ?? 0 }])}
      />
    </View>
  );
}

/** Reads the existing outline once per PDF. */
function useOutline(pdf: PdfCtx | null, onLoaded: (entries: OutlineEntry[], pdf: PdfCtx) => void) {
  const [state, setState] = useState<{ of: PdfCtx; entries: OutlineEntry[] | null; error: string | null } | null>(null);
  useEffect(() => {
    if (!pdf) return;
    let alive = true;
    loadOutline(pdf.bytes)
      .then((entries) => {
        if (!alive) return;
        setState({ of: pdf, entries, error: null });
        onLoaded(entries, pdf);
      })
      .catch((e) => alive && setState({ of: pdf, entries: null, error: errorMessage(e) }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdf]);
  return state && state.of === pdf ? state : null;
}

function OutlineLoader({ pdf, onLoaded }: { pdf: PdfCtx; onLoaded: (entries: OutlineEntry[], pdf: PdfCtx) => void }) {
  useOutline(pdf, onLoaded);
  return null;
}

function BookmarksTool({ mode }: { mode: "create" | "edit" }) {
  const [loaded, setLoaded] = useState<{ of: PdfCtx; entries: OutlineEntry[] } | null>(null);
  const [items, setItems] = useState<EditorItem[]>([]);
  const onLoaded = (entries: OutlineEntry[], pdf: PdfCtx) => {
    setLoaded({ of: pdf, entries });
    setItems(mode === "edit" ? fromEntries(entries) : []);
  };
  const ready = (pdf: PdfCtx) => loaded?.of === pdf;
  return (
    <SimplePdfTool
      runLabel={mode === "edit" ? "Save bookmarks" : "Add bookmarks"}
      validate={(pdf) => {
        if (!ready(pdf)) return "Reading bookmarks…";
        if (!items.length && (mode === "create" || !loaded?.entries.length)) return "Add at least one bookmark.";
        const bad = items.find((it) => it.page !== null && (it.page < 1 || it.page > pdf.pageCount));
        if (bad) return `"${bad.title || "Untitled"}" points at page ${bad.page}, but the PDF has ${pdf.pageCount} pages.`;
        return null;
      }}
      options={(pdf) => {
        const existing = ready(pdf) ? loaded!.entries.length : 0;
        return (
          <>
            <OutlineLoader pdf={pdf} onLoaded={onLoaded} />
            <Card>
              {!ready(pdf) ? (
                <T variant="small">Reading bookmarks…</T>
              ) : (
                <>
                  {mode === "create" && existing > 0 ? <Notice tone="warning">{`This PDF already has ${plural(existing, "bookmark")}. Saving replaces them; use Edit Bookmarks to change them instead.`}</Notice> : null}
                  {mode === "edit" && existing === 0 ? <Notice tone="info">This PDF has no bookmarks yet. Add some below.</Notice> : null}
                  <T variant="small">Bookmarks are the clickable outline PDF apps show in their sidebar. Indent one to put it under the one above.</T>
                  <Row wrap>
                    <Button small kind="secondary" title="One per page" onPress={() => setItems(Array.from({ length: pdf.pageCount }, (_, i) => ({ id: newId(), title: `Page ${i + 1}`, page: i + 1, level: 0 })))} />
                    {mode === "edit" && existing > 0 ? <Button small kind="ghost" title="Undo my changes" onPress={() => setItems(fromEntries(loaded!.entries))} /> : null}
                    {items.length ? <Button small kind="ghost" title="Clear all" onPress={() => setItems([])} /> : null}
                  </Row>
                  <OutlineList items={items} onChange={setItems} pageCount={pdf.pageCount} />
                  {mode === "edit" && !items.length && existing > 0 ? <T variant="small">Saving with no bookmarks removes the outline.</T> : null}
                </>
              )}
            </Card>
          </>
        );
      }}
      run={async (pdf) => {
        const data = await saveWithOutline(pdf.bytes, toEntries(items));
        return pdfResult(outputName(pdf.file.name, "bookmarks"), data, items.length ? `${plural(items.length, "bookmark")} saved.` : "Bookmarks removed.");
      }}
    />
  );
}
export const Bookmarks = () => <BookmarksTool mode="create" />;
export const EditBookmarks = () => <BookmarksTool mode="edit" />;

/* ------------------------------------------------- table of contents */

export function TableOfContents() {
  const [loaded, setLoaded] = useState<{ of: PdfCtx; entries: OutlineEntry[] } | null>(null);
  const [source, setSource] = useState<"bookmarks" | "manual">("bookmarks");
  const [manual, setManual] = useState<EditorItem[]>([]);
  const [title, setTitle] = useState("Contents");
  const [fontSize, setFontSize] = useState(11);
  const [family, setFamily] = useState<TocFamily>("Helvetica");
  const [leader, setLeader] = useState<TocLeader>("dots");
  const [numbering, setNumbering] = useState<TocNumbering>("none");
  const [where, setWhere] = useState<"front" | "before">("front");
  const [before, setBefore] = useState(2);
  const onLoaded = (entries: OutlineEntry[], pdf: PdfCtx) => {
    setLoaded({ of: pdf, entries });
    const usable = entries.filter((e) => e.pageIndex !== null);
    setSource(usable.length ? "bookmarks" : "manual");
    setManual(usable.map((e) => ({ id: newId(), title: e.title, page: e.pageIndex! + 1, level: e.level })));
  };
  const entries = (pdf: PdfCtx): TocEntry[] => {
    if (!loaded || loaded.of !== pdf) return [];
    if (source === "bookmarks") return loaded.entries.filter((e) => e.pageIndex !== null).map((e) => ({ title: e.title, pageIndex: e.pageIndex!, level: e.level }));
    return manual.filter((m) => m.page !== null && m.page >= 1 && m.page <= pdf.pageCount && m.title.trim()).map((m) => ({ title: m.title, pageIndex: m.page! - 1, level: m.level }));
  };
  return (
    <SimplePdfTool
      runLabel="Insert table of contents"
      validate={(pdf) => {
        if (!loaded || loaded.of !== pdf) return "Reading bookmarks…";
        if (!entries(pdf).length) return source === "bookmarks" ? "This PDF has no bookmarks to list. Choose “Type my own”." : "Add at least one entry with a title and page.";
        if (where === "before" && !(before >= 1 && before <= pdf.pageCount)) return `Choose a page between 1 and ${pdf.pageCount}.`;
        if (!(fontSize >= 6 && fontSize <= 24)) return "Choose a text size between 6 and 24 pt.";
        return null;
      }}
      options={(pdf) => {
        const ready = loaded?.of === pdf;
        const count = ready ? loaded!.entries.filter((e) => e.pageIndex !== null).length : 0;
        return (
          <>
            <OutlineLoader pdf={pdf} onLoaded={onLoaded} />
            <Card>
              {!ready ? (
                <T variant="small">Reading bookmarks…</T>
              ) : (
                <>
                  <Segmented label="Entries" value={source} onChange={setSource} options={[{ value: "bookmarks", label: `From bookmarks (${count})` }, { value: "manual", label: "Type my own" }]} />
                  {source === "manual" ? <OutlineList items={manual} onChange={setManual} pageCount={pdf.pageCount} /> : null}
                  <T variant="small">Page numbers refer to the original PDF; the contents page shows the numbers they'll have after it's inserted, and each line is a link.</T>
                </>
              )}
            </Card>
            <Card>
              <Field label="Heading">
                <TextField value={title} onChangeText={setTitle} />
              </Field>
              <Segmented label="Typeface" value={family} onChange={setFamily} options={[{ value: "Helvetica", label: "Sans" }, { value: "Times", label: "Serif" }, { value: "Courier", label: "Mono" }]} />
              <Segmented label="Leaders" value={leader} onChange={setLeader} options={[{ value: "dots", label: "Dots" }, { value: "dashes", label: "Dashes" }, { value: "line", label: "Line" }, { value: "none", label: "None" }]} />
              <Segmented label="Numbering" value={numbering} onChange={setNumbering} options={[{ value: "none", label: "None" }, { value: "decimal", label: "1." }, { value: "outline", label: "1.1" }, { value: "roman", label: "I." }]} />
              <Field label="Text size">
                <NumberField value={fontSize} suffix="pt" onChange={setFontSize} />
              </Field>
              <Segmented label="Insert" value={where} onChange={setWhere} options={[{ value: "front", label: "At the front" }, { value: "before", label: "Before page…" }]} />
              {where === "before" ? (
                <Field label="Before page">
                  <NumberField value={before} integer onChange={setBefore} />
                </Field>
              ) : null}
              <T variant="small">Uses the PDF standard fonts, which cover Western European letters; other characters are replaced and the result says so.</T>
            </Card>
          </>
        );
      }}
      run={async (pdf) => {
        const r = await insertToc(pdf.bytes, { title, entries: entries(pdf), insertAt: where === "front" ? 0 : before - 1, fontSize, style: { ...DEFAULT_TOC_STYLE, family, leader, numbering } });
        return pdfResult(
          outputName(pdf.file.name, "with-contents"),
          r.bytes,
          `Inserted ${plural(r.tocPages, "contents page")} with ${plural(entries(pdf).length, "entry")}.`,
          r.replacedChars ? "Some characters aren't in the standard PDF fonts and were replaced." : undefined
        );
      }}
    />
  );
}

/* ----------------------------------------------------------- hyperlinks */

type DraftLink = { page: number; rect: FracRect; kind: "url" | "page"; url: string; target: number };

export function AddHyperlinks() {
  const [page, setPage] = useState(0);
  const [rect, setRect] = useState<FracRect>({ left: 0.1, top: 0.1, right: 0.5, bottom: 0.15 });
  const [kind, setKind] = useState<"url" | "page">("url");
  const [url, setUrl] = useState("");
  const [target, setTarget] = useState(1);
  const [links, setLinks] = useState<DraftLink[]>([]);
  const [style, setStyle] = useState<LinkStyle>("none");
  const [err, setErr] = useState<string | null>(null);
  if (!canRenderPdf) return <Notice tone="warning">Placing links needs the page previews of the full KissThePDF app build (not Expo Go).</Notice>;
  return (
    <SimplePdfTool
      runLabel={`Save ${plural(links.length, "link")}`}
      onLoaded={() => {
        setLinks([]);
        setPage(0);
      }}
      validate={() => (links.length ? null : "Add at least one link.")}
      options={(pdf) => (
        <>
          <Card>
            <T variant="small">Drag the box over the words or picture to make clickable, then say where it goes and tap Add link.</T>
            <PageRectPicker uri={pdf.file.uri} index={page} value={rect} onChange={setRect} shade="inside" min={0.01} accessibilityLabel={`Link area on page ${page + 1}`} />
            <PageNav index={page} count={pdf.pageCount} onChange={setPage} />
            <Segmented label="Opens" value={kind} onChange={setKind} options={[{ value: "url", label: "Web address / email" }, { value: "page", label: "A page in this PDF" }]} />
            {kind === "url" ? (
              <Field label="Address">
                <TextField value={url} onChangeText={setUrl} placeholder="example.com or name@example.com" autoCapitalize="none" keyboardType="url" />
              </Field>
            ) : (
              <Field label={`Go to page (1–${pdf.pageCount})`}>
                <NumberField value={target} integer onChange={setTarget} />
              </Field>
            )}
            {err ? <Notice tone="error">{err}</Notice> : null}
            <Button
              kind="secondary"
              icon={Plus}
              title="Add link"
              onPress={() => {
                setErr(null);
                if (kind === "url" && !normalizeUrl(url)) return setErr("That isn't a web address or email this tool can link to (http, https, mailto and tel only).");
                if (kind === "page" && !(target >= 1 && target <= pdf.pageCount)) return setErr(`Choose a page between 1 and ${pdf.pageCount}.`);
                setLinks((l) => [...l, { page, rect, kind, url: normalizeUrl(url) ?? "", target }]);
                setUrl("");
              }}
            />
          </Card>
          {links.length ? (
            <Card>
              <T variant="heading">Links to add</T>
              {links.map((l, i) => (
                <Row key={i}>
                  <T style={{ flex: 1 }} numberOfLines={1}>{`Page ${l.page + 1} → ${l.kind === "url" ? l.url : `page ${l.target}`}`}</T>
                  <IconButton icon={Trash2} label={`Remove link ${i + 1}`} onPress={() => setLinks((x) => x.filter((_, k) => k !== i))} />
                </Row>
              ))}
              <Segmented label="Look" value={style} onChange={setStyle} options={[{ value: "none", label: "Invisible" }, { value: "underline", label: "Underline" }, { value: "border", label: "Box" }]} />
            </Card>
          ) : null}
        </>
      )}
      run={async (pdf) => {
        const doc = await PDFDocument.load(pdf.bytes, { updateMetadata: false });
        const out: NewLink[] = links.map((l) => {
          const box = visibleBox(doc.getPage(l.page));
          // Fractions from the top-left → visible coords (bottom-left origin) → PDF user space.
          const a = box.toUser(l.rect.left * box.width, (1 - l.rect.bottom) * box.height);
          const b = box.toUser(l.rect.right * box.width, (1 - l.rect.top) * box.height);
          return {
            pageIndex: l.page,
            rect: { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) },
            target: l.kind === "url" ? { kind: "url", url: l.url } : { kind: "page", pageIndex: l.target - 1 },
          };
        });
        const data = await addLinks(pdf.bytes, out, style);
        return pdfResult(outputName(pdf.file.name, "links"), data, `${plural(links.length, "link")} added.`);
      }}
    />
  );
}

/* -------------------------------------------------------- extract links */

export function ExtractLinks() {
  return (
    <SimplePdfTool
      runLabel="Find links"
      options={() => (
        <Card>
          <T variant="small">Lists clickable web and email links, links to other pages, and addresses written in the text that aren't clickable. Saved as a CSV you can open in a spreadsheet.</T>
        </Card>
      )}
      run={async (pdf) => {
        const doc = await PDFDocument.load(pdf.bytes, { updateMetadata: false });
        const links = await extractLinksFromPdf(doc);
        if (!links.length) return { kind: "report", title: "No links found", body: "This PDF has no link annotations and no web or email addresses in its text. Scanned pages have no text to search: OCR them first.", tone: "info" };
        const counts = (Object.keys(KIND_LABEL) as (keyof typeof KIND_LABEL)[]).map((k) => [k, links.filter((l) => l.kind === k).length] as const).filter(([, n]) => n);
        const preview = links.slice(0, 12).map((l) => `p${l.page}: ${l.target}`).join("\n");
        const file = writeResult(`${baseName(pdf.file.name)}-links.csv`, linksToCsv(links), "text/csv");
        return {
          kind: "file",
          file,
          summary: `${plural(links.length, "link")}: ${counts.map(([k, n]) => `${n} ${KIND_LABEL[k].toLowerCase()}`).join(", ")}.\n\n${preview}${links.length > 12 ? `\n…and ${links.length - 12} more in the file.` : ""}`,
        };
      }}
    />
  );
}

/* ------------------------------------------------------ remove watermark */

export function RemoveWatermark() {
  return (
    <SimplePdfTool
      runLabel="Remove watermarks"
      options={() => (
        <Card>
          <T variant="small">
            Removes watermarks that the PDF marks as watermarks: watermark annotations, content tagged as a watermark artifact (Acrobat, this app and many others do that), and watermark layers.
          </T>
          <T variant="small">A watermark drawn as ordinary text or images can't be told apart from the page's own content, so it's left alone and the result says so. Only remove watermarks from documents you're allowed to change.</T>
        </Card>
      )}
      run={async (pdf) => {
        const r = await removeWatermarks(pdf.bytes);
        if (!r.findings.length) {
          throw new UserFacingError(
            `No marked watermarks were found${r.issues.length ? ` (${plural(r.issues.length, "page")} couldn't be checked)` : ""}. If you can see one, it's drawn as ordinary page content, which can't be removed without risking the real content.`
          );
        }
        const pages = [...new Set(r.findings.map((f) => f.page))].sort((a, b) => a - b);
        return pdfResult(
          outputName(pdf.file.name, "no-watermark"),
          r.bytes,
          `Removed ${plural(r.findings.length, "watermark item")} from page${pages.length === 1 ? "" : "s"} ${pages.join(", ")}.${r.layers.length ? ` Layers: ${r.layers.join(", ")}.` : ""}`,
          r.issues.length ? `${plural(r.issues.length, "page")} couldn't be checked: ${r.issues.slice(0, 3).map((i) => `page ${i.page}`).join(", ")}.` : undefined
        );
      }}
    />
  );
}
