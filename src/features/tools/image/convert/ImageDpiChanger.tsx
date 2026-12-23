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
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { UserError } from "../shared/user-error";
import { rich } from "@/i18n/rich";
import type { Translate } from "@/i18n/format";

const ACCEPT = "image/jpeg,image/png,.jpg,.jpeg,.jfif,.png";

async function probe(file: File): Promise<DpiInfo> {
  try {
    return readDpi(new Uint8Array(await file.arrayBuffer()));
  } catch (e) {
    throw new UserError(msg("{name}: {reason}"), { name: file.name, reason: e instanceof Error ? e : new Error(msg("couldn't be read.")) });
  }
}

type By = "dpi" | "width";
type Unit = "cm" | "in";

const dpiText = (info: DpiInfo, t: Translate) => (info.dpiX === null ? t("no DPI stored") : info.dpiX === info.dpiY ? `${num(info.dpiX)} dpi` : `${num(info.dpiX)} × ${num(info.dpiY!)} dpi`);

/** Change the DPI stored in JPG and PNG files without touching the pixels. */
export default function ImageDpiChanger({ dpi: initialDpi }: { dpi?: number }) {
  const t = useT();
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
        label={msg("Set by")}
        size="sm"
        value={by}
        onChange={setBy}
        options={[
          { value: "dpi", label: msg("DPI value") },
          { value: "width", label: msg("Print width") },
        ]}
      />
      {by === "dpi" ? (
        <div className="space-y-2">
          <Field label={msg("New DPI")} htmlFor="dpi-value" hint={t("{min}–{max}. JPG files store whole numbers.", { min: String(MIN_DPI), max: num(MAX_DPI) })}>
            <NumberInput id="dpi-value" value={dpi} min={MIN_DPI} max={MAX_DPI} onChange={setDpi} suffix="dpi" />
          </Field>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Common DPI values")}>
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
            <Field label={msg("Print width")} htmlFor="dpi-width">
              <NumberInput id="dpi-width" value={width} min={0.1} max={10000} step={0.1} onChange={setWidth} />
            </Field>
            <SegmentedControl<Unit>
              size="sm"
              label={msg("Unit")}
              value={unit}
              onChange={setUnit}
              options={[
                { value: "cm", label: "cm" },
                { value: "in", label: msg("inches") },
              ]}
            />
          </div>
          <p className="text-[11px] leading-snug text-ink-muted">{t("Each image gets the DPI that makes it print this wide. Its height follows its own proportions.")}</p>
        </div>
      )}

      <Notice>
        {rich(t("DPI is only a note inside the file that tells printers and layout programs how big to print it. Changing it doesn't add or remove pixels, doesn't change sharpness, and leaves the file size the same (give or take 18 bytes). To change the pixel count, use <a>Resize Image</a> instead."), {
          a: (c) => (
            <Link href="/resize-image" className="font-semibold underline">
              {c}
            </Link>
          ),
        })}
      </Notice>
      {bad.length > 0 && (
        <Notice tone="warning">
          {bad.length === 1
            ? t("1 image would get a DPI outside {min}–{max}. Choose a different print width.", { min: String(MIN_DPI), max: num(MAX_DPI) })
            : t("{count} images would get a DPI outside {min}–{max}. Choose a different print width.", { count: bad.length, min: String(MIN_DPI), max: num(MAX_DPI) })}
        </Notice>
      )}

      <PrimaryButton onClick={start} disabled={batch.running || !ready.length || bad.length > 0 || (by === "dpi" ? !validDpi(dpi) : width <= 0)}>
        {batch.running ? t("Saving…") : ready.length > 1 ? t("Set DPI on {count} images", { count: ready.length }) : t("Set DPI")}
      </PrimaryButton>
    </>
  );

  return (
    <BatchFrame
      hasFiles={batch.items.length > 0}
      accept={ACCEPT}
      title={msg("Choose JPG or PNG images")}
      formatsLabel={msg("JPG · PNG · pixels never re-encoded")}
      onFiles={batch.add}
      rejectedMessage={msg("only JPG and PNG store a DPI value this tool can change. Convert WebP, GIF or AVIF to PNG first.")}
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
              {info.width}×{info.height} px · {dpiText(info, t)} → <strong>{num(d)} dpi</strong>
              {validDpi(d) && (
                <>
                  {" "}
                  · {t("prints {width} × {height} cm", { width: num(p.cmW, 1), height: num(p.cmH, 1) })} ({num(p.inW, 2)} × {num(p.inH, 2)} in)
                </>
              )}
            </>
          );
        }}
      />
    </BatchFrame>
  );
}
