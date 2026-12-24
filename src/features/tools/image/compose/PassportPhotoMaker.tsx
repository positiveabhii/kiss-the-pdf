"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Checkbox, Field, Notice, NumberInput, RangeInput, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { ColorField, SmallButton, SplitTool } from "../../design/design-ui";
import { ErrorText, ExportButton } from "../../design/icon-ui";
import { canvasToBlob, makeCanvas } from "../shared/image-io";
import { PHOTO_ACCEPT, usePhotos } from "./compose-ui";
import { baseName, coverCrop, dragFocus, fitWithin } from "./geometry";
import { FACE_GUIDE, PHOTO_SPECS, SHEETS, SPEC_BY_ID, applyBrightness, mmToPx, packSheet, pxToMm, setJpegDpi } from "./passport";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const CUSTOM_MM = "custom-mm";
const CUSTOM_PX = "custom-px";

type Adjust = { zoom: number; fx: number; fy: number; rotate: number; brightness: number; bg: string };

/** Draws the cropped photo at its output size. */
function renderPhoto(bmp: ImageBitmap, W: number, H: number, a: Adjust): HTMLCanvasElement {
  const layer = makeCanvas(W, H);
  const lctx = layer.getContext("2d")!;
  lctx.imageSmoothingEnabled = true;
  lctx.imageSmoothingQuality = "high";
  const s = Math.max(W / bmp.width, H / bmp.height) * a.zoom;
  let cx = a.fx * bmp.width;
  let cy = a.fy * bmp.height;
  if (!a.rotate) {
    const c = coverCrop(bmp.width, bmp.height, W, H, a.fx, a.fy, a.zoom);
    cx = c.x + c.w / 2;
    cy = c.y + c.h / 2;
  }
  lctx.translate(W / 2, H / 2);
  lctx.rotate((a.rotate * Math.PI) / 180);
  lctx.scale(s, s);
  lctx.drawImage(bmp, -cx, -cy);
  lctx.setTransform(1, 0, 0, 1, 0, 0);
  if (a.brightness) {
    const img = lctx.getImageData(0, 0, W, H);
    applyBrightness(img.data, a.brightness);
    lctx.putImageData(img, 0, 0);
  }
  // Background shows only where the photo is transparent or the straightened corners are empty.
  const out = makeCanvas(W, H);
  const ctx = out.getContext("2d")!;
  ctx.fillStyle = a.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(layer, 0, 0);
  return out;
}

function drawSheet(ctx: CanvasRenderingContext2D, photo: HTMLCanvasElement, sheet: ReturnType<typeof packSheet>, pw: number, ph: number, cutLines: boolean, line: number) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  for (const s of sheet.slots) ctx.drawImage(photo, s.x, s.y, pw, ph);
  if (cutLines) {
    ctx.strokeStyle = "#9ca3af";
    ctx.lineWidth = line;
    for (const s of sheet.slots) ctx.strokeRect(s.x - line / 2, s.y - line / 2, pw + line, ph + line);
  }
}

async function jpgWithDpi(canvas: HTMLCanvasElement, dpi: number): Promise<Blob> {
  const blob = await canvasToBlob(canvas, "image/jpeg", 0.95);
  const fixed = setJpegDpi(new Uint8Array(await blob.arrayBuffer()), dpi);
  return new Blob([fixed as BlobPart], { type: "image/jpeg" });
}

