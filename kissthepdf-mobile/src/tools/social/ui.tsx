import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { File } from "expo-file-system";
import { useRef, useState, type ComponentRef, type ReactNode, type RefObject } from "react";
import { FlatList, PixelRatio, Pressable, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { captureRef } from "react-native-view-shot";
import { Camera, FolderOpen, Images, Share2 } from "lucide-react-native";
import { safeRect } from "@web/features/tools/social/image-core";
import { IMAGE_SIZES, PLATFORM_NAMES, type ImageSize } from "@web/features/tools/social/platforms";
import { SaveToPhotosButton } from "../shared/SaveToPhotos";
import { errorMessage, pickImageFiles, pickImages, shareFile, takePhoto, writeResult, type PickedFile, type SavedFile } from "@/lib/files";
import { encodeImage } from "@/lib/images";
import { useTheme } from "@/theme/theme";
import { FONT, RADIUS } from "@/theme/tokens";
import { Button, chunky, Field, Notice, Row, Select, T, TextField } from "@/ui/primitives";
import type { SvgImage } from "./svg-canvas";

export type ShotRef = RefObject<ComponentRef<typeof View> | null>;

/* ------------------------------------------------------------ photos */

/** Longest side photos are prepared at for the image tools (the web's meme MAX_SIDE). */
export const PHOTO_MAX_SIDE = 2400;

/**
 * Re-encodes a picked photo upright (EXIF orientation applied, HEIC converted)
 * so every renderer draws it the same way, and returns its pixel size.
 */
export async function preparePhoto(file: PickedFile, maxSide = PHOTO_MAX_SIDE): Promise<SvgImage & { name: string }> {
  try {
    const r = await encodeImage(file.uri, { maxSide, format: "jpeg", quality: 0.95 });
    return { uri: r.uri, naturalWidth: r.width, naturalHeight: r.height, name: file.name };
  } catch {
    throw new Error("This photo couldn't be opened. It may be damaged or in a format this phone can't read.");
  }
}

/** Photo source buttons (library, files, camera). Calls `onPick` with the prepared photo. */
export function PhotoButtons({ onPick, label = "Choose a photo", compact, maxSide }: { onPick: (img: SvgImage & { name: string }) => void; label?: string; compact?: boolean; maxSide?: number }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const run = (fn: () => Promise<PickedFile[] | PickedFile | null>) => async () => {
    setErr(null);
    setBusy(true);
    try {
      const r = await fn();
      const f = Array.isArray(r) ? r[0] : r;
      if (f) onPick(await preparePhoto(f, maxSide));
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ gap: 8 }}>
      <Row wrap>
        <Button small={compact} style={compact ? undefined : { flexGrow: 1 }} icon={Images} title={label} busy={busy} onPress={run(() => pickImages())} />
        <Button small kind="secondary" icon={FolderOpen} title="Files" accessibilityLabel="Choose a photo from Files" onPress={run(() => pickImageFiles())} />
        <Button small kind="secondary" icon={Camera} title="Camera" accessibilityLabel="Take a photo" onPress={run(() => takePhoto())} />
      </Row>
      {err ? <Notice tone="error">{err}</Notice> : null}
    </View>
  );
}

/* ----------------------------------------------------------- presets */

export function presetOptions(filter?: (s: ImageSize) => boolean, allowCustom = true) {
  const opts = IMAGE_SIZES.filter((s) => !filter || filter(s)).map((s) => ({ value: s.id, label: `${PLATFORM_NAMES[s.platform]} · ${s.label.replace(new RegExp(`^${PLATFORM_NAMES[s.platform].split(" ")[0]}\\s`), "")} · ${s.width}×${s.height}` }));
  return allowCustom ? [...opts, { value: "custom", label: "Custom size" }] : opts;
}

