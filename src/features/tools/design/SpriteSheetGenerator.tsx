"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Trash2, X } from "lucide-react";
import { Checkbox, Field, NumberInput, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Panel } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { GroupLabel, SmallButton, SplitTool } from "./design-ui";
import { assertCanvasSize, canvasToBlob, loadImage, makeCanvas } from "./canvas";
import { packSprites, spriteCss, spriteJson, type Packed, type SpriteLayout } from "./img-sprite";
import { CodeTabs, ErrorText, ExportButton } from "./icon-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Item = { id: number; name: string; img: HTMLImageElement; w: number; h: number; url: string };

let nextId = 1;

function drawSheet(packed: Packed, items: Item[]): HTMLCanvasElement {
  assertCanvasSize(packed.width, packed.height);
  const { canvas, ctx } = makeCanvas(packed.width, packed.height);
  packed.items.forEach((p, i) => ctx.drawImage(items[i].img, p.x, p.y, p.w, p.h));
  return canvas;
}

/** Packs many images into one PNG sprite sheet with CSS and a JSON atlas. */
export default function SpriteSheetGenerator() {
  const t = useT();
  const [items, setItems] = useState<Item[]>([]);
  const [layout, setLayout] = useState<SpriteLayout>("packed");
  const [padding, setPadding] = useState(2);
  const [columns, setColumns] = useState(0);
  const [retina, setRetina] = useState(false);
  const [prefix, setPrefix] = useState("icon");
  const [imageName, setImageName] = useState("sprite.png");
  const [error, setError] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const packed = useMemo(
    () => packSprites(items.map((i) => ({ name: i.name, w: i.w, h: i.h })), layout, padding, columns || undefined),
    [items, layout, padding, columns]
  );
  const image = imageName.trim() || "sprite.png";
  const css = items.length ? spriteCss(packed, { prefix, image, retina }) : "";
  const json = items.length ? spriteJson(packed, { image, retina }) : "";
  const tooBig = packed.width > 16384 || packed.height > 16384;

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !items.length || tooBig) return;
    const sheet = drawSheet(packed, items);
    c.width = sheet.width;
    c.height = sheet.height;
    c.getContext("2d")?.drawImage(sheet, 0, 0);
  }, [packed, items, tooBig]);

  const add = async (files: File[]) => {
    setError("");
    const loaded: Item[] = [];
    const failed: string[] = [];
    for (const f of files) {
      const url = URL.createObjectURL(f);
      try {
        const img = await loadImage(url);
        loaded.push({ id: nextId++, name: f.name, img, w: img.naturalWidth || 1, h: img.naturalHeight || 1, url });
      } catch {
        URL.revokeObjectURL(url);
        failed.push(f.name);
      }
    }
    setItems((x) => [...x, ...loaded]);
    if (failed.length) setError(t("Couldn't read {names}.", { names: failed.join(", ") }));
  };

  const zip = async () => {
    const { default: JSZip } = await import("jszip");
    const z = new JSZip();
    z.file(image, await canvasToBlob(drawSheet(packed, items)));
    z.file(image.replace(/\.png$/i, "") + ".css", css);
    z.file(image.replace(/\.png$/i, "") + ".json", json);
    return z.generateAsync({ type: "blob" });
  };

  return (
    <SplitTool
      controls={
        <>
          <FileDropZone
            compact
            multiple
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,.svg"
            title={items.length ? msg("Add more images") : msg("Choose images (PNG, SVG, JPG…)")}
            onFiles={add}
            onRejected={(f) => setError(f.length === 1 ? t("{names} isn't an image.", { names: f[0].name }) : t("{names} aren't an image.", { names: f.map((x) => x.name).join(", ") }))}
          />
          <ErrorText>{error}</ErrorText>
          {items.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <GroupLabel>{t("{count} images", { count: items.length })}</GroupLabel>
                <SmallButton
                  onClick={() => {
                    items.forEach((i) => URL.revokeObjectURL(i.url));
                    setItems([]);
                  }}
                >
                  <Trash2 size={13} />{" "}{t("Clear")}
                </SmallButton>
              </div>
              <ul className="kp-scroll max-h-44 space-y-1 overflow-auto rounded-lg border-2 border-ink p-1">
                {items.map((it) => (
                  <li key={it.id} className="flex items-center gap-2 rounded-md px-1.5 py-1 hover:bg-cream">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local object URL thumbnail */}
                    <img src={it.url} alt="" className="kp-checker h-7 w-7 shrink-0 rounded border border-ink object-contain" />
                    <span className="min-w-0 flex-1 truncate text-xs font-semibold text-ink">{it.name}</span>
                    <span className="font-mono text-[10.5px] text-ink-muted">
                      {it.w}×{it.h}
                    </span>
                    <button type="button" aria-label={t("Remove {name}", { name: it.name })} onClick={() => {
                        URL.revokeObjectURL(it.url);
                        setItems((x) => x.filter((y) => y.id !== it.id));
                      }} className="rounded p-0.5 hover:bg-coral-soft">
                      <X size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <SegmentedControl
            label={msg("Layout")}
            size="sm"
            value={layout}
            onChange={setLayout}
            options={[
              { value: "packed", label: msg("Packed") },
              { value: "grid", label: msg("Grid") },
              { value: "row", label: msg("Row") },
              { value: "column", label: msg("Column") },
            ]}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field label={msg("Padding")} htmlFor="sp-pad">
              <NumberInput id="sp-pad" min={0} max={64} value={padding} onChange={(v) => setPadding(Math.max(0, Math.min(64, Math.round(v))))} suffix="px" />
            </Field>
            {layout === "grid" && (
              <Field label={msg("Columns")} htmlFor="sp-cols" hint={msg("0 = automatic")}>
                <NumberInput id="sp-cols" min={0} max={64} value={columns} onChange={(v) => setColumns(Math.max(0, Math.min(64, Math.round(v))))} />
              </Field>
            )}
          </div>
          <Checkbox id="sp-retina" label={msg("Images are @2x (retina): halve sizes in CSS")} checked={retina} onChange={setRetina} />
          <div className="grid grid-cols-2 gap-3">
            <Field label={msg("Class prefix")} htmlFor="sp-prefix">
              <TextInput id="sp-prefix" value={prefix} onChange={(e) => setPrefix(e.target.value)} className="font-mono" />
            </Field>
            <Field label={msg("Sheet file name")} htmlFor="sp-name">
              <TextInput id="sp-name" value={imageName} onChange={(e) => setImageName(e.target.value)} className="font-mono" />
            </Field>
          </div>
        </>
      }
    >
      <Panel title={items.length ? t("Sheet · {size} px", { size: `${num(packed.width)}×${num(packed.height)}` }) : msg("Sheet")} bodyClassName="p-0">
        <div className="kp-checker kp-scroll flex h-[clamp(200px,36dvh,400px)] items-center justify-center overflow-auto p-3">
          {!items.length ? (
            <p className="rounded-lg bg-white px-3 py-2 text-sm text-ink-muted">{t("Add images to build a sprite sheet.")}</p>
          ) : tooBig ? (
            <p className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-ink">{t("The sheet would be larger than 16,384 px. Use the packed or grid layout, or fewer images.")}</p>
          ) : (
            <canvas ref={canvasRef} role="img" aria-label={t("Sprite sheet preview")} className="max-h-full max-w-full object-contain" style={{ imageRendering: "auto" }} />
          )}
        </div>
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label={msg("Download PNG")} fileName={image} disabled={!items.length || tooBig} onError={setError} make={async () => canvasToBlob(drawSheet(packed, items))} />
        <ExportButton label="PNG + CSS + JSON (ZIP)" fileName="sprite-sheet.zip" disabled={!items.length || tooBig} onError={setError} make={zip} />
      </div>
      {items.length > 0 && (
        <CodeTabs
          items={[
            { label: "CSS", code: css, fileName: image.replace(/\.png$/i, "") + ".css", mime: "text/css" },
            { label: msg("JSON atlas"), code: json, fileName: image.replace(/\.png$/i, "") + ".json", mime: "application/json" },
          ]}
        />
      )}
    </SplitTool>
  );
}
