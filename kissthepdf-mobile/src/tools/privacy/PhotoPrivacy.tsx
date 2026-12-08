import { Image } from "expo-image";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { File } from "expo-file-system";
import { router } from "expo-router";
import * as Linking from "expo-linking";
import { useEffect, useMemo, useRef, useState } from "react";
import { Text, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { SvgXml } from "react-native-svg";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, EyeOff, FolderOpen, Images, MapPin, Plus, ShieldCheck, Trash2, Undo2 } from "lucide-react-native";
import { assessPrivacy, flattenTags, mapLink, readGps, summarize, toDms, type Risk } from "@web/features/tools/secure/exif-info";
import { cleanName, detectImageFormat, stripImageMetadata, type StripMode } from "@web/features/tools/secure/image-metadata";
import { clampRect, nudge, rectFromPoints, redactedName, type Rect, type Region, type RedactStyle } from "@web/features/tools/secure/image-redact";
import { CATEGORIES, CATEGORY_LABEL, compileCustomRegex, redactText, TYPE_INFO, type Category, type MaskStyle, type RedactType } from "@web/features/tools/secure/text-redact";
import { CopyButton, ShareTextButton } from "@/kit/results";
import { setInbox, peekInbox, takeInbox } from "@/lib/inbox";
import { baseName, errorMessage, formatBytes, pickImageFiles, pickImages, readBytes, writeResult, type PickedFile, type SavedFile } from "@/lib/files";
import { useTheme } from "@/theme/theme";
import { FONT, RADIUS } from "@/theme/tokens";
import { Button, Card, Chip, chunky, Field, IconButton, Notice, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { ResultPanel, type ToolOutput } from "../shared/output";
import { ArtBoard, displaySize, exportArtboard, PhotoButtons, useShotRef } from "../social/ui";
import type { SvgImage } from "../social/svg-canvas";
import { leftoverMetadata, readImageMetadata } from "./exif-read";
import { decodePng } from "./png-decode";
import { cellColors, CELL, gridFor, outlineSvg, redactSvg, type RegionFill } from "./redact-core";

/* ============================================================ input */

/** Original image files: from Files (bytes untouched) or the photo library. Shared files come in through the inbox. */
function useOriginals(multiple: boolean) {
  const [files, setFiles] = useState<PickedFile[]>(() => peekInbox().filter((f) => f.mimeType.startsWith("image/")).slice(0, multiple ? 50 : 1));
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    takeInbox(["image/"]);
  }, []);
  const run = (fn: () => Promise<PickedFile[]>) => async () => {
    setErr(null);
    try {
      const got = await fn();
      if (got.length) setFiles((x) => (multiple ? [...x, ...got] : got.slice(0, 1)));
    } catch (e) {
      setErr(errorMessage(e));
    }
  };
  return { files, setFiles, err, fromFiles: run(() => pickImageFiles(multiple)), fromPhotos: run(() => pickImages({ multiple })) };
}

function OriginalButtons({ input, label }: { input: ReturnType<typeof useOriginals>; label: string }) {
  return (
    <View style={{ gap: 8 }}>
      <Button icon={FolderOpen} title={label} onPress={input.fromFiles} />
      <Button kind="secondary" icon={Images} title="From the photo library" onPress={input.fromPhotos} />
      <T variant="small">Files gives the original file with all its metadata. The photo library picker may hand over a copy (and on Android it often leaves out the location already).</T>
      {input.err ? <Notice tone="error">{input.err}</Notice> : null}
    </View>
  );
}

const RISK_COLOR = (c: ReturnType<typeof useTheme>, l: Risk["level"]) => (l === "high" ? c.dangerSoft : l === "medium" ? c.warnSoft : c.accentSoft);

/* ======================================================= EXIF viewer */

