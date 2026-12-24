"use client";

import { useEffect, useState } from "react";

import { FileDropZone } from "../../core/FileDropZone";
import { Checkbox, Field, Notice, RangeInput, TextInput } from "../../core/ui";
import { TemplateGallery } from "../../kit/templates/TemplateGallery";
import { handFontCss, useHandFonts } from "./handwriting";
import { processUpload, renderStyledSignature, type SignatureImage } from "./signature-image";
import { SIGNATURE_STYLES } from "./signature-styles";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** Ink colours people actually sign with, plus a custom picker. */
export const INK_COLORS = [
  { value: "#111827", label: msg("Black") },
  { value: "#1d3fb8", label: msg("Blue") },
  { value: "#0b2a6f", label: msg("Navy") },
];

export function InkPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const t = useT();
  return (
    <div className="flex items-center gap-2">
      {INK_COLORS.map((c) => (
        <button
          key={c.value}
          type="button"
          aria-label={t(c.label)}
          aria-pressed={value === c.value}
          onClick={() => onChange(c.value)}
          className={`h-7 w-7 rounded-full border-2 ${value === c.value ? "border-ink" : "border-white ring-1 ring-violet"}`}
          style={{ backgroundColor: c.value }}
        />
      ))}
      <input
        type="color"
        aria-label={t("Custom colour")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-7 w-9 p-0.5 bg-white border-2 border-ink rounded cursor-pointer"
      />
    </div>
  );
}

/**
 * "Type your signature": your name in one of the handwriting styles from the
 * site's own font library. Picking a style also sets its ink; the ink picker
 * can still change it.
 */
export function TypedSignatureInput({
  color,
  onColor,
  onImage,
  defaultText = "",
}: {
  color: string;
  onColor: (c: string) => void;
  onImage: (img: SignatureImage | null) => void;
  defaultText?: string;
}) {
  const t = useT();
  const [styleId, setStyleId] = useState(SIGNATURE_STYLES[0].id);
  const [text, setText] = useState(defaultText);
  const style = SIGNATURE_STYLES.find((s) => s.id === styleId) ?? SIGNATURE_STYLES[0];
  const ready = useHandFonts(SIGNATURE_STYLES.map((s) => s.font));
  const sample = text.trim() || "Jane Doe";

  useEffect(() => {
    let cancelled = false;
    if (!text.trim()) {
      onImage(null);
      return;
    }
    const timer = setTimeout(() => {
      void renderStyledSignature(text.trim(), style, color).then((img) => {
        if (!cancelled) onImage(img);
        else if (img) URL.revokeObjectURL(img.url);
      });
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [text, style, color, onImage]);

  return (
    <div className="space-y-3">
      <Field label={msg("Your name")} htmlFor="sig-typed">
        <TextInput id="sig-typed" value={text} onChange={(e) => setText(e.target.value)} placeholder="Jane Doe" maxLength={60} />
      </Field>
      <div className="kp-scroll max-h-[320px] overflow-y-auto pr-1">
        <TemplateGallery
          title={msg("Signature styles")}
          templates={SIGNATURE_STYLES}
          selectedId={styleId}
          onSelect={(s) => {
            setStyleId(s.id);
            onColor(s.color);
          }}
          columns="grid-cols-2 sm:grid-cols-3"
          previewClassName="h-16"
          renderPreview={(s) => (
            <span
              className="kp-light absolute inset-0 flex items-center justify-center overflow-hidden bg-white px-2"
              style={{ color: s.color, opacity: ready.has(s.font) ? 1 : 0.35 }}
            >
              <span
                className="block max-w-full truncate leading-[1.6]"
                style={{
                  font: handFontCss(s.font, Math.round(26 * s.scale)),
                  transform: s.slant ? `skewX(${-s.slant}deg)` : undefined,
                  borderBottom: s.finish === "line" ? `1.5px solid ${s.color}` : undefined,
                }}
              >
                {sample}
              </span>
            </span>
          )}
        />
      </div>
      <p className="text-[11px] text-ink-muted">
        {t("Styles use open-licence handwriting fonts served by this site; your name never leaves your browser.")}
      </p>
    </div>
  );
}

/** Upload a photo/scan of a signature; optionally knock out the paper. */
export function UploadSignatureInput({ onImage }: { onImage: (img: SignatureImage | null) => void }) {
  const t = useT();
  const [file, setFile] = useState<File | null>(null);
  const [removeBg, setRemoveBg] = useState(true);
  const [threshold, setThreshold] = useState(200);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!file) {
      onImage(null);
      return;
    }
    const timer = setTimeout(() => {
      processUpload(file, { removeBackground: removeBg, threshold })
        .then((img) => {
          if (cancelled) {
            if (img) URL.revokeObjectURL(img.url);
            return;
          }
          setError(img ? null : msg("Nothing was left after removing the background. Lower the threshold."));
          onImage(img);
        })
        .catch(() => {
          if (!cancelled) {
            setError(msg("This image couldn't be read. Use a PNG or JPG."));
            onImage(null);
          }
        });
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [file, removeBg, threshold, onImage]);

  return (
    <div className="space-y-3">
      <FileDropZone
        accept="image/png,image/jpeg,.png,.jpg,.jpeg"
        compact={!!file}
        title={file ? t("Replace image ({name})", { name: file.name }) : msg("Choose a signature image")}
        formatsLabel={msg("PNG or JPG · stays on this device")}
        onFiles={([f]) => setFile(f)}
        onRejected={([f]) => setError(t("\"{name}\" isn't a PNG or JPG image.", { name: f.name }))}
      />
      {error && <Notice tone="error">{t(error)}</Notice>}
      {file && (
        <>
          <Checkbox id="sig-rmbg" checked={removeBg} onChange={setRemoveBg} label={msg("Remove white background")} />
          {removeBg && (
            <Field label={msg("Background threshold")} hint={msg("Lower it if the paper still shows; raise it if faint ink disappears.")}>
              <RangeInput value={threshold} onChange={setThreshold} min={120} max={250} />
            </Field>
          )}
        </>
      )}
    </div>
  );
}

/** Transparent-checkerboard preview of the produced PNG. */
export function SignaturePreview({ img }: { img: SignatureImage | null }) {
  const t = useT();
  if (!img) return null;
  return (
    <div
      className="kp-light flex items-center justify-center p-3 border-2 border-ink rounded-md dark:bg-white"
      style={{
        backgroundImage:
          "linear-gradient(45deg,#f1f5f9 25%,transparent 25%),linear-gradient(-45deg,#f1f5f9 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#f1f5f9 75%),linear-gradient(-45deg,transparent 75%,#f1f5f9 75%)",
        backgroundSize: "16px 16px",
        backgroundPosition: "0 0,0 8px,8px -8px,-8px 0",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
      <img src={img.url} alt={t("Your signature")} className="max-h-24 max-w-full object-contain" />
    </div>
  );
}
