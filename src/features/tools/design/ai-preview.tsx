"use client";

import type { ReactNode } from "react";
import { AiAssist } from "../ai-kit/AiAssist";
import type { AnyAiAction } from "../ai-kit/core";
import { useT } from "@/i18n/client";

/** The AI assist button at the top of a design tool's controls, with a one-line hint. */
export function DesignAiRow({ actions, title, hint }: { actions: AnyAiAction[]; title: string; hint: string }) {
  const t = useT();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <AiAssist actions={actions} title={title} />
      <span className="min-w-0 flex-1 text-[11px] leading-snug text-ink-muted">{t(hint)}</span>
    </div>
  );
}

/** A row of colour chips for AI results. */
export function AiSwatches({ colors, caption }: { colors: { hex: string; name?: string }[]; caption?: ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {colors.map((c, i) => (
          <span key={`${c.hex}-${i}`} className="flex min-w-[64px] flex-col gap-1">
            <span className="h-10 rounded-md border-2 border-ink" style={{ background: c.hex }} aria-hidden="true" />
            <span className="truncate font-mono text-[10px] text-ink-soft">{c.name ? `${c.name} ${c.hex}` : c.hex}</span>
          </span>
        ))}
      </div>
      {caption && <div className="text-[12px] leading-relaxed text-ink-soft">{caption}</div>}
    </div>
  );
}

/** A large preview block for gradients, shadows and meshes. */
export function AiPreviewBox({ style, caption }: { style: React.CSSProperties; caption?: ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="h-28 w-full rounded-lg border-2 border-ink" style={style} />
      {caption && <div className="text-[12px] leading-relaxed text-ink-soft">{caption}</div>}
    </div>
  );
}