export function ExifViewer() {
  const c = useTheme();
  const input = useOriginals(false);
  const file = input.files[0];
  const [state, setState] = useState<{ uri: string; read: ReturnType<typeof readImageMetadata> | null; error: string | null } | null>(null);
  const [tab, setTab] = useState<"summary" | "tags">("summary");

  useEffect(() => {
    if (!file) return;
    let alive = true;
    readBytes(file.uri)
      .then((b) => alive && setState({ uri: file.uri, read: readImageMetadata(b), error: null }))
      .catch((e) => alive && setState({ uri: file.uri, read: null, error: errorMessage(e) }));
    return () => {
      alive = false;
    };
  }, [file]);

  const read = state?.uri === file?.uri ? state?.read : null;
  const segments = read?.segments ?? null;
  const summary = useMemo(() => (segments ? summarize(segments) : []), [segments]);
  const rows = useMemo(() => (segments ? flattenTags(segments) : []), [segments]);
  const risks = useMemo(() => (segments ? assessPrivacy(segments, { hasThumbnail: read?.hasThumbnail }) : []), [segments, read?.hasThumbnail]);
  const gps = segments ? readGps(segments) : null;

  if (!file) {
    return (
      <View style={{ gap: 12 }}>
        <OriginalButtons input={input} label="Choose a photo file" />
        <Notice>The photo is read on this phone. Nothing is uploaded and no map is loaded unless you tap Open map.</Notice>
      </View>
    );
  }

  const allText = rows.map((r) => `${r.segment}\t${r.tag}\t${r.value}`).join("\n");
  return (
    <View style={{ gap: 14 }}>
      <Card>
        <Row>
          <Image source={{ uri: file.uri }} style={{ width: 64, height: 64, borderRadius: 8 }} contentFit="cover" accessibilityIgnoresInvertColors />
          <View style={{ flex: 1 }}>
            <T variant="bodyBold" numberOfLines={1}>
              {file.name}
            </T>
            <T variant="small">{[read?.format.toUpperCase(), file.size ? formatBytes(file.size) : null].filter(Boolean).join(" · ")}</T>
          </View>
        </Row>
        <Row wrap>
          <Button small kind="secondary" title="Another photo" onPress={() => input.setFiles([])} />
          {segments ? (
            <Button
              small
              icon={EyeOff}
              title="Remove metadata"
              onPress={() => {
                setInbox([file]);
                router.push("/tool/exif-remover");
              }}
            />
          ) : null}
        </Row>
      </Card>
      {state?.error && state.uri === file.uri ? <Notice tone="error">{state.error}</Notice> : null}
      {read && !segments ? (
        <Notice tone="success" title="No metadata found">
          {read.format === "unknown" ? "This file type isn't supported. The viewer reads JPEG, PNG, WebP, HEIC, AVIF and TIFF images." : "This photo carries no EXIF, GPS, XMP or IPTC data that the app can read."}
        </Notice>
      ) : null}
      {segments ? (
        <>
          <View style={{ gap: 8 }}>
            <T variant="heading">What this photo gives away</T>
            {risks.length ? (
              risks.map((r, i) => (
                <View key={i} style={{ padding: 10, borderRadius: RADIUS.md, borderWidth: 2, borderColor: c.border, backgroundColor: RISK_COLOR(c, r.level), gap: 2 }}>
                  <T variant="bodyBold" color={c.onPastel}>
                    {r.level === "high" ? "High · " : r.level === "medium" ? "Medium · " : "Low · "}
                    {r.title}
                  </T>
                  <T variant="small" color={c.onPastel}>
                    {r.detail}
                  </T>
                </View>
              ))
            ) : (
              <Notice tone="success">Nothing personal found: only technical details.</Notice>
            )}
          </View>
          {gps ? (
            <Card tint={c.dangerSoft}>
              <Row>
                <MapPin size={18} color={c.ink} />
                <T variant="bodyBold">Location</T>
              </Row>
              <T variant="mono">
                {gps.latitude.toFixed(6)}, {gps.longitude.toFixed(6)}
              </T>
              <T variant="small">
                {toDms(gps.latitude, true)} · {toDms(gps.longitude, false)}
                {gps.altitude !== undefined ? ` · ${Math.round(gps.altitude)} m` : ""}
              </T>
              <Row wrap>
                <CopyButton text={`${gps.latitude.toFixed(6)}, ${gps.longitude.toFixed(6)}`} label="Copy" />
                <Button small kind="secondary" title="Open map" accessibilityLabel="Open the location on OpenStreetMap in your browser" onPress={() => void Linking.openURL(mapLink(gps))} />
              </Row>
            </Card>
          ) : null}
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: "summary", label: "Summary" },
              { value: "tags", label: `All tags (${rows.length})` },
            ]}
          />
          {tab === "summary" ? (
            <Card>
              {summary.length ? (
                summary.map((s) => (
                  <Row key={s.label} style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                    <T variant="small">{s.label}</T>
                    <T style={{ flex: 1, textAlign: "right" }} selectable>
                      {s.value}
                    </T>
                  </Row>
                ))
              ) : (
                <T variant="small">No camera details. See All tags.</T>
              )}
            </Card>
          ) : (
            <Card>
              {rows.map((r, i) => (
                <View key={i} style={{ paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: c.borderSubtle }}>
                  <T variant="small">
                    {r.segment} · {r.tag}
                  </T>
                  <Text selectable style={{ fontFamily: FONT.body, fontSize: 14, color: c.ink }}>
                    {r.value}
                  </Text>
                </View>
              ))}
              <Row wrap>
                <CopyButton text={allText} label="Copy all" />
                <ShareTextButton text={allText} fileName={`${baseName(file.name)}-metadata.txt`} label="Share as text" />
              </Row>
            </Card>
          )}
        </>
      ) : null}
    </View>
  );
}

