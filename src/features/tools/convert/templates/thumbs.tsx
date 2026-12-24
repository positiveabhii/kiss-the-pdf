import { CAPTION_SIZE, CONTACT, albumPageLayout, contactPageLayout, contactPalette } from "../ops/album";
import { captionColorFor, framedPlacement } from "../ops/album-style";
import type { AlbumTemplate } from "./album-templates";
import type { ContactTemplate } from "./contact-templates";
import { useT } from "@/i18n/client";

/**
 * Live template thumbnails, drawn as SVG from the same layout math the PDF
 * uses, with stand-in photos. Cheap enough to render two dozen at once.
 */

const PHOTO_TONES = [
  ["#9fb8c9", "#577590"],
  ["#d9c3a5", "#a1795a"],
  ["#a8c5a0", "#5f8a5a"],
  ["#e3b5a4", "#b56f5c"],
  ["#c3b8dd", "#7a6aa8"],
  ["#e6d29a", "#b39443"],
];
/** Alternating landscape and portrait stand-in photos, like a real mixed set. */
const PHOTO_SHAPES: [number, number][] = [
  [3, 2],
  [2, 3],
  [3, 2],
  [4, 3],
  [1, 1],
  [3, 2],
  [2, 3],
  [3, 2],
  [4, 3],
];

function Photo({ x, y, w, h, i }: { x: number; y: number; w: number; h: number; i: number }) {
  const [a, b] = PHOTO_TONES[i % PHOTO_TONES.length];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={a} />
      <path d={`M${x} ${y + h} L${x + w * 0.35} ${y + h * 0.45} L${x + w * 0.6} ${y + h * 0.75} L${x + w * 0.78} ${y + h * 0.55} L${x + w} ${y + h} Z`} fill={b} />
      <circle cx={x + w * 0.75} cy={y + h * 0.28} r={Math.min(w, h) * 0.09} fill="#ffffff" opacity={0.7} />
    </g>
  );
}

const MM = 72 / 25.4;

