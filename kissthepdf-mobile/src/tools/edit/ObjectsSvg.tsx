import { useMemo } from "react";
import { Circle, Ellipse, G, Image as SvgImage, Line, Path, Polygon, Polyline, Rect, Text as SvgText } from "react-native-svg";
import { arrowHead, inkPathData } from "./draw";
import { center, type Pt } from "./geometry";
import { FIELD_LABEL, handlesOf, NOTE_ICON, outlineOf, type EditObject, type TextObj } from "./model";
import { textGeometry, type FaceLookup } from "./text-object";

/**
 * Draws editor objects with react-native-svg in visual page points (the Svg's
 * viewBox is the visible part of the page), so they stay sharp at any zoom.
 */

const rot = (o: { x: number; y: number; w: number; h: number; angle?: number }) => {
  if (!o.angle) return undefined;
  const c = center(o);
  return `rotate(${o.angle} ${c.x} ${c.y})`;
};

function TextShape({ o, faces }: { o: TextObj; faces: FaceLookup }) {
  const g = useMemo(() => textGeometry(o, faces), [o, faces]);
  return (
    <G transform={rot({ ...o, w: g.w, h: g.h })} opacity={o.opacity}>
      {g.d ? (
        <Path d={g.d} fill={o.color} />
      ) : (
        <SvgText x={o.x} y={o.y + o.size} fontSize={o.size} fill={o.color}>
          {o.text}
        </SvgText>
      )}
    </G>
  );
}

export function ObjectShape({ o, faces, assets }: { o: EditObject; faces: FaceLookup; assets: Record<string, { uri: string }> }) {
  switch (o.type) {
    case "text":
      return <TextShape o={o} faces={faces} />;
    case "image": {
      const a = assets[o.assetId];
      return (
        <G transform={rot(o)} opacity={o.opacity}>
          {a ? <SvgImage href={{ uri: a.uri }} x={o.x} y={o.y} width={o.w} height={o.h} preserveAspectRatio="none" /> : <Rect x={o.x} y={o.y} width={o.w} height={o.h} fill="#ddd" />}
        </G>
      );
    }
    case "rect":
      return <Rect x={o.x} y={o.y} width={o.w} height={o.h} transform={rot(o)} fill={o.fill ?? "none"} stroke={o.stroke ?? "none"} strokeWidth={o.stroke ? o.strokeWidth : 0} opacity={o.opacity} />;
    case "ellipse":
      return <Ellipse cx={o.x + o.w / 2} cy={o.y + o.h / 2} rx={o.w / 2} ry={o.h / 2} transform={rot(o)} fill={o.fill ?? "none"} stroke={o.stroke ?? "none"} strokeWidth={o.stroke ? o.strokeWidth : 0} opacity={o.opacity} />;
    case "whiteout":
      return <Rect x={o.x} y={o.y} width={o.w} height={o.h} transform={rot(o)} fill={o.fill} opacity={o.opacity} />;
    case "highlight":
      return <Rect x={o.x} y={o.y} width={o.w} height={o.h} transform={rot(o)} fill={o.color} opacity={o.opacity} />;
    case "redact":
      return <Rect x={o.x} y={o.y} width={o.w} height={o.h} fill="#000" fillOpacity={0.78} stroke="#e11d48" strokeWidth={1} />;
    case "field": {
      const label = o.spec.type === "radio" ? `${o.spec.groupName}: ${o.spec.optionValue}` : o.spec.name;
      const fs = Math.max(4, Math.min(9, o.h * 0.5));
      return (
        <G>
          <Rect x={o.x} y={o.y} width={o.w} height={o.h} fill="#eef2ff" stroke="#737f94" strokeWidth={1} rx={o.spec.type === "radio" ? Math.min(o.w, o.h) / 2 : 0} />
          {o.w > 30 ? (
            <SvgText x={o.x + 3} y={o.y + o.h / 2 + fs * 0.35} fontSize={fs} fill="#3b4256">
              {`${FIELD_LABEL[o.spec.type]}: ${label}`}
            </SvgText>
          ) : null}
        </G>
      );
    }
    case "line":
    case "arrow":
    case "underline":
    case "strikeout": {
      if (o.type !== "arrow") {
        return <Line x1={o.a.x} y1={o.a.y} x2={o.b.x} y2={o.b.y} stroke={o.stroke} strokeWidth={o.strokeWidth} strokeLinecap={o.type === "line" ? "round" : "butt"} opacity={o.opacity} />;
      }
      const h = arrowHead(o.a, o.b, o.strokeWidth);
      return (
        <G opacity={o.opacity}>
          <Line x1={o.a.x} y1={o.a.y} x2={h.base.x} y2={h.base.y} stroke={o.stroke} strokeWidth={o.strokeWidth} />
          <Polygon points={`${h.tip.x},${h.tip.y} ${h.left.x},${h.left.y} ${h.right.x},${h.right.y}`} fill={o.stroke} />
        </G>
      );
    }
    case "polygon":
      return <Path d={`${inkPathData(o.points, false)} Z`} fill={o.fill ?? "none"} stroke={o.stroke ?? "none"} strokeWidth={o.stroke ? o.strokeWidth : 0} strokeLinejoin="round" opacity={o.opacity} />;
    case "ink":
      return <Path d={inkPathData(o.points, o.smooth)} fill="none" stroke={o.stroke} strokeWidth={o.strokeWidth} strokeLinecap="round" strokeLinejoin="round" opacity={o.opacity} />;
    case "note":
      return (
        <G opacity={o.opacity}>
          <Rect x={o.x} y={o.y} width={NOTE_ICON} height={NOTE_ICON} rx={3} fill={o.color} stroke="#15112E" strokeWidth={1} />
          {o.kind === "sticky" ? (
            <Path d={`M${o.x + 5} ${o.y + 7} h10 M${o.x + 5} ${o.y + 11} h10 M${o.x + 5} ${o.y + 15} h6`} stroke="#15112E" strokeWidth={1.2} />
          ) : (
            <Path d={`M${o.x + 4} ${o.y + 5} h12 v8 h-6 l-4 3 v-3 h-2 z`} fill="none" stroke="#15112E" strokeWidth={1.2} strokeLinejoin="round" />
          )}
        </G>
      );
  }
}

