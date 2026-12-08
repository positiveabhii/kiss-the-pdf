import { Image } from "expo-image";
import { useState } from "react";
import { Platform, View } from "react-native";
import { ArrowDown, ArrowUp, ScanLine, X } from "lucide-react-native";
import { addImagePage, createImageDoc, saveImageDoc, type ImagePageLayout } from "@web/features/tools/convert/ops/images-pdf";
import type { OrientationChoice, PageSizeChoice } from "@web/features/tools/convert/ops/layout";
import { errorMessage, formatBytes, type PickedFile } from "@/lib/files";
import { prepareForPdf } from "@/lib/images";
import { Button, Card, IconButton, Notice, Row, Segmented, T } from "@/ui/primitives";
import { pdfResult, ResultPanel, type ToolOutput } from "../shared/output";
import { ImageSourceButtons, useImageInput } from "./ImageTools";

type Quality = "original" | "high" | "compact";
const MAX_SIDE: Record<Quality, number | undefined> = { original: undefined, high: 2400, compact: 1600 };

/** The scanner is a native module that isn't in Expo Go; load it only when asked. */
async function runScanner(): Promise<PickedFile[]> {
  let scanner: { scanDocument: (o: object) => Promise<{ scannedImages?: string[]; status?: string }> };
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    scanner = require("react-native-document-scanner-plugin").default;
  } catch {
    throw new Error("The document scanner needs the full KissThePDF app build (it isn't available in Expo Go). Use Camera to take photos instead.");
  }
  let res;
  try {
    res = await scanner.scanDocument({ croppedImageQuality: 92 });
  } catch (e) {
    const msg = errorMessage(e);
    throw new Error(
      Platform.OS === "ios" && /support|available|simulator/i.test(msg)
        ? "This device can't run the document scanner (it needs a camera; the iOS Simulator has none). Use Photos or Files to add pages instead."
        : `The scanner couldn't start: ${msg}`
    );
  }
  if (res.status === "cancel" || !res.scannedImages?.length) return [];
  return res.scannedImages.map((p, i) => {
    const uri = p.startsWith("file://") || p.startsWith("content://") ? p : `file://${p}`;
    return { uri, name: `scan-${i + 1}.jpg`, size: 0, mimeType: "image/jpeg" };
  });
}

export function ImagesToPdf({ scanner = false, accept }: { scanner?: boolean; accept?: "jpg" | "png" | "webp" }) {
  const input = useImageInput(true);
  const [pageSize, setPageSize] = useState<PageSizeChoice>(scanner ? "A4" : "fit");
  const [orientation, setOrientation] = useState<OrientationChoice>("auto");
  const [margin, setMargin] = useState<0 | 18 | 36>(scanner ? 0 : 18);
  const [quality, setQuality] = useState<Quality>("high");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [out, setOut] = useState<ToolOutput | null>(null);
  const files = input.files;

  const move = (i: number, d: number) =>
    input.setFiles((x) => {
      const j = i + d;
      if (j < 0 || j >= x.length) return x;
      const n = [...x];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const scan = async () => {
    setErr(null);
    try {
      const pages = await runScanner();
      if (pages.length) input.setFiles((x) => [...x, ...pages]);
    } catch (e) {
      setErr(errorMessage(e));
    }
  };

  if (out) return <ResultPanel output={out} onReset={() => { setOut(null); input.setFiles([]); }} />;

  return (
    <View style={{ gap: 16 }}>
      {scanner ? (
        <Card>
          <T variant="small">
            The scanner finds the page edges, straightens and crops each page. {Platform.OS === "android" ? "It uses Google's on-device ML Kit scanner; pages are not uploaded." : "It uses Apple's VisionKit on the device."}
          </T>
          <Button icon={ScanLine} title={files.length ? "Scan more pages" : "Scan pages"} onPress={scan} />
        </Card>
      ) : null}
      {accept ? <T variant="small">Any photo works here ({accept.toUpperCase()}, PNG, JPEG, HEIC, WebP): each becomes one PDF page.</T> : null}
      {files.map((f, i) => (
        <Card key={`${f.uri}-${i}`} style={{ padding: 10 }}>
          <Row>
            <Image source={{ uri: f.uri }} style={{ width: 54, height: 70, borderRadius: 6, backgroundColor: "#eee" }} contentFit="cover" />
            <View style={{ flex: 1 }}>
              <T variant="bodyBold">Page {i + 1}</T>
              <T variant="small" numberOfLines={1}>
                {f.name}
                {f.size ? ` · ${formatBytes(f.size)}` : ""}
              </T>
            </View>
            <IconButton icon={ArrowUp} label="Move up" onPress={() => move(i, -1)} />
            <IconButton icon={ArrowDown} label="Move down" onPress={() => move(i, 1)} />
            <IconButton icon={X} label="Remove" onPress={() => input.setFiles((x) => x.filter((_, k) => k !== i))} />
          </Row>
        </Card>
      ))}
      <ImageSourceButtons input={input} label={files.length ? "Add photos" : scanner ? "Or choose photos" : "Choose photos"} />
      {err ? <Notice tone="error">{err}</Notice> : null}
      {files.length ? (
        <Card>
          <Segmented label="Page size" value={pageSize} onChange={setPageSize} options={[{ value: "fit", label: "Same as photo" }, { value: "A4", label: "A4" }, { value: "Letter", label: "Letter" }]} />
          {pageSize !== "fit" ? <Segmented label="Orientation" value={orientation} onChange={setOrientation} options={[{ value: "auto", label: "Auto" }, { value: "portrait", label: "Portrait" }, { value: "landscape", label: "Landscape" }]} /> : null}
          <Segmented label="Margin" value={margin} onChange={setMargin} options={[{ value: 0, label: "None" }, { value: 18, label: "Small" }, { value: 36, label: "Large" }]} />
          <Segmented label="Image quality" value={quality} onChange={setQuality} options={[{ value: "original", label: "Original" }, { value: "high", label: "High" }, { value: "compact", label: "Smaller file" }]} />
        </Card>
      ) : null}
      {files.length ? (
        <Button
          title={`Make PDF (${files.length} page${files.length === 1 ? "" : "s"})`}
          busy={busy}
          onPress={async () => {
            setBusy(true);
            setErr(null);
            try {
              const layout: ImagePageLayout = { pageSize, orientation, marginPt: margin, fit: "fit", background: null };
              const doc = await createImageDoc(scanner ? "Scanned document" : undefined);
              for (const f of files) {
                const img = await prepareForPdf(f.uri, f.mimeType, MAX_SIDE[quality]);
                await addImagePage(doc, img, layout);
              }
              const data = await saveImageDoc(doc);
              const stamp = new Date().toISOString().slice(0, 10);
              setOut(pdfResult(scanner ? `scan-${stamp}.pdf` : `images-${stamp}.pdf`, data, `${files.length} page${files.length === 1 ? "" : "s"}.`));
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

export const ScanDocument = () => <ImagesToPdf scanner />;
export const JpgToPdf = () => <ImagesToPdf accept="jpg" />;
export const PngToPdf = () => <ImagesToPdf accept="png" />;
export const WebpToPdf = () => <ImagesToPdf accept="webp" />;