export function PresetPicker({ value, onChange, filter, allowCustom = true, label = "Size" }: { value: string; onChange: (id: string) => void; filter?: (s: ImageSize) => boolean; allowCustom?: boolean; label?: string }) {
  return (
    <Field label={label}>
      <Select title={label} value={value} onChange={onChange} options={presetOptions(filter, allowCustom)} />
    </Field>
  );
}

/* ------------------------------------------------------------ colour */

const SWATCHES = ["#ffffff", "#000000", "#1a1625", "#5b3df5", "#ffd45c", "#be123c", "#0f766e", "#38bdf8", "#f97316", "#9bebc2"];

export const isHex = (v: string) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());

/** A colour as a hex box plus a row of quick swatches. */
export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const c = useTheme();
  const [text, setText] = useState(value);
  const shown = isHex(text) && text.toLowerCase() !== value.toLowerCase() ? value : text;
  return (
    <Field label={label}>
      <Row>
        <View accessibilityElementsHidden style={{ width: 36, height: 36, borderRadius: 8, borderWidth: 2, borderColor: c.border, backgroundColor: isHex(value) ? value : "#000" }} />
        <TextField
          style={{ flex: 1 }}
          value={shown}
          autoCapitalize="none"
          accessibilityLabel={`${label} hex colour`}
          onChangeText={(t) => {
            const v = t.startsWith("#") ? t : `#${t}`;
            setText(v);
            if (isHex(v)) onChange(v.toLowerCase());
          }}
        />
      </Row>
      <Row wrap gap={6}>
        {SWATCHES.map((s) => (
          <Pressable
            key={s}
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${s}`}
            accessibilityState={{ selected: s === value.toLowerCase() }}
            onPress={() => {
              setText(s);
              onChange(s);
            }}
            hitSlop={4}
            style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: s, borderWidth: s === value.toLowerCase() ? 3 : 1.5, borderColor: s === value.toLowerCase() ? c.accent : c.border }}
          />
        ))}
      </Row>
    </Field>
  );
}

/* ------------------------------------------------------------ slider */

/** A stepped value with − / + buttons (stands in for the web's range input). */
export function StepField({ label, value, onChange, min, max, step, format }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step: number; format: (v: number) => string }) {
  const c = useTheme();
  const clamp = (v: number) => Math.max(min, Math.min(max, Math.round(v / step) * step));
  const btn = (txt: string, d: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${d > 0 ? "Increase" : "Decrease"} ${label}`}
      disabled={d > 0 ? value >= max : value <= min}
      onPress={() => onChange(clamp(value + d))}
      onLongPress={() => onChange(d > 0 ? max : min)}
      style={[chunky(c, "sm"), { width: 40, height: 36, alignItems: "center", justifyContent: "center", backgroundColor: c.surface, opacity: (d > 0 ? value >= max : value <= min) ? 0.4 : 1 }]}
    >
      <T variant="bodyBold">{txt}</T>
    </Pressable>
  );
  return (
    <View accessible={false} style={{ gap: 6 }}>
      <T variant="label">{label}</T>
      <Row>
        {btn("−", -step)}
        <T variant="bodyBold" accessibilityLiveRegion="polite" style={{ minWidth: 64, textAlign: "center" }}>
          {format(value)}
        </T>
        {btn("+", step)}
      </Row>
    </View>
  );
}

/* ----------------------------------------------------------- artboard */

/** Display size for a W×H design inside a box. */
export function displaySize(W: number, H: number, maxW: number, maxH: number) {
  const k = Math.min(maxW / W, maxH / H);
  return { width: Math.max(1, Math.round(W * k)), height: Math.max(1, Math.round(H * k)) };
}

/**
 * Shows an SVG design scaled to fit, while laying it out at its real pixel
 * size (W/PixelRatio points) so a capture of `shotRef` is exactly W×H pixels.
 * `overlay` (safe-area guides etc.) sits on top and is never exported.
 */
export function ArtBoard({ xml, width, height, maxWidth, maxHeight, shotRef, overlay, label }: { xml: string; width: number; height: number; maxWidth: number; maxHeight: number; shotRef?: ShotRef; overlay?: ReactNode; label: string }) {
  const c = useTheme();
  const pr = PixelRatio.get();
  const lw = width / pr;
  const lh = height / pr;
  const d = displaySize(width, height, maxWidth, maxHeight);
  const k = d.width / lw;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ alignSelf: "center", width: d.width + 4, height: d.height + 4, borderWidth: 2, borderColor: c.border, borderRadius: 6, overflow: "hidden", backgroundColor: c.bgAlt }}>
      <View style={{ width: d.width, height: d.height, overflow: "hidden" }}>
        <View ref={shotRef} collapsable={false} style={{ position: "absolute", left: 0, top: 0, width: lw, height: lh, transform: [{ scale: k }], transformOrigin: "top left" }}>
          <SvgXml xml={xml} width={lw} height={lh} />
        </View>
        {overlay ? <View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, width: d.width, height: d.height }}>{overlay}</View> : null}
      </View>
    </View>
  );
}

