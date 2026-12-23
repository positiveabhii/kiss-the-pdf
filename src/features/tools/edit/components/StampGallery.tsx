"use client";

import { useMemo } from "react";
import { ChevronDown, Stamp } from "lucide-react";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { TemplateGallery } from "../../kit/templates/TemplateGallery";
import type { MeasureFn } from "../model";
import { lookFromTemplate, STAMP_TEMPLATES, type StampTemplate } from "../stamps";
import { StampShapes } from "./ObjectView";

/**
 * The stamp picker in the editor's side panel. Each thumbnail is the real
 * stamp drawn by the same layout the PDF export uses, with today's date.
 */
export function StampGallery({ measure, onPick }: { measure: MeasureFn; onPick: (t: StampTemplate) => void }) {
  const t = useT();
  const now = useMemo(() => new Date(), []);
  return (
    <details className="group rounded-xl border-2 border-ink bg-white shadow-chunky-sm">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-xs font-bold text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet [&::-webkit-details-marker]:hidden">
        <Stamp size={14} aria-hidden="true" />
        <span className="flex-1">{t("Add a stamp")}</span>
        <span className="font-mono text-[11px] text-ink-muted">{STAMP_TEMPLATES.length}</span>
        <ChevronDown size={14} className="transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="border-t-2 border-ink px-3 pb-3 pt-2">
        <div className="kp-scroll max-h-[340px] overflow-y-auto pr-1">
          <TemplateGallery
            title={msg("Stamps")}
            templates={STAMP_TEMPLATES}
            onSelect={onPick}
            compact
            previewClassName="h-16"
            renderPreview={(tpl) => {
              const pad = 8;
              const look = { ...lookFromTemplate(tpl, now), w: tpl.w, h: tpl.h };
              return (
                <svg
                  viewBox={`${-pad} ${-pad} ${tpl.w + pad * 2} ${tpl.h + pad * 2}`}
                  className="absolute inset-0 h-full w-full bg-white"
                  preserveAspectRatio="xMidYMid meet"
                  aria-hidden="true"
                >
                  <StampShapes look={look} measure={measure} />
                </svg>
              );
            }}
          />
        </div>
        <p className="mt-2 text-[11px] text-ink-muted">{t("Click a stamp to add it to this page. Dated stamps use today's date; edit the text after placing.")}</p>
      </div>
    </details>
  );
}