/* ====================================================== EXIF remover */

type CleanOut = { file: SavedFile; note: string };

export function ExifRemover() {
  const input = useOriginals(true);
  const [mode, setMode] = useState<StripMode>("all");
  const [keepColor, setKeepColor] = useState(true);
  const [keepOrientation, setKeepOrientation] = useState(true);
  const [convert, setConvert] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [out, setOut] = useState<ToolOutput | null>(null);

  if (out) return <ResultPanel output={out} onReset={() => (setOut(null), input.setFiles([]))} />;
  if (!input.files.length) return <OriginalButtons input={input} label="Choose photo files" />;

  const cleanOne = async (f: PickedFile): Promise<CleanOut> => {
    const bytes = await readBytes(f.uri);
    const format = detectImageFormat(bytes);
    if (format === "jpeg" || format === "png" || format === "webp") {
      const r = stripImageMetadata(bytes, { mode, keepColorProfile: keepColor, keepOrientation });
      // Read the result back and refuse anything that still carries what we promised to remove.
      const check = readImageMetadata(r.data).segments;
      const left = mode === "all" ? leftoverMetadata(r.data) : check && readGps(check) ? ["GPS"] : check?.gps ? ["gps"] : [];
      if (left.length) throw new Error(`${f.name}: some metadata couldn't be removed (${left.join("; ")}). The file wasn't saved.`);
      const removed = r.removed.length ? r.removed.map((x) => `${x.label} (${formatBytes(x.bytes)})`).join(", ") : "nothing to remove";
      const saved = writeResult(cleanName(f.name), r.data, f.mimeType.startsWith("image/") ? f.mimeType : `image/${format}`);
      return { file: saved, note: `${f.name}: ${mode === "location" ? (r.gpsRemoved ? "location removed" : "no GPS found") : "cleaned"} losslessly. Removed ${removed}.${r.orientationKept ? " Orientation kept." : ""}` };
    }
    if ((format === "heic" || format === "avif" || format === "tiff" || format === "gif" || format === "bmp") && convert) {
      // No lossless path: re-encode the pixels as JPEG, which carries no metadata, then double-check.
      const ctx = ImageManipulator.manipulate(f.uri);
      const ref = await ctx.renderAsync();
      let data: Uint8Array;
      try {
        const saved = await ref.saveAsync({ format: SaveFormat.JPEG, compress: 0.95 });
        data = await new File(saved.uri).bytes();
      } finally {
        ref.release();
        ctx.release();
      }
      const r = stripImageMetadata(data, { mode: "all", keepColorProfile: true, keepOrientation: false });
      if (leftoverMetadata(r.data).length) throw new Error(`${f.name}: the converted copy still had metadata. The file wasn't saved.`);
      const saved = writeResult(`${baseName(f.name)}-clean.jpg`, r.data, "image/jpeg");
      return { file: saved, note: `${f.name}: ${format.toUpperCase()} converted to JPEG (quality 95) without metadata. This re-encodes the pixels.` };
    }
    throw new Error(stripErrorFor(f.name, bytes));
  };

  const run = async () => {
    setBusy(true);
    setErr(null);
    try {
      const done: CleanOut[] = [];
      const failed: string[] = [];
      for (const f of input.files) {
        try {
          done.push(await cleanOne(f));
        } catch (e) {
          failed.push(errorMessage(e));
        }
      }
      if (!done.length) throw new Error(failed.join("\n"));
      const summary = done.map((d) => d.note).join("\n");
      const warning = failed.length ? `Not cleaned:\n${failed.join("\n")}` : undefined;
      setOut(done.length === 1 ? { kind: "file", file: done[0].file, summary, warning } : { kind: "files", files: done.map((d) => d.file), zipName: "photos-clean.zip", summary, warning });
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: 14 }}>
      <Card>
        <T variant="label">
          {input.files.length} photo{input.files.length === 1 ? "" : "s"}
        </T>
        {input.files.map((f, i) => (
          <Row key={`${f.uri}-${i}`}>
            <T style={{ flex: 1 }} numberOfLines={1}>
              {f.name}
            </T>
            <T variant="small">{f.size ? formatBytes(f.size) : ""}</T>
            <IconButton icon={Trash2} label={`Remove ${f.name}`} onPress={() => input.setFiles((x) => x.filter((_, j) => j !== i))} />
          </Row>
        ))}
        <Row wrap>
          <Button small kind="secondary" icon={Plus} title="Add files" onPress={input.fromFiles} />
          <Button small kind="secondary" icon={Images} title="Add photos" onPress={input.fromPhotos} />
        </Row>
      </Card>
      <Card>
        <Segmented
          label="Remove"
          value={mode}
          onChange={setMode}
          options={[
            { value: "all", label: "All metadata" },
            { value: "location", label: "Only location" },
          ]}
        />
        <T variant="small">{mode === "all" ? "Removes EXIF, GPS, XMP, IPTC, comments, text chunks, thumbnails and hidden extras (like motion-photo video)." : "Keeps camera details and dates; removes the GPS block, plus XMP and IPTC, which can also hold places."}</T>
        <Toggle label="Keep the colour profile" hint="So colours look the same. It doesn't identify you." checked={keepColor} onChange={setKeepColor} />
        {mode === "all" ? <Toggle label="Keep the orientation" hint="So the photo isn't shown sideways." checked={keepOrientation} onChange={setKeepOrientation} /> : null}
        <Toggle label="Convert HEIC and other formats to JPEG" hint="They can't be cleaned losslessly; the copy is re-encoded at high quality." checked={convert} onChange={setConvert} />
      </Card>
      {err ? <Notice tone="error">{err}</Notice> : null}
      <Button icon={ShieldCheck} title={`Clean ${input.files.length} photo${input.files.length === 1 ? "" : "s"}`} busy={busy} onPress={run} />
      <T variant="small">JPEG, PNG and WebP are rebuilt from their own bytes without the metadata, so image quality doesn't change. Each result is read back and checked before it's saved.</T>
    </View>
  );
}

