import { useState } from "react";
import { View } from "react-native";
import { ArrowDownUp } from "lucide-react-native";
import { outputName } from "@web/features/tools/core/pdf-io";
import { buildBoth, transferPages, type PageRef, type TransferMode, type TransferPosition } from "@web/features/tools/organization/ops/move";
import { errorMessage, pickPdfs, writeResult } from "@/lib/files";
import { Button, Card, Field, Notice, NumberField, Row, Segmented, T } from "@/ui/primitives";
import { ResultPanel, type ToolOutput } from "../shared/output";
import { LOCKED_MESSAGE, openPdfFile, PickPdfButton, type PdfCtx } from "../shared/pdf-input";
import { PageThumb } from "../shared/PageThumb";

let nextId = 0;
const newId = () => `p${++nextId}`;
const listFor = (source: 0 | 1, n: number): PageRef[] => Array.from({ length: n }, (_, index) => ({ id: newId(), source, index }));

/**
 * Two PDFs side by side (stacked on a phone): tick pages in one, move or copy
 * them into the other, then save both. Like the website's Move Pages Between PDFs.
 */
export function MovePagesBetweenPdfs() {
  const [docs, setDocs] = useState<[PdfCtx | null, PdfCtx | null]>([null, null]);
  const [lists, setLists] = useState<[PageRef[], PageRef[]]>([[], []]);
  const [selected, setSelected] = useState<{ side: 0 | 1; ids: Set<string> }>({ side: 0, ids: new Set() });
  const [mode, setMode] = useState<TransferMode>("move");
  const [position, setPosition] = useState<TransferPosition>("end");
  const [after, setAfter] = useState(1);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<ToolOutput | null>(null);

  const pick = async (side: 0 | 1) => {
    setErr(null);
    try {
      const [f] = await pickPdfs(false);
      if (!f) return;
      const ctx = await openPdfFile(f);
      if (ctx.encrypted) throw new Error(LOCKED_MESSAGE);
      // Changing one PDF resets both working lists (pages may refer to the old file).
      const nextDocs: [PdfCtx | null, PdfCtx | null] = side === 0 ? [ctx, docs[1]] : [docs[0], ctx];
      setDocs(nextDocs);
      setLists([nextDocs[0] ? listFor(0, nextDocs[0].pageCount) : [], nextDocs[1] ? listFor(1, nextDocs[1].pageCount) : []]);
      setSelected({ side: 0, ids: new Set() });
    } catch (e) {
      setErr(errorMessage(e));
    }
  };

  if (out) {
    return (
      <ResultPanel
        output={out}
        onReset={() => {
          setOut(null);
          setDocs([null, null]);
          setLists([[], []]);
        }}
      />
    );
  }

  const [a, b] = docs;
  const toggle = (side: 0 | 1, id: string) => {
    const ids = selected.side === side ? new Set(selected.ids) : new Set<string>();
    if (ids.has(id)) ids.delete(id);
    else ids.add(id);
    setSelected({ side, ids });
  };
  const from = selected.side;
  const to = (1 - from) as 0 | 1;
  const names = ["PDF A", "PDF B"];

  const transfer = () => {
    setErr(null);
    try {
      const r = transferPages(lists[from], lists[to], [...selected.ids], mode, position, after, newId);
      setLists(from === 0 ? [r.from, r.to] : [r.to, r.from]);
      setSelected({ side: from, ids: new Set() });
    } catch (e) {
      setErr(errorMessage(e));
    }
  };

  const section = (side: 0 | 1) => {
    const doc = docs[side];
    return (
      <Card key={side}>
        <T variant="heading">{names[side]}</T>
        {doc ? (
          <>
            <Row>
              <T style={{ flex: 1 }} numberOfLines={1}>
                {doc.file.name} · now {lists[side].length} page{lists[side].length === 1 ? "" : "s"}
              </T>
              <Button small kind="secondary" title="Change" onPress={() => pick(side)} />
            </Row>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {lists[side].map((p, i) => {
                const src = docs[p.source]!;
                return (
                  <PageThumb
                    key={p.id}
                    uri={src.file.uri}
                    index={p.index}
                    width={84}
                    selected={selected.side === side && selected.ids.has(p.id)}
                    label={p.source === side ? `${i + 1}` : `${i + 1} (from ${names[p.source].slice(-1)})`}
                    onPress={() => toggle(side, p.id)}
                  />
                );
              })}
            </View>
          </>
        ) : (
          <PickPdfButton label={`Choose ${names[side]}`} onPress={() => pick(side)} />
        )}
      </Card>
    );
  };

  return (
    <View style={{ gap: 16 }}>
      {section(0)}
      {section(1)}
      {err ? <Notice tone="error">{err}</Notice> : null}
      {a && b ? (
        <Card>
          <T variant="small">Tap pages in one PDF to tick them, then send them to the other.</T>
          <Segmented label="Action" value={mode} onChange={setMode} options={[{ value: "move", label: "Move" }, { value: "copy", label: "Copy" }]} />
          <Segmented label={`Put them in ${names[to]}`} value={position} onChange={setPosition} options={[{ value: "start", label: "At the start" }, { value: "end", label: "At the end" }, { value: "after", label: "After page…" }]} />
          {position === "after" ? (
            <Field label={`After page (1 to ${lists[to].length})`}>
              <NumberField value={after} integer onChange={(v) => setAfter(Number.isFinite(v) ? v : 0)} />
            </Field>
          ) : null}
          <Button
            icon={ArrowDownUp}
            kind="secondary"
            title={selected.ids.size ? `${mode === "move" ? "Move" : "Copy"} ${selected.ids.size} page${selected.ids.size === 1 ? "" : "s"} to ${names[to]}` : "Tick pages first"}
            disabled={!selected.ids.size}
            onPress={transfer}
          />
        </Card>
      ) : null}
      {a && b ? (
        <Button
          title="Save both PDFs"
          busy={busy}
          onPress={async () => {
            setBusy(true);
            setErr(null);
            try {
              await new Promise((r) => setTimeout(r, 30));
              const [da, db] = await buildBoth(a.bytes, b.bytes, lists[0], lists[1]);
              const same = a.file.name === b.file.name;
              const files = [writeResult(outputName(a.file.name, same ? "edited-a" : "edited"), da, "application/pdf"), writeResult(outputName(b.file.name, same ? "edited-b" : "edited"), db, "application/pdf")];
              setOut({ kind: "files", files, zipName: "moved-pages.zip", summary: `${names[0]}: ${lists[0].length} pages. ${names[1]}: ${lists[1].length} pages. Pages are copied as they are; text stays selectable.` });
            } catch (e) {
              setErr(errorMessage(e));
            } finally {
              setBusy(false);
            }
          }}
        />
      ) : null}
    </View>
  );
}