/** Selection outline and handles. `px` = page points per screen pixel, so handles keep a finger-friendly size. */
export function Selection({ o, px, accent }: { o: EditObject; px: number; accent: string }) {
  const outline = outlineOf(o);
  const hs = handlesOf(o, 28 * px);
  const r = 7 * px;
  return (
    <G>
      <Polygon points={outline.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={accent} strokeWidth={1.5 * px} strokeDasharray={`${5 * px} ${4 * px}`} />
      {hs.map((h, i) =>
        h.kind === "rotate" ? (
          <G key={i}>
            <Line x1={h.base.x} y1={h.base.y} x2={h.at.x} y2={h.at.y} stroke={accent} strokeWidth={1.5 * px} />
            <Circle cx={h.at.x} cy={h.at.y} r={r * 1.15} fill="#fff" stroke={accent} strokeWidth={2 * px} />
          </G>
        ) : (
          <Rect key={i} x={h.at.x - r} y={h.at.y - r} width={2 * r} height={2 * r} rx={h.kind === "end" ? r : 2 * px} fill="#fff" stroke={accent} strokeWidth={2 * px} />
        )
      )}
    </G>
  );
}

/** A polygon being drawn: its corners so far. */
export function PolygonDraft({ points, color, px }: { points: Pt[]; color: string; px: number }) {
  if (!points.length) return null;
  return (
    <G>
      <Polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={color} strokeWidth={2 * px} strokeDasharray={`${4 * px} ${3 * px}`} />
      {points.map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={(i === 0 ? 7 : 4) * px} fill={i === 0 ? "#fff" : color} stroke={color} strokeWidth={2 * px} />
      ))}
    </G>
  );
}
