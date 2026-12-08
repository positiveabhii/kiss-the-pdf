import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { File } from "expo-file-system";
import { useEffect, useState } from "react";
import { useWindowDimensions, View } from "react-native";
import { X } from "lucide-react-native";
import { coverCrop, exportName, fitQuality, sizeError } from "@web/features/tools/social/image-core";
import { PLATFORM_NAMES, ratioLabel, SIZE_BY_ID, SIZE_PLATFORMS } from "@web/features/tools/social/platforms";
import { errorMessage, formatBytes, writeResult, type SavedFile } from "@/lib/files";
import { Button, Card, Chip, Field, Notice, NumberField, Row, Segmented, T, Toggle } from "@/ui/primitives";
import { ResultPanel, type ToolOutput } from "../shared/output";
import { currentResolver } from "./fonts";
import { blurSize, DEFAULT_SETTINGS, pixelCrop, presetsFor, resizeSvg, targetsFor, type ResizeSettings, type Target } from "./resizer-core";
import type { SvgImage } from "./svg-canvas";
import { ArtBoard, ColorField, displaySize, exportArtboard, GuideOverlay, PhotoButtons, StepField, useShotRef } from "./ui";

type Format = "jpeg" | "png";

/** Saves a rendered image at a quality, or the highest quality under a byte cap. */
async function encodeWith(make: () => ReturnType<ReturnType<typeof ImageManipulator.manipulate>["renderAsync"]>, format: Format, quality: number, capBytes: number | null): Promise<{ bytes: Uint8Array; note: string }> {
  const ref = await make();
  try {
    const save = async (q: number) => new File((await ref.saveAsync({ format: format === "png" ? SaveFormat.PNG : SaveFormat.JPEG, compress: q })).uri).bytes();
    if (format === "jpeg" && capBytes) {
      const r = await fitQuality(async (q) => (await save(q)).length, capBytes, { max: quality });
      const bytes = await save(r.quality);
      return { bytes, note: r.fits ? `quality ${Math.round(r.quality * 100)}` : `still over ${formatBytes(capBytes)} at the lowest quality` };
    }
    const bytes = await save(quality);
    const over = capBytes && bytes.length > capBytes ? ` (over ${formatBytes(capBytes)}; PNG has no quality setting, try JPG)` : "";
    return { bytes, note: format === "png" ? `lossless${over}` : `quality ${Math.round(quality * 100)}` };
  } finally {
    ref.release();
  }
}