/** Safe-area and round-crop guide drawn over a preview (the web's GuideOverlay). */
export function GuideOverlay({ width, height, preset, showSafe, showRound, displayW, displayH }: { width: number; height: number; preset: ImageSize | undefined; showSafe: boolean; showRound: boolean; displayW: number; displayH: number }) {
  const safe = showSafe && preset?.safe ? safeRect(width, height, preset.safe, preset.width, preset.height) : null;
  const round = showRound && preset?.round;
  if (!safe && !round) return null;
  const sw = Math.max(2, Math.min(width, height) / 200);
  const r = Math.min(width, height) / 2;
  const xml = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${displayW}" height="${displayH}">${
    safe
      ? `<path fill-rule="evenodd" fill="rgb(26,22,37)" fill-opacity="0.38" d="M0 0H${width}V${height}H0Z M${safe.x} ${safe.y}V${safe.y + safe.h}H${safe.x + safe.w}V${safe.y}Z"/><rect x="${safe.x}" y="${safe.y}" width="${safe.w}" height="${safe.h}" fill="none" stroke="#ffd45c" stroke-width="${sw}" stroke-dasharray="${sw * 4} ${sw * 3}"/>`
      : ""
  }${round ? `<path fill-rule="evenodd" fill="rgb(26,22,37)" fill-opacity="0.45" d="M0 0H${width}V${height}H0Z M${width / 2 - r} ${height / 2} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z"/><circle cx="${width / 2}" cy="${height / 2}" r="${r - sw / 2}" fill="none" stroke="#ffd45c" stroke-width="${sw}"/>` : ""}</svg>`;
  return <SvgXml xml={xml} width={displayW} height={displayH} />;
}

/**
 * Captures the artboard at exactly W×H pixels. The capture is laid out at
 * W×H device pixels already; a resize fixes any rounding on odd sizes.
 */
export async function exportArtboard(ref: ShotRef, W: number, H: number, format: "png" | "jpg", quality = 0.92): Promise<Uint8Array> {
  if (!ref.current) throw new Error("The preview isn't ready yet.");
  const uri = await captureRef(ref, { format, quality, result: "tmpfile" });
  const ctx = ImageManipulator.manipulate(uri);
  const probe = await ctx.renderAsync();
  const exact = probe.width === W && probe.height === H;
  probe.release();
  if (exact) {
    ctx.release();
    return new File(uri).bytes();
  }
  ctx.resize({ width: W, height: H });
  const ref2 = await ctx.renderAsync();
  try {
    const saved = await ref2.saveAsync({ format: format === "png" ? SaveFormat.PNG : SaveFormat.JPEG, compress: quality });
    return new File(saved.uri).bytes();
  } finally {
    ref2.release();
    ctx.release();
  }
}

/** PNG / JPG export buttons for an artboard; shares the file through the system sheet (Save Image, Files, apps). */
export function ExportButtons({ shotRef, width, height, fileBase, disabled, beforeExport, afterExport }: { shotRef: ShotRef; width: number; height: number; fileBase: string; disabled?: boolean; beforeExport?: (fmt: "png" | "jpg") => Promise<void>; afterExport?: () => void }) {
  const [busy, setBusy] = useState<"png" | "jpg" | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [last, setLast] = useState<SavedFile | null>(null);
  const render = async (fmt: "png" | "jpg") => {
    await beforeExport?.(fmt);
    const bytes = await exportArtboard(shotRef, width, height, fmt).finally(() => afterExport?.());
    const file = writeResult(`${fileBase}.${fmt}`, bytes, fmt === "png" ? "image/png" : "image/jpeg");
    setLast(file);
    return file;
  };
  const go = async (fmt: "png" | "jpg") => {
    setBusy(fmt);
    setErr(null);
    try {
      await shareFile(await render(fmt));
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };
  return (
    <View style={{ gap: 8 }}>
      <Row>
        <Button style={{ flex: 1 }} icon={Share2} title="Save PNG" accessibilityLabel={`Save or share as PNG, ${width} by ${height} pixels`} busy={busy === "png"} disabled={disabled || !!busy} onPress={() => go("png")} />
        <Button style={{ flex: 1 }} kind="secondary" title="Save JPG" accessibilityLabel={`Save or share as JPG, ${width} by ${height} pixels`} busy={busy === "jpg"} disabled={disabled || !!busy} onPress={() => go("jpg")} />
      </Row>
      {disabled ? null : <SaveToPhotosButton small={false} title="Save PNG to Photos" files={async () => [await render("png")]} />}
      <T variant="small">
        {width}×{height} px. The share sheet has Save Image (Photos) and Save to Files. Made on this phone; nothing is uploaded.
        {last ? ` Last saved: ${last.name}.` : ""}
      </T>
      {err ? <Notice tone="error">{err}</Notice> : null}
    </View>
  );
}

/** A ref for ArtBoard captures. */
export const useShotRef = (): ShotRef => useRef<ComponentRef<typeof View>>(null);

/* ---------------------------------------------------------- templates */

/** Horizontal strip of template thumbnails. */
export function TemplateStrip<T extends { id: string; name: string }>({ items, selectedId, onSelect, renderThumb, thumbW, thumbH }: { items: T[]; selectedId: string; onSelect: (t: T) => void; renderThumb: (t: T) => ReactNode; thumbW: number; thumbH: number }) {
  const c = useTheme();
  return (
    <FlatList
      horizontal
      data={items}
      keyExtractor={(t) => t.id}
      showsHorizontalScrollIndicator={false}
      initialNumToRender={4}
      windowSize={5}
      contentContainerStyle={{ gap: 10, paddingVertical: 4, paddingRight: 8 }}
      renderItem={({ item }) => {
        const on = item.id === selectedId;
        return (
          <Pressable accessibilityRole="button" accessibilityLabel={`Template: ${item.name}`} accessibilityState={{ selected: on }} onPress={() => onSelect(item)} style={{ width: thumbW + 8, gap: 4 }}>
            <View style={{ padding: 2, borderRadius: RADIUS.sm, borderWidth: 2, borderColor: on ? c.accent : c.borderSubtle, backgroundColor: c.surface, alignItems: "center", justifyContent: "center", height: thumbH + 8 }}>{renderThumb(item)}</View>
            <T numberOfLines={2} style={{ fontFamily: on ? FONT.bodyBold : FONT.body, fontSize: 12, lineHeight: 15 }}>
              {item.name}
            </T>
          </Pressable>
        );
      }}
    />
  );
}

/** A small static SVG thumbnail. */
export function Thumb({ xml, width, height }: { xml: string; width: number; height: number }) {
  return <SvgXml xml={xml} width={width} height={height} />;
}
