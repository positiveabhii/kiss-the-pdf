import { File } from "expo-file-system";
import { useState } from "react";
import { outputName } from "@web/features/tools/core/pdf-io";
import { tryParsePages } from "@web/features/tools/organization/ops/ranges";
import { writeResult } from "@/lib/files";
import { canRenderPdf, pdfInfo, renderPdfPage } from "@/lib/pdf-render";
import { Card, Field, Notice, Segmented, T, TextField } from "@/ui/primitives";
import { SimplePdfTool } from "../shared/pdf-input";

/** PDF → images, rendered on the device by the platform PDF engine (PDFKit / PdfRenderer). */
function PdfToImages({ format }: { format: "jpeg" | "png" }) {
  const [dpi, setDpi] = useState<96 | 150 | 200 | 300>(150);
  const [range, setRange] = useState("");
  const ext = format === "png" ? "png" : "jpg";
  if (!canRenderPdf) return <Notice tone="warning">Turning pages into images needs the full KissThePDF app build. It isn't available in Expo Go.</Notice>;
  return (
    <SimplePdfTool
      runLabel={`Convert to ${ext.toUpperCase()}`}
      validate={(pdf) => (range.trim() && tryParsePages(range, pdf.pageCount).error) || null}
      options={(pdf) => (
        <Card>
          <Segmented label="Resolution" value={dpi} onChange={setDpi} options={[{ value: 96, label: "96 DPI" }, { value: 150, label: "150" }, { value: 200, label: "200" }, { value: 300, label: "300" }]} />
          <T variant="small">150 DPI is right for screens and sharing; 300 DPI for printing. Higher means bigger files.</T>
          <Field label="Pages" hint={`Blank = all ${pdf.pageCount} pages.`}>
            <TextField value={range} onChangeText={setRange} placeholder="e.g. 1-3" keyboardType="numbers-and-punctuation" />
          </Field>
        </Card>
      )}
      run={async (pdf) => {
        const pages = range.trim() ? tryParsePages(range, pdf.pageCount).pages : Array.from({ length: pdf.pageCount }, (_, i) => i + 1);
        const info = await pdfInfo(pdf.file.uri);
        const files = [];
        for (const p of pages) {
          const size = info.pages[p - 1];
          const width = Math.round(((size?.width ?? 612) / 72) * dpi);
          const r = await renderPdfPage(pdf.file.uri, p - 1, { width, format, quality: 0.9 });
          const bytes = await new File(r.uri).bytes();
          new File(r.uri).delete();
          files.push(writeResult(outputName(pdf.file.name, `page-${p}`, ext), bytes, format === "png" ? "image/png" : "image/jpeg"));
        }
        if (files.length === 1) return { kind: "file", file: files[0], summary: `Page ${pages[0]} at ${dpi} DPI.` };
        return { kind: "files", files, zipName: outputName(pdf.file.name, "images", "zip"), summary: `${files.length} images at ${dpi} DPI.` };
      }}
    />
  );
}

export const PdfToJpg = () => <PdfToImages format="jpeg" />;
export const PdfToPng = () => <PdfToImages format="png" />;
