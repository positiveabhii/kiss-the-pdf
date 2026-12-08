import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Camera, FolderOpen, Images } from "lucide-react-native";
import { baseName, errorMessage, formatBytes, pickImageFiles, pickImages, takePhoto, writeResult, type PickedFile } from "@/lib/files";
import { compressToTarget, encodeImage, imageSize } from "@/lib/images";
import { kbToBytes } from "@/lib/target-size";
import { peekInbox, takeInbox } from "@/lib/inbox";
import { File } from "expo-file-system";
import { Button, Card, Field, Notice, NumberField, Row, Segmented, Select, T, Toggle } from "@/ui/primitives";
import { ResultPanel, type ToolOutput } from "../shared/output";

/* --------------------------------------------------------- image input */

export function useImageInput(multiple: boolean) {
  // Photos shared into the app become the input; they're read here and taken from the inbox once mounted.
  const [files, setFiles] = useState<PickedFile[]>(() => {
    const shared = peekInbox().filter((f) => f.mimeType.startsWith("image/"));
    return multiple ? shared : shared.slice(0, 1);
  });
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    takeInbox(["image/"]);
  }, []);
  const add = (more: PickedFile[]) => setFiles((x) => (multiple ? [...x, ...more] : more.slice(0, 1)));
  const wrap = (fn: () => Promise<PickedFile[] | PickedFile | null>) => async () => {
    setError(null);
    try {
      const r = await fn();
      if (Array.isArray(r)) add(r);
      else if (r) add([r]);
    } catch (e) {
      setError(errorMessage(e));
    }
  };
  return {
    files,
    setFiles,
    error,
    fromPhotos: wrap(() => pickImages({ multiple })),
    fromFiles: wrap(() => pickImageFiles(multiple)),
    fromCamera: wrap(() => takePhoto()),
  };
}

export function ImageSourceButtons({ input, label }: { input: ReturnType<typeof useImageInput>; label: string }) {
  return (
    <View style={{ gap: 8 }}>
      <Button icon={Images} title={label} onPress={input.fromPhotos} />
      <Row>
        <Button style={{ flex: 1 }} kind="secondary" icon={FolderOpen} title="Files" onPress={input.fromFiles} />
        <Button style={{ flex: 1 }} kind="secondary" icon={Camera} title="Camera" onPress={input.fromCamera} />
      </Row>
      {input.error ? <Notice tone="error">{input.error}</Notice> : null}
    </View>
  );
}

function SourcePreview({ file, info }: { file: PickedFile; info?: string }) {
  return (
    <Card>
      <Row>
        <Image source={{ uri: file.uri }} style={{ width: 64, height: 64, borderRadius: 8 }} contentFit="cover" />
        <View style={{ flex: 1 }}>
          <T variant="bodyBold" numberOfLines={1}>
            {file.name}
          </T>
          <T variant="small">{[file.size ? formatBytes(file.size) : null, info].filter(Boolean).join(" · ")}</T>
        </View>
      </Row>
    </Card>
  );
}

function useDims(uri: string | undefined) {
  const [state, setState] = useState<{ uri: string; dims: { width: number; height: number } | null } | null>(null);
  useEffect(() => {
    let alive = true;
    if (uri)
      imageSize(uri)
        .then((dims) => alive && setState({ uri, dims }))
        .catch(() => alive && setState({ uri, dims: null }));
    return () => {
      alive = false;
    };
  }, [uri]);
  return state && state.uri === uri ? state.dims : null;
}

/* ------------------------------------------------------ compress to KB */

