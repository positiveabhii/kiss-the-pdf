import { File } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { Image } from "expo-image";
import JSZip from "jszip";
import { useState } from "react";
import { Platform, View } from "react-native";
import { ArrowDown, ArrowUp, FolderOpen, X } from "lucide-react-native";
import { PDFDocument } from "@cantoo/pdf-lib";
import { MM_TO_PT, outputName, UserFacingError } from "@web/features/tools/core/pdf-io";
import { buildAlbumPdf, buildContactSheetPdf } from "@web/features/tools/convert/ops/album";
import { extractImages, nameExtracted } from "@web/features/tools/convert/ops/extract-images";
import { addImagePage, createImageDoc, saveImageDoc, type PreparedImage } from "@web/features/tools/convert/ops/images-pdf";
import type { PageSizeChoice } from "@web/features/tools/convert/ops/layout";
import { detectFormat, FORMAT_LABEL } from "@web/features/tools/convert/ops/sniff";
import { ALBUM_TEMPLATES } from "@web/features/tools/convert/templates/album-templates";
import { CONTACT_TEMPLATES } from "@web/features/tools/convert/templates/contact-templates";
import { tryParsePages } from "@web/features/tools/organization/ops/ranges";
import { baseName, errorMessage, formatBytes, pickDocuments, readBytes, readText, writeResult, type PickedFile, type SavedFile } from "@/lib/files";
import { encodeImage, prepareForPdf } from "@/lib/images";
import { extractDocumentText, joinPages, loadForText } from "@/lib/pdf-text";
import { canRenderPdf, pdfInfo, renderPdfPage } from "@/lib/pdf-render";
import { svgsToPdf } from "@/lib/svg-pdf";
import { Button, Card, Field, IconButton, Notice, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { pdfResult, ResultPanel, type ToolOutput } from "../shared/output";
import { SimplePdfTool } from "../shared/pdf-input";
import { ImageSourceButtons, useImageInput } from "../image/ImageTools";

const NEEDS_BUILD = "Turning pages into images needs the full KissThePDF app build. It isn't available in Expo Go.";
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

/* ------------------------------------------------- file list helper */

function useFileList(types: string[]) {
  const [files, setFiles] = useState<PickedFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const add = async () => {
    setError(null);
    try {
      const picked = await pickDocuments({ types, multiple: true });
      setFiles((x) => [...x, ...picked]);
    } catch (e) {
      setError(errorMessage(e));
    }
  };
  const move = (i: number, d: number) =>
    setFiles((x) => {
      const j = i + d;
      if (j < 0 || j >= x.length) return x;
      const n = [...x];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  return { files, setFiles, error, add, move };
}

function FileRows({ list, preview }: { list: ReturnType<typeof useFileList>; preview?: boolean }) {
  return (
    <>
      {list.files.map((f, i) => (
        <Card key={`${f.uri}-${i}`} style={{ padding: 10 }}>
          <Row>
            {preview ? <Image source={{ uri: f.uri }} style={{ width: 48, height: 60, borderRadius: 6, backgroundColor: "#eee" }} contentFit="cover" accessibilityIgnoresInvertColors /> : null}
            <View style={{ flex: 1 }}>
              <T variant="bodyBold">Page {i + 1}</T>
              <T variant="small" numberOfLines={1}>
                {f.name}
                {f.size ? ` · ${formatBytes(f.size)}` : ""}
              </T>
            </View>
            <IconButton icon={ArrowUp} label={`Move ${f.name} up`} onPress={() => list.move(i, -1)} />
            <IconButton icon={ArrowDown} label={`Move ${f.name} down`} onPress={() => list.move(i, 1)} />
            <IconButton icon={X} label={`Remove ${f.name}`} onPress={() => list.setFiles((x) => x.filter((_, k) => k !== i))} />
          </Row>
        </Card>
      ))}
    </>
  );
}

/** Runs a job with busy/error/result state, for tools that don't fit SimplePdfTool. */
function useJob() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [out, setOut] = useState<ToolOutput | null>(null);
  const run = async (job: () => Promise<ToolOutput>) => {
    setBusy(true);
    setErr(null);
    try {
      await new Promise((r) => setTimeout(r, 30));
      setOut(await job());
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return { busy, err, out, setOut, run };
}

/* ------------------------------------------------ GIF / BMP / TIFF */

const MIME: Record<"gif" | "bmp" | "tiff", string[]> = {
  gif: ["image/gif"],
  bmp: ["image/bmp", "image/x-ms-bmp", "image/x-bmp"],
  tiff: ["image/tiff", "image/tif"],
};

function RasterToPdf({ format }: { format: "gif" | "bmp" | "tiff" }) {
  const list = useFileList(MIME[format]);
  const job = useJob();
  const [pageSize, setPageSize] = useState<PageSizeChoice>("fit");
  const [margin, setMargin] = useState<0 | 18 | 36>(0);
  const [encoding, setEncoding] = useState<"png" | "jpeg">(format === "tiff" ? "jpeg" : "png");
  const label = FORMAT_LABEL[format];
  const androidTiff = format === "tiff" && Platform.OS === "android";

  if (job.out) return <ResultPanel output={job.out} onReset={() => { job.setOut(null); list.setFiles([]); }} />;
  if (androidTiff) {
    return (
      <Notice tone="warning" title="TIFF isn't readable on Android">
        Android has no built-in TIFF decoder, so this tool can't open TIFF files on this phone. It works in the app on iPhone, and on the website (kissthepdf.space) in any browser. Converting the TIFF to PNG or JPG first also works with Images to PDF.
      </Notice>
    );
  }
  return (
    <View style={{ gap: 16 }}>
      <T variant="small">
        Each {label} becomes one PDF page, decoded on this phone.
        {format === "gif" ? " Animated GIFs use their first frame." : ""}
        {format === "tiff" ? " Multi-page TIFFs use their first page." : ""}
      </T>
      <FileRows list={list} preview={format !== "tiff"} />
      <Button icon={FolderOpen} title={list.files.length ? `Add more ${label} files` : `Choose ${label} files`} onPress={list.add} />
      {list.error ? <Notice tone="error">{list.error}</Notice> : null}
      {list.files.length ? (
        <Card>
          <Segmented label="Page size" value={pageSize} onChange={setPageSize} options={[{ value: "fit", label: "Same as image" }, { value: "A4", label: "A4" }, { value: "Letter", label: "Letter" }]} />
          <Segmented label="Margin" value={margin} onChange={setMargin} options={[{ value: 0, label: "None" }, { value: 18, label: "Small" }, { value: 36, label: "Large" }]} />
          <Segmented label="Store images as" value={encoding} onChange={setEncoding} options={[{ value: "png", label: "Lossless (PNG)" }, { value: "jpeg", label: "Smaller (JPEG)" }]} />
          {encoding === "jpeg" && format === "gif" ? <T variant="small">JPEG has no transparency: see-through parts become white.</T> : null}
        </Card>
      ) : null}
      {job.err ? <Notice tone="error">{job.err}</Notice> : null}
      {list.files.length ? (
        <Button
          title={`Make PDF (${plural(list.files.length, "page")})`}
          busy={job.busy}
          onPress={() =>
            job.run(async () => {
              const doc = await createImageDoc();
              for (const f of list.files) {
                const head = (await readBytes(f.uri)).subarray(0, 16);
                const found = detectFormat(head);
                if (found !== format) throw new UserFacingError(`${f.name} isn't a ${label} file${found ? ` (it's ${FORMAT_LABEL[found]})` : ""}.`);
                let img: PreparedImage;
                try {
                  const enc = await encodeImage(f.uri, { maxSide: 4000, format: encoding, quality: 0.9 });
                  img = { bytes: await new File(enc.uri).bytes(), kind: encoding === "png" ? "png" : "jpg", width: enc.width, height: enc.height, hasAlpha: encoding === "png" };
                } catch {
                  throw new UserFacingError(`${f.name} couldn't be decoded on this phone. It may be damaged or use a ${label} variant the system can't read.`);
                }
                await addImagePage(doc, img, { pageSize, orientation: "auto", marginPt: margin, fit: "fit", background: null });
              }
              const data = await saveImageDoc(doc);
              const name = list.files.length === 1 ? `${baseName(list.files[0].name)}.pdf` : `${format}-images.pdf`;
              return pdfResult(name, data, `${plural(list.files.length, "page")}.`);
            })
          }
        />
      ) : null}
    </View>
  );
}
export const GifToPdf = () => <RasterToPdf format="gif" />;
export const BmpToPdf = () => <RasterToPdf format="bmp" />;
export const TiffToPdf = () => <RasterToPdf format="tiff" />;

export function SvgToPdf() {
  const list = useFileList(["image/svg+xml", "public.svg-image"]);
  const job = useJob();
  if (job.out) return <ResultPanel output={job.out} onReset={() => { job.setOut(null); list.setFiles([]); }} />;
  return (
    <View style={{ gap: 16 }}>
      <T variant="small">Each SVG becomes one page at its own size, drawn as vectors (sharp at any zoom). Very advanced SVG features (filters, masks, CSS) may not be drawn; the website rasterises those instead.</T>
      <FileRows list={list} />
      <Button icon={FolderOpen} title={list.files.length ? "Add more SVG files" : "Choose SVG files"} onPress={list.add} />
      {list.error ? <Notice tone="error">{list.error}</Notice> : null}
      {job.err ? <Notice tone="error">{job.err}</Notice> : null}
      {list.files.length ? (
        <Button
          title={`Make PDF (${plural(list.files.length, "page")})`}
          busy={job.busy}
          onPress={() =>
            job.run(async () => {
              const files = [];
              for (const f of list.files) files.push({ name: f.name, text: await readText(f.uri) });
              const r = await svgsToPdf(files);
              return pdfResult(list.files.length === 1 ? `${baseName(list.files[0].name)}.pdf` : "svg-images.pdf", r.bytes, `${plural(files.length, "page")}, vector.`, r.fallbackSizes.length ? `No size was set in ${r.fallbackSizes.join(", ")}, so 800 × 600 px was used.` : undefined);
            })
          }
        />
      ) : null}
    </View>
  );
}

/* ------------------------------------------------- PDF → WebP / ZIP */

async function renderPages(uri: string, pages: number[], dpi: number, format: "jpeg" | "png", onPage: (page: number, file: { uri: string; width: number; height: number }) => Promise<void>) {
  const info = await pdfInfo(uri);
  for (const p of pages) {
    const size = info.pages[p - 1];
    const width = Math.round(((size?.width ?? 612) / 72) * dpi);
    const r = await renderPdfPage(uri, p - 1, { width, format, quality: 0.9 });
    try {
      await onPage(p, r);
    } finally {
      try {
        new File(r.uri).delete();
      } catch {
        // cache
      }
    }
  }
}

function useDpiRange() {
  const [dpi, setDpi] = useState<96 | 150 | 200 | 300>(150);
  const [range, setRange] = useState("");
  const pages = (n: number) => (range.trim() ? tryParsePages(range, n).pages : Array.from({ length: n }, (_, i) => i + 1));
  const error = (n: number) => (range.trim() && tryParsePages(range, n).error) || null;
  const fields = (n: number) => (
    <>
      <Segmented label="Resolution" value={dpi} onChange={setDpi} options={[{ value: 96, label: "96 DPI" }, { value: 150, label: "150" }, { value: 200, label: "200" }, { value: 300, label: "300" }]} />
      <Field label="Pages" hint={`Blank = all ${n} pages.`}>
        <TextField value={range} onChangeText={setRange} placeholder="e.g. 1-3" keyboardType="numbers-and-punctuation" accessibilityLabel="Pages" />
      </Field>
    </>
  );
  return { dpi, pages, error, fields };
}

export function PdfToWebp() {
  const o = useDpiRange();
  const [quality, setQuality] = useState<0.6 | 0.8 | 0.95>(0.8);
  if (!canRenderPdf) return <Notice tone="warning">{NEEDS_BUILD}</Notice>;
  return (
    <SimplePdfTool
      runLabel="Convert to WebP"
      validate={(pdf) => o.error(pdf.pageCount)}
      options={(pdf) => (
        <Card>
          {o.fields(pdf.pageCount)}
          <Segmented label="Quality" value={quality} onChange={setQuality} options={[{ value: 0.6, label: "Smaller" }, { value: 0.8, label: "Balanced" }, { value: 0.95, label: "Best" }]} />
          <T variant="small">WebP files are smaller than JPG at the same quality and open in browsers and most apps.</T>
        </Card>
      )}
      run={async (pdf) => {
        const files: SavedFile[] = [];
        await renderPages(pdf.file.uri, o.pages(pdf.pageCount), o.dpi, "png", async (p, r) => {
          const ref = await ImageManipulator.manipulate(r.uri).renderAsync();
          try {
            const saved = await ref.saveAsync({ format: SaveFormat.WEBP, compress: quality });
            files.push(writeResult(outputName(pdf.file.name, `page-${p}`, "webp"), await new File(saved.uri).bytes(), "image/webp"));
          } finally {
            ref.release();
          }
        });
        if (files.length === 1) return { kind: "file", file: files[0], summary: `One WebP image at ${o.dpi} DPI.` };
        return { kind: "files", files, zipName: outputName(pdf.file.name, "webp", "zip"), summary: `${files.length} WebP images at ${o.dpi} DPI.` };
      }}
    />
  );
}

export function PdfToImagesZip() {
  const o = useDpiRange();
  const [format, setFormat] = useState<"jpeg" | "png">("jpeg");
  if (!canRenderPdf) return <Notice tone="warning">{NEEDS_BUILD}</Notice>;
  return (
    <SimplePdfTool
      runLabel="Make ZIP of images"
      validate={(pdf) => o.error(pdf.pageCount)}
      options={(pdf) => (
        <Card>
          <Segmented label="Image type" value={format} onChange={setFormat} options={[{ value: "jpeg", label: "JPG (smaller)" }, { value: "png", label: "PNG (lossless)" }]} />
          {o.fields(pdf.pageCount)}
        </Card>
      )}
      run={async (pdf) => {
        const zip = new JSZip();
        const ext = format === "png" ? "png" : "jpg";
        const pages = o.pages(pdf.pageCount);
        const pad = String(pdf.pageCount).length;
        await renderPages(pdf.file.uri, pages, o.dpi, format, async (p, r) => {
          zip.file(`page-${String(p).padStart(pad, "0")}.${ext}`, await new File(r.uri).bytes());
        });
        const data = await zip.generateAsync({ type: "uint8array" });
        const file = writeResult(outputName(pdf.file.name, "images", "zip"), data, "application/zip");
        return { kind: "file", file, summary: `${plural(pages.length, `${ext.toUpperCase()} image`)} at ${o.dpi} DPI in one ZIP (${formatBytes(data.length)}).` };
      }}
    />
  );
}

/* ----------------------------------------------- extract images */

export function ExtractImagesFromPdf() {
  const [minSize, setMinSize] = useState<0 | 32 | 100>(32);
  return (
    <SimplePdfTool
      runLabel="Extract images"
      options={() => (
        <Card>
          <T variant="small">Gets the pictures stored in the PDF without re-rendering pages: JPEG photos come out byte-for-byte; other images are saved as PNG (with transparency).</T>
          <Segmented label="Skip images smaller than" value={minSize} onChange={setMinSize} options={[{ value: 0, label: "Keep all" }, { value: 32, label: "32 px" }, { value: 100, label: "100 px" }]} />
        </Card>
      )}
      run={async (pdf) => {
        const doc = await PDFDocument.load(pdf.bytes, { updateMetadata: false });
        const r = await extractImages(doc, { minSize });
        const named = nameExtracted(r.images);
        if (!named.length) {
          throw new UserFacingError(
            r.found === 0
              ? "This PDF has no embedded images. Its pictures may be drawn as vectors; PDF to JPG saves whole pages instead."
              : r.pending.length
                ? `This PDF's ${plural(r.pending.length, "image")} use formats this phone can't decode (such as JBIG2, CCITT fax or JPEG 2000). The website's Extract Images can read them, or use PDF to JPG for whole pages.`
                : `All ${plural(r.found, "image")} are smaller than ${minSize} px. Choose "Keep all" to get them.`
          );
        }
        const files = named.map((im) => writeResult(outputName(pdf.file.name, im.fileName.replace(/\.[^.]+$/, ""), im.ext), im.data, im.ext === "png" ? "image/png" : im.ext === "jpg" ? "image/jpeg" : "image/jp2"));
        const notes = [
          r.duplicates ? `${plural(r.duplicates, "repeated copy")} merged` : "",
          r.skippedTiny ? `${plural(r.skippedTiny, "tiny image")} skipped` : "",
        ].filter(Boolean);
        const summary = `${plural(files.length, "image")} extracted${notes.length ? ` (${notes.join(", ")})` : ""}.`;
        const warning = r.pending.length ? `${plural(r.pending.length, "image")} use formats this phone can't decode (JBIG2, CCITT fax, JPEG 2000…) and weren't saved. The website's Extract Images can get them.` : undefined;
        if (files.length === 1) return { kind: "file", file: files[0], summary, warning };
        return { kind: "files", files, zipName: outputName(pdf.file.name, "images", "zip"), summary, warning };
      }}
    />
  );
}

/* ----------------------------------------- photo album / contact sheet */

function PhotoList({ input }: { input: ReturnType<typeof useImageInput> }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {input.files.map((f, i) => (
        <View key={`${f.uri}-${i}`} style={{ alignItems: "center", gap: 2 }}>
          <Image source={{ uri: f.uri }} style={{ width: 64, height: 64, borderRadius: 6, backgroundColor: "#eee" }} contentFit="cover" accessibilityIgnoresInvertColors />
          <IconButton icon={X} size={16} label={`Remove photo ${i + 1}`} onPress={() => input.setFiles((x) => x.filter((_, k) => k !== i))} />
        </View>
      ))}
    </View>
  );
}

const photoSource = (files: PickedFile[], maxSide: number) => async (i: number) => prepareForPdf(files[i].uri, files[i].mimeType === "image/png" ? "image/png" : "image/jpeg", maxSide);

export function PhotoAlbumPdf() {
  const input = useImageInput(true);
  const job = useJob();
  const [templateId, setTemplateId] = useState(ALBUM_TEMPLATES[0].id);
  const [captions, setCaptions] = useState(true);
  const [coverTitle, setCoverTitle] = useState("");
  const t = ALBUM_TEMPLATES.find((x) => x.id === templateId) ?? ALBUM_TEMPLATES[0];
  if (job.out) return <ResultPanel output={job.out} onReset={() => { job.setOut(null); input.setFiles([]); }} />;
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Style">
          <Select title="Album style" value={templateId} onChange={setTemplateId} options={ALBUM_TEMPLATES.map((x) => ({ value: x.id, label: `${x.name}${x.group ? ` · ${x.group}` : ""}` }))} />
        </Field>
        {t.description ? <T variant="small">{t.description}</T> : null}
        <T variant="small">{`${t.settings.perPage} photo${t.settings.perPage === 1 ? "" : "s"} a page, ${t.settings.pageSize} ${t.settings.orientation}.`}</T>
        {t.settings.captions ? <Toggle label="Captions from file names" checked={captions} onChange={setCaptions} /> : null}
        {t.style.cover ? (
          <Field label="Title page text">
            <TextField value={coverTitle} onChangeText={setCoverTitle} placeholder={t.coverHint ?? "My album"} />
          </Field>
        ) : null}
      </Card>
      <PhotoList input={input} />
      <ImageSourceButtons input={input} label={input.files.length ? "Add photos" : "Choose photos"} />
      {job.err ? <Notice tone="error">{job.err}</Notice> : null}
      {input.files.length ? (
        <Button
          title={`Make album (${plural(input.files.length, "photo")})`}
          busy={job.busy}
          onPress={() =>
            job.run(async () => {
              const files = input.files;
              const r = await buildAlbumPdf({
                count: files.length,
                getImage: photoSource(files, 2000),
                title: coverTitle || "Photo album",
                pageSize: t.settings.pageSize,
                orientation: t.settings.orientation,
                perPage: t.settings.perPage,
                marginPt: t.settings.marginMm * MM_TO_PT,
                gapPt: t.settings.gapMm * MM_TO_PT,
                background: t.settings.background,
                fit: t.settings.fit,
                captions: t.settings.captions && captions ? files.map((f) => baseName(f.name)) : null,
                style: t.style,
                coverTitle: coverTitle || t.coverHint,
              });
              return pdfResult(`photo-album-${new Date().toISOString().slice(0, 10)}.pdf`, r.bytes, `${plural(files.length, "photo")} on ${plural(r.pageCount, "page")}.`);
            })
          }
        />
      ) : null}
    </View>
  );
}

export function ContactSheetPdf() {
  const input = useImageInput(true);
  const job = useJob();
  const [templateId, setTemplateId] = useState(CONTACT_TEMPLATES[0].id);
  const [title, setTitle] = useState("");
  const t = CONTACT_TEMPLATES.find((x) => x.id === templateId) ?? CONTACT_TEMPLATES[0];
  if (job.out) return <ResultPanel output={job.out} onReset={() => { job.setOut(null); input.setFiles([]); }} />;
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Layout">
          <Select title="Contact sheet layout" value={templateId} onChange={setTemplateId} options={CONTACT_TEMPLATES.map((x) => ({ value: x.id, label: `${x.name}${x.group ? ` · ${x.group}` : ""}` }))} />
        </Field>
        {t.description ? <T variant="small">{t.description}</T> : null}
        <Field label="Title">
          <TextField value={title} onChangeText={setTitle} placeholder={t.titleHint ?? "Contact sheet"} />
        </Field>
      </Card>
      <PhotoList input={input} />
      <ImageSourceButtons input={input} label={input.files.length ? "Add photos" : "Choose photos"} />
      {job.err ? <Notice tone="error">{job.err}</Notice> : null}
      {input.files.length ? (
        <Button
          title={`Make contact sheet (${plural(input.files.length, "photo")})`}
          busy={job.busy}
          onPress={() =>
            job.run(async () => {
              const files = input.files;
              const s = t.settings;
              const pad = String(files.length).length < 3 ? 3 : String(files.length).length;
              const labels =
                s.labelMode === "none"
                  ? null
                  : files.map((f, i) => {
                      const no = String(i + 1).padStart(pad, "0");
                      return s.labelMode === "filename" ? f.name : s.labelMode === "number" ? no : `${no} · ${f.name}`;
                    });
              const r = await buildContactSheetPdf({ count: files.length, getImage: photoSource(files, 900), ...s, labels, title: title || t.titleHint || "" });
              return pdfResult(`contact-sheet-${new Date().toISOString().slice(0, 10)}.pdf`, r.bytes, `${plural(files.length, "photo")} on ${plural(r.pageCount, "page")}.`);
            })
          }
        />
      ) : null}
    </View>
  );
}

/* ---------------------------------------------------- PDF → TXT */

export function PdfToTxt() {
  const [layout, setLayout] = useState(false);
  const [separators, setSeparators] = useState(true);
  const [range, setRange] = useState("");
  return (
    <SimplePdfTool
      runLabel="Extract text"
      validate={(pdf) => (range.trim() && tryParsePages(range, pdf.pageCount).error) || null}
      options={(pdf) => (
        <Card>
          <Toggle label="Keep the page layout" hint="Pads with spaces so columns and tables line up (best viewed in a monospaced font)." checked={layout} onChange={setLayout} />
          <Toggle label="Mark where each page starts" checked={separators} onChange={setSeparators} />
          <Field label="Pages" hint={`Blank = all ${pdf.pageCount} pages.`}>
            <TextField value={range} onChangeText={setRange} placeholder="e.g. 1-3" keyboardType="numbers-and-punctuation" accessibilityLabel="Pages" />
          </Field>
          <T variant="small">Reads the text stored in the PDF. Scanned pages are pictures and have no text: use OCR for those.</T>
        </Card>
      )}
      run={async (pdf) => {
        const pages = range.trim() ? tryParsePages(range, pdf.pageCount).pages : Array.from({ length: pdf.pageCount }, (_, i) => i + 1);
        const doc = await loadForText(pdf.bytes);
        const r = await extractDocumentText(doc, { keepLayout: layout, pages });
        if (r.emptyPages.length === pages.length) {
          throw new UserFacingError(
            r.unmappedPages.length
              ? "This PDF's fonts carry no information about which letters they draw, so its text can't be read out. OCR can read the pages as pictures instead."
              : "No text was found: the pages are probably scanned images. Use OCR to read them."
          );
        }
        const text = joinPages(r, pages, separators);
        const file = writeResult(`${baseName(pdf.file.name)}.txt`, text, "text/plain");
        const words = text.split(/\s+/).filter(Boolean).length;
        const warn = [
          r.emptyPages.length ? `No text on page${r.emptyPages.length === 1 ? "" : "s"} ${r.emptyPages.join(", ")} (scans or pictures; OCR can read those).` : "",
          r.unmappedPages.length ? `Some characters on page${r.unmappedPages.length === 1 ? "" : "s"} ${r.unmappedPages.join(", ")} couldn't be decoded and were left out.` : "",
          r.failedPages.length ? `Page${r.failedPages.length === 1 ? "" : "s"} ${r.failedPages.join(", ")} couldn't be read completely.` : "",
        ].filter(Boolean);
        return { kind: "file", file, summary: `${words.toLocaleString()} words from ${plural(pages.length, "page")}.`, warning: warn.length ? warn.join(" ") : undefined };
      }}
    />
  );
}

