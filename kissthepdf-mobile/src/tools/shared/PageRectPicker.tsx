import { Image } from "expo-image";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { ActivityIndicator, View, type LayoutChangeEvent } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { errorMessage } from "@/lib/files";
import { canRenderPdf, renderPdfPage } from "@/lib/pdf-render";
import { useTheme } from "@/theme/theme";
import { IconButton, Notice, Row, T } from "@/ui/primitives";
import { dragRect, type FracRect, type Mode } from "./rect";

export { FULL_RECT, type FracRect } from "./rect";

/** Renders one page large (cached per file + page) for pickers and the slideshow. */
const big = new Map<string, Promise<{ uri: string; width: number; height: number }>>();
export function renderLarge(uri: string, index: number, width = 1100) {
  const key = `${uri}#${index}#${width}`;
  let p = big.get(key);
  if (!p) {
    p = renderPdfPage(uri, index, { width, quality: 0.85 });
    p.catch(() => big.delete(key));
    big.set(key, p);
  }
  return p;
}

export function useRenderedPage(uri: string, index: number, width = 1100) {
  const key = `${uri}#${index}#${width}`;
  const [state, setState] = useState<{ key: string; img: { uri: string; width: number; height: number } | null; error: string | null } | null>(null);
  useEffect(() => {
    if (!canRenderPdf) return;
    let alive = true;
    renderLarge(uri, index, width)
      .then((img) => alive && setState({ key, img, error: null }))
      .catch((e) => alive && setState({ key, img: null, error: errorMessage(e) }));
    return () => {
      alive = false;
    };
  }, [key, uri, index, width]);
  const cur = state?.key === key ? state : null;
  return { img: cur?.img ?? null, error: canRenderPdf ? (cur?.error ?? null) : "Showing pages needs the full KissThePDF app build (it isn't in Expo Go)." };
}

export function PageNav({ index, count, onChange }: { index: number; count: number; onChange: (i: number) => void }) {
  if (count < 2) return null;
  return (
    <Row style={{ justifyContent: "center" }}>
      <IconButton icon={ChevronLeft} label="Previous page" onPress={() => onChange(Math.max(0, index - 1))} />
      <T variant="bodyBold" accessibilityLiveRegion="polite">
        Page {index + 1} of {count}
      </T>
      <IconButton icon={ChevronRight} label="Next page" onPress={() => onChange(Math.min(count - 1, index + 1))} />
    </Row>
  );
}

/**
 * A rendered page with a draggable rectangle: drag the corners to resize, the
 * middle to move. Callers also offer number fields, so it works without
 * dragging (and with a screen reader).
 */
export function PageRectPicker({
  uri,
  index,
  value,
  onChange,
  min = 0.04,
  shade = "outside",
  accessibilityLabel,
}: {
  uri: string;
  index: number;
  value: FracRect;
  onChange: Dispatch<SetStateAction<FracRect>>;
  min?: number;
  /** "outside": dim what's cut away (crop). "inside": tint the rectangle (link area). */
  shade?: "outside" | "inside";
  accessibilityLabel: string;
}) {
  const c = useTheme();
  const { img, error } = useRenderedPage(uri, index);
  const [box, setBox] = useState({ w: 0, h: 0 });
  // Incremental drags through a functional update, so fast moves never apply to a stale rectangle.
  const pan = (mode: Mode) =>
    Gesture.Pan()
      .runOnJS(true)
      .minDistance(0)
      .onChange((e) => {
        if (!box.w || !box.h) return;
        onChange((r) => dragRect(r, mode, e.changeX / box.w, e.changeY / box.h, min));
      });

  if (error) return <Notice tone="warning">{error}</Notice>;
  if (!img) {
    return (
      <View style={{ height: 240, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={c.accent} />
      </View>
    );
  }

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    setBox({ w, h: (w * img.height) / img.width });
  };
  const x = value.left * box.w;
  const y = value.top * box.h;
  const w = (value.right - value.left) * box.w;
  const h = (value.bottom - value.top) * box.h;
  const HANDLE = 30;
  const handle = (mode: "tl" | "tr" | "bl" | "br", hx: number, hy: number) => (
    <GestureDetector gesture={pan(mode)}>
      <View
        hitSlop={10}
        style={{ position: "absolute", left: hx - HANDLE / 2, top: hy - HANDLE / 2, width: HANDLE, height: HANDLE, borderRadius: HANDLE / 2, backgroundColor: c.accent, borderWidth: 3, borderColor: "#fff" }}
      />
    </GestureDetector>
  );
  const dim = "rgba(0,0,0,0.45)";

  return (
    <View accessible accessibilityLabel={accessibilityLabel} onLayout={onLayout} style={{ width: "100%", aspectRatio: img.width / img.height, borderWidth: 2, borderColor: c.border, backgroundColor: "#fff" }}>
      <Image source={{ uri: img.uri }} style={{ width: "100%", height: "100%" }} contentFit="fill" accessibilityIgnoresInvertColors />
      {box.w ? (
        <>
          {shade === "outside" ? (
            <>
              <View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, right: 0, height: y, backgroundColor: dim }} />
              <View pointerEvents="none" style={{ position: "absolute", left: 0, top: y + h, right: 0, bottom: 0, backgroundColor: dim }} />
              <View pointerEvents="none" style={{ position: "absolute", left: 0, top: y, width: x, height: h, backgroundColor: dim }} />
              <View pointerEvents="none" style={{ position: "absolute", left: x + w, top: y, right: 0, height: h, backgroundColor: dim }} />
            </>
          ) : null}
          <GestureDetector gesture={pan("move")}>
            <View style={{ position: "absolute", left: x, top: y, width: w, height: h, borderWidth: 2, borderColor: c.accent, backgroundColor: shade === "inside" ? "rgba(91,61,245,0.18)" : "transparent" }} />
          </GestureDetector>
          {handle("tl", x, y)}
          {handle("tr", x + w, y)}
          {handle("bl", x, y + h)}
          {handle("br", x + w, y + h)}
        </>
      ) : null}
    </View>
  );
}
