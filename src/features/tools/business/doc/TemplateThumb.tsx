import { memo } from "react";
import type { DocKind } from "./model";
import type { DocTemplate, FontSet } from "./templates";

/**
 * A miniature of a template, drawn as SVG from the same style recipe the PDF
 * engine reads (templates.ts). Instant to draw for 30+ cards, and it shows the
 * real header layout, table, totals and colours. The live PDF preview shows
 * the full page the moment a template is picked.
 */

const FAMILY: Record<FontSet, string> = {
  noto: "system-ui, sans-serif",
  serif: "Georgia, serif",
  garamond: "Garamond, Georgia, serif",
  mono: "ui-monospace, Menlo, monospace",
  geo: "Montserrat, system-ui, sans-serif",
  rounded: "Nunito, system-ui, sans-serif",
  dm: "system-ui, sans-serif",
  display: "'Playfair Display', Georgia, serif",
};

const NIGHT = "#121827";
const HAIR = "#d6d6db";
const MUTED = "#9a9ba3";
const BAR = "#c9cad1";

function tintOf(hex: string, k = 0.12): string {
  const n = parseInt(hex.replace("#", ""), 16);
  if (Number.isNaN(n)) return "#eeeefe";
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(255 - (255 - v) * k));
  return `rgb(${c.join(",")})`;
}

/** Grey placeholder lines standing in for text. */
function Lines({ x, y, w, n, gap = 3.2, h = 1.4, color = BAR, align = "left" }: { x: number; y: number; w: number; n: number; gap?: number; h?: number; color?: string; align?: "left" | "right" | "center" }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const lw = w * (i === 0 ? 1 : [0.82, 0.64, 0.74, 0.55][i % 4]);
        const lx = align === "right" ? x + w - lw : align === "center" ? x + (w - lw) / 2 : x;
        return <rect key={i} x={lx} y={y + i * gap} width={lw} height={h} rx={0.5} fill={color} />;
      })}
    </>
  );
}

