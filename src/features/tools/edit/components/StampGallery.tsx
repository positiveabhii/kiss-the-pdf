"use client";

import { useMemo } from "react";

import { TemplateGallery } from "../../kit/templates/TemplateGallery";
import type { MeasureFn } from "../model";
import { lookFromTemplate, STAMP_TEMPLATES, type StampTemplate } from "../stamps";
import { StampShapes } from "./ObjectView";

/**
 * The stamp picker in the editor's side panel. Each thumbnail is the real
 * stamp drawn by the same layout the PDF export uses, with today's date.
 */
export function StampGallery({ measure, onPick }: { measure: MeasureFn; onPick: (t: StampTemplate) => void }) {
  const now = useMemo(() => new Date(), []);
  return (
    <div className="rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
      <div className="kp-scroll max-h-[340px] overflow-y-auto pr-1">
        <TemplateGallery
          title="Stamps"
          templates={STAMP_TEMPLATES}
          onSelect={onPick}
          compact
          previewClassName="h-16"
          renderPreview={(t) => {
            const pad = 8;
            const look = { ...lookFromTemplate(t, now), w: t.w, h: t.h };
            return (
              <svg
                viewBox={`${-pad} ${-pad} ${t.w + pad * 2} ${t.h + pad * 2}`}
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
      <p className="mt-2 text-[11px] text-ink-muted">Click a stamp to add it to this page. Dated stamps use today&apos;s date; edit the text after placing.</p>
    </div>
  );
}