export function CompressImage({ initialMaxKb, initialMinKb }: { initialMaxKb?: number; initialMinKb?: number } = {}) {
  const input = useImageInput(false);
  const file = input.files[0];
  const dims = useDims(file?.uri);
  const [maxKb, setMaxKb] = useState(initialMaxKb ?? 100);
  const [minKb, setMinKb] = useState(initialMinKb ?? NaN);
  const [exact, setExact] = useState(false);
  const [w, setW] = useState(NaN);
  const [h, setH] = useState(NaN);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [out, setOut] = useState<ToolOutput | null>(null);

  if (out) return <ResultPanel output={out} onReset={() => { setOut(null); input.setFiles([]); }} />;
  if (!file) return <ImageSourceButtons input={input} label="Choose a photo" />;

  const already = file.size > 0 && file.size <= kbToBytes(maxKb) && !exact && /jpe?g/.test(file.mimeType);
  return (
    <View style={{ gap: 16 }}>
      <SourcePreview file={file} info={dims ? `${dims.width}×${dims.height} px` : undefined} />
      <Card>
        <Field label="Maximum size" hint="1 KB = 1024 bytes, as upload forms count it.">
          <NumberField value={maxKb} suffix="KB" onChange={setMaxKb} />
        </Field>
        <Field label="Minimum size (optional)" hint="Some forms also set a minimum, e.g. 20–50 KB.">
          <NumberField value={minKb} suffix="KB" placeholder="none" onChange={setMinKb} />
        </Field>
        <Toggle label="Exact pixel size" hint="For forms that ask for e.g. 200 × 230 px." checked={exact} onChange={setExact} />
        {exact ? (
          <Row>
            <View style={{ flex: 1 }}>
              <Field label="Width">
                <NumberField value={w} integer suffix="px" onChange={setW} />
              </Field>
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Height">
                <NumberField value={h} integer suffix="px" onChange={setH} />
              </Field>
            </View>
          </Row>
        ) : null}
      </Card>
      {already ? <Notice tone="success">This JPEG is already {formatBytes(file.size)}, under {maxKb} KB. You can upload it as it is.</Notice> : null}
      {err ? <Notice tone="error">{err}</Notice> : null}
      <Button
        title={`Compress to under ${Number.isFinite(maxKb) ? maxKb : "…"} KB`}
        busy={busy}
        disabled={!(maxKb > 1) || (exact && !(w > 0 && h > 0)) || (Number.isFinite(minKb) && minKb >= maxKb)}
        onPress={async () => {
          setBusy(true);
          setErr(null);
          try {
            const r = await compressToTarget(file.uri, kbToBytes(maxKb), exact ? { exact: { width: Math.round(w), height: Math.round(h) } } : {});
            const bytes = await new File(r.uri).bytes();
            const saved = writeResult(`${baseName(file.name)}-${Math.ceil(bytes.length / 1024)}kb.jpg`, bytes, "image/jpeg");
            const tooSmall = Number.isFinite(minKb) && bytes.length < kbToBytes(minKb);
            setOut({
              kind: "file",
              file: saved,
              summary: `${formatBytes(bytes.length)} (${bytes.length.toLocaleString()} bytes), ${r.width}×${r.height} px, JPEG quality ${Math.round(r.quality * 100)}%.${r.scale < 1 ? " The pixel size was reduced to fit." : ""}`,
              warning: tooSmall
                ? `This is below your ${minKb} KB minimum. The photo has too little detail at this size; take or scan it at a higher resolution, or set exact pixel dimensions, then try again.`
                : r.quality < 0.45
                  ? "To fit this limit the quality had to go quite low. Check the photo is still clear before uploading."
                  : undefined,
            });
          } catch (e) {
            setErr(errorMessage(e));
          } finally {
            setBusy(false);
          }
        }}
      />
      <Button kind="ghost" title="Choose a different photo" onPress={() => input.setFiles([])} />
    </View>
  );
}

/* ------------------------------------------------------------- resize */

const RATIOS = [
  { value: "none", label: "Keep the whole photo" },
  { value: "35x45", label: "3.5 × 4.5 cm (passport-style)" },
  { value: "51x51", label: "2 × 2 in (51 × 51 mm)" },
  { value: "1x1", label: "Square 1:1" },
  { value: "4x3", label: "4:3" },
  { value: "3x4", label: "3:4" },
  { value: "16x9", label: "16:9" },
];