function stripErrorFor(name: string, bytes: Uint8Array): string {
  try {
    stripImageMetadata(bytes);
    return `${name}: couldn't be cleaned.`;
  } catch (e) {
    return `${name}: ${errorMessage(e)}`;
  }
}

/* ===================================================== image redact */

const REDACT_MAX_SIDE = 3000;
const STYLES: { value: RedactStyle; label: string }[] = [
  { value: "box", label: "Black box" },
  { value: "pixelate", label: "Pixelate" },
  { value: "blur", label: "Blur" },
];

/** Prepares the pixelate or blur fill of one region with the native encoder. */
async function makeFill(photo: SvgImage, r: Region): Promise<RegionFill> {
  const { cols, rows } = gridFor(r);
  const crop = { originX: r.x, originY: r.y, width: r.w, height: r.h };
  const w = r.style === "pixelate" ? cols * CELL : cols;
  const h = r.style === "pixelate" ? rows * CELL : rows;
  const ctx = ImageManipulator.manipulate(photo.uri).crop(crop).resize({ width: w, height: h });
  const ref = await ctx.renderAsync();
  try {
    const saved = await ref.saveAsync({ format: SaveFormat.PNG });
    if (r.style === "blur") return { blur: { uri: saved.uri, naturalWidth: w, naturalHeight: h } };
    return { cells: cellColors(decodePng(await new File(saved.uri).bytes()), cols, rows) };
  } finally {
    ref.release();
    ctx.release();
  }
}

