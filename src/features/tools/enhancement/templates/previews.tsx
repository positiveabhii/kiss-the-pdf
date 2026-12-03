import { cssFontFor, type FontChoice } from "../ops/page-draw";
import { centeredPlacements, fitTextSize } from "../ops/watermark";
import { formatTemplate, sideFor, type HAlign } from "../ops/stamp-text";
import { tocLabels } from "../ops/toc";
import type { WatermarkTemplate } from "./watermark-templates";
import type { HeaderFooterTemplate } from "./header-footer-templates";
import type { PageNumberTemplate } from "./page-number-templates";
import type { TocTemplate } from "./toc-templates";

/**
 * Live thumbnails for the enhancement templates, drawn from the template data
 * with the same placement maths as the PDF writer (scaled up where real
 * 9 pt text would be invisible at card size). No images, no network.
 */

const PW = 595;
const PH = 842;
const LINES = [0.92, 0.86, 0.95, 0.7, 0.9, 0.82, 0.94, 0.6, 0.88, 0.93, 0.78, 0.9, 0.85, 0.66];

/** Rough per-character width for the standard fonts, as a fraction of size. */
function charWidth(font: FontChoice, text: string): number {
  if (font.startsWith("Courier")) return 0.6;
  const upper = text.replace(/[^A-Za-z]/g, "");
  const caps = upper ? upper.replace(/[^A-Z]/g, "").length / upper.length : 0.5;
  const bold = font.includes("Bold") ? 0.04 : 0;
  return (font.startsWith("Times") ? 0.48 : 0.52) + caps * 0.16 + bold;
}

function PageLines({ top = 0.12, bottom = 0.1 }: { top?: number; bottom?: number }) {
  return (
    <div className="absolute inset-x-[10%] flex flex-col justify-between" style={{ top: `${top * 100}%`, bottom: `${bottom * 100}%` }}>
      {LINES.map((w, i) => (
        <span key={i} className="block h-[3px] rounded-full bg-slate-200" style={{ width: `${w * 100}%` }} />
      ))}
    </div>
  );
}

