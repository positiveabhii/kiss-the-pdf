import * as Clipboard from "expo-clipboard";
import { File } from "expo-file-system";
import { useState } from "react";
import { View } from "react-native";
import { Copy } from "lucide-react-native";
import { tryParsePages } from "@web/features/tools/organization/ops/ranges";
import { baseName, errorMessage, writeResult } from "@/lib/files";
import { OCR_ENGINE, ocrAvailable, recognizeText } from "@/lib/ocr";
import { canRenderPdf, pdfInfo, renderPdfPage } from "@/lib/pdf-render";
import { Button, Card, Field, Notice, Segmented, T, TextField } from "@/ui/primitives";
import { ResultPanel, type ToolOutput } from "../shared/output";
import { SimplePdfTool } from "../shared/pdf-input";
import { ImageSourceButtons, useImageInput } from "../image/ImageTools";

const LIMITS =
  "Reads printed text in English and other Latin-alphabet languages (French, Spanish, German…). Hindi in Devanagari and other scripts aren't recognised yet. Handwriting is hit and miss. The result is a text file: the PDF itself isn't made searchable.";

function TextResult({ out, text, onReset }: { out: ToolOutput; text: string; onReset: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <View style={{ gap: 12 }}>
      <ResultPanel output={out} onReset={onReset} />
      <Button kind="secondary" icon={Copy} title={copied ? "Copied" : "Copy all text"} onPress={async () => { await Clipboard.setStringAsync(text); setCopied(true); }} />
      <Card>
        <T variant="label">Preview</T>
        <T selectable variant="mono">{text.length > 4000 ? `${text.slice(0, 4000)}…` : text}</T>
      </Card>
    </View>
  );
}

/** OCR: scanned PDF pages or photos → plain text, on the device. */
export function OcrPdf() {
  const [source, setSource] = useState<"pdf" | "photos">("pdf");
  const [range, setRange] = useState("");
  const [progress, setProgress] = useState("");
  const [last, setLast] = useState("");
  const input = useImageInput(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [out, setOut] = useState<ToolOutput | null>(null);

  if (!ocrAvailable()) return <Notice tone="warning">Text recognition (OCR) needs the full KissThePDF app build. It isn't available in Expo Go or in app builds made before OCR was added.</Notice>;

  const intro = (
    <Card>
      <T variant="small">{`Recognises text with ${OCR_ENGINE}, on this phone. Nothing is uploaded.`}</T>
      <T variant="small">{LIMITS}</T>
      <Segmented label="Read text from" value={source} onChange={setSource} options={[{ value: "pdf", label: "Scanned PDF" }, { value: "photos", label: "Photos" }]} />
    </Card>
  );

  if (source === "photos") {
    if (out) return <TextResult out={out} text={last} onReset={() => { setOut(null); input.setFiles([]); }} />;
    return (
      <View style={{ gap: 16 }}>
        {intro}
        {input.files.length ? <T variant="bodyBold">{`${input.files.length} photo${input.files.length === 1 ? "" : "s"} chosen`}</T> : null}
        <ImageSourceButtons input={input} label={input.files.length ? "Add photos" : "Choose photos"} />
        {err ? <Notice tone="error">{err}</Notice> : null}
        {input.files.length ? (
          <Button
            title={progress ? `Reading… ${progress}` : "Recognise text"}
            busy={busy}
            onPress={async () => {
              setBusy(true);
              setErr(null);
              try {
                const parts: string[] = [];
                for (let i = 0; i < input.files.length; i++) {
                  setProgress(`${i + 1}/${input.files.length}`);
                  const t = await recognizeText(input.files[i].uri);
                  parts.push(input.files.length > 1 ? `----- ${input.files[i].name} -----\n${t}` : t);
                }
                const text = parts.join("\n\n").trim() + "\n";
                if (!text.trim()) throw new Error("No text was recognised in these photos.");
                setLast(text);
                const file = writeResult(input.files.length === 1 ? `${baseName(input.files[0].name)}-text.txt` : "ocr-text.txt", text, "text/plain");
                setOut({ kind: "file", file, summary: `Text from ${input.files.length} photo${input.files.length === 1 ? "" : "s"}. Check it: OCR makes mistakes.` });
              } catch (e) {
                setErr(errorMessage(e));
              } finally {
                setBusy(false);
                setProgress("");
              }
            }}
          />
        ) : null}
      </View>
    );
  }

  if (!canRenderPdf) return <View style={{ gap: 16 }}>{intro}<Notice tone="warning">Reading PDF pages needs the full app build.</Notice></View>;
  return (
    <View style={{ gap: 16 }}>
      {intro}
      <SimplePdfTool
        runLabel={progress ? `Reading page ${progress}` : "Recognise text"}
        onLoaded={() => setLast("")}
        validate={(pdf) => (range.trim() && tryParsePages(range, pdf.pageCount).error) || null}
        options={(pdf) => (
          <Card>
            <Field label="Pages" hint={`Blank = all ${pdf.pageCount} pages. About a second or two per page.`}>
              <TextField value={range} onChangeText={setRange} placeholder="e.g. 1-3" keyboardType="numbers-and-punctuation" accessibilityLabel="Pages" />
            </Field>
          </Card>
        )}
        run={async (pdf) => {
          try {
            const pages = range.trim() ? tryParsePages(range, pdf.pageCount).pages : Array.from({ length: pdf.pageCount }, (_, i) => i + 1);
            const info = await pdfInfo(pdf.file.uri);
            const parts: string[] = [];
            const empty: number[] = [];
            for (let k = 0; k < pages.length; k++) {
              const p = pages[k];
              setProgress(`${k + 1}/${pages.length}`);
              const size = info.pages[p - 1];
              // About 250 DPI, capped so big pages don't exhaust memory.
              const width = Math.min(3000, Math.round(((size?.width ?? 612) / 72) * 250));
              const img = await renderPdfPage(pdf.file.uri, p - 1, { width, quality: 0.92 });
              try {
                const t = await recognizeText(img.uri);
                if (!t.trim()) empty.push(p);
                parts.push(`----- Page ${p} -----\n${t}`);
              } finally {
                try {
                  new File(img.uri).delete();
                } catch {
                  // cache
                }
              }
            }
            if (empty.length === pages.length) throw new Error("No text was recognised on these pages.");
            const text = parts.join("\n\n") + "\n";
            setLast(text);
            const file = writeResult(`${baseName(pdf.file.name)}-ocr.txt`, text, "text/plain");
            return { kind: "file", file, summary: `Text from ${pages.length} page${pages.length === 1 ? "" : "s"}. Check it: OCR makes mistakes.`, warning: empty.length ? `No text recognised on page${empty.length === 1 ? "" : "s"} ${empty.join(", ")}.` : undefined };
          } finally {
            setProgress("");
          }
        }}
      />
      {last && source === "pdf" ? (
        <Button kind="secondary" icon={Copy} title="Copy the recognised text" onPress={() => Clipboard.setStringAsync(last)} />
      ) : null}
    </View>
  );
}
