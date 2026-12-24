"use client";

import { useId, useMemo, useState } from "react";
import { ChevronDown, LayoutTemplate } from "lucide-react";
import { TemplateGallery, type TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { cn } from "@/lib/utils";
import { markdownToHtml } from "./md-core";
import { PAGE_FONTS, fontFaceCss, onColor, type PageFontKey } from "./page-fonts";
import { PAGE_SIZES } from "./pdf-layout";
import { footerLabel, indentParagraphs } from "./text-pdf";
import type { TextPdfStyle } from "./text-pdf-styles";
import { mdFontStack, mdStyleFonts, type MdStyle } from "./md-styles";
import type { DocTemplate } from "./doc-templates";
import { useT } from "@/i18n/client";
import { rich } from "@/i18n/rich";

/** @font-face rules for the library fonts the thumbnails use. Fonts download only when a thumbnail draws with them. */
export function FontFaces({ fonts }: { fonts: PageFontKey[] }) {
  const css = useMemo(() => fontFaceCss(fonts), [fonts]);
  return css ? <style>{css}</style> : null;
}

/**
 * A collapsible "Templates" bar above a tool. Closed it shows the current
 * template; open it shows the shared TemplateGallery in a scrolling panel.
 */
export function TemplateDrawer<T extends TemplateMeta>({
  label,
  current,
  defaultOpen = false,
  children,
  hint,
}: {
  label: string;
  current?: T;
  defaultOpen?: boolean;
  children: React.ReactNode;
  hint?: string;
}) {
  const t = useT();
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <section className="rounded-xl border-2 border-ink bg-white shadow-chunky-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={id}
        className="flex w-full min-w-0 items-center gap-2 px-3 py-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
      >
        <LayoutTemplate size={15} className="shrink-0 text-violet" aria-hidden="true" />
        <span className="shrink-0 font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t(label)}</span>
        <span className="min-w-0 flex-1 truncate text-xs text-ink-soft">
          {current ? (
            rich(t("Using <b>{name}</b>", { name: current.name }), { b: (c) => <strong className="text-ink">{c}</strong> })
          ) : (
            hint && t(hint)
          )}
        </span>
        <span className="shrink-0 text-xs font-bold text-violet">{open ? t("Hide") : t("Browse")}</span>
        <ChevronDown size={15} className={cn("shrink-0 text-ink transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open && (
        <div id={id} className="kp-scroll max-h-[min(380px,55dvh)] overflow-y-auto border-t-2 border-ink bg-cream/40 p-3">
          {children}
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- Text to PDF page styles

const THUMB_TEXT =
  "The quarterly numbers came in ahead of plan, mostly thanks to the spring launch. Support tickets fell for the third month in a row and the new onboarding flow is now live for every customer. Next we focus on pricing, the partner programme and hiring two more engineers for the platform team.\n\nKey dates are listed below so everyone can plan their time and flag clashes early.";

/** Approximate wrap for thumbnails: characters per line from the text width and an average glyph width. */
function roughWrap(text: string, charsPerLine: number): { text: string; first: boolean }[] {
  const out: { text: string; first: boolean }[] = [];
  for (const para of text.split("\n")) {
    if (!para.trim()) {
      out.push({ text: "", first: true });
      continue;
    }
    let line = "";
    let first = true;
    for (const word of para.split(/(?<=\s)/)) {
      if ((line + word).length > charsPerLine && line.trim()) {
        out.push({ text: line, first });
        first = false;
        line = word.trimStart();
      } else line += word;
    }
    out.push({ text: line, first });
  }
  return out;
}

/** A live miniature of the first page a Text to PDF style produces (same geometry, colours and fonts, drawn as SVG). */
export function TextPdfThumb({ style, title = "Project notes" }: { style: TextPdfStyle; title?: string }) {
  const t = useT();
  const o = style.options;
  const { w: pw, h: ph } = PAGE_SIZES[o.size];
  const MM = 72 / 25.4;
  const margin = o.margin * MM;
  const size = o.fontSize;
  const lh = size * o.lineHeight;
  const font = PAGE_FONTS[o.font];
  const glyph = font.kind === "mono" ? 0.6 : 0.5;
  const headerH = title ? size * (o.header === "plain" ? 2.2 : 3) : 0;
  const footerH = o.pageNumbers ? size * 2 : 0;
  const gutter = o.lineNumbers ? size * 2 : 0;
  const textW = pw - margin * 2 - gutter;
  const perPage = Math.max(1, Math.floor((ph - margin * 2 - headerH - footerH) / lh));
  const lines = roughWrap(indentParagraphs(THUMB_TEXT.repeat(4), o.indent), Math.floor(textW / (size * glyph))).slice(0, perPage);
  const shownTitle = o.upperTitle ? title.toUpperCase() : title;
  const titleSize = size * (o.header === "plain" ? 1.05 : 1.2);
  const decoratedWeight = o.header === "plain" ? 400 : 700;
  const top = margin;
  const bodyTop = top + headerH;
  const soft = o.accent;
  const clip = `tp-${style.id}`;
  return (
    <div className="flex h-full w-full items-center justify-center p-2">
      <svg viewBox={`0 0 ${pw} ${ph}`} className="h-full max-w-full drop-shadow-[2px_2px_0_rgba(26,22,37,0.35)]" role="img" aria-label={t("{name} page preview", { name: style.name })} style={{ fontFamily: font.css }}>
        <defs>
          <clipPath id={clip}>
            <rect x={margin + gutter} y={0} width={textW} height={ph} />
          </clipPath>
        </defs>
        <rect width={pw} height={ph} fill={o.paper} stroke="#1a1625" strokeWidth={3} />
        {o.frame && <rect x={margin * 0.45} y={margin * 0.45} width={pw - margin * 0.9} height={ph - margin * 0.9} fill="none" stroke={o.accent} strokeWidth={1.6} />}
        {o.header === "band" && <rect x={0} y={0} width={pw} height={top + size * 1.9} fill={o.accent} />}
        {o.header === "band" ? (
          <text x={margin} y={top + titleSize} fontSize={titleSize} fontWeight={700} fill={onColor(o.accent)}>
            {shownTitle}
          </text>
        ) : o.header === "center" ? (
          <>
            <text x={pw / 2} y={top + titleSize} fontSize={titleSize} fontWeight={700} fill={soft} textAnchor="middle">
              {shownTitle}
            </text>
            <line x1={pw / 2 - size * 2} x2={pw / 2 + size * 2} y1={top + titleSize + size * 0.7} y2={top + titleSize + size * 0.7} stroke={o.accent} strokeWidth={1.2} />
          </>
        ) : (
          <>
            <text x={margin} y={top + titleSize} fontSize={titleSize} fontWeight={decoratedWeight} fill={o.header === "rule" ? o.ink : soft}>
              {shownTitle}
            </text>
            {o.header === "rule" && <line x1={margin} x2={pw - margin} y1={top + titleSize + size * 0.7} y2={top + titleSize + size * 0.7} stroke={o.accent} strokeWidth={1.6} />}
          </>
        )}
        {o.ruled &&
          Array.from({ length: perPage }, (_, i) => (
            <line key={i} x1={margin} x2={pw - margin} y1={bodyTop + (i + 1) * lh + size * 0.3} y2={bodyTop + (i + 1) * lh + size * 0.3} stroke={o.accent} strokeOpacity={0.35} strokeWidth={0.8} />
          ))}
        {o.marginRule && <line x1={margin + gutter - size * 0.6} x2={margin + gutter - size * 0.6} y1={0} y2={ph} stroke={o.accent} strokeOpacity={0.7} strokeWidth={1} />}
        <g clipPath={`url(#${clip})`} fill={o.ink} fontSize={size}>
          {lines.map((l, i) =>
            l.text ? (
              <text key={i} x={margin + gutter} y={bodyTop + (i + 1) * lh} xmlSpace="preserve">
                {l.text}
              </text>
            ) : null
          )}
        </g>
        {o.lineNumbers &&
          lines.map((l, i) =>
            l.first ? (
              <text key={i} x={margin + gutter - size} y={bodyTop + (i + 1) * lh} fontSize={size * 0.8} fill={soft} textAnchor="end">
                {i + 1}
              </text>
            ) : null
          )}
        {o.pageNumbers && (
          <text
            x={o.footer === "right" || o.footer === "page-of" ? pw - margin : pw / 2}
            y={ph - margin + size * 0.4}
            fontSize={size * 0.8}
            fill={soft}
            textAnchor={o.footer === "right" || o.footer === "page-of" ? "end" : "middle"}
          >
            {footerLabel(o.footer, 1, 3)}
          </text>
        )}
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------- Markdown to PDF print styles

/** A live miniature of a Markdown print style, drawn from the style's tokens at reduced scale. */
export function MdStyleThumb({ style: st }: { style: MdStyle }) {
  const a = st.accent;
  const line = `color-mix(in srgb,${a} 30%,${st.paper})`;
  const h1: React.CSSProperties = {
    fontFamily: mdFontStack(st.heading),
    fontSize: st.h1 === "caps" ? 21 : 26,
    fontWeight: 700,
    lineHeight: 1.2,
    margin: "0 0 10px",
    color: st.ink,
    ...(st.h1 === "rule" && { borderBottom: `2px solid ${line}`, paddingBottom: 5 }),
    ...(st.h1 === "band" && { background: a, color: onColor(a), padding: "6px 9px", borderRadius: 4 }),
    ...(st.h1 === "center" && { textAlign: "center" as const }),
    ...(st.h1 === "caps" && { textTransform: "uppercase" as const, letterSpacing: "0.08em" }),
    ...(st.h1 === "bar" && { borderLeft: `5px solid ${a}`, paddingLeft: 9 }),
  };
  const h2: React.CSSProperties = {
    fontFamily: mdFontStack(st.heading),
    fontSize: 17,
    fontWeight: 700,
    margin: "12px 0 6px",
    color: st.ink,
    ...(st.h2 === "rule" && { borderBottom: `1px solid ${line}`, paddingBottom: 3 }),
    ...(st.h2 === "accent" && { color: a }),
    ...(st.h2 === "caps" && { textTransform: "uppercase" as const, letterSpacing: "0.1em", fontSize: 13, color: a, borderBottom: `1px solid ${line}`, paddingBottom: 3 }),
  };
  const quote: React.CSSProperties =
    st.quote === "bar"
      ? { borderLeft: `4px solid ${line}`, paddingLeft: 10, color: st.muted }
      : st.quote === "italic"
        ? { paddingLeft: 20, fontStyle: "italic", color: st.muted }
        : { borderLeft: `4px solid ${a}`, background: st.soft, padding: "5px 10px", color: st.ink };
  const cell = (head: boolean, even: boolean): React.CSSProperties => ({
    padding: "2px 6px",
    textAlign: "left",
    border: st.table === "lines" ? undefined : `1px solid ${line}`,
    borderBottom: st.table === "lines" ? (head ? `2px solid ${a}` : `1px solid ${line}`) : `1px solid ${line}`,
    background: head ? (st.table === "zebra" ? a : st.table === "grid" ? st.soft : "transparent") : st.table === "zebra" && even ? st.soft : "transparent",
    color: head && st.table === "zebra" ? onColor(a) : st.ink,
  });
  return (
    <div className="h-full w-full overflow-hidden p-2">
      <div className="h-full overflow-hidden rounded-sm border border-ink/40" style={{ background: st.paper }}>
        <div
          aria-hidden="true"
          style={{
            width: "250%",
            transform: "scale(0.4)",
            transformOrigin: "top left",
            padding: 22,
            fontFamily: mdFontStack(st.body),
            fontSize: Math.min(st.size, 16),
            lineHeight: st.lineHeight,
            color: st.ink,
          }}
        >
          <div style={h1}>Quarterly review</div>
          <p style={{ margin: "0 0 8px" }}>
            Revenue grew <strong>18%</strong> and churn fell for the third month. See the <span style={{ color: a, textDecoration: "underline" }}>full dashboard</span> for detail.
          </p>
          <div style={h2}>Highlights</div>
          <ul style={{ margin: "0 0 8px", paddingLeft: 20 }}>
            <li>New onboarding is live</li>
            <li>
              Exports use <code style={{ fontFamily: mdFontStack(st.mono), background: st.soft, padding: "0 4px", borderRadius: 4, fontSize: "0.88em" }}>v2</code>
            </li>
          </ul>
          <div style={{ ...quote, margin: "0 0 8px" }}>Small steps, every week.</div>
          <table style={{ borderCollapse: "collapse", fontSize: "0.85em", marginBottom: 8 }}>
            <tbody>
              <tr>
                <th style={cell(true, false)}>Team</th>
                <th style={cell(true, false)}>Goal</th>
              </tr>
              <tr>
                <td style={cell(false, false)}>Growth</td>
                <td style={cell(false, false)}>On track</td>
              </tr>
              <tr>
                <td style={cell(false, true)}>Platform</td>
                <td style={cell(false, true)}>At risk</td>
              </tr>
            </tbody>
          </table>
          <pre style={{ background: st.preBg, color: st.preInk, fontFamily: mdFontStack(st.mono), fontSize: 12, padding: "6px 9px", borderRadius: 6, margin: 0 }}>npm run report</pre>
        </div>
      </div>
    </div>
  );
}

export const mdThumbFonts = (styles: MdStyle[]) => [...new Set(styles.flatMap(mdStyleFonts))];

// ---------------------------------------------------------------- Markdown documents

const docHtml = new Map<string, string>();

/** A live miniature of a Markdown template: the real Markdown rendered by the editor's own parser. */
export function DocThumb({ template }: { template: DocTemplate }) {
  let html = docHtml.get(template.id);
  if (!html) {
    html = markdownToHtml(template.body.split("\n").slice(0, 40).join("\n")).html;
    docHtml.set(template.id, html);
  }
  return (
    <div className="h-full w-full overflow-hidden bg-white p-2">
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none w-[300%] origin-top-left scale-[0.3333] text-[13px] leading-snug text-[#1f2328]",
          "[&_h1]:mb-2 [&_h1]:border-b [&_h1]:border-[#d8dee4] [&_h1]:pb-1 [&_h1]:text-[24px] [&_h1]:font-bold [&_h1]:leading-tight",
          "[&_h2]:mb-1.5 [&_h2]:mt-3 [&_h2]:text-[18px] [&_h2]:font-bold [&_h3]:mt-2 [&_h3]:text-[15px] [&_h3]:font-bold",
          "[&_p]:mb-2 [&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-[#0969da] [&_a]:underline",
          "[&_table]:mb-2 [&_table]:border-collapse [&_td]:border [&_td]:border-[#d1d9e0] [&_td]:px-1.5 [&_th]:border [&_th]:border-[#d1d9e0] [&_th]:bg-[#f6f8fa] [&_th]:px-1.5",
          "[&_blockquote]:mb-2 [&_blockquote]:border-l-4 [&_blockquote]:border-[#d1d9e0] [&_blockquote]:pl-2 [&_blockquote]:text-[#59636e]",
          "[&_pre]:mb-2 [&_pre]:rounded [&_pre]:bg-[#f6f8fa] [&_pre]:p-2 [&_pre]:text-[11px] [&_code]:font-mono [&_li.task-list-item]:list-none [&_input]:mr-1"
        )}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}

export { TemplateGallery };
