import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { Check } from "lucide-react-native";
import { canRenderPdf, renderPdfPage } from "@/lib/pdf-render";
import { useTheme } from "@/theme/theme";
import { T } from "@/ui/primitives";

/** Rendered thumbnails, cached per (file, page) for the session. */
const cache = new Map<string, Promise<{ uri: string; width: number; height: number }>>();

export function thumbnail(uri: string, index: number, password?: string) {
  const key = `${uri}#${index}#${password ?? ""}`;
  let p = cache.get(key);
  if (!p) {
    p = renderPdfPage(uri, index, { width: 260, quality: 0.7, password });
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return p;
}

export function PageThumb({
  uri,
  index,
  rotate = 0,
  selected,
  dimmed,
  onPress,
  label,
  width = 96,
  password,
}: {
  uri: string;
  index: number;
  rotate?: number;
  selected?: boolean;
  dimmed?: boolean;
  onPress?: () => void;
  label?: string;
  width?: number;
  password?: string;
}) {
  const c = useTheme();
  const key = `${uri}#${index}#${password ?? ""}`;
  // The render result is kept with the page it belongs to, so a reused cell never shows a stale page.
  const [state, setState] = useState<{ key: string; img: { uri: string; width: number; height: number } | null; failed: boolean } | null>(null);
  const current = state?.key === key ? state : null;
  const img = current?.img ?? null;
  const failed = !canRenderPdf || !!current?.failed;

  useEffect(() => {
    if (!canRenderPdf) return;
    let alive = true;
    thumbnail(uri, index, password)
      .then((r) => alive && setState({ key, img: r, failed: false }))
      .catch(() => alive && setState({ key, img: null, failed: true }));
    return () => {
      alive = false;
    };
  }, [key, uri, index, password]);

  const ratio = img ? img.height / img.width : 1.414;
  const sideways = rotate % 180 !== 0;
  const boxH = sideways ? width / ratio : width * ratio;

  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={`Page ${index + 1}${selected ? ", selected" : ""}`}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={{ width, alignItems: "center", gap: 4, opacity: dimmed ? 0.35 : 1 }}
    >
      <View
        style={{
          width,
          height: Math.max(40, Math.min(boxH, width * 1.6)),
          borderRadius: 6,
          borderWidth: selected ? 3 : 2,
          borderColor: selected ? c.accent : c.border,
          backgroundColor: "#fff",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        {img ? (
          <Image
            source={{ uri: img.uri }}
            style={{ width: sideways ? boxH : width - 4, height: sideways ? width - 4 : boxH - 4, transform: [{ rotate: `${rotate}deg` }] }}
            contentFit="contain"
            accessibilityIgnoresInvertColors
          />
        ) : failed ? (
          <T variant="small" style={{ color: "#555" }}>
            {index + 1}
          </T>
        ) : (
          <ActivityIndicator color="#5B3DF5" />
        )}
        {selected ? (
          <View style={{ position: "absolute", top: 4, right: 4, width: 22, height: 22, borderRadius: 11, backgroundColor: c.accent, alignItems: "center", justifyContent: "center" }}>
            <Check size={14} color="#fff" strokeWidth={3} />
          </View>
        ) : null}
      </View>
      <T variant="small">{label ?? index + 1}</T>
    </Pressable>
  );
}

/** Tap-to-select page grid with quick selection buttons. */
export function PageSelectGrid({
  uri,
  pageCount,
  selected,
  onChange,
}: {
  uri: string;
  pageCount: number;
  selected: Set<number>;
  onChange: (s: Set<number>) => void;
}) {
  const toggle = (i: number) => {
    const n = new Set(selected);
    if (n.has(i)) n.delete(i);
    else n.add(i);
    onChange(n);
  };
  const shown = Math.min(pageCount, 300);
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "flex-start" }}>
        {Array.from({ length: shown }, (_, i) => (
          <PageThumb key={i} uri={uri} index={i} selected={selected.has(i + 1)} onPress={() => toggle(i + 1)} />
        ))}
      </View>
      {pageCount > shown ? <T variant="small">Showing the first {shown} pages. Type a range above for later pages.</T> : null}
    </View>
  );
}
