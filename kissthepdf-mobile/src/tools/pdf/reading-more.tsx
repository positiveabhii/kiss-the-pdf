import { Image } from "expo-image";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Modal, Pressable, StatusBar, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft, ChevronRight, Pause, Play, Presentation, RotateCw, Search, X } from "lucide-react-native";
import { PDFDocument } from "@cantoo/pdf-lib";
import { outputName, UserFacingError } from "@web/features/tools/core/pdf-io";
import { visibleBox } from "@web/features/tools/enhancement/ops/page-draw";
import { tryParsePages } from "@web/features/tools/organization/ops/ranges";
import { addQrCode, contrastOk } from "@web/features/tools/reading/ops/qr";
import { searchPage, type SearchMatch } from "@web/features/tools/reading/ops/search";
import { QR_TEMPLATES } from "@web/features/tools/reading/qr-templates";
import { errorMessage } from "@/lib/files";
import { quadToFrac } from "@/lib/page-frac";
import { canRenderPdf } from "@/lib/pdf-render";
import { loadForText, readPageText, type TextItem } from "@/lib/pdf-text";
import { qrPng } from "@/lib/qr-png";
import { useTheme } from "@/theme/theme";
import { Button, Card, Field, IconButton, Notice, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { pdfResult } from "../shared/output";
import { FileCard, PickPdfButton, SimplePdfTool, usePdfPicker, type PdfCtx } from "../shared/pdf-input";
import { useRenderedPage } from "../shared/PageRectPicker";

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

/* ----------------------------------------------------------- add QR */

export function AddQrCode() {
  const [content, setContent] = useState("");
  const [templateId, setTemplateId] = useState(QR_TEMPLATES[0].id);
  const [scope, setScope] = useState<"first" | "all" | "range">("first");
  const [range, setRange] = useState("");
  const t = QR_TEMPLATES.find((x) => x.id === templateId) ?? QR_TEMPLATES[0];
  const pagesFor = (n: number) =>
    scope === "first" ? { pages: [1], error: null } : scope === "all" ? { pages: Array.from({ length: n }, (_, i) => i + 1), error: null } : range.trim() ? tryParsePages(range, n) : { pages: [], error: "Type the pages, e.g. 1, 3-4." };
  return (
    <SimplePdfTool
      runLabel="Add QR code"
      onLoaded={() => setScope(t.scope === "all" ? "all" : "first")}
      validate={(pdf) => (!content.trim() ? "Type the link or text the QR code should hold." : content.length > 1500 ? "That's too much text for a QR code that scans reliably. Keep it under 1500 characters." : pagesFor(pdf.pageCount).error)}
      options={(pdf) => (
        <Card>
          <Field label="Link or text">
            <TextField value={content} onChangeText={setContent} placeholder="https://… or any text" autoCapitalize="none" multiline />
          </Field>
          <Field label="Placement and style">
            <Select
              title="QR placement"
              value={templateId}
              onChange={(id) => {
                setTemplateId(id);
                const nt = QR_TEMPLATES.find((x) => x.id === id);
                if (nt) setScope(nt.scope === "all" ? "all" : "first");
              }}
              options={QR_TEMPLATES.map((x) => ({ value: x.id, label: `${x.name}${x.group ? ` · ${x.group}` : ""}` }))}
            />
          </Field>
          {t.description ? <T variant="small">{t.description}</T> : null}
          <Segmented label="Pages" value={scope} onChange={setScope} options={[{ value: "first", label: "First page" }, { value: "all", label: `All ${pdf.pageCount}` }, { value: "range", label: "Some" }]} />
          {scope === "range" ? (
            <Field label="Which pages">
              <TextField value={range} onChangeText={setRange} placeholder="e.g. 1, 3-4" keyboardType="numbers-and-punctuation" accessibilityLabel="Pages for the QR code" />
            </Field>
          ) : null}
          <T variant="small">Test-scan the result with your phone camera before you print or send it.</T>
        </Card>
      )}
      run={async (pdf) => {
        if (!contrastOk(t.dark, t.light)) throw new UserFacingError("These colours are too close to scan.");
        const { png } = await qrPng(content.trim(), { level: t.level, dark: t.dark, light: t.light, margin: t.margin });
        const pages = pagesFor(pdf.pageCount).pages;
        const data = await addQrCode(pdf.bytes, { png, placement: { left: t.left, top: t.top, size: t.size }, pages });
        return pdfResult(outputName(pdf.file.name, "qr"), data, `QR code (${(t.size / 72 * 2.54).toFixed(1)} cm) added to ${plural(pages.length, "page")}.`);
      }}
    />
  );
}

/* ------------------------------------------------------------ search */

type Indexed = { of: PdfCtx; doc: PDFDocument; items: TextItem[][]; emptyPages: number };

function Highlighted({ pdf, index, match, doc }: { pdf: PdfCtx; index: number; match: SearchMatch; doc: PDFDocument }) {
  const c = useTheme();
  const { img, error } = useRenderedPage(pdf.file.uri, index);
  if (error) return <Notice tone="warning">{error}</Notice>;
  if (!img) return <ActivityIndicator color={c.accent} />;
  const box = visibleBox(doc.getPage(index));
  return (
    <View accessible accessibilityLabel={`Page ${index + 1} with the match highlighted`} style={{ width: "100%", aspectRatio: img.width / img.height, borderWidth: 2, borderColor: c.border, backgroundColor: "#fff" }}>
      <Image source={{ uri: img.uri }} style={{ width: "100%", height: "100%" }} contentFit="fill" accessibilityIgnoresInvertColors />
      {match.quads.map((q, i) => {
        const f = quadToFrac(box, q);
        return (
          <View
            key={i}
            pointerEvents="none"
            style={{ position: "absolute", left: `${f.left * 100}%`, top: `${f.top * 100}%`, width: `${(f.right - f.left) * 100}%`, height: `${(f.bottom - f.top) * 100}%`, backgroundColor: "rgba(255, 214, 0, 0.45)", borderWidth: 1, borderColor: "#e0a800" }}
          />
        );
      })}
    </View>
  );
}

export function PdfSearch() {
  const p = usePdfPicker();
  const [index, setIndex] = useState<Indexed | null>(null);
  const [progress, setProgress] = useState("");
  const [query, setQuery] = useState("");
  const [caseSensitive, setCase] = useState(false);
  const [wholeWord, setWhole] = useState(false);
  const [found, setResults] = useState<{ of: PdfCtx; list: SearchMatch[] } | null>(null);
  const [open, setOpen] = useState<SearchMatch | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const pdf = p.pdf;
  const ready = index && index.of === pdf ? index : null;
  const results = found && found.of === pdf ? found.list : null;

  useEffect(() => {
    if (!pdf) return;
    let alive = true;
    (async () => {
      try {
        const doc = await loadForText(pdf.bytes);
        const items: TextItem[][] = [];
        let empty = 0;
        for (let i = 0; i < doc.getPageCount(); i++) {
          const r = readPageText(doc, i);
          items.push(r.items);
          if (!r.items.some((it) => it.str.trim())) empty++;
          if (i % 5 === 4) {
            if (!alive) return;
            setProgress(`${i + 1}/${doc.getPageCount()}`);
            await new Promise((res) => setTimeout(res, 0));
          }
        }
        if (alive) setIndex({ of: pdf, doc, items, emptyPages: empty });
      } catch (e) {
        if (alive) setErr(errorMessage(e));
      } finally {
        if (alive) setProgress("");
      }
    })();
    return () => {
      alive = false;
    };
  }, [pdf]);

  if (!pdf) {
    return (
      <View style={{ gap: 12 }}>
        <PickPdfButton onPress={p.pick} loading={p.loading} label="Choose a PDF to search" />
        {p.error ? <Notice tone="error">{p.error}</Notice> : null}
      </View>
    );
  }

  const run = () => {
    if (!ready) return;
    const all: SearchMatch[] = [];
    ready.items.forEach((items, i) => all.push(...searchPage(i + 1, items, query, { caseSensitive, wholeWord })));
    setResults({ of: ready.of, list: all });
    setOpen(null);
  };

  return (
    <View style={{ gap: 16 }}>
      <FileCard file={pdf.file} detail={plural(pdf.pageCount, "page")} onChange={p.pick} />
      {err ? <Notice tone="error">{err}</Notice> : null}
      {!ready && !err ? <Notice tone="info">{`Reading the text… ${progress}`}</Notice> : null}
      {ready ? (
        <Card>
          <Field label="Find">
            <TextField value={query} onChangeText={setQuery} placeholder="Word or phrase" returnKeyType="search" onSubmitEditing={run} autoCapitalize="none" accessibilityLabel="Search text" />
          </Field>
          <Row wrap>
            <View style={{ flex: 1, minWidth: 140 }}>
              <Toggle label="Match case" checked={caseSensitive} onChange={setCase} />
            </View>
            <View style={{ flex: 1, minWidth: 140 }}>
              <Toggle label="Whole words" checked={wholeWord} onChange={setWhole} />
            </View>
          </Row>
          <Button icon={Search} title="Search" disabled={!query.trim()} onPress={run} />
          {ready.emptyPages === pdf.pageCount ? (
            <Notice tone="warning">This PDF has no searchable text (it's probably scanned). Use OCR to read it first.</Notice>
          ) : ready.emptyPages ? (
            <T variant="small">{`${plural(ready.emptyPages, "page")} have no text (scans or pictures) and can't be searched.`}</T>
          ) : null}
        </Card>
      ) : null}
      {results ? (
        <Card>
          <T variant="heading" accessibilityLiveRegion="polite">
            {results.length ? `${results.length} match${results.length === 1 ? "" : "es"} on ${plural(new Set(results.map((r) => r.page)).size, "page")}` : "No matches"}
          </T>
          {results.slice(0, 200).map((m) => {
            const on = open === m;
            return (
              <View key={`${m.page}-${m.index}`} style={{ gap: 8 }}>
                <Pressable accessibilityRole="button" accessibilityLabel={`Page ${m.page}: ${m.before}${m.text}${m.after}`} onPress={() => setOpen(on ? null : m)} style={{ paddingVertical: 6 }}>
                  <T variant="small">
                    <T variant="small" style={{ fontWeight: "700" }}>{`p${m.page}  `}</T>
                    {m.before}
                    <T variant="small" style={{ fontWeight: "700", backgroundColor: "rgba(255,214,0,0.5)" }}>{m.text}</T>
                    {m.after}
                  </T>
                </Pressable>
                {on && canRenderPdf ? <Highlighted pdf={pdf} index={m.page - 1} match={m} doc={ready!.doc} /> : null}
              </View>
            );
          })}
          {results.length > 200 ? <T variant="small">Showing the first 200 matches.</T> : null}
        </Card>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------ presentation */

function Slide({ uri, index, rotate, w, h }: { uri: string; index: number; rotate: boolean; w: number; h: number }) {
  const { img, error } = useRenderedPage(uri, index, 1600);
  if (error) return <T color="#fff">{error}</T>;
  if (!img) return <ActivityIndicator color="#fff" />;
  // Turned sideways, the slide's width runs along the phone's height.
  const boxW = rotate ? h : w;
  const boxH = rotate ? w : h;
  const k = Math.min(boxW / img.width, boxH / img.height);
  return (
    <Image
      source={{ uri: img.uri }}
      style={{ width: img.width * k, height: img.height * k, transform: rotate ? [{ rotate: "90deg" }] : [] }}
      contentFit="contain"
      accessibilityLabel={`Slide ${index + 1}`}
    />
  );
}

export function PdfPresentation() {
  const p = usePdfPicker();
  const [show, setShow] = useState(false);
  const [page, setPage] = useState(0);
  const [rotate, setRotate] = useState(false);
  const [auto, setAuto] = useState<0 | 5 | 10 | 30>(0);
  const [playing, setPlaying] = useState(false);
  const [chrome, setChrome] = useState(true);
  const { width, height } = useWindowDimensions();
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const pdf = p.pdf;
  const count = pdf?.pageCount ?? 0;

  useEffect(() => {
    if (!show || !playing || !auto) return;
    timer.current = setInterval(() => setPage((x) => (x + 1 < count ? x + 1 : x)), auto * 1000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [show, playing, auto, count]);

  if (!canRenderPdf) return <Notice tone="warning">The slideshow needs the full KissThePDF app build (page rendering isn't in Expo Go).</Notice>;
  if (!pdf) {
    return (
      <View style={{ gap: 12 }}>
        <PickPdfButton onPress={p.pick} loading={p.loading} label="Choose slides (PDF)" />
        {p.error ? <Notice tone="error">{p.error}</Notice> : null}
      </View>
    );
  }
  const go = (d: number) => setPage((x) => Math.max(0, Math.min(count - 1, x + d)));
  return (
    <View style={{ gap: 16 }}>
      <FileCard file={pdf.file} detail={plural(count, "slide")} onChange={p.pick} />
      <Card>
        <Toggle label="Turn slides sideways" hint="For landscape slides: hold the phone sideways to fill the screen." checked={rotate} onChange={setRotate} />
        <Segmented label="Advance automatically" value={auto} onChange={setAuto} options={[{ value: 0, label: "Off" }, { value: 5, label: "5 s" }, { value: 10, label: "10 s" }, { value: 30, label: "30 s" }]} />
        <T variant="small">Tap the right side for the next slide, the left side to go back, the middle to show or hide the controls. To show it on a TV, use screen mirroring (AirPlay or Cast).</T>
        <Button
          icon={Presentation}
          title={page ? `Resume from slide ${page + 1}` : "Start slideshow"}
          onPress={() => {
            setShow(true);
            setPlaying(auto > 0);
            setChrome(true);
          }}
        />
        {page ? <Button small kind="ghost" title="Start from the first slide" onPress={() => setPage(0)} /> : null}
      </Card>
      <Modal visible={show} animationType="fade" supportedOrientations={["portrait", "landscape"]} onRequestClose={() => setShow(false)}>
        <StatusBar hidden />
        <View style={{ flex: 1, backgroundColor: "#000", alignItems: "center", justifyContent: "center" }}>
          <Slide uri={pdf.file.uri} index={page} rotate={rotate} w={width} h={height} />
          <View style={{ position: "absolute", inset: 0, flexDirection: "row" }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Previous slide" style={{ flex: 1 }} onPress={() => go(-1)} />
            <Pressable accessibilityRole="button" accessibilityLabel={chrome ? "Hide controls" : "Show controls"} style={{ flex: 1 }} onPress={() => setChrome((x) => !x)} />
            <Pressable accessibilityRole="button" accessibilityLabel="Next slide" style={{ flex: 1 }} onPress={() => go(1)} />
          </View>
          {chrome ? (
            <SafeAreaView style={{ position: "absolute", left: 0, right: 0, bottom: 0 }} edges={["bottom"]}>
              <Row style={{ justifyContent: "center", gap: 12, padding: 10, backgroundColor: "rgba(0,0,0,0.6)" }}>
                <IconButton icon={X} color="#fff" label="End slideshow" onPress={() => setShow(false)} />
                <IconButton icon={ChevronLeft} color="#fff" label="Previous slide" onPress={() => go(-1)} />
                <T color="#fff" variant="bodyBold">{`${page + 1} / ${count}`}</T>
                <IconButton icon={ChevronRight} color="#fff" label="Next slide" onPress={() => go(1)} />
                {auto ? <IconButton icon={playing ? Pause : Play} color="#fff" label={playing ? "Pause" : "Play"} onPress={() => setPlaying((x) => !x)} /> : null}
                <IconButton icon={RotateCw} color="#fff" label={rotate ? "Show upright" : "Turn sideways"} onPress={() => setRotate((x) => !x)} />
              </Row>
            </SafeAreaView>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}
