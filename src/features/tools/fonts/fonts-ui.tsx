"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { downloadFile } from "@/features/tools/kit/ui";
import { FONT_BY_SLUG, SCRIPT_SAMPLES, type FontFamily } from "./catalog";
import { buildFamilyZip, previewFamily, useFamilyLoaded, useNearViewport, zipName } from "./font-loader";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "../developer/ui-error";

/**
 * Text set in a library font. The font files load only when the element nears the viewport;
 * until then (or if loading fails) the text shows in the fallback with a faint shimmer.
 */
export function Specimen({
  slug,
  text,
  size,
  weight = 400,
  italic = false,
  className,
  style,
  as: Tag = "p",
  eager = false,
}: {
  slug: string;
  text: string;
  size?: number | string;
  weight?: number;
  italic?: boolean;
  className?: string;
  style?: React.CSSProperties;
  as?: "p" | "div" | "span" | "h3" | "h2";
  eager?: boolean;
}) {
  const [ref, near] = useNearViewport<HTMLElement>();
  const f = FONT_BY_SLUG.get(slug);
  const loaded = useFamilyLoaded(slug, eager || near);
  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={cn("break-words transition-opacity duration-300", !loaded && "opacity-40", className)}
      style={{
        fontFamily: f ? `${previewFamily(f)}, ${f.cat === "serif" ? "serif" : f.cat === "mono" ? "monospace" : "sans-serif"}` : undefined,
        fontSize: typeof size === "number" ? `${size}px` : size,
        fontWeight: weight,
        fontStyle: italic ? "italic" : "normal",
        ...style,
      }}
    >
      {text}
    </Tag>
  );
}

/** Text to show for a family: its native-script sample for Indian-script families when the user hasn't typed anything. */
export function sampleFor(f: FontFamily, userText: string, fallback: string): string {
  if (userText.trim()) return userText;
  if (f.nativeScript) return `${SCRIPT_SAMPLES[f.nativeScript]} · ${fallback}`;
  return fallback;
}

/** Nearest weight the family offers. */
export function nearestWeight(f: Pick<FontFamily, "weights">, w: number): number {
  return f.weights.reduce((best, x) => (Math.abs(x - w) < Math.abs(best - w) ? x : best), f.weights[0] ?? 400);
}

/** Builds and saves the ZIP for one or more families, with a busy state and readable errors. */
export function ZipButton({
  fonts,
  label = msg("Download ZIP"),
  primary,
  className,
  compact,
}: {
  fonts: FontFamily[];
  label?: string;
  primary?: boolean;
  className?: string;
  compact?: boolean;
}) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async () => {
    setBusy(true);
    setError("");
    try {
      downloadFile(await buildFamilyZip(fonts), zipName(fonts), "application/zip");
    } catch (e) {
      setError(e instanceof Error ? errorText(e, t) : t("The download failed. Check your connection and try again."));
    } finally {
      setBusy(false);
    }
  };
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={run}
        disabled={busy}
        aria-label={compact ? `${t(label)}: ${fonts.map((f) => f.family).join(", ")}` : undefined}
        title={compact ? `${t(label)} (${fonts.map((f) => f.family).join(", ")})` : undefined}
        className={cn(
          primary
            ? "inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm"
            : compact
              ? "inline-flex items-center justify-center rounded-lg border-2 border-ink bg-white p-1.5 text-ink shadow-chunky-sm"
              : "inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm",
          "transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-wait disabled:opacity-60",
          className
        )}
      >
        {busy ? <Loader2 size={primary ? 16 : 13} className="animate-spin" aria-hidden="true" /> : <Download size={primary ? 16 : 13} aria-hidden="true" />}
        {!compact && (busy ? t("Preparing…") : t(label))}
      </button>
      {error && (
        <span role="alert" className="text-[11px] font-semibold text-coral">
          {error}
        </span>
      )}
    </span>
  );
}

/** Small mono tag. */
export function Tag({ children, tone = "bg-white" }: { children: React.ReactNode; tone?: string }) {
  return <span className={cn("inline-flex items-center rounded-md border-[1.5px] border-ink px-1.5 py-px font-mono text-[10px] font-bold uppercase tracking-wide text-ink", tone)}>{children}</span>;
}
