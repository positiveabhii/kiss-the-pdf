import { useEffect, useState } from "react";
import { View } from "react-native";
import { ArrowDown, ArrowUp, Copy, FolderPlus, RotateCw, Trash2, X } from "lucide-react-native";
import { mergePdfs } from "@web/features/tools/organization/ops/merge";
import { deletePages, duplicatePages, extractPages, reorderPages, type DuplicatePlacement } from "@web/features/tools/organization/ops/pages";
import { tryParsePages, formatPageList } from "@web/features/tools/organization/ops/ranges";
import { splitGroups, splitPdf, type SplitMode } from "@web/features/tools/organization/ops/split";
import { insertBlankPages, insertPdfPages, type InsertPosition } from "@web/features/tools/organization/ops/insert";
import { initialItems, toPlan, type OrgItem } from "@web/features/tools/organization/ops/organize";
import { assemblePdf } from "@web/features/tools/organization/ops/assemble";
import { loadPdf, outputName, savePdf } from "@web/features/tools/core/pdf-io";
import { errorMessage, formatBytes, pickPdfs, writeResult, type PickedFile } from "@/lib/files";
import { peekInbox, takeInbox } from "@/lib/inbox";
import { useTheme } from "@/theme/theme";
import { Button, Card, Field, IconButton, Notice, NumberField, Row, Segmented, Select, T, TextField } from "@/ui/primitives";
import { pdfResult, ResultPanel, type ToolOutput } from "../shared/output";
import { openPdfFile, PickPdfButton, SimplePdfTool, LOCKED_MESSAGE, type PdfCtx } from "../shared/pdf-input";
import { PageSelectGrid, PageThumb } from "../shared/PageThumb";

/* ------------------------------------------------------------------ merge */

type MergeItem = { ctx: PdfCtx; range: string };