export function SocialImageResizer() {
  const [photo, setPhoto] = useState<(SvgImage & { name: string }) | null>(null);
  const [selected, setSelected] = useState<string[]>(["instagram-portrait"]);
  const [active, setActive] = useState("instagram-portrait");
  const [platform, setPlatform] = useState<string>("instagram");
  const [customW, setCustomW] = useState(1200);
  const [customH, setCustomH] = useState(800);
  const [s, setS] = useState<ResizeSettings>(DEFAULT_SETTINGS);
  const [format, setFormat] = useState<Format>("jpeg");
  const [quality, setQuality] = useState(0.9);
  const [cap, setCap] = useState(false);
  const [capMb, setCapMb] = useState(2);
  const [showSafe, setShowSafe] = useState(true);
  const [tiny, setTiny] = useState<{ key: string; img: SvgImage } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [out, setOut] = useState<ToolOutput | null>(null);
  const shot = useShotRef();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const set = <K extends keyof ResizeSettings>(k: K, v: ResizeSettings[K]) => setS((p) => ({ ...p, [k]: v }));

  const customError = sizeError(customW, customH);
  const targets = targetsFor(selected, customError ? null : { width: Math.round(customW), height: Math.round(customH) });
  const current: Target | undefined = targets.find((t) => t.id === active) ?? targets[0];

  // The blurred backdrop is a tiny cover-cropped copy, made by the native encoder.
  const cw = current?.width ?? 0;
  const ch = current?.height ?? 0;
  const tinyKey = photo && cw ? `${photo.uri}|${cw}x${ch}` : "";
  const needTiny = !!photo && !!cw && s.fit === "contain" && s.backdrop === "blur" && tiny?.key !== tinyKey;
  useEffect(() => {
    if (!needTiny || !photo) return;
    let alive = true;
    const b = blurSize(cw, ch);
    const c = pixelCrop(photo.naturalWidth, photo.naturalHeight, b.width, b.height, { focusX: 0.5, focusY: 0.5, zoom: 1 });
    (async () => {
      const ctx = ImageManipulator.manipulate(photo.uri).crop(c).resize({ width: b.width, height: b.height });
      const ref = await ctx.renderAsync();
      const saved = await ref.saveAsync({ format: SaveFormat.PNG });
      ref.release();
      ctx.release();
      if (alive) setTiny({ key: tinyKey, img: { uri: saved.uri, naturalWidth: b.width, naturalHeight: b.height } });
    })().catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [needTiny, photo, cw, ch, tinyKey]);

  const xml = photo && current ? resizeSvg(photo, current.width, current.height, s, tiny?.key === tinyKey ? tiny.img : null, currentResolver()) : "";

  const toggle = (id: string) => {
    if (selected.includes(id)) {
      if (selected.length === 1) return;
      const next = selected.filter((x) => x !== id);
      setSelected(next);
      if (active === id) setActive(next[0]);
      return;
    }
    setSelected([...selected, id]);
    setActive(id);
    const p = SIZE_BY_ID.get(id);
    if (p?.maxBytes) {
      setCap(true);
      setCapMb(p.maxBytes / 1024 / 1024);
    }
  };

  const encodeTarget = async (t: Target): Promise<{ bytes: Uint8Array; note: string }> => {
    if (!photo) throw new Error("Add a photo first.");
    const capBytes = cap && capMb > 0 ? Math.round(capMb * 1024 * 1024) : null;
    if (s.fit === "cover") {
      const crop = pixelCrop(photo.naturalWidth, photo.naturalHeight, t.width, t.height, s);
      return encodeWith(() => ImageManipulator.manipulate(photo.uri).crop(crop).resize({ width: t.width, height: t.height }).renderAsync(), format, quality, capBytes);
    }
    // "Fit" layouts are composed in the preview, captured at full size, then encoded.
    if (active !== t.id) {
      setActive(t.id);
      await new Promise((r) => setTimeout(r, 350));
    }
    const png = await exportArtboard(shot, t.width, t.height, "png");
    const tmp = writeResult(`resize-${t.id}.png`, png, "image/png");
    return encodeWith(() => ImageManipulator.manipulate(tmp.uri).renderAsync(), format, quality, capBytes);
  };

  const exportAll = async () => {
    if (!photo || !targets.length) return;
    setBusy(true);
    setErr(null);
    try {
      const ext = format === "png" ? "png" : "jpg";
      const files: SavedFile[] = [];
      const notes: string[] = [];
      for (const t of targets) {
        const { bytes, note } = await encodeTarget(t);
        files.push(writeResult(exportName(photo.name, t.id, t.width, t.height, ext), bytes, format === "png" ? "image/png" : "image/jpeg"));
        notes.push(`${t.width}×${t.height} · ${formatBytes(bytes.length)} · ${note}`);
      }
      setOut(files.length === 1 ? { kind: "file", file: files[0], summary: notes[0] } : { kind: "files", files, zipName: exportName(photo.name, "social", 0, 0, "zip").replace("-0x0", ""), summary: notes.join("\n") });
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (out) return <ResultPanel output={out} onReset={() => setOut(null)} />;

  const maxW = Math.min(screenW - 40, 520);
  const disp = current ? displaySize(current.width, current.height, maxW, Math.round(screenH * 0.45)) : { width: 1, height: 1 };
  const crop = photo && current ? coverCrop(photo.naturalWidth, photo.naturalHeight, current.width, current.height, s.focusX, s.focusY, s.zoom) : null;
  const upscaled = !!(photo && current && crop && s.fit === "cover" && (crop.w < current.width || crop.h < current.height));

  return (
    <View style={{ gap: 16 }}>
      <Card>
        {photo ? (
          <Row>
            <T variant="small" numberOfLines={1} style={{ flex: 1 }}>
              {photo.name} · {photo.naturalWidth}×{photo.naturalHeight}
            </T>
            <Button small kind="ghost" icon={X} title="Remove" accessibilityLabel="Remove photo" onPress={() => setPhoto(null)} />
          </Row>
        ) : null}
        <PhotoButtons
          compact={!!photo}
          maxSide={4096}
          label={photo ? "Replace photo" : "Choose a photo"}
          onPick={(p) => {
            setPhoto(p);
            setS((x) => ({ ...x, focusX: 0.5, focusY: 0.5, zoom: 1 }));
          }}
        />
      </Card>

      <Card>
        <T variant="label">Sizes ({selected.length} selected)</T>
        <Row wrap gap={6}>
          {[...SIZE_PLATFORMS, "custom"].map((p) => (
            <Chip key={p} label={p === "custom" ? "Custom" : PLATFORM_NAMES[p as keyof typeof PLATFORM_NAMES]} active={platform === p} onPress={() => setPlatform(p)} />
          ))}
        </Row>
        {platform === "custom" ? (
          <View style={{ gap: 8 }}>
            <Row>
              <View style={{ flex: 1 }}>
                <NumberField value={customW} integer suffix="px" onChange={setCustomW} />
              </View>
              <T>×</T>
              <View style={{ flex: 1 }}>
                <NumberField value={customH} integer suffix="px" onChange={setCustomH} />
              </View>
            </Row>
            {customError ? <Notice tone="warning">{customError}</Notice> : null}
            <Toggle label="Include the custom size" checked={selected.includes("custom")} onChange={() => toggle("custom")} />
          </View>
        ) : (
          <View style={{ gap: 6 }}>
            {presetsFor(platform).map((p) => (
              <Toggle key={p.id} label={`${p.label} · ${p.width}×${p.height}`} hint={p.use} checked={selected.includes(p.id)} onChange={() => toggle(p.id)} />
            ))}
          </View>
        )}
      </Card>

      {photo && current ? (
        <View style={{ gap: 8 }}>
          {targets.length > 1 ? (
            <Row wrap gap={6}>
              {targets.map((t) => (
                <Chip key={t.id} label={`${t.width}×${t.height}`} active={t.id === current.id} onPress={() => setActive(t.id)} />
              ))}
            </Row>
          ) : null}
          <ArtBoard
            xml={xml}
            width={current.width}
            height={current.height}
            maxWidth={maxW}
            maxHeight={Math.round(screenH * 0.45)}
            shotRef={shot}
            label={`Preview at ${current.width} by ${current.height}`}
            overlay={<GuideOverlay width={current.width} height={current.height} preset={current.preset} showSafe={showSafe} showRound={showSafe} displayW={disp.width} displayH={disp.height} />}
          />
          <T variant="small" style={{ textAlign: "center" }}>
            {current.label} · {current.width}×{current.height} · {ratioLabel(current.width, current.height)}
          </T>
          {current.preset?.safe || current.preset?.round ? <Toggle label="Show guides (not exported)" hint={current.preset?.safeNote} checked={showSafe} onChange={setShowSafe} /> : null}
          {upscaled ? <Notice tone="warning">The photo is smaller than this size, so it will be enlarged and look softer.</Notice> : null}
        </View>
      ) : null}

      {photo ? (
        <Card>
          <Segmented
            label="Fit"
            value={s.fit}
            onChange={(v) => set("fit", v)}
            options={[
              { value: "cover", label: "Fill (crop)" },
              { value: "contain", label: "Fit (no crop)" },
            ]}
          />
          {s.fit === "cover" ? (
            <>
              <StepField label="Zoom" value={s.zoom} min={1} max={4} step={0.1} onChange={(v) => set("zoom", v)} format={(v) => `${v.toFixed(1)}×`} />
              <StepField label="Focus left–right" value={s.focusX} min={0} max={1} step={0.05} onChange={(v) => set("focusX", v)} format={(v) => `${Math.round(v * 100)}%`} />
              <StepField label="Focus top–bottom" value={s.focusY} min={0} max={1} step={0.05} onChange={(v) => set("focusY", v)} format={(v) => `${Math.round(v * 100)}%`} />
            </>
          ) : (
            <>
              <Segmented
                label="Background"
                value={s.backdrop}
                onChange={(v) => set("backdrop", v)}
                options={[
                  { value: "blur", label: "Blurred photo" },
                  { value: "color", label: "Colour" },
                ]}
              />
              {s.backdrop === "color" ? <ColorField label="Background colour" value={s.bg} onChange={(v) => set("bg", v)} /> : null}
              <StepField label="Padding" value={s.padding} min={0} max={200} step={10} onChange={(v) => set("padding", v)} format={(v) => `${v} px`} />
            </>
          )}
          <Segmented
            label="Save as"
            value={format}
            onChange={setFormat}
            options={[
              { value: "jpeg", label: "JPG" },
              { value: "png", label: "PNG" },
            ]}
          />
          {format === "jpeg" ? <StepField label="Quality" value={quality} min={0.5} max={1} step={0.05} onChange={setQuality} format={(v) => `${Math.round(v * 100)}%`} /> : null}
          <Toggle label="Limit the file size" hint="Lowers JPG quality until each image fits." checked={cap} onChange={setCap} />
          {cap ? (
            <Field label="Maximum per image">
              <NumberField value={capMb} suffix="MB" onChange={setCapMb} />
            </Field>
          ) : null}
        </Card>
      ) : null}

      {err ? <Notice tone="error">{err}</Notice> : null}
      <Button title={targets.length > 1 ? `Make ${targets.length} images` : "Make image"} busy={busy} disabled={!photo || !targets.length} onPress={exportAll} />
      <T variant="small">Everything is resized on this phone. Fill mode crops with the native encoder, so the result is sharp at the exact pixel size.</T>
    </View>
  );
}
