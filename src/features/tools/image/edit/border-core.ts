/**
 * Layout for Add Border to Image: the frame (border + padding around the
 * photo), rounded corners, the room a drop shadow needs, and the optional
 * square canvas. All sizes are in pixels of the original image. Pure.
 */

export type BorderSettings = {
  /** Border thickness, px. */
  border: number;
  borderColor: string;
  /** Space between the photo and the border, px. */
  padding: number;
  paddingColor: string;
  /** Outer corner radius of the frame, px. */
  radius: number;
  shadow: boolean;
  /** Shadow softness, px. */
  shadowSize: number;
  shadowColor: string;
  /** 0–100 */
  shadowOpacity: number;
  /** Empty space around the frame, px. */
  margin: number;
  /** Extend the canvas to 1:1, centring the frame. */
  square: boolean;
  /** Fill for the margin, shadow area and square padding; ignored when transparent. */
  background: string;
  transparent: boolean;
};

export type Rect = { x: number; y: number; w: number; h: number; r: number };

export type BorderLayout = {
  width: number;
  height: number;
  frame: Rect;
  mat: Rect;
  image: Rect;
  shadow: { blur: number; offsetY: number } | null;
};

/** Sensible starting values for an image of w × h. */
export function defaultBorder(w: number, h: number, round = false): BorderSettings {
  const short = Math.min(w, h);
  return {
    border: round ? 0 : Math.max(2, Math.round(short * 0.03)),
    borderColor: "#ffffff",
    padding: 0,
    paddingColor: "#ffffff",
    radius: round ? Math.round(short * 0.08) : 0,
    shadow: false,
    shadowSize: Math.max(4, Math.round(short * 0.03)),
    shadowColor: "#000000",
    shadowOpacity: 35,
    margin: 0,
    square: false,
    background: "#ffffff",
    transparent: true,
  };
}

const nonNeg = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);

export function layoutBorder(w: number, h: number, s: BorderSettings): BorderLayout {
  const border = Math.round(nonNeg(s.border));
  const padding = Math.round(nonNeg(s.padding));
  const fw = w + 2 * (border + padding);
  const fh = h + 2 * (border + padding);
  const maxR = Math.min(fw, fh) / 2;
  const radius = Math.min(nonNeg(s.radius), maxR);
  const shadow = s.shadow && s.shadowSize > 0 ? { blur: s.shadowSize, offsetY: Math.round(s.shadowSize * 0.35) } : null;
  const room = shadow ? Math.ceil(shadow.blur * 1.5 + shadow.offsetY) : 0;
  const m = Math.round(nonNeg(s.margin)) + room;
  let width = fw + 2 * m;
  let height = fh + 2 * m;
  if (s.square) width = height = Math.max(width, height);
  const fx = Math.round((width - fw) / 2);
  const fy = Math.round((height - fh) / 2);
  return {
    width,
    height,
    frame: { x: fx, y: fy, w: fw, h: fh, r: radius },
    mat: { x: fx + border, y: fy + border, w: w + 2 * padding, h: h + 2 * padding, r: Math.max(0, radius - border) },
    image: { x: fx + border + padding, y: fy + border + padding, w, h, r: Math.max(0, radius - border - padding) },
    shadow,
  };
}
