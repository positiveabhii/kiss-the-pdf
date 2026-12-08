import { File, Paths } from "expo-file-system";
import { useState } from "react";
import { outputName } from "@web/features/tools/core/pdf-io";
import { formatBytes } from "@/lib/files";
import { encodeImage } from "@/lib/images";
import { compressPdf, LEVELS, verdict, type CompressLevel, type CompressReport, type Recompress } from "@/lib/pdf-compress";
import { kbToBytes } from "@/lib/target-size";
import { Card, Field, NumberField, Segmented, T, Toggle } from "@/ui/primitives";
import { pdfResult } from "../shared/output";
import { SimplePdfTool } from "../shared/pdf-input";

/** Re-encode one JPEG with the platform's image codec (expo-image-manipulator), via a temp file. */
const recompress: Recompress = async (jpeg, { maxSide, quality }) => {
  const tmp = new File(Paths.cache, `pdfimg-${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`);
  tmp.writeSync(jpeg);
  try {
    const r = await encodeImage(tmp.uri, { maxSide, format: "jpeg", quality });
    const out = new File(r.uri);
    const bytes = await out.bytes();
    out.delete();
    return { bytes, width: r.width, height: r.height };
  } finally {
    if (tmp.exists) tmp.delete();
  }
};

const ORDER: CompressLevel[] = ["light", "balanced", "strong", "smallest"];

export function CompressPdf({ initialTargetKb }: { initialTargetKb?: number } = {}) {
  const [level, setLevel] = useState<CompressLevel>("balanced");
  const [useTarget, setUseTarget] = useState(initialTargetKb !== undefined);
  const [targetKb, setTargetKb] = useState(initialTargetKb ?? 300);
  const [progress, setProgress] = useState("");

  return (
    <SimplePdfTool
      runLabel={useTarget ? `Compress to under ${targetKb} KB` : "Compress PDF"}
      validate={(pdf) => (useTarget && !(targetKb > 0) ? "Enter a size in KB." : useTarget && pdf.bytes.length <= kbToBytes(targetKb) ? `This PDF is already ${formatBytes(pdf.bytes.length)}, under ${targetKb} KB. You can upload it as it is.` : null)}
      options={() => (
        <Card>
          <Toggle label="Aim for a file size" hint="For upload forms with a limit, e.g. 300 KB." checked={useTarget} onChange={setUseTarget} />
          {useTarget ? (
            <Field label="Maximum size" hint="1 KB = 1024 bytes.">
              <NumberField value={targetKb} suffix="KB" onChange={setTargetKb} />
            </Field>
          ) : (
            <Segmented label="Strength" value={level} onChange={setLevel} options={ORDER.map((l) => ({ value: l, label: LEVELS[l].label }))} />
          )}
          <T variant="small">Shrinks the photos and scans inside the PDF (JPEG images). Text stays sharp. PDFs that are mostly text are usually already small and may not shrink.</T>
          {progress ? <T variant="small">{progress}</T> : null}
        </Card>
      )}
      run={async (pdf) => {
        const tick = (d: number, n: number) => setProgress(n ? `Image ${d} of ${n}…` : "");
        try {
          if (!useTarget) {
            const r = await compressPdf(pdf.bytes, level, recompress, tick);
            const v = verdict(r);
            return pdfResult(outputName(pdf.file.name, "compressed"), r.data, `${formatBytes(r.before)} → ${formatBytes(r.after)}. ${v.summary}`, v.warning);
          }
          const limit = kbToBytes(targetKb);
          let best: CompressReport | null = null;
          for (const l of ORDER) {
            const r = await compressPdf(pdf.bytes, l, recompress, tick);
            if (!best || r.after < best.after) best = r;
            if (r.after <= limit) break;
          }
          const r = best!;
          const v = verdict(r); // throws if nothing could shrink
          if (r.after > limit) {
            return pdfResult(
              outputName(pdf.file.name, "compressed"),
              r.data,
              `${formatBytes(r.before)} → ${formatBytes(r.after)}. ${v.summary}`,
              `This is the smallest the app can make it, and it's still over ${targetKb} KB. It won't pass a ${targetKb} KB limit. Try removing pages you don't need (Delete Pages), or scan the pages again at a lower resolution.`
            );
          }
          return pdfResult(outputName(pdf.file.name, `${Math.ceil(r.after / 1024)}kb`), r.data, `${formatBytes(r.after)} (${r.after.toLocaleString()} bytes), under ${targetKb} KB. ${v.summary}`, v.warning);
        } finally {
          setProgress("");
        }
      }}
    />
  );
}