function Page({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative h-full overflow-hidden bg-white shadow-[0_1px_3px_rgba(15,23,42,0.25)] ring-1 ring-slate-300 ${className}`} style={{ aspectRatio: `${PW} / ${PH}` }}>
      {children}
    </div>
  );
}

function Stage({ children }: { children: React.ReactNode }) {
  return <div className="absolute inset-0 flex items-center justify-center gap-[3px] p-2" aria-hidden="true">{children}</div>;
}

export function WatermarkPreview({ t }: { t: WatermarkTemplate }) {
  const k = charWidth(t.font, t.text);
  const m = { widthOfTextAtSize: (s: string, size: number) => s.length * size * k, heightAtSize: (size: number) => size * 0.72 };
  const tiled = t.layout === "tiled";
  const size = fitTextSize(m, t.text, t.angle, PW, PH, tiled);
  const w = m.widthOfTextAtSize(t.text, size);
  const h = m.heightAtSize(size);
  const css = cssFontFor(t.font);
  // Thumbnails are tiny; lift faint marks a little so the style still reads.
  const opacity = Math.min(1, Math.max(t.opacity * (tiled ? 2.6 : 1.6), tiled ? 0.32 : 0.16));
  const marks = centeredPlacements(PW, PH, w, h, t.angle, tiled);
  const svg = (
    <svg viewBox={`0 0 ${PW} ${PH}`} className="absolute inset-0 h-full w-full">
      {marks.map((p, i) => {
        const x = p.u;
        const y = PH - p.v;
        return (
          <text
            key={i}
            x={x}
            y={y}
            fontFamily={css.family}
            fontWeight={css.weight}
            fontSize={size}
            fill={t.color}
            fillOpacity={opacity}
            textLength={w}
            lengthAdjust="spacingAndGlyphs"
            transform={t.angle ? `rotate(${-t.angle} ${x} ${y})` : undefined}
          >
            {t.text}
          </text>
        );
      })}
    </svg>
  );
  return (
    <Stage>
      <Page>
        {t.layer === "under" && svg}
        <PageLines />
        {t.layer === "over" && svg}
      </Page>
    </Stage>
  );
}

const SAMPLE_TOKENS = { page: 2, total: 12, date: "3 Dec 2026", filename: "annual-report.pdf" };
const ALIGN_CLASS: Record<HAlign, string> = { left: "text-left", center: "text-center", right: "text-right" };

function SlotRow({ slots, style, divider, where }: { slots: Record<HAlign, string>; style: React.CSSProperties; divider: boolean; where: "top" | "bottom" }) {
  if (!Object.values(slots).some((s) => s.trim())) return null;
  return (
    <div
      className={`absolute inset-x-[7%] grid grid-cols-3 gap-[3px] ${where === "top" ? "top-[4.5%] pb-[2px]" : "bottom-[4.5%] pt-[2px]"}`}
      style={{ ...style, ...(divider ? { [where === "top" ? "borderBottom" : "borderTop"]: `0.5px solid ${style.color}` } : {}) }}
    >
      {(["left", "center", "right"] as const).map((a) => (
        <span key={a} className={`block truncate leading-tight ${ALIGN_CLASS[a]}`}>
          {formatTemplate(slots[a], SAMPLE_TOKENS)}
        </span>
      ))}
    </div>
  );
}

export function HeaderFooterPreview({ t }: { t: HeaderFooterTemplate }) {
  const css = cssFontFor(t.font);
  const style: React.CSSProperties = { fontFamily: css.family, fontWeight: css.weight, fontSize: `${Math.max(4.5, t.size * 0.62)}px`, color: t.color };
  return (
    <Stage>
      <Page>
        <SlotRow slots={t.header} style={style} divider={t.divider} where="top" />
        <PageLines top={0.15} bottom={0.13} />
        <SlotRow slots={t.footer} style={style} divider={t.divider} where="bottom" />
      </Page>
    </Stage>
  );
}

export function PageNumberPreview({ t }: { t: PageNumberTemplate }) {
  const css = cssFontFor(t.font);
  const style: React.CSSProperties = { fontFamily: css.family, fontWeight: css.weight, fontSize: `${Math.max(5, t.size * 0.62)}px`, color: t.color };
  const total = 12;
  return (
    <Stage>
      {[2, 3].map((physical) => {
        const numbered = physical > t.skip;
        const number = t.start + (physical - 1 - t.skip);
        const lastNumber = t.start + (total - t.skip) - 1;
        const side = sideFor(t.halign, physical, t.mirror);
        return (
          <Page key={physical}>
            <PageLines top={0.1} bottom={0.12} />
            {numbered && (
              <span
                className={`absolute inset-x-[6%] block truncate leading-none ${ALIGN_CLASS[side]} ${t.valign === "top" ? "top-[3.5%]" : "bottom-[3.5%]"}`}
                style={style}
              >
                {formatTemplate(t.template, { page: number, total: lastNumber })}
              </span>
            )}
          </Page>
        );
      })}
    </Stage>
  );
}

const TOC_SAMPLE: [string, number, number][] = [
  ["Introduction", 0, 3],
  ["Background", 1, 4],
  ["Scope of work", 1, 6],
  ["Method", 0, 9],
  ["Data sources", 1, 10],
  ["Sampling", 2, 12],
  ["Results", 0, 15],
  ["Discussion", 0, 21],
];

const TOC_FAMILY = { Helvetica: "Helvetica", Times: "Times-Roman", Courier: "Courier" } as const;

export function TocPreview({ t }: { t: TocTemplate }) {
  const s = t.style;
  const family = cssFontFor(TOC_FAMILY[s.family]).family;
  const fs = t.fontSize * 0.5;
  const labels = tocLabels(TOC_SAMPLE.map((e) => e[1]), s.numbering);
  const leader =
    s.leader === "none" ? "none" : `${s.leader === "line" ? 0.5 : 1}px ${s.leader === "dots" ? "dotted" : s.leader === "dashes" ? "dashed" : "solid"} ${s.accentColor}`;
  const title = s.titleUppercase ? "CONTENTS" : "Contents";
  return (
    <Stage>
      <Page>
        <div className="absolute inset-[9%] overflow-hidden" style={{ fontFamily: family, color: s.textColor }}>
          <div
            className="truncate whitespace-nowrap font-bold leading-none"
            style={{ fontSize: `${Math.min(fs * s.titleScale, 13)}px`, color: s.titleColor, textAlign: s.titleAlign, marginBottom: `${fs * 1.2}px` }}
          >
            {title}
          </div>
          {s.titleRule && <div style={{ borderTop: `0.75px solid ${s.accentColor}`, marginTop: `-${fs * 0.6}px`, marginBottom: `${fs * 0.9}px` }} />}
          {TOC_SAMPLE.map(([name, level, page], i) => {
            const top = level === 0;
            const indent = s.numbering !== "outline" && s.numbering !== "none" && level > 0 ? fs * 1.6 + (level - 1) * s.indent * 0.4 : level * s.indent * 0.4;
            return (
              <div
                key={name}
                className="flex items-baseline whitespace-nowrap leading-none"
                style={{
                  fontSize: `${fs}px`,
                  fontWeight: top && s.topLevelBold ? 700 : 400,
                  paddingLeft: `${indent}px`,
                  marginTop: `${i === 0 ? 0 : fs * (s.lineSpacing - 1) + (top ? s.groupSpacing * fs : 0)}px`,
                }}
              >
                {labels[i] && <span className="shrink-0" style={{ minWidth: `${fs * 1.6}px` }}>{labels[i]}</span>}
                <span className="truncate">{top && s.topLevelUppercase ? name.toUpperCase() : name}</span>
                <span className="mx-[2px] min-w-[4px] flex-1" style={{ borderBottom: leader }} />
                <span className="shrink-0">{page}</span>
              </div>
            );
          })}
        </div>
      </Page>
    </Stage>
  );
}