export function AlbumThumb({ t: tpl }: { t: AlbumTemplate }) {
  const t = useT();
  const { settings: st, style } = tpl;
  const layout = albumPageLayout({
    pageSize: st.pageSize,
    orientation: st.orientation,
    perPage: st.perPage,
    marginPt: st.marginMm * MM,
    gapPt: st.gapMm * MM,
    captions: st.captions,
    style,
  });
  const W = layout.pageWidth;
  const H = layout.pageHeight;
  const capColor = captionColorFor(style, st.background);
  const capSize = style.captionSize ?? CAPTION_SIZE;
  const fy = (y: number, h: number) => H - y - h;
  return (
    <div className="absolute inset-0 flex items-center justify-center p-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="max-h-full max-w-full shadow-sm" role="img" aria-label={t("{name} page layout", { name: tpl.name })}>
        <rect width={W} height={H} fill={st.background} stroke="#cbd5e1" strokeWidth={2} />
        {layout.cells.map((c, i) => {
          const [pw, ph] = PHOTO_SHAPES[i % PHOTO_SHAPES.length];
          const p = framedPlacement(c, pw, ph, st.fit, style);
          const framed = style.matPt > 0 || style.matBottomPt > 0;
          return (
            <g key={i}>
              {style.shadow && <rect x={p.frame.x + 3} y={fy(p.frame.y - 3, p.frame.height)} width={p.frame.width} height={p.frame.height} fill="#000" opacity={0.16} />}
              {framed && <rect x={p.frame.x} y={fy(p.frame.y, p.frame.height)} width={p.frame.width} height={p.frame.height} fill={style.matColor} />}
              <Photo x={p.photo.x} y={fy(p.photo.y, p.photo.height)} w={p.photo.width} h={p.photo.height} i={i} />
              {style.borderPt > 0 && (
                <rect
                  x={p.frame.x}
                  y={fy(p.frame.y, p.frame.height)}
                  width={p.frame.width}
                  height={p.frame.height}
                  fill="none"
                  stroke={style.borderColor}
                  strokeWidth={Math.max(1.5, style.borderPt * 2)}
                />
              )}
              {st.captions && p.caption && (
                <rect
                  x={p.caption.x + p.caption.width * 0.28}
                  y={fy(p.caption.y, p.caption.height) + (p.caption.height - capSize * 0.8) / 2}
                  width={p.caption.width * 0.44}
                  height={capSize * 0.8}
                  rx={2}
                  fill={capColor}
                  opacity={0.75}
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function ContactThumb({ t: tpl }: { t: ContactTemplate }) {
  const t = useT();
  const st = tpl.settings;
  const labels = st.labelMode !== "none";
  const title = tpl.titleHint ? "Title" : "";
  const layout = contactPageLayout({
    pageSize: st.pageSize,
    orientation: st.orientation,
    cols: st.cols,
    title,
    pageNumbers: st.pageNumbers,
    labels,
    count: 999,
    aspect: st.aspect,
    marginPt: st.marginPt,
    gapPt: st.gapPt,
    noteLines: st.noteLines,
  });
  const W = layout.pageWidth;
  const H = layout.pageHeight;
  const pal = contactPalette(st.background);
  const fy = (y: number, h: number) => H - y - h;
  const labelH = labels ? CONTACT.labelSize * 2.2 : 0;
  return (
    <div className="absolute inset-0 flex items-center justify-center p-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="max-h-full max-w-full shadow-sm" role="img" aria-label={t("{name} contact sheet layout", { name: tpl.name })}>
        <rect width={W} height={H} fill={st.background} stroke="#cbd5e1" strokeWidth={2} />
        {layout.header && <rect x={layout.header.x} y={fy(layout.header.y, layout.header.height) + 8} width={layout.header.width * 0.35} height={14} rx={3} fill={pal.title} />}
        {layout.cells.map((c, i) => {
          const b = c.image;
          const [pw, ph] = PHOTO_SHAPES[i % PHOTO_SHAPES.length];
          let photo = { x: b.x + 2, y: b.y + 2, w: b.width - 4, h: b.height - 4 };
          if (st.fit === "fit") {
            const s = Math.min(photo.w / pw, photo.h / ph);
            const w = pw * s;
            const h = ph * s;
            photo = { x: photo.x + (photo.w - w) / 2, y: photo.y + (photo.h - h) / 2, w, h };
          }
          const top = c.caption ? c.caption.y + c.caption.height : 0;
          return (
            <g key={i}>
              <rect x={b.x} y={fy(b.y, b.height)} width={b.width} height={b.height} fill={pal.cell} stroke={pal.border} strokeWidth={1} />
              <Photo x={photo.x} y={fy(photo.y, photo.h)} w={photo.w} h={photo.h} i={i} />
              {c.caption && labels && (
                <rect x={c.caption.x + c.caption.width * 0.25} y={H - top + labelH * 0.3} width={c.caption.width * 0.5} height={labelH * 0.4} fill={pal.label} opacity={0.7} />
              )}
              {c.caption &&
                Array.from({ length: st.noteLines }, (_, n) => (
                  <line
                    key={n}
                    x1={c.caption!.x + 2}
                    x2={c.caption!.x + c.caption!.width - 2}
                    y1={H - (top - labelH - (n + 1) * CONTACT.noteLinePt + 2)}
                    y2={H - (top - labelH - (n + 1) * CONTACT.noteLinePt + 2)}
                    stroke={pal.rule}
                    strokeWidth={1.2}
                  />
                ))}
            </g>
          );
        })}
        {layout.footer && <rect x={W / 2 - 30} y={fy(layout.footer.y, layout.footer.height) + 6} width={60} height={7} rx={2} fill={pal.muted} opacity={0.7} />}
      </svg>
    </div>
  );
}