export function ResizeImage() {
  const input = useImageInput(false);
  const file = input.files[0];
  const dims = useDims(file?.uri);
  const [unit, setUnit] = useState<"px" | "cm" | "mm" | "in">("px");
  const [w, setW] = useState(NaN);
  const [h, setH] = useState(NaN);
  const [dpi, setDpi] = useState(300);
  const [ratio, setRatio] = useState("none");
  const [format, setFormat] = useState<"jpeg" | "png">("jpeg");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [out, setOut] = useState<ToolOutput | null>(null);

  if (out) return <ResultPanel output={out} onReset={() => { setOut(null); input.setFiles([]); }} />;
  if (!file) return <ImageSourceButtons input={input} label="Choose a photo" />;

  const toPx = (v: number) => (unit === "px" ? v : unit === "in" ? v * dpi : unit === "cm" ? (v / 2.54) * dpi : (v / 25.4) * dpi);

  return (
    <View style={{ gap: 16 }}>
      <SourcePreview file={file} info={dims ? `${dims.width}×${dims.height} px` : undefined} />
      <Card>
        <Field label="Crop to">
          <Select title="Crop to" value={ratio} onChange={setRatio} options={RATIOS} />
        </Field>
        <T variant="small">Cropping keeps the centre of the photo.</T>
        <Segmented label="Size in" value={unit} onChange={setUnit} options={[{ value: "px", label: "Pixels" }, { value: "cm", label: "cm" }, { value: "mm", label: "mm" }, { value: "in", label: "inch" }]} />
        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Width">
              <NumberField value={w} suffix={unit} onChange={setW} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Height">
              <NumberField value={h} suffix={unit} placeholder="auto" onChange={setH} />
            </Field>
          </View>
        </Row>
        {unit !== "px" ? (
          <Field label="DPI" hint="Print resolution. Forms that give a size in cm usually mean 300 DPI or ask for pixels directly.">
            <NumberField value={dpi} integer onChange={setDpi} />
          </Field>
        ) : null}
        <Segmented label="Save as" value={format} onChange={setFormat} options={[{ value: "jpeg", label: "JPEG" }, { value: "png", label: "PNG" }]} />
      </Card>
      {err ? <Notice tone="error">{err}</Notice> : null}
      <Button
        title="Resize"
        busy={busy}
        disabled={!(w > 0) || !dims}
        onPress={async () => {
          if (!dims) return;
          setBusy(true);
          setErr(null);
          try {
            let crop: { originX: number; originY: number; width: number; height: number } | undefined;
            if (ratio !== "none") {
              const [a, b] = ratio.split("x").map(Number);
              const target = a / b;
              const cur = dims.width / dims.height;
              if (Math.abs(cur - target) > 0.001) {
                const cw = cur > target ? Math.round(dims.height * target) : dims.width;
                const ch = cur > target ? dims.height : Math.round(dims.width / target);
                crop = { originX: Math.round((dims.width - cw) / 2), originY: Math.round((dims.height - ch) / 2), width: cw, height: ch };
              }
            }
            const pw = Math.round(toPx(w));
            const ph = Number.isFinite(h) && h > 0 ? Math.round(toPx(h)) : undefined;
            if (pw > 8000 || (ph ?? 0) > 8000) throw new Error("That's larger than 8000 px. Choose a smaller size.");
            const r = await encodeImage(file.uri, { crop, width: pw, height: ph, format, quality: 0.92 });
            const bytes = await new File(r.uri).bytes();
            const saved = writeResult(`${baseName(file.name)}-${r.width}x${r.height}.${format === "png" ? "png" : "jpg"}`, bytes, format === "png" ? "image/png" : "image/jpeg");
            const upscaled = r.width > (crop?.width ?? dims.width);
            setOut({
              kind: "file",
              file: saved,
              summary: `${r.width}×${r.height} px, ${formatBytes(bytes.length)}.`,
              warning: upscaled ? "This is larger than the original photo, so it was enlarged and will look softer. A higher-resolution original gives a sharper result." : undefined,
            });
          } catch (e) {
            setErr(errorMessage(e));
          } finally {
            setBusy(false);
          }
        }}
      />
      <Button kind="ghost" title="Choose a different photo" onPress={() => input.setFiles([])} />
    </View>
  );
}