export function ImageRedact() {
  const c = useTheme();
  const [photo, setPhoto] = useState<(SvgImage & { name: string }) | null>(null);
  const [regions, setRegions] = useState<Region[]>([]);
  const [history, setHistory] = useState<Region[][]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [style, setStyle] = useState<RedactStyle>("box");
  const [format, setFormat] = useState<"jpg" | "png">("jpg");
  const [fills, setFills] = useState<Map<number, RegionFill>>(new Map());
  const [draft, setDraft] = useState<Rect | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [out, setOut] = useState<ToolOutput | null>(null);
  const fillKeys = useRef(new Map<number, string>());
  const shot = useShotRef();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const W = photo?.naturalWidth ?? 1;
  const H = photo?.naturalHeight ?? 1;
  const disp = displaySize(W, H, Math.min(screenW - 40, 560), Math.round(screenH * 0.55));
  const k = W / disp.width;

  // Make the pixelate/blur fill for each region whose geometry or style changed.
  useEffect(() => {
    if (!photo) return;
    let alive = true;
    for (const r of regions) {
      const key = `${r.x},${r.y},${r.w},${r.h},${r.style}`;
      if (r.style === "box" || fillKeys.current.get(r.id) === key) continue;
      fillKeys.current.set(r.id, key);
      makeFill(photo, r)
        .then((f) => alive && setFills((m) => new Map(m).set(r.id, f)))
        .catch((e) => alive && setErr(errorMessage(e)));
    }
    return () => {
      alive = false;
    };
  }, [regions, photo]);

  const commit = (next: Region[]) => {
    setHistory((h) => [...h.slice(-30), regions]);
    setRegions(next);
  };
  const addRegion = (r: Rect) => {
    if (r.w < 4 || r.h < 4) return;
    // Never reuse an id that has (or had) a pixelate/blur fill.
    const id = Math.max(0, ...regions.map((x) => x.id), ...fills.keys()) + 1;
    commit([...regions, { id, ...r, style }]);
    setSelected(id);
  };
  const sel = regions.find((r) => r.id === selected) ?? null;
  const updateSel = (patch: Partial<Region>) => sel && commit(regions.map((r) => (r.id === sel.id ? { ...r, ...patch } : r)));

  // Drag to draw a new area; a tap (almost no movement) selects the area under the finger.
  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(0)
    .onUpdate((e) => setDraft(rectFromPoints((e.x - e.translationX) * k, (e.y - e.translationY) * k, e.x * k, e.y * k, W, H)))
    .onEnd((e) => {
      setDraft(null);
      const sx = (e.x - e.translationX) * k;
      const sy = (e.y - e.translationY) * k;
      if (Math.abs(e.translationX) < 6 && Math.abs(e.translationY) < 6) {
        const hit = [...regions].reverse().find((r) => sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.y + r.h);
        setSelected(hit?.id ?? null);
        return;
      }
      addRegion(rectFromPoints(sx, sy, e.x * k, e.y * k, W, H));
    })
    .onFinalize(() => setDraft(null));

  if (out) return <ResultPanel output={out} onReset={() => (setOut(null), setPhoto(null), setRegions([]), setFills(new Map()), fillKeys.current.clear())} />;
  if (!photo) {
    return (
      <View style={{ gap: 12 }}>
        <PhotoButtons
          maxSide={REDACT_MAX_SIDE}
          label="Choose an image"
          onPick={(p) => {
            setPhoto(p);
            setFormat(/\.png$/i.test(p.name) ? "png" : "jpg");
          }}
        />
        <Notice>Draw boxes over faces, names, number plates or account numbers. Everything happens on this phone, and the saved image has no metadata.</Notice>
      </View>
    );
  }

  const xml = redactSvg(photo, regions, fills);
  const pending = regions.some((r) => r.style !== "box" && !fills.has(r.id));
  const step = Math.max(4, Math.round(Math.max(W, H) / 100));
  const move = (key: string, resize: boolean) => {
    if (!sel) return;
    const r = nudge(sel, key, step, resize, W, H);
    if (r) updateSel(r);
  };

  return (
    <View style={{ gap: 14 }}>
      <View style={{ alignSelf: "center" }}>
        <ArtBoard xml={xml} width={W} height={H} maxWidth={disp.width} maxHeight={disp.height} shotRef={shot} label={`Image with ${regions.length} redacted area${regions.length === 1 ? "" : "s"}`} />
        <GestureDetector gesture={pan}>
          <View accessible={false} style={{ position: "absolute", left: 2, top: 2, width: disp.width, height: disp.height }}>
            <SvgXml xml={outlineSvg(W, H, regions, selected, draft, disp.width, disp.height)} width={disp.width} height={disp.height} pointerEvents="none" />
          </View>
        </GestureDetector>
      </View>
      <T variant="small" style={{ textAlign: "center" }}>
        Drag on the image to cover an area. Tap an area to select it. {W}×{H} px.
      </T>
      <Card>
        <Segmented label="New areas" value={style} onChange={setStyle} options={STYLES} />
        <T variant="small">Black boxes are the safest. Pixelate and blur use large blocks so text can't be read back.</T>
        <Row wrap>
          <Button small kind="secondary" icon={Plus} title="Add area" accessibilityLabel="Add an area in the middle of the image" onPress={() => addRegion(clampRect({ x: W * 0.35, y: H * 0.4, w: W * 0.3, h: H * 0.2 }, W, H))} />
          <Button
            small
            kind="secondary"
            icon={Undo2}
            title="Undo"
            disabled={!history.length}
            onPress={() => {
              setRegions(history[history.length - 1] ?? []);
              setHistory((h) => h.slice(0, -1));
            }}
          />
          {regions.length ? <Button small kind="ghost" title="Clear all" onPress={() => commit([])} /> : null}
        </Row>
      </Card>
      {sel ? (
        <Card>
          <Row style={{ justifyContent: "space-between" }}>
            <T variant="label">Selected area</T>
            <IconButton icon={Trash2} label="Delete the selected area" onPress={() => (commit(regions.filter((r) => r.id !== sel.id)), setSelected(null))} />
          </Row>
          <Segmented value={sel.style} onChange={(v: RedactStyle) => updateSel({ style: v })} options={STYLES} />
          <T variant="small">Move</T>
          <Row wrap>
            <IconButton icon={ArrowLeft} label="Move left" onPress={() => move("ArrowLeft", false)} />
            <IconButton icon={ArrowUp} label="Move up" onPress={() => move("ArrowUp", false)} />
            <IconButton icon={ArrowDown} label="Move down" onPress={() => move("ArrowDown", false)} />
            <IconButton icon={ArrowRight} label="Move right" onPress={() => move("ArrowRight", false)} />
          </Row>
          <T variant="small">Resize</T>
          <Row wrap>
            <IconButton icon={ArrowLeft} label="Narrower" onPress={() => move("ArrowLeft", true)} />
            <IconButton icon={ArrowRight} label="Wider" onPress={() => move("ArrowRight", true)} />
            <IconButton icon={ArrowUp} label="Shorter" onPress={() => move("ArrowUp", true)} />
            <IconButton icon={ArrowDown} label="Taller" onPress={() => move("ArrowDown", true)} />
          </Row>
          <T variant="small">
            {sel.w}×{sel.h} px at {sel.x}, {sel.y}
          </T>
        </Card>
      ) : null}
      <Card>
        <Segmented
          label="Save as"
          value={format}
          onChange={setFormat}
          options={[
            { value: "jpg", label: "JPG" },
            { value: "png", label: "PNG" },
          ]}
        />
      </Card>
      {err ? <Notice tone="error">{err}</Notice> : null}
      <Button
        icon={EyeOff}
        title="Save redacted image"
        busy={busy}
        disabled={!regions.length || pending}
        onPress={async () => {
          setBusy(true);
          setErr(null);
          try {
            setSelected(null);
            const captured = await exportArtboard(shot, W, H, format, 0.92);
            // The capture is a fresh encode; strip anything the encoder added and verify.
            const r = stripImageMetadata(captured, { mode: "all", keepColorProfile: true, keepOrientation: false });
            const left = leftoverMetadata(r.data);
            if (left.length) throw new Error(`The image still had metadata (${left.join("; ")}). It wasn't saved.`);
            const saved = writeResult(redactedName(photo.name, format), r.data, format === "png" ? "image/png" : "image/jpeg");
            setOut({ kind: "file", file: saved, summary: `${regions.length} area${regions.length === 1 ? "" : "s"} covered · ${W}×${H} px · no metadata (checked).` });
          } catch (e) {
            setErr(errorMessage(e));
          } finally {
            setBusy(false);
          }
        }}
      />
      {pending ? <T variant="small">Preparing pixelate and blur areas…</T> : null}
      <Button kind="ghost" title="Choose a different image" onPress={() => (setPhoto(null), setRegions([]), setHistory([]), setFills(new Map()), fillKeys.current.clear())} />
      <T variant="small" color={c.inkMuted}>
        Large photos are prepared at up to {REDACT_MAX_SIDE.toLocaleString()} px on the long side.
      </T>
    </View>
  );
}

