import { useState } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Svg, { Path } from "react-native-svg";
import { Eraser, Undo2 } from "lucide-react-native";
import { outputName } from "@web/features/tools/core/pdf-io";
import type { Corner } from "@web/features/tools/forms/ops/geometry";
import { tryParsePages } from "@web/features/tools/organization/ops/ranges";
import { useTheme } from "@/theme/theme";
import { Button, Card, Field, Row, Segmented, Select, T, TextField } from "@/ui/primitives";
import { pdfResult } from "../shared/output";
import { SimplePdfTool } from "../shared/pdf-input";
import { stampSignature, strokesToPath, type Stroke } from "./signature-core";

const INKS = [
  { value: "#111111", label: "Black", rgb: { r: 0.07, g: 0.07, b: 0.07 } },
  { value: "#1e3a8a", label: "Blue", rgb: { r: 0.12, g: 0.23, b: 0.54 } },
];
const PEN = 3;

/** Finished strokes plus the one being drawn. Updated only through pure state updaters. */
type Pad = { done: Stroke[]; live: Stroke | null };

function SignaturePad({ pad, setPad, ink }: { pad: Pad; setPad: (fn: (p: Pad) => Pad) => void; ink: string }) {
  const c = useTheme();
  const [w, setW] = useState(0);
  const height = Math.max(140, Math.round(w * 0.45));

  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(0)
    .onBegin((e) => setPad((p) => ({ ...p, live: [e.x, e.y] })))
    .onUpdate((e) => {
      const x = Math.max(0, Math.min(w, e.x));
      const y = Math.max(0, Math.min(height, e.y));
      setPad((p) => {
        const s = p.live;
        if (!s || Math.hypot(x - s[s.length - 2], y - s[s.length - 1]) < 1.5) return p;
        return { ...p, live: [...s, x, y] };
      });
    })
    .onFinalize(() => setPad((p) => (p.live ? { done: [...p.done, p.live], live: null } : p)));

  const all = pad.live ? [...pad.done, pad.live] : pad.done;
  return (
    <View onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)} style={{ borderWidth: 2, borderColor: c.border, borderRadius: 12, backgroundColor: "#ffffff", overflow: "hidden" }}>
      <GestureDetector gesture={pan}>
        <View style={{ height }} accessibilityLabel="Signature pad. Draw your signature with your finger.">
          <Svg width={w} height={height}>
            <Path d={`M 24 ${height - 36} L ${w - 24} ${height - 36}`} stroke="#d4d4d8" strokeWidth={1} strokeDasharray="6 6" />
            {all.length ? <Path d={strokesToPath(all)} stroke={ink} strokeWidth={PEN} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
          </Svg>
          {!all.length ? (
            <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: height / 2 - 12, alignItems: "center" }}>
              <T variant="small" style={{ color: "#71717a" }}>
                Sign here with your finger
              </T>
            </View>
          ) : null}
        </View>
      </GestureDetector>
    </View>
  );
}

export function DrawSignature() {
  const [pad, setPad] = useState<Pad>({ done: [], live: null });
  const strokes = pad.done;
  const [ink, setInk] = useState(INKS[0].value);
  const [where, setWhere] = useState<"last" | "first" | "all" | "custom">("last");
  const [range, setRange] = useState("");
  const [corner, setCorner] = useState<Corner>("bottom-right");
  const [size, setSize] = useState(160);

  const pagesFor = (count: number): number[] =>
    where === "last" ? [count - 1] : where === "first" ? [0] : where === "all" ? Array.from({ length: count }, (_, i) => i) : tryParsePages(range, count).pages.map((p) => p - 1);

  return (
    <SimplePdfTool
      runLabel="Sign PDF"
      validate={(pdf) => (!strokes.length ? "Draw your signature in the box." : where === "custom" ? (range.trim() ? tryParsePages(range, pdf.pageCount).error : "Type the pages to sign.") : null)}
      options={(pdf) => (
        <>
          <Card>
            <T variant="bodyBold">Your signature</T>
            <SignaturePad pad={pad} setPad={setPad} ink={ink} />
            <Row>
              <Button small kind="secondary" icon={Undo2} title="Undo" disabled={!strokes.length} onPress={() => setPad((p) => ({ ...p, done: p.done.slice(0, -1) }))} />
              <Button small kind="secondary" icon={Eraser} title="Clear" disabled={!strokes.length} onPress={() => setPad({ done: [], live: null })} />
            </Row>
            <Segmented label="Ink" value={ink} onChange={setInk} options={INKS.map(({ value, label }) => ({ value, label }))} />
            <T variant="small">The signature is drawn into the page as sharp vector lines. It's a visual signature, not a certificate-based digital signature.</T>
          </Card>
          <Card>
            <Segmented
              label="Sign"
              value={where}
              onChange={setWhere}
              options={[
                { value: "last", label: "Last page" },
                { value: "first", label: "First" },
                { value: "all", label: "Every page" },
                { value: "custom", label: "Pick" },
              ]}
            />
            {where === "custom" ? (
              <Field label="Pages" hint={`This PDF has ${pdf.pageCount} pages.`}>
                <TextField value={range} onChangeText={setRange} placeholder="e.g. 2, 5" keyboardType="numbers-and-punctuation" />
              </Field>
            ) : null}
            <Field label="Position">
              <Select
                title="Position"
                value={corner}
                onChange={setCorner}
                options={[
                  { value: "bottom-right", label: "Bottom right" },
                  { value: "bottom-left", label: "Bottom left" },
                  { value: "top-right", label: "Top right" },
                  { value: "top-left", label: "Top left" },
                ]}
              />
            </Field>
            <Segmented label="Size" value={size} onChange={setSize} options={[{ value: 110, label: "Small" }, { value: 160, label: "Medium" }, { value: 220, label: "Large" }]} />
          </Card>
        </>
      )}
      run={async (pdf) => {
        const color = INKS.find((i) => i.value === ink)!.rgb;
        const r = await stampSignature(pdf.bytes, { strokes, penWidth: PEN, color, pages: pagesFor(pdf.pageCount), corner, widthPt: size, marginPt: 40 });
        return pdfResult(outputName(pdf.file.name, "signed"), r.data, `Signed ${r.pages} page${r.pages === 1 ? "" : "s"}. Open it to check the position.`);
      }}
    />
  );
}