/** Crops a photo to an official passport or visa size and lays copies out on a printable sheet. */
export default function PassportPhotoMaker({ spec: initialSpec }: { spec?: string }) {
  const t = useT();
  const { photos, errors, add, clear } = usePhotos(1);
  const photo = photos[0];
  const [specId, setSpecId] = useState(initialSpec && SPEC_BY_ID.has(initialSpec) ? initialSpec : "india");
  const [mmW, setMmW] = useState(35);
  const [mmH, setMmH] = useState(45);
  const [pxW, setPxW] = useState(600);
  const [pxH, setPxH] = useState(600);
  const [dpi, setDpi] = useState(300);
  const [a, setA] = useState<Adjust>({ zoom: 1, fx: 0.5, fy: 0.4, rotate: 0, brightness: 0, bg: "#ffffff" });
  const [guides, setGuides] = useState(true);
  const [sheetId, setSheetId] = useState("4x6");
  const [count, setCount] = useState(0);
  const [cutLines, setCutLines] = useState(true);
  const [error, setError] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  const sheetRef = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const set = <K extends keyof Adjust>(k: K, v: Adjust[K]) => setA((p) => ({ ...p, [k]: v }));

  const spec = SPEC_BY_ID.get(specId);
  const W = specId === CUSTOM_PX ? Math.round(pxW) : mmToPx(spec ? spec.widthMm : mmW, dpi);
  const H = specId === CUSTOM_PX ? Math.round(pxH) : mmToPx(spec ? spec.heightMm : mmH, dpi);
  const wMm = specId === CUSTOM_PX ? pxToMm(W, dpi) : spec ? spec.widthMm : mmW;
  const hMm = specId === CUSTOM_PX ? pxToMm(H, dpi) : spec ? spec.heightMm : mmH;
  const sizeOk = W >= 50 && H >= 50 && W <= 4000 && H <= 4000;

  const sheetSpec = SHEETS.find((s) => s.id === sheetId)!;
  const margin = mmToPx(3, dpi);
  const gap = mmToPx(2, dpi);
  const sheet = useMemo(() => {
    const full = packSheet(mmToPx(sheetSpec.widthMm, dpi), mmToPx(sheetSpec.heightMm, dpi), W, H, margin, gap, 9999);
    return packSheet(mmToPx(sheetSpec.widthMm, dpi), mmToPx(sheetSpec.heightMm, dpi), W, H, margin, gap, count > 0 ? count : full.capacity);
  }, [sheetSpec, dpi, W, H, margin, gap, count]);
  const lineW = Math.max(1, Math.round(dpi / 150));

  const open = async (files: File[]) => {
    clear();
    setA((p) => ({ ...p, zoom: 1, fx: 0.5, fy: 0.4, rotate: 0 }));
    await add(files.slice(0, 1));
  };

  useEffect(() => {
    if (!photo || !sizeOk) return;
    const out = renderPhoto(photo.bitmap, W, H, a);
    const c = ref.current;
    if (c) {
      c.width = W;
      c.height = H;
      c.getContext("2d")?.drawImage(out, 0, 0);
    }
    const sc = sheetRef.current;
    if (sc && sheet.slots.length) {
      const d = fitWithin(sheet.width, sheet.height, 700);
      sc.width = d.width;
      sc.height = d.height;
      const ctx = sc.getContext("2d");
      if (ctx) {
        ctx.setTransform(d.width / sheet.width, 0, 0, d.height / sheet.height, 0, 0);
        drawSheet(ctx, out, sheet, W, H, cutLines, Math.max(lineW, sheet.width / d.width));
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
    }
  }, [photo, W, H, a, sizeOk, sheet, cutLines, lineW]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (!photo) return;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !photo) return;
    const k = W / (box.current?.clientWidth || W);
    const f = dragFocus(photo.width, photo.height, W, H, a.zoom, { x: a.fx, y: a.fy }, (e.clientX - d.x) * k, (e.clientY - d.y) * k);
    drag.current = { x: e.clientX, y: e.clientY };
    setA((p) => ({ ...p, fx: f.x, fy: f.y }));
  };

  const single = async (type: "image/jpeg" | "image/png") => {
    if (!photo) throw new Error(t("Open a photo first."));
    if (!sizeOk) throw new Error(t("Choose a size between 50 and 4000 px a side."));
    const out = renderPhoto(photo.bitmap, W, H, a);
    return type === "image/jpeg" ? jpgWithDpi(out, dpi) : canvasToBlob(out, "image/png");
  };

  const sheetJpg = async () => {
    if (!photo) throw new Error(t("Open a photo first."));
    if (!sheet.slots.length) throw new Error(t("The photo is larger than the sheet. Choose a bigger sheet or a smaller photo size."));
    const out = renderPhoto(photo.bitmap, W, H, a);
    const canvas = makeCanvas(sheet.width, sheet.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error(t("This browser couldn't create a drawing canvas."));
    drawSheet(ctx, out, sheet, W, H, cutLines, lineW);
    return jpgWithDpi(canvas, dpi);
  };

  const sheetPdf = async () => {
    if (!photo) throw new Error(t("Open a photo first."));
    if (!sheet.slots.length) throw new Error(t("The photo is larger than the sheet. Choose a bigger sheet or a smaller photo size."));
    const { PDFDocument, rgb } = await import("pdf-lib");
    const pt = (px: number) => (px / dpi) * 72;
    const doc = await PDFDocument.create();
    const jpg = await doc.embedJpg(new Uint8Array(await (await jpgWithDpi(renderPhoto(photo.bitmap, W, H, a), dpi)).arrayBuffer()));
    const page = doc.addPage([pt(sheet.width), pt(sheet.height)]);
    const pageH = pt(sheet.height);
    for (const s of sheet.slots) {
      const x = pt(s.x);
      const y = pageH - pt(s.y) - pt(H);
      page.drawImage(jpg, { x, y, width: pt(W), height: pt(H) });
      if (cutLines) page.drawRectangle({ x, y, width: pt(W), height: pt(H), borderColor: rgb(0.6, 0.6, 0.6), borderWidth: 0.4 });
    }
    doc.setTitle("Passport photo sheet");
    doc.setCreator("KissThePDF");
    return new Blob([(await doc.save()) as BlobPart], { type: "application/pdf" });
  };

  const sizeLabel = `${Number(wMm.toFixed(1))} × ${Number(hMm.toFixed(1))} mm`;
  const name = `${baseName(photo?.name ?? "photo")}-${specId}-${Math.round(wMm)}x${Math.round(hMm)}mm`;
  const g = FACE_GUIDE;

  return (
    <SplitTool
      controls={
        <>
          <FileDropZone
            compact={!!photo}
            accept={PHOTO_ACCEPT}
            title={photo ? t("Replace {name}", { name: photo.name }) : msg("Choose a photo")}
            subtitle={msg("A well-lit, front-facing photo against a plain wall works best.")}
            onFiles={(f) => void open(f)}
            onRejected={(f) => f.length && setError(t("{name}: not an image this tool can open.", { name: f[0].name }))}
          />
          {errors.map((m) => (
            <ErrorText key={m}>{m}</ErrorText>
          ))}
          <Field label={msg("Photo size")} htmlFor="pp-spec">
            <Select
              id="pp-spec"
              value={specId}
              onChange={(v) => (setSpecId(v), setCount(0))}
              options={[...PHOTO_SPECS.map((s) => ({ value: s.id, label: s.label })), { value: CUSTOM_MM, label: msg("Custom size (mm)") }, { value: CUSTOM_PX, label: msg("Custom size (pixels)") }]}
            />
          </Field>
          {specId === CUSTOM_MM && (
            <div className="grid grid-cols-2 gap-3">
              <Field label={msg("Width (mm)")} htmlFor="pp-mmw">
                <NumberInput id="pp-mmw" value={mmW} min={10} max={150} step={0.5} onChange={setMmW} />
              </Field>
              <Field label={msg("Height (mm)")} htmlFor="pp-mmh">
                <NumberInput id="pp-mmh" value={mmH} min={10} max={150} step={0.5} onChange={setMmH} />
              </Field>
            </div>
          )}
          {specId === CUSTOM_PX && (
            <div className="grid grid-cols-2 gap-3">
              <Field label={msg("Width (px)")} htmlFor="pp-pxw">
                <NumberInput id="pp-pxw" value={pxW} min={50} max={4000} onChange={setPxW} />
              </Field>
              <Field label={msg("Height (px)")} htmlFor="pp-pxh">
                <NumberInput id="pp-pxh" value={pxH} min={50} max={4000} onChange={setPxH} />
              </Field>
            </div>
          )}
          <SegmentedControl
            label={msg("Print resolution")}
            size="sm"
            value={dpi}
            onChange={setDpi}
            options={[
              { value: 300, label: "300 dpi" },
              { value: 600, label: "600 dpi" },
            ]}
          />
          <Field label={msg("Zoom")} htmlFor="pp-zoom" hint={msg("Drag the photo to centre the face in the guide.")}>
            <RangeInput id="pp-zoom" min={1} max={5} step={0.02} value={a.zoom} onChange={(v) => set("zoom", v)} format={(v) => `${v.toFixed(2)}×`} />
          </Field>
          <Field label={msg("Straighten")} htmlFor="pp-rot">
            <RangeInput id="pp-rot" min={-15} max={15} step={0.5} value={a.rotate} onChange={(v) => set("rotate", v)} format={(v) => `${v}°`} />
          </Field>
          <Field label={msg("Brightness")} htmlFor="pp-bright">
            <RangeInput id="pp-bright" min={-30} max={30} value={a.brightness} onChange={(v) => set("brightness", v)} format={(v) => `${v > 0 ? "+" : ""}${v}%`} />
          </Field>
          <ColorField id="pp-bg" label={t("Fill colour for transparent areas")} value={a.bg} onChange={(v) => set("bg", v)} />
          <p className="text-[11px] text-ink-muted">
            {t("This fills transparent pixels and the corners left by Straighten. It does not remove or replace the background behind you: take the photo against a plain light wall.")}
          </p>
          <div className="flex flex-wrap gap-3">
            <Checkbox id="pp-guides" label={msg("Face guide")} checked={guides} onChange={setGuides} />
            <SmallButton onClick={() => setA((p) => ({ ...p, zoom: 1, fx: 0.5, fy: 0.4, rotate: 0, brightness: 0 }))}>{t("Reset")}</SmallButton>
          </div>
        </>
      }
    >
      <Panel title={t("Photo · {size} · {pixels} px at {dpi} dpi", { size: sizeLabel, pixels: `${W}×${H}`, dpi: String(dpi) })} bodyClassName="bg-cream p-3">
        {photo && sizeOk ? (
          <div className="flex justify-center">
            <div
              ref={box}
              className="relative cursor-move touch-none"
              style={{ aspectRatio: `${W} / ${H}`, width: `min(100%, calc(40dvh * ${(W / H).toFixed(4)}), 340px)` }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
            >
              <canvas ref={ref} role="img" aria-label={t("Cropped passport photo")} className="block h-full w-full border-2 border-ink" />
              {guides && (
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
                  <ellipse cx={g.cx * 100} cy={(g.top + g.height / 2) * 100} rx={(g.width / 2) * 100} ry={(g.height / 2) * 100} fill="none" stroke="#5b3df5" strokeWidth={0.8} vectorEffect="non-scaling-stroke" strokeDasharray="4 3" />
                  <line x1={18} x2={82} y1={(g.top + g.height * g.eyes) * 100} y2={(g.top + g.height * g.eyes) * 100} stroke="#5b3df5" strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
                  <line x1={50} x2={50} y1={0} y2={100} stroke="#5b3df5" strokeWidth={0.5} vectorEffect="non-scaling-stroke" strokeDasharray="2 3" />
                </svg>
              )}
            </div>
          </div>
        ) : (
          <p className="p-8 text-center text-sm text-ink-muted">{photo ? t("Choose a size between 50 and 4000 px a side.") : t("Open a photo to crop it to the size you need.")}</p>
        )}
        {guides && photo && <p className="mt-2 text-center text-[11px] text-ink-muted">{t("Rough guide only: oval for the head, line for the eyes, centre line. It is not an official template.")}</p>}
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label={t("Download photo (JPG)")} fileName={`${name}.jpg`} onError={setError} disabled={!photo || !sizeOk} make={() => single("image/jpeg")} />
        <ExportButton label="PNG" fileName={`${name}.png`} onError={setError} disabled={!photo || !sizeOk} make={() => single("image/png")} />
      </div>
      <Panel title={t("Print sheet · {count} of {capacity} fit", { count: sheet.slots.length, capacity: sheet.capacity })} bodyClassName="space-y-3 p-3">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <div className="space-y-3">
            <SegmentedControl
              label={msg("Sheet")}
              size="sm"
              value={sheetId}
              onChange={(v) => (setSheetId(v), setCount(0))}
              options={SHEETS.map((s) => ({ value: s.id, label: s.label }))}
            />
            <Field label={msg("Copies")} htmlFor="pp-count" hint={t("Up to {capacity} on this sheet, 3 mm margin and 2 mm gaps.", { capacity: sheet.capacity })}>
              <NumberInput id="pp-count" value={count > 0 ? count : sheet.capacity} min={1} max={Math.max(1, sheet.capacity)} onChange={(v) => setCount(Math.max(1, Math.min(sheet.capacity, Math.round(v))))} />
            </Field>
            <Checkbox id="pp-cut" label={msg("Cut lines")} checked={cutLines} onChange={setCutLines} />
          </div>
          {photo && sheet.slots.length > 0 && (
            <canvas ref={sheetRef} role="img" aria-label={t("Print sheet with {count} photos", { count: sheet.slots.length })} className="mx-auto block max-h-[200px] w-auto max-w-full border-2 border-ink bg-white" />
          )}
        </div>
        {sheet.capacity === 0 && <Notice tone="warning">{t("This photo size is larger than the sheet.")}</Notice>}
        <div className="flex flex-wrap items-center gap-2">
          <ExportButton primary label={t("Download sheet (PDF)")} fileName={`${name}-${sheetId}-sheet.pdf`} onError={setError} disabled={!photo || !sheet.slots.length} make={sheetPdf} />
          <ExportButton label={t("Sheet JPG")} fileName={`${name}-${sheetId}-sheet.jpg`} onError={setError} disabled={!photo || !sheet.slots.length} make={sheetJpg} />
        </div>
        <p className="text-[11px] text-ink-muted">
          {t("Print the PDF at 100% or Actual size (not Fit to page) so each photo comes out at {size}. Most photo shops print a 4 × 6 in JPG at its true size.", { size: sizeLabel })}
        </p>
      </Panel>
      <Notice tone="warning">
        {t("Rules for head size, background, glasses and expression differ by country and change. Check your passport office's or embassy's current photo rules before you print or upload.")}
      </Notice>
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