export function MergePdf() {
  const c = useTheme();
  const [items, setItems] = useState<MergeItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  // PDFs shared into the app start opening as soon as the tool mounts.
  const [loading, setLoading] = useState(() => peekInbox().some((f) => f.mimeType.startsWith("application/pdf")));
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<ToolOutput | null>(null);

  /** Opens each file; locked or broken ones are reported, not added. */
  async function collect(files: PickedFile[]) {
    const added: MergeItem[] = [];
    const problems: string[] = [];
    for (const f of files) {
      try {
        const ctx = await openPdfFile(f);
        if (ctx.encrypted) problems.push(`${f.name}: ${LOCKED_MESSAGE}`);
        else added.push({ ctx, range: "" });
      } catch (e) {
        problems.push(errorMessage(e));
      }
    }
    return { added, problems };
  }

  function apply({ added, problems }: { added: MergeItem[]; problems: string[] }) {
    setItems((x) => [...x, ...added]);
    if (problems.length) setError(problems.join("\n"));
    setLoading(false);
  }

  async function add(files: PickedFile[]) {
    setLoading(true);
    setError(null);
    apply(await collect(files));
  }

  useEffect(() => {
    const shared = takeInbox(["application/pdf"]);
    if (shared.length) void collect(shared).then(apply);
  }, []);

  const move = (i: number, d: number) =>
    setItems((x) => {
      const n = [...x];
      const j = i + d;
      if (j < 0 || j >= n.length) return x;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const totalPages = items.reduce((s, it) => {
    if (!it.range.trim()) return s + it.ctx.pageCount;
    const r = tryParsePages(it.range, it.ctx.pageCount);
    return s + (r.error ? 0 : r.pages.length);
  }, 0);
  const badRange = items.find((it) => it.range.trim() && tryParsePages(it.range, it.ctx.pageCount).error);

  if (out) return <ResultPanel output={out} onReset={() => { setOut(null); setItems([]); }} />;

  return (
    <View style={{ gap: 12 }}>
      {items.map((it, i) => {
        const r = it.range.trim() ? tryParsePages(it.range, it.ctx.pageCount) : null;
        return (
          <Card key={`${it.ctx.file.uri}-${i}`} style={{ gap: 8 }}>
            <Row>
              <T variant="bodyBold" style={{ flex: 1 }} numberOfLines={1}>
                {i + 1}. {it.ctx.file.name}
              </T>
              <IconButton icon={ArrowUp} label="Move up" onPress={() => move(i, -1)} />
              <IconButton icon={ArrowDown} label="Move down" onPress={() => move(i, 1)} />
              <IconButton icon={X} label="Remove" onPress={() => setItems((x) => x.filter((_, k) => k !== i))} />
            </Row>
            <T variant="small">
              {it.ctx.pageCount} pages · {formatBytes(it.ctx.file.size)}
            </T>
            <TextField
              value={it.range}
              placeholder="Pages (blank = all), e.g. 1-3, 5, 8-"
              keyboardType="numbers-and-punctuation"
              onChangeText={(t) => setItems((x) => x.map((y, k) => (k === i ? { ...y, range: t } : y)))}
            />
            {r?.error ? <T variant="small" color={c.danger}>{r.error}</T> : null}
          </Card>
        );
      })}
      <Button
        kind={items.length ? "secondary" : "primary"}
        icon={FolderPlus}
        busy={loading}
        title={items.length ? "Add more PDFs" : "Choose PDFs to merge"}
        onPress={async () => {
          try {
            const files = await pickPdfs(true);
            if (files.length) await add(files);
          } catch (e) {
            setError(errorMessage(e));
          }
        }}
      />
      {error ? <Notice tone="error">{error}</Notice> : null}
      {items.length === 1 ? <Notice>Add at least one more PDF to merge.</Notice> : null}
      {items.length >= 2 ? (
        <Button
          title={`Merge ${items.length} PDFs (${totalPages} pages)`}
          busy={busy}
          disabled={!!badRange}
          onPress={async () => {
            setBusy(true);
            setError(null);
            try {
              await new Promise((r) => setTimeout(r, 30));
              const res = await mergePdfs(items.map((it) => ({ bytes: it.ctx.bytes, name: it.ctx.file.name, range: it.range })));
              setOut(pdfResult(outputName(items[0].ctx.file.name, "merged"), res.data, `${res.pageCount} pages from ${items.length} files. Bookmarks were carried over.`));
            } catch (e) {
              setError(errorMessage(e));
            } finally {
              setBusy(false);
            }
          }}
        />
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------------ split */

export function SplitPdf() {
  const [mode, setMode] = useState<"ranges" | "single" | "every" | "extract">("ranges");
  const [ranges, setRanges] = useState("");
  const [size, setSize] = useState(2);
  const build = (): SplitMode => (mode === "single" ? { mode } : mode === "every" ? { mode, size } : { mode, ranges });
  return (
    <SimplePdfTool
      runLabel={mode === "extract" ? "Extract ranges" : "Split PDF"}
      validate={(pdf) => {
        if ((mode === "ranges" || mode === "extract") && !ranges.trim()) return "Type the page ranges, e.g. 1-3, 4-6, 7-";
        try {
          const g = splitGroups(build(), pdf.pageCount);
          if (!g.length) return "Nothing to split.";
        } catch (e) {
          return errorMessage(e);
        }
        return null;
      }}
      options={(pdf) => {
        let preview = "";
        try {
          const g = splitGroups(build(), pdf.pageCount);
          preview = mode === "extract" ? `1 file with ${g.reduce((s, x) => s + x.end - x.start + 1, 0)} pages` : `${g.length} file${g.length === 1 ? "" : "s"}`;
        } catch {
          preview = "";
        }
        return (
          <Card>
            <Field label="Mode">
              <Select
                title="Split mode"
                value={mode}
                onChange={setMode}
                options={[
                  { value: "ranges", label: "Custom ranges (one file each)" },
                  { value: "single", label: "Every page" },
                  { value: "every", label: "Every N pages" },
                  { value: "extract", label: "Ranges into one file" },
                ]}
              />
            </Field>
            {mode === "ranges" || mode === "extract" ? (
              <Field label="Page ranges" hint="Comma-separated. 7- means page 7 to the end.">
                <TextField value={ranges} onChangeText={setRanges} placeholder="1-3, 4-6, 7-" keyboardType="numbers-and-punctuation" />
              </Field>
            ) : null}
            {mode === "every" ? (
              <Field label="Pages per file">
                <NumberField value={size} integer onChange={(v) => setSize(Number.isFinite(v) ? v : 0)} />
              </Field>
            ) : null}
            {preview ? <T variant="small">Will create {preview}.</T> : null}
          </Card>
        );
      }}
      run={async (pdf) => {
        const files = await splitPdf(pdf.bytes, pdf.file.name, build());
        const saved = files.map((f) => writeResult(f.fileName, f.data, "application/pdf"));
        if (saved.length === 1) return { kind: "file", file: saved[0], summary: `${files[0].pageCount} pages.` };
        return { kind: "files", files: saved, zipName: outputName(pdf.file.name, "split", "zip"), summary: `${saved.length} files.` };
      }}
    />
  );
}

/* -------------------------------------------------------- select pages */

function PagePicker({ pdf, selected, setSelected, verb }: { pdf: PdfCtx; selected: Set<number>; setSelected: (s: Set<number>) => void; verb: string }) {
  const [text, setText] = useState("");
  const parsed = text.trim() ? tryParsePages(text, pdf.pageCount) : null;
  return (
    <Card>
      <Field label={`Pages to ${verb}`} hint="Type a range or tap pages below.">
        <TextField
          value={text}
          placeholder="e.g. 1-3, 5"
          keyboardType="numbers-and-punctuation"
          onChangeText={(t) => {
            setText(t);
            const r = tryParsePages(t, pdf.pageCount);
            if (!r.error) setSelected(new Set(r.pages));
          }}
        />
      </Field>
      {parsed?.error ? <T variant="small">{parsed.error}</T> : null}
      <Row wrap>
        <Button small kind="secondary" title="All" onPress={() => setSelected(new Set(Array.from({ length: pdf.pageCount }, (_, i) => i + 1)))} />
        <Button small kind="secondary" title="None" onPress={() => setSelected(new Set())} />
        <T variant="small">{selected.size ? `Selected: ${formatPageList(selected)}` : "No pages selected"}</T>
      </Row>
      <PageSelectGrid
        uri={pdf.file.uri}
        pageCount={pdf.pageCount}
        selected={selected}
        onChange={(s) => {
          setSelected(s);
          setText(s.size ? formatPageList(s) : "");
        }}
      />
    </Card>
  );
}

export function ExtractPages() {
  const [sel, setSel] = useState<Set<number>>(new Set());
  return (
    <SimplePdfTool
      runLabel={`Extract ${sel.size || ""} page${sel.size === 1 ? "" : "s"}`}
      onLoaded={() => setSel(new Set())}
      validate={() => (sel.size ? null : "Select the pages to keep.")}
      options={(pdf) => <PagePicker pdf={pdf} selected={sel} setSelected={setSel} verb="extract" />}
      run={async (pdf) => {
        const r = await extractPages(pdf.bytes, [...sel]);
        return pdfResult(outputName(pdf.file.name, "extracted"), r.data, `${r.pageCount} of ${pdf.pageCount} pages.`);
      }}
    />
  );
}

export function DeletePages() {
  const [sel, setSel] = useState<Set<number>>(new Set());
  return (
    <SimplePdfTool
      runLabel={`Delete ${sel.size || ""} page${sel.size === 1 ? "" : "s"}`}
      onLoaded={() => setSel(new Set())}
      validate={(pdf) => (!sel.size ? "Select the pages to delete." : sel.size >= pdf.pageCount ? "You can't delete every page. A PDF needs at least one." : null)}
      options={(pdf) => <PagePicker pdf={pdf} selected={sel} setSelected={setSel} verb="delete" />}
      run={async (pdf) => {
        const r = await deletePages(pdf.bytes, [...sel]);
        return pdfResult(outputName(pdf.file.name, "pages-removed"), r.data, `Removed ${sel.size}; ${r.pageCount} pages left.`);
      }}
    />
  );
}

export function DuplicatePages() {
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [copies, setCopies] = useState(1);
  const [placement, setPlacement] = useState<DuplicatePlacement>("after");
  return (
    <SimplePdfTool
      runLabel="Duplicate pages"
      onLoaded={() => setSel(new Set())}
      validate={() => (!sel.size ? "Select the pages to duplicate." : copies >= 1 && copies <= 10 ? null : "Choose between 1 and 10 copies.")}
      options={(pdf) => (
        <>
          <Card>
            <Field label="Copies of each page">
              <NumberField value={copies} integer onChange={(v) => setCopies(Number.isFinite(v) ? v : 0)} />
            </Field>
            <Segmented label="Put the copies" value={placement} onChange={setPlacement} options={[{ value: "after", label: "Right after" }, { value: "end", label: "At the end" }]} />
          </Card>
          <PagePicker pdf={pdf} selected={sel} setSelected={setSel} verb="duplicate" />
        </>
      )}
      run={async (pdf) => {
        const r = await duplicatePages(pdf.bytes, [...sel], copies, placement);
        return pdfResult(outputName(pdf.file.name, "duplicated"), r.data, `${r.pageCount} pages.`);
      }}
    />
  );
}

/* --------------------------------------------- organise (reorder / rotate) */

let seq = 0;
const makeId = () => `p${seq++}`;

function Organizer({ pdf, items, setItems, allowEdit }: { pdf: PdfCtx; items: OrgItem[]; setItems: (f: (x: OrgItem[]) => OrgItem[]) => void; allowEdit: boolean }) {
  const move = (i: number, d: number) =>
    setItems((x) => {
      const j = i + d;
      if (j < 0 || j >= x.length) return x;
      const n = [...x];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  return (
    <Card>
      <T variant="small">Use the arrows to move a page. {allowEdit ? "Rotate, copy or remove pages with the buttons under each one." : ""}</T>
      <View style={{ gap: 10 }}>
        {items.map((it, i) => (
          <Row key={it.id} gap={12} style={{ alignItems: "center" }}>
            {it.kind === "page" ? (
              <PageThumb uri={pdf.file.uri} index={it.index} rotate={it.rotate} width={72} label={`p. ${it.index + 1}`} />
            ) : (
              <View style={{ width: 72, height: 100, borderWidth: 2, borderStyle: "dashed", borderRadius: 6, alignItems: "center", justifyContent: "center" }}>
                <T variant="small">Blank</T>
              </View>
            )}
            <View style={{ flex: 1, gap: 6 }}>
              <T variant="bodyBold">Position {i + 1}</T>
              <Row gap={2} wrap>
                <IconButton icon={ArrowUp} label={`Move position ${i + 1} up`} onPress={() => move(i, -1)} />
                <IconButton icon={ArrowDown} label={`Move position ${i + 1} down`} onPress={() => move(i, 1)} />
                {allowEdit && it.kind === "page" ? (
                  <IconButton icon={RotateCw} label="Rotate right" onPress={() => setItems((x) => x.map((y) => (y.id === it.id && y.kind === "page" ? { ...y, rotate: (y.rotate + 90) % 360 } : y)))} />
                ) : null}
                {allowEdit ? <IconButton icon={Copy} label="Duplicate" onPress={() => setItems((x) => [...x.slice(0, i + 1), { ...it, id: makeId() }, ...x.slice(i + 1)])} /> : null}
                {allowEdit ? <IconButton icon={Trash2} label="Remove" onPress={() => setItems((x) => (x.length > 1 ? x.filter((y) => y.id !== it.id) : x))} /> : null}
              </Row>
            </View>
          </Row>
        ))}
      </View>
    </Card>
  );
}

function OrganizeTool({ allowEdit }: { allowEdit: boolean }) {
  const [items, setItemsState] = useState<OrgItem[]>([]);
  const setItems = (f: (x: OrgItem[]) => OrgItem[]) => setItemsState(f);
  return (
    <SimplePdfTool
      runLabel="Save new PDF"
      onLoaded={(pdf) => setItemsState(initialItems(pdf.pageCount, makeId))}
      validate={(pdf) => {
        if (!items.length) return "Keep at least one page.";
        const unchanged = items.length === pdf.pageCount && items.every((it, i) => it.kind === "page" && it.index === i && it.rotate === 0);
        return unchanged ? "Nothing has changed yet. Move, rotate or remove a page first." : null;
      }}
      options={(pdf) => (pdf.pageCount > 200 ? <Notice tone="warning">This PDF has {pdf.pageCount} pages; arranging them one by one is easier on the website on a computer.</Notice> : <Organizer pdf={pdf} items={items} setItems={setItems} allowEdit={allowEdit} />)}
      run={async (pdf) => {
        if (!allowEdit) {
          const order = items.map((it) => (it.kind === "page" ? it.index : 0));
          const r = await reorderPages(pdf.bytes, order);
          return pdfResult(outputName(pdf.file.name, "reordered"), r.data, `${r.pageCount} pages in the new order.`);
        }
        const src = await loadPdf(pdf.bytes);
        const out = await assemblePdf([src], toPlan(items));
        return pdfResult(outputName(pdf.file.name, "organized"), await savePdf(out), `${out.getPageCount()} pages.`);
      }}
    />
  );
}

export const ReorderPages = () => <OrganizeTool allowEdit={false} />;
export const OrganizePdf = () => <OrganizeTool allowEdit />;

/* ------------------------------------------------------------- insert */

const POSITIONS: { value: InsertPosition; label: string }[] = [
  { value: "start", label: "At the start" },
  { value: "before", label: "Before page…" },
  { value: "after", label: "After page…" },
  { value: "end", label: "At the end" },
];

export function InsertBlankPage() {
  const [position, setPosition] = useState<InsertPosition>("end");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(1);
  const [size, setSize] = useState<"match" | "A4" | "Letter">("match");
  return (
    <SimplePdfTool
      runLabel="Insert blank pages"
      options={() => (
        <Card>
          <Field label="Where">
            <Select title="Where" value={position} onChange={setPosition} options={POSITIONS} />
          </Field>
          {position === "before" || position === "after" ? (
            <Field label="Page">
              <NumberField value={page} integer onChange={(v) => setPage(Number.isFinite(v) ? v : 0)} />
            </Field>
          ) : null}
          <Field label="How many blank pages">
            <NumberField value={count} integer onChange={(v) => setCount(Number.isFinite(v) ? v : 0)} />
          </Field>
          <Segmented label="Size" value={size} onChange={setSize} options={[{ value: "match", label: "Match page" }, { value: "A4", label: "A4" }, { value: "Letter", label: "Letter" }]} />
        </Card>
      )}
      run={async (pdf) => {
        const r = await insertBlankPages(pdf.bytes, { position, page, count, size });
        return pdfResult(outputName(pdf.file.name, "blank-added"), r.data, `${count} blank page${count === 1 ? "" : "s"} at position ${r.insertedAt}; ${r.pageCount} pages now.`);
      }}
    />
  );
}

export function InsertPdfPages() {
  const [other, setOther] = useState<PdfCtx | null>(null);
  const [range, setRange] = useState("");
  const [position, setPosition] = useState<Exclude<InsertPosition, "before">>("end");
  const [page, setPage] = useState(1);
  const [err, setErr] = useState<string | null>(null);
  return (
    <SimplePdfTool
      runLabel="Insert pages"
      validate={() => (other ? null : "Choose the PDF whose pages you want to insert.")}
      options={() => (
        <Card>
          <T variant="heading">Pages to insert</T>
          {other ? (
            <Row>
              <T style={{ flex: 1 }} numberOfLines={1}>{other.file.name} ({other.pageCount} pages)</T>
              <Button small kind="secondary" title="Change" onPress={() => setOther(null)} />
            </Row>
          ) : (
            <PickPdfButton
              label="Choose the second PDF"
              onPress={async () => {
                setErr(null);
                try {
                  const [f] = await pickPdfs(false);
                  if (!f) return;
                  const ctx = await openPdfFile(f);
                  if (ctx.encrypted) throw new Error(LOCKED_MESSAGE);
                  setOther(ctx);
                } catch (e) {
                  setErr(errorMessage(e));
                }
              }}
            />
          )}
          {err ? <Notice tone="error">{err}</Notice> : null}
          <Field label="Which of its pages" hint="Blank = all pages.">
            <TextField value={range} onChangeText={setRange} placeholder="e.g. 1-2" keyboardType="numbers-and-punctuation" />
          </Field>
          <Field label="Where">
            <Select title="Where" value={position} onChange={setPosition} options={POSITIONS.filter((p) => p.value !== "before") as { value: Exclude<InsertPosition, "before">; label: string }[]} />
          </Field>
          {position === "after" ? (
            <Field label="After page">
              <NumberField value={page} integer onChange={(v) => setPage(Number.isFinite(v) ? v : 0)} />
            </Field>
          ) : null}
        </Card>
      )}
      run={async (pdf) => {
        if (!other) throw new Error("Choose the second PDF.");
        const r = await insertPdfPages(pdf.bytes, other.bytes, { range, position, page });
        return pdfResult(outputName(pdf.file.name, "pages-inserted"), r.data, `Inserted ${r.inserted} pages; ${r.pageCount} pages now.`);
      }}
    />
  );
}