/* ===================================================== text redactor */

const TEXT_SAMPLE = `Hi team,

Customer: Priya Sharma, priya.sharma@example.com, +91 98765 43210
Billing: card 4111 1111 1111 1111 (exp 08/27), IBAN GB82 WEST 1234 5698 7654 32
KYC: PAN ABCPE1234F, Aadhaar 4987 1234 5679
US contact: (555) 123-4567, SSN 123-45-6789

Logs from 192.168.1.20 and 2001:db8::8a2e:370:7334 show the deploy used
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE and password = "S3cr3t-Pa55word!".

Thanks, Rahul`;

const MASKS: { value: MaskStyle; label: string }[] = [
  { value: "label", label: "Type label: [EMAIL]" },
  { value: "pseudonym", label: "Numbered: [EMAIL_1]" },
  { value: "redacted", label: "[REDACTED]" },
  { value: "block", label: "Black bars: ████" },
  { value: "partial", label: "Partial: ****1111" },
];

export function TextRedactor() {
  const c = useTheme();
  const [input, setInput] = useState("");
  const [cats, setCats] = useState<Category[]>([...CATEGORIES]);
  const [style, setStyle] = useState<MaskStyle>("label");
  const [words, setWords] = useState("");
  const [regex, setRegex] = useState("");
  const regexError = useMemo(() => {
    if (!regex.trim()) return null;
    try {
      compileCustomRegex(regex);
      return null;
    } catch (e) {
      return errorMessage(e);
    }
  }, [regex]);
  const result = useMemo(() => redactText(input, { categories: cats, style, customWords: words, customRegex: regexError ? undefined : regex }), [input, cats, style, words, regex, regexError]);
  const counts = Object.entries(result.counts) as [RedactType, number][];

  return (
    <View style={{ gap: 14 }}>
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="label">Text</T>
          <Row>
            <Button small kind="secondary" title="Sample" onPress={() => setInput(TEXT_SAMPLE)} />
            {input ? <Button small kind="ghost" title="Clear" onPress={() => setInput("")} /> : null}
          </Row>
        </Row>
        <TextField value={input} onChangeText={setInput} multiline style={{ minHeight: 160, maxHeight: 320 }} placeholder="Paste text with emails, phone numbers, card numbers, keys…" accessibilityLabel="Text to redact" autoCapitalize="none" />
      </Card>
      <Card>
        <T variant="label">Find</T>
        <Row wrap gap={6}>
          {CATEGORIES.map((cat) => (
            <Chip key={cat} label={CATEGORY_LABEL[cat]} active={cats.includes(cat)} onPress={() => setCats((x) => (x.includes(cat) ? x.filter((y) => y !== cat) : [...x, cat]))} />
          ))}
        </Row>
        <Field label="Replace with">
          <Select title="Replace with" value={style} onChange={setStyle} options={MASKS} />
        </Field>
        <Field label="Also hide these words" hint="Comma or line separated; whole words, any case.">
          <TextField value={words} onChangeText={setWords} placeholder="e.g. Priya, Project Falcon" />
        </Field>
        <Field label="Custom pattern (regular expression)">
          <TextField value={regex} onChangeText={setRegex} mono autoCapitalize="none" placeholder="e.g. INV-\d{6}" />
        </Field>
        {regexError ? <Notice tone="error">{regexError}</Notice> : null}
      </Card>
      <Card>
        <T variant="label">Redacted</T>
        <View style={[chunky(c, "sm"), { boxShadow: "none", padding: 12, minHeight: 80 }]}>
          {result.output ? (
            <Text selectable style={{ fontFamily: FONT.body, fontSize: 15, lineHeight: 21, color: c.ink }}>
              {result.segments.map((s, i) =>
                s.finding ? (
                  <Text key={i} style={{ backgroundColor: c.highlight, color: c.onPastel, fontFamily: FONT.bodyBold }}>
                    {s.text}
                  </Text>
                ) : (
                  s.text
                )
              )}
            </Text>
          ) : (
            <T variant="small">The redacted text appears here.</T>
          )}
        </View>
        <T variant="small">{result.findings.length ? `${result.findings.length} found: ${counts.map(([t, n]) => `${TYPE_INFO[t].label} ${n}`).join(", ")}` : "Nothing found yet."}</T>
        {result.warning ? <Notice tone="warning">{result.warning}</Notice> : null}
        <Row wrap>
          <CopyButton text={result.output} label="Copy" small={false} />
          <ShareTextButton text={result.output} fileName="redacted.txt" label="Share" />
        </Row>
      </Card>
      <T variant="small">Pattern matching on this phone; nothing is sent anywhere. Check the result before sharing: unusual formats can slip through.</T>
    </View>
  );
}