export const TemplateThumb = memo(function TemplateThumb({ tpl, kind, title, name }: { tpl: DocTemplate; kind: DocKind; title: string; name: string }) {
  const s = tpl.style;
  const accent = tpl.accent;
  const soft = tintOf(accent);
  const tf = FAMILY[s.title ?? s.font];
  const titleText = (s.titleCase ?? "upper") === "upper" ? title.toUpperCase() : title;
  const titleColor = s.titleColor === "ink" ? "#1c1c21" : accent;
  const packing = kind === "packing-slip";

  if (s.roll) {
    const w = s.roll === 80 ? 54 : 40;
    const x = (120 - w) / 2;
    const rows = 5;
    return (
      <svg viewBox="0 0 120 170" className="h-full w-full" aria-hidden="true">
        <rect x={x} y={6} width={w} height={158} fill="#fff" stroke={HAIR} strokeWidth={0.5} />
        <path d={`M${x} 164 ${Array.from({ length: Math.round(w / 4) }, (_, i) => `l2 2 l2 -2`).join(" ")}`} fill="#fff" stroke={HAIR} strokeWidth={0.5} />
        <text x={60} y={17} textAnchor="middle" fontSize={4.6} fontWeight={700} fontFamily={FAMILY.mono} fill="#1c1c21">{name.slice(0, s.roll === 80 ? 18 : 13)}</text>
        <Lines x={x + 6} y={21} w={w - 12} n={3} align="center" gap={3} h={1.1} />
        <line x1={x + 3} x2={x + w - 3} y1={33} y2={33} stroke="#555" strokeWidth={0.4} strokeDasharray="1.2 1" />
        <text x={60} y={40} textAnchor="middle" fontSize={3.8} fontWeight={700} fontFamily={FAMILY.mono} fill="#1c1c21">{titleText.slice(0, 14)}</text>
        {Array.from({ length: rows }, (_, i) => (
          <g key={i}>
            <rect x={x + 3} y={50 + i * 11} width={w * 0.5} height={1.4} fill={BAR} />
            <rect x={x + 5} y={53.5 + i * 11} width={w * 0.34} height={1.1} fill="#dcdce2" />
            <rect x={x + w - 15} y={53.5 + i * 11} width={12} height={1.3} fill={BAR} />
          </g>
        ))}
        <line x1={x + 3} x2={x + w - 3} y1={109} y2={109} stroke="#555" strokeWidth={0.4} strokeDasharray="1.2 1" />
        <Lines x={x + 3} y={113} w={w - 6} n={3} gap={3.2} h={1.1} />
        <text x={x + 3} y={131} fontSize={4} fontWeight={700} fontFamily={FAMILY.mono} fill="#1c1c21">TOTAL</text>
        <rect x={x + w - 20} y={127.6} width={17} height={2.6} fill="#1c1c21" />
        <line x1={x + 3} x2={x + w - 3} y1={138} y2={138} stroke="#555" strokeWidth={0.4} strokeDasharray="1.2 1" />
        <Lines x={x + 6} y={143} w={w - 12} n={2} align="center" gap={3.4} h={1.2} />
      </svg>
    );
  }

  const rail = s.header === "rail" ? 9 : 0;
  const X = 8 + rail;
  const W = 120 - X - 8;
  let y = 8;
  const parts: React.ReactNode[] = [];

  // ----- Header -----
  if (s.header === "band") {
    parts.push(<rect key="band" x={0} y={0} width={120} height={25} fill={s.band === "ink" ? NIGHT : accent} />);
    if (s.band === "ink") parts.push(<rect key="stripe" x={0} y={25} width={120} height={1.6} fill={accent} />);
    parts.push(<text key="t" x={X} y={13} fontSize={7} fontWeight={700} fontFamily={tf} fill="#fff">{titleText.slice(0, 16)}</text>);
    parts.push(<rect key="no" x={X} y={16.5} width={18} height={1.4} fill="rgba(255,255,255,.7)" />);
    parts.push(<text key="n" x={X + W} y={12} textAnchor="end" fontSize={3.6} fontWeight={700} fontFamily={FAMILY[s.font]} fill="#fff">{name.slice(0, 22)}</text>);
    y = 30;
    parts.push(<rect key="meta" x={X} y={y} width={W} height={9} fill={soft} />);
    parts.push(<Lines key="ml" x={X + 3} y={y + 3} w={W - 6} n={1} color={accent} h={1.2} />);
    y += 13;
  } else if (s.header === "letterhead") {
    parts.push(<text key="n" x={60} y={14} textAnchor="middle" fontSize={5.6} fontWeight={700} fontFamily={tf} fill={s.titleColor === "ink" ? "#1c1c21" : accent}>{name.slice(0, 24)}</text>);
    parts.push(<Lines key="a" x={25} y={17.5} w={70} n={2} align="center" gap={2.8} h={1.1} />);
    y = 25;
    if (s.titleBar) {
      parts.push(<rect key="bar" x={X} y={y} width={W} height={6.5} fill={s.titleColor === "ink" ? NIGHT : accent} />);
      parts.push(<text key="t" x={60} y={y + 4.8} textAnchor="middle" fontSize={3.8} fontWeight={700} fontFamily={FAMILY[s.font]} fill="#fff">{titleText.slice(0, 22)}</text>);
      y += 6.5;
      parts.push(<rect key="pb" x={X} y={y} width={W / 2} height={20} fill="none" stroke={HAIR} strokeWidth={0.5} />);
      parts.push(<Lines key="pl" x={X + 3} y={y + 4} w={W / 2 - 14} n={4} />);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) parts.push(<rect key={`g${r}${c}`} x={X + W / 2 + (c * W) / 4} y={y + r * (20 / 3)} width={W / 4} height={20 / 3} fill="none" stroke={HAIR} strokeWidth={0.5} />);
      y += 24;
    } else {
      parts.push(<line key="d" x1={X} x2={X + W} y1={y} y2={y} stroke={accent} strokeWidth={0.6} />);
      parts.push(<line key="d2" x1={X} x2={X + W} y1={y + 1.2} y2={y + 1.2} stroke={accent} strokeWidth={0.3} />);
      parts.push(<text key="t" x={X} y={y + 9} fontSize={5.4} fontWeight={700} fontFamily={tf} fill={titleColor}>{titleText.slice(0, 22)}</text>);
      y += 12;
      parts.push(<rect key="mg" x={X} y={y} width={W} height={7} fill="#f3f3f6" />);
      y += 10;
    }
  } else if (s.header === "centered") {
    parts.push(<text key="t" x={60} y={16} textAnchor="middle" fontSize={8} fontWeight={s.titleWeight === "regular" ? 400 : 700} fontFamily={tf} fill={titleColor}>{titleText.slice(0, 18)}</text>);
    parts.push(<text key="n" x={60} y={21.5} textAnchor="middle" fontSize={3.2} fontWeight={700} fontFamily={FAMILY[s.font]} fill="#1c1c21">{name.slice(0, 30)}</text>);
    parts.push(<Lines key="a" x={22} y={23.5} w={76} n={1} align="center" h={1} />);
    parts.push(<line key="d" x1={X} x2={X + W} y1={28} y2={28} stroke={s.divider === "ink" ? "#1c1c21" : accent} strokeWidth={0.6} />);
    if (s.divider === "double") parts.push(<line key="d2" x1={X} x2={X + W} y1={29.3} y2={29.3} stroke={accent} strokeWidth={0.3} />);
    y = 34;
    parts.push(<Lines key="p" x={X} y={y} w={40} n={4} />);
    parts.push(<Lines key="m" x={X + W - 34} y={y} w={34} n={4} align="right" />);
    y += 18;
  } else if (s.header === "framed") {
    parts.push(<rect key="fr" x={X - 2} y={5} width={W + 4} height={160} fill="none" stroke="#1c1c21" strokeWidth={0.6} />);
    parts.push(<rect key="tb" x={X} y={y} width={W} height={6} fill="none" stroke="#1c1c21" strokeWidth={0.5} />);
    parts.push(<text key="t" x={60} y={y + 4.4} textAnchor="middle" fontSize={3.6} fontWeight={700} fontFamily={FAMILY[s.font]} fill="#1c1c21">{titleText.slice(0, 22)}</text>);
    y += 6;
    parts.push(<rect key="b1" x={X} y={y} width={W / 2} height={18} fill="none" stroke="#1c1c21" strokeWidth={0.4} />);
    parts.push(<text key="n" x={X + 2.5} y={y + 4.5} fontSize={3} fontWeight={700} fontFamily={FAMILY[s.font]} fill="#1c1c21">{name.slice(0, 20)}</text>);
    parts.push(<Lines key="fl" x={X + 2.5} y={y + 7} w={W / 2 - 12} n={3} h={1} gap={2.8} />);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) parts.push(<rect key={`g${r}${c}`} x={X + W / 2 + (c * W) / 4} y={y + r * 6} width={W / 4} height={6} fill="none" stroke="#1c1c21" strokeWidth={0.4} />);
    y += 18;
    parts.push(<rect key="b2" x={X} y={y} width={W / 2} height={13} fill="none" stroke="#1c1c21" strokeWidth={0.4} />);
    parts.push(<rect key="b3" x={X + W / 2} y={y} width={W / 2} height={13} fill="none" stroke="#1c1c21" strokeWidth={0.4} />);
    parts.push(<Lines key="bl" x={X + 2.5} y={y + 3} w={W / 2 - 14} n={3} h={1} gap={2.8} />);
    y += 17;
  } else {
    if (s.header === "stripe") parts.push(<rect key="st" x={0} y={0} width={120} height={2.6} fill={accent} />);
    const panelH = 31;
    if (s.header === "panel") parts.push(<rect key="pn" x={0} y={0} width={120} height={panelH} fill={soft} />);
    if (s.header === "rail") {
      parts.push(<rect key="rail" x={0} y={0} width={rail} height={170} fill={accent} />);
      parts.push(<text key="rt" x={6.4} y={8} fontSize={5} fontWeight={700} fontFamily={tf} fill="#fff" transform="rotate(90 6.4 8)">{titleText.slice(0, 16)}</text>);
    }
    parts.push(<text key="n" x={X} y={y + 5} fontSize={4.4} fontWeight={700} fontFamily={tf} fill="#1c1c21">{name.slice(0, 20)}</text>);
    parts.push(<Lines key="fl" x={X} y={y + 8} w={34} n={4} h={1.1} gap={2.8} />);
    if (s.header !== "rail") parts.push(<text key="t" x={X + W} y={y + 7} textAnchor="end" fontSize={s.titleSize && s.titleSize > 24 ? 7.6 : 6.6} fontWeight={s.titleWeight === "regular" ? 400 : 700} fontFamily={tf} fill={titleColor}>{titleText.slice(0, 16)}</text>);
    parts.push(<Lines key="ml" x={X + W - 32} y={y + 11} w={32} n={4} align="right" h={1.1} gap={2.8} />);
    y = s.header === "panel" ? panelH + 4 : y + 24;
    if (s.header !== "panel" && s.divider !== "none") parts.push(<rect key="dv" x={X} y={y - 3} width={W} height={s.divider === "accent" ? 1.1 : 0.4} fill={s.divider === "accent" ? accent : "#1c1c21"} />);
    y += 1;
  }

  // ----- Parties -----
  if (!(s.header === "framed" || (s.header === "letterhead" && s.titleBar) || s.header === "centered")) {
    const cols = s.header === "band" ? 2 : s.bigAddress ? 1 : 1;
    const pw = s.bigAddress ? W * 0.62 : cols > 1 ? (W - 6) / 2 : W * 0.5;
    for (let i = 0; i < cols; i++) {
      const px = X + i * (pw + 6);
      const ph = s.bigAddress ? 22 : 15;
      if (s.bigAddress) parts.push(<rect key={`pb${i}`} x={px} y={y} width={pw} height={ph} fill="none" stroke="#1c1c21" strokeWidth={0.7} strokeDasharray="2 1.2" />);
      else if (s.parties === "boxed") parts.push(<rect key={`pb${i}`} x={px} y={y} width={pw} height={ph} fill="none" stroke={HAIR} strokeWidth={0.5} />);
      else if (s.parties === "cards") parts.push(<rect key={`pb${i}`} x={px} y={y} width={pw} height={ph} fill={soft} />);
      else if (s.parties === "rule") parts.push(<rect key={`pb${i}`} x={px} y={y} width={0.9} height={ph} fill={accent} />);
      parts.push(<Lines key={`pl${i}`} x={px + 3} y={y + 3} w={pw * 0.6} n={s.bigAddress ? 4 : 3} h={s.bigAddress ? 1.8 : 1.1} gap={s.bigAddress ? 4.2 : 3} />);
    }
    y += (s.bigAddress ? 22 : 15) + 5;
  }
  if (tpl.fields?.includes("giftMessage")) {
    parts.push(<rect key="gm" x={X} y={y} width={W} height={9} fill={soft} stroke={accent} strokeWidth={0.4} />);
    y += 12;
  }

  // ----- Table -----
  const headFill = s.head === "fill" ? accent : s.head === "ink" ? NIGHT : s.head === "soft" ? soft : s.table === "grid" ? "#f1f1f4" : "none";
  const headText = s.head === "fill" || s.head === "ink" ? "rgba(255,255,255,.85)" : s.head === "soft" ? accent : MUTED;
  const rowH = 6;
  const rows = 4;
  const colXs = packing ? [0.07, 0.6, 0.82] : [0.07, 0.55, 0.68, 0.82];
  parts.push(<rect key="th" x={X} y={y} width={W} height={5.5} fill={headFill} stroke={s.table === "grid" ? HAIR : "none"} strokeWidth={0.4} />);
  parts.push(<rect key="tht" x={X + 3} y={y + 2.2} width={W * 0.3} height={1.1} fill={headText} />);
  if (s.head === "rule") parts.push(<line key="thr" x1={X} x2={X + W} y1={y + 5.5} y2={y + 5.5} stroke="#1c1c21" strokeWidth={0.4} />);
  y += 5.5;
  for (let i = 0; i < rows; i++) {
    const ry = y + i * rowH;
    if (s.table === "zebra" && i % 2 === 1) parts.push(<rect key={`z${i}`} x={X} y={ry} width={W} height={rowH} fill="#f1f1f4" />);
    parts.push(<rect key={`d${i}`} x={X + W * 0.07} y={ry + 2.4} width={W * [0.36, 0.28, 0.4, 0.24][i]} height={1.2} fill={BAR} />);
    parts.push(<rect key={`a${i}`} x={X + W - 14} y={ry + 2.4} width={11} height={1.2} fill={BAR} />);
    if (packing) parts.push(<rect key={`c${i}`} x={X + W * 0.72} y={ry + 1.5} width={3} height={3} fill="none" stroke="#1c1c21" strokeWidth={0.35} />);
    if (s.table === "ruled" || s.table === "grid") parts.push(<line key={`r${i}`} x1={X} x2={X + W} y1={ry + rowH} y2={ry + rowH} stroke={HAIR} strokeWidth={0.4} />);
  }
  if (s.table === "grid") {
    for (const c of colXs) parts.push(<line key={`v${c}`} x1={X + W * c} x2={X + W * c} y1={y - 5.5} y2={y + rows * rowH} stroke={HAIR} strokeWidth={0.4} />);
    parts.push(<rect key="tb" x={X} y={y - 5.5} width={W} height={5.5 + rows * rowH} fill="none" stroke={s.header === "framed" ? "#1c1c21" : HAIR} strokeWidth={0.4} />);
  }
  y += rows * rowH + 5;

  // ----- Totals and left column -----
  const tw = 40;
  const tx = X + W - tw;
  parts.push(<Lines key="wl" x={X} y={y + 1} w={38} n={4} h={1.1} gap={3} />);
  parts.push(<Lines key="tl" x={tx + 2} y={y + 1} w={tw - 4} n={3} h={1.1} gap={3} align="right" />);
  const ty = y + 11;
  const T = s.totals;
  if (T === "fill") parts.push(<rect key="tt" x={tx} y={ty} width={tw} height={7} fill={accent} />);
  else if (T === "soft") parts.push(<rect key="tt" x={tx} y={ty} width={tw} height={7} fill={soft} />);
  else if (T === "boxed") parts.push(<rect key="tt" x={tx} y={y - 2} width={tw} height={20} fill="none" stroke={s.header === "framed" ? "#1c1c21" : HAIR} strokeWidth={0.5} />);
  else parts.push(<line key="tt" x1={tx} x2={tx + tw} y1={ty} y2={ty} stroke="#1c1c21" strokeWidth={0.4} />);
  if (T === "double") parts.push(<path key="dbl" d={`M${tx} ${ty + 7.5} h${tw} M${tx} ${ty + 8.6} h${tw}`} stroke="#1c1c21" strokeWidth={0.3} />);
  parts.push(<rect key="tv" x={tx + tw - 18} y={ty + 2.6} width={15} height={2} fill={T === "fill" ? "#fff" : T === "soft" ? accent : "#1c1c21"} />);
  y = ty + 14;
  if (tpl.declaration || s.hsnSummary) {
    parts.push(<rect key="decl" x={X} y={y} width={W} height={8} fill="none" stroke={HAIR} strokeWidth={0.4} />);
    y += 11;
  }
  parts.push(<Lines key="nt" x={X} y={y} w={W * 0.7} n={2} h={1} gap={2.8} />);
  parts.push(<line key="sig" x1={X + W - 32} x2={X + W} y1={y + 14} y2={y + 14} stroke={MUTED} strokeWidth={0.4} />);

  // ----- Footer -----
  if (s.footer === "bar") parts.push(<rect key="fb" x={0} y={168.4} width={120} height={1.6} fill={accent} />);
  if (s.footer === "band") parts.push(<rect key="fb" x={0} y={164} width={120} height={6} fill={accent} />);

  return (
    <svg viewBox="0 0 120 170" className="h-full w-full bg-white" aria-hidden="true">
      <rect x={0} y={0} width={120} height={170} fill="#fff" />
      {parts}
    </svg>
  );
});
