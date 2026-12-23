"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Chip, CopyButton, DownloadButton, Panel } from "./ui";
import { useT } from "@/i18n/client";

/**
 * Controls → live preview → copyable code. For CSS/SVG generators (gradients,
 * shadows, glassmorphism, patterns, buttons…) and anything visual with code
 * output. Several outputs (CSS, Tailwind, SVG…) show as tabs.
 */
export function PreviewTool({
  controls,
  preview,
  outputs,
  background = "checker",
  previewHeight = "clamp(200px, 38dvh, 420px)",
}: {
  controls: React.ReactNode;
  preview: React.ReactNode;
  /** One or more code outputs; the first is shown by default. */
  outputs: { label: string; code: string; fileName?: string; mime?: string }[];
  background?: "checker" | "cream" | "white" | "dark";
  previewHeight?: string;
}) {
  const t = useT();
  const [tab, setTab] = useState(0);
  const current = outputs[Math.min(tab, outputs.length - 1)];
  const bg = background === "checker" ? "kp-checker" : background === "dark" ? "bg-ink" : background === "white" ? "bg-white" : "bg-cream";

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="kp-scroll space-y-4 overflow-auto rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm lg:max-h-[calc(100dvh-200px)]">
        <h2 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Controls")}</h2>
        {controls}
      </div>

      <div className="min-w-0 space-y-3">
        <Panel title={t("Preview")} bodyClassName="p-0">
          <div className={cn("flex items-center justify-center overflow-hidden p-6", bg)} style={{ height: previewHeight }}>
            {preview}
          </div>
        </Panel>
        {current && (
          <Panel
            title={
              outputs.length > 1 ? (
                <span className="flex flex-wrap gap-1.5 normal-case tracking-normal">
                  {outputs.map((o, i) => (
                    <Chip key={o.label} active={i === tab} onClick={() => setTab(i)}>
                      {t(o.label)}
                    </Chip>
                  ))}
                </span>
              ) : (
                current.label
              )
            }
            bodyClassName="p-0"
            actions={
              <>
                {current.fileName && <DownloadButton data={current.code} fileName={current.fileName} mime={current.mime} />}
                <CopyButton text={current.code} />
              </>
            }
          >
            <pre className="kp-scroll max-h-[26dvh] overflow-auto whitespace-pre-wrap break-all p-3 font-mono text-[12.5px] leading-relaxed text-ink">{current.code}</pre>
          </Panel>
        )}
      </div>
    </div>
  );
}
