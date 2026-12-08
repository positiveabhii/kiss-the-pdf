import { useMemo, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { captureRef } from "react-native-view-shot";
import { Download, FileCode2 } from "lucide-react-native";
import { FORMATS, validateBarcode } from "@web/features/tools/everyday/barcode-core";
import { errorMessage, readBytes, shareFile, writeResult } from "@/lib/files";
import { SaveToPhotosButton } from "@/tools/shared/SaveToPhotos";
import { Button, Card, Field, Notice, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { barcodeSvg, ENCODABLE, encodeBarcode, type EncodableFormat } from "./barcode-encode";

/** Mobile Barcode Generator (web: everyday/BarcodeGenerator.tsx). Encoded on the phone by barcode-encode.ts. */

const OPTIONS = FORMATS.filter((f) => (ENCODABLE as string[]).includes(f.id)).map((f) => ({ value: f.id as EncodableFormat, label: f.label }));
const HEIGHTS = [
  { value: "60", label: "Short" },
  { value: "100", label: "Normal" },
  { value: "150", label: "Tall" },
];

export function BarcodeGenerator() {
  const [format, setFormat] = useState<EncodableFormat>("CODE128");
  const [value, setValue] = useState(FORMATS[0].sample);
  const [height, setHeight] = useState("100");
  const [showText, setShowText] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const shot = useRef<React.ComponentRef<typeof View>>(null);
  const meta = FORMATS.find((f) => f.id === format) ?? FORMATS[0];

  const result = useMemo(() => {
    const v = validateBarcode(format, value);
    if (!v.ok) return { error: v.error };
    try {
      const e = encodeBarcode(format, v.value);
      return { value: v.value, note: v.note, encoded: e, svg: barcodeSvg(e, { moduleWidth: 2, height: Number(height), showText }) };
    } catch (e) {
      return { error: errorMessage(e) };
    }
  }, [format, value, height, showText]);

  const fileBase = `barcode-${format.toLowerCase()}-${"value" in result && result.value ? result.value.replace(/[^\w-]+/g, "_").slice(0, 40) : "code"}`;
  const size = "svg" in result && result.svg ? (/width="(\d+(?:\.\d+)?)" height="(\d+(?:\.\d+)?)"/.exec(result.svg) ?? []) : [];
  const w = Number(size[1] ?? 0);
  const h = Number(size[2] ?? 0);
  /** Renders the code to a PNG file (used by both share and Save to Photos). */
  const pngFile = async () => writeResult(`${fileBase}.png`, await readBytes(await captureRef(shot, { format: "png", width: w * 3, height: h * 3, result: "tmpfile" })), "image/png");

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Format" hint={meta.hint}>
          <Select
            title="Format"
            value={format}
            onChange={(f) => {
              setFormat(f);
              setValue(FORMATS.find((x) => x.id === f)?.sample ?? "");
            }}
            options={OPTIONS}
          />
        </Field>
        <Field label="Value">
          <TextField
            mono
            value={value}
            onChangeText={setValue}
            autoCapitalize={format === "CODE39" ? "characters" : "none"}
            keyboardType={format === "CODE128" || format === "CODE39" ? "default" : "number-pad"}
            accessibilityLabel="Barcode value"
          />
        </Field>
        <Segmented label="Bar height" value={height} onChange={setHeight} options={HEIGHTS} />
        <Toggle label="Show the value under the bars" checked={showText} onChange={setShowText} />
      </Card>

      {"error" in result ? (
        <Notice tone="warning">{result.error}</Notice>
      ) : (
        <Card>
          {result.note ? <T variant="small">{result.note}</T> : null}
          <ScrollView horizontal contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}>
            <View
              ref={shot}
              collapsable={false}
              accessible
              accessibilityRole="image"
              accessibilityLabel={`${meta.label} barcode for ${result.value}`}
              style={{ width: w, height: h, backgroundColor: "#ffffff" }}
            >
              <SvgXml xml={result.svg} width={w} height={h} />
            </View>
          </ScrollView>
          <T variant="small" style={{ textAlign: "center" }}>
            {result.encoded.modules.length} modules · print at least {Math.ceil(((result.encoded.modules.length + result.encoded.quiet * 2) * 0.33) / 10)} cm wide for most scanners
          </T>
          <Row>
            <Button
              style={{ flex: 1 }}
              icon={Download}
              title="PNG"
              busy={busy}
              onPress={async () => {
                setBusy(true);
                setErr(null);
                try {
                  await shareFile(await pngFile());
                } catch (e) {
                  setErr(errorMessage(e));
                } finally {
                  setBusy(false);
                }
              }}
            />
            <Button style={{ flex: 1 }} kind="secondary" icon={FileCode2} title="SVG" onPress={() => shareFile(writeResult(`${fileBase}.svg`, result.svg, "image/svg+xml")).catch((e) => setErr(errorMessage(e)))} />
          </Row>
          <SaveToPhotosButton small={false} files={async () => [await pngFile()]} />
          {err ? <Notice tone="error">{err}</Notice> : null}
        </Card>
      )}
      <Notice>Made on your phone, nothing is uploaded. Test-scan a printed code before printing many. Retail EAN/UPC numbers must be registered with GS1 to be sold in stores. UPC-E, MSI and Codabar are on the website.</Notice>
    </View>
  );
}
