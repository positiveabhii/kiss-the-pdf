"use client";

import { useState } from "react";
import Link from "@/i18n/link";
import { Field, Notice, NumberInput, PrimaryButton } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { BatchFrame, BatchList, useBatch } from "./batch-ui";
import { outName } from "./convert-core";
import { DPI_PRESETS, MAX_DPI, MIN_DPI, dpiForWidthCm, printSize, readDpi, validDpi, writeDpi, type DpiInfo } from "./dpi-core";

const ACCEPT = "image/jpeg,image/png,.jpg,.jpeg,.jfif,.png";

async function probe(file: File): Promise<DpiInfo> {
  try {
    return readDpi(new Uint8Array(await file.arrayBuffer()));
  } catch (e) {
    throw new Error(`${file.name}: ${e instanceof Error ? e.message : "couldn't be read."}`);
  }
}

type By = "dpi" | "width";
type Unit = "cm" | "in";

const dpiText = (info: DpiInfo) => (info.dpiX === null ? "no DPI stored" : info.dpiX === info.dpiY ? `${num(info.dpiX)} dpi` : `${num(info.dpiX)} × ${num(info.dpiY!)} dpi`);

/** Change the DPI stored in JPG and PNG files without touching the pixels. */
export default function ImageDpiChanger({ dpi: initialDpi }: { dpi?: number }) {
  const batch = useBatch<DpiInfo>(probe);
  const [by, setBy] = useState<By>("dpi");
  const [dpi, setDpi] = useState(initialDpi && validDpi(initialDpi) ? initialDpi : 300);
  const [width, setWidth] = useState(10);
  const [unit, setUnit] = useState<Unit>("cm");
  const key = JSON.stringify([by, dpi, width, unit]);

  /** The DPI for one file: fixed, or worked out so it prints at the chosen width. JPG stores whole numbers. */
  const dpiFor = (info: DpiInfo) => {
    const raw = by === "dpi" ? dpi : dpiForWidthCm(info.width, unit === "cm" ? width : width * 2.54);
    return info.kind === "jpeg" ? Math.round(raw) : raw;
  };
  const ready = batch.items.filter((it) => it.meta);
  const bad = ready.filter((it) => !validDpi(dpiFor(it.meta!)));

  const start = () =>
    batch.run(
      batch.items,
      async (it, taken) => {
        const info = it.meta!;
        const d = dpiFor(info);
        const out = writeDpi(new Uint8Array(await it.file.arrayBuffer()), d);
        const type = info.kind === "jpeg" ? "image/jpeg" : "image/png";
        const ext = it.file.name.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase() ?? (info.kind === "jpeg" ? "jpg" : "png");
        return {
          blob: new Blob([out as BlobPart], { type }),
          name: outName(it.file.name, `${num(d)}dpi`.replace(/[^0-9a-z.]/gi, ""), ext, taken),
          width: info.width,
          height: info.height,
          note: `${num(d)} dpi`,
        };
      },
      key
    );

  const controls = (
    <>
      <SegmentedControl<By>
        label="Set by"
        size="sm"
        value={by}
        onChange={setBy}
        options={[
          { value: "dpi", label: "DPI value" },
          { value: "width", label: "Print width" },
        ]}
      />
      {by === "dpi" ? (
        <div className="space-y-2">
          <Field label="New DPI" htmlFor="dpi-value" hint={`${MIN_DPI}–${num(MAX_DPI)}. JPG files store whole numbers.`}>
            <NumberInput id="dpi-value" value={dpi} min={MIN_DPI} max={MAX_DPI} onChange={setDpi} suffix="dpi" />
          </Field>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Common DPI values">
            {DPI_PRESETS.map((p) => (
              <Chip key={p} active={dpi === p} onClick={() => setDpi(p)}>
                {p}
              </Chip>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Print width" htmlFor="dpi-width">
              <NumberInput id="dpi-width" value={width} min={0.1} max={10000} step={0.1} onChange={setWidth} />
            </Field>
            <SegmentedControl<Unit>
              size="sm"
              label="Unit"
              value={unit}
              onChange={setUnit}
              options={[
                { value: "cm", label: "cm" },
                { value: "in", label: "inches" },
              ]}
            />
          </div>
          <p className="text-[11px] leading-snug text-ink-muted">Each image gets the DPI that makes it print this wide. Its height follows its own proportions.</p>
        </div>
      )}

      <Notice>
        DPI is only a note inside the file that tells printers and layout programs how big to print it. Changing it doesn&apos;t add or remove pixels, doesn&apos;t change sharpness, and leaves the file size the
        same (give or take 18 bytes). To change the pixel count, use{" "}
        <Link href="/resize-image" className="font-semibold underline">
          Resize Image
        </Link>{" "}
        instead.
      </Notice>
      {bad.length > 0 && (
        <Notice tone="warning">
          {bad.length === 1 ? "1 image would get" : `${bad.length} images would get`} a DPI outside {MIN_DPI}–{num(MAX_DPI)}. Choose a different print width.
        </Notice>
      )}

      <PrimaryButton onClick={start} disabled={batch.running || !ready.length || bad.length > 0 || (by === "dpi" ? !validDpi(dpi) : width <= 0)}>
        {batch.running ? "Saving…" : ready.length > 1 ? `Set DPI on ${ready.length} images` : "Set DPI"}
      </PrimaryButton>
    </>
  );

  return (
    <BatchFrame
      hasFiles={batch.items.length > 0}
      accept={ACCEPT}
      title="Choose JPG or PNG images"
      formatsLabel="JPG · PNG · pixels never re-encoded"
      onFiles={batch.add}
      rejectedMessage="only JPG and PNG store a DPI value this tool can change. Convert WebP, GIF or AVIF to PNG first."
      controls={controls}
    >
      <BatchList
        items={batch.items}
        currentKey={key}
        zipName="images-dpi.zip"
        onRemove={batch.remove}
        onClear={batch.clear}
        describe={(it) => {
          const info = it.meta!;
          const d = dpiFor(info);
          const p = printSize(info.width, info.height, d || 1);
          return (
            <>
              {info.width}×{info.height} px · {dpiText(info)} → <strong>{num(d)} dpi</strong>
              {validDpi(d) && (
                <>
                  {" "}
                  · prints {num(p.cmW, 1)} × {num(p.cmH, 1)} cm ({num(p.inW, 2)} × {num(p.inH, 2)} in)
                </>
              )}
            </>
          );
        }}
      />
    </BatchFrame>
  );
}
