/** Noise / grain textures (pure). */

export type NoiseOptions = {
  /** feTurbulence baseFrequency, 0.05–2. */
  frequency: number;
  /** feTurbulence numOctaves, 1–8. */
  octaves: number;
  /** 0–1 */
  opacity: number;
  type: "fractalNoise" | "turbulence";
  mono: boolean;
  /** Tile size in px. */
  size: number;
  seed: number;
};

const r3 = (v: number) => Math.round(v * 1000) / 1000;

/** An SVG tile using feTurbulence. It renders natively at any size in the browser. */
export function noiseSvg(o: NoiseOptions): string {
  const mono = o.mono ? `<feColorMatrix type="saturate" values="0"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${o.size}" height="${o.size}" viewBox="0 0 ${o.size} ${o.size}"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="${o.type}" baseFrequency="${r3(o.frequency)}" numOctaves="${Math.round(o.octaves)}" seed="${Math.round(o.seed)}" stitchTiles="stitch"/>${mono}</filter><rect width="100%" height="100%" filter="url(#n)" opacity="${r3(o.opacity)}"/></svg>`;
}

/**
 * Encodes SVG for a CSS url() with minimal escaping (smaller than base64 and
 * still valid in every modern browser).
 */
export function svgDataUri(svg: string): string {
  const body = svg
    .replace(/\s+/g, " ")
    .replace(/"/g, "'")
    .replace(/%/g, "%25")
    .replace(/#/g, "%23")
    .replace(/</g, "%3C")
    .replace(/>/g, "%3E")
    .replace(/\{/g, "%7B")
    .replace(/\}/g, "%7D");
  return `data:image/svg+xml,${body}`;
}

/** CSS that layers the noise over an element's background. */
export function noiseCss(o: NoiseOptions, base?: string): string {
  const uri = svgDataUri(noiseSvg(o));
  const lines = [];
  if (base) lines.push(`background-color: ${base};`);
  lines.push(`background-image: url("${uri}");`);
  lines.push(`background-size: ${o.size}px ${o.size}px;`);
  return lines.join("\n");
}

/**
 * Fills an RGBA buffer with film grain: each pixel a random grey (or colour)
 * at `opacity`. `amount` 0–1 widens the spread around mid-grey.
 */
export function fillGrain(
  data: Uint8ClampedArray,
  rand: () => number,
  o: { mono: boolean; opacity: number; amount?: number }
): Uint8ClampedArray {
  const spread = Math.max(0, Math.min(1, o.amount ?? 1));
  const alpha = Math.round(Math.max(0, Math.min(1, o.opacity)) * 255);
  const v = () => {
    // Average of two uniforms: a soft triangular distribution like film grain.
    const t = (rand() + rand()) / 2;
    return Math.round(128 + (t - 0.5) * 2 * 127 * spread);
  };
  for (let i = 0; i < data.length; i += 4) {
    if (o.mono) {
      const g = v();
      data[i] = g;
      data[i + 1] = g;
      data[i + 2] = g;
    } else {
      data[i] = v();
      data[i + 1] = v();
      data[i + 2] = v();
    }
    data[i + 3] = alpha;
  }
  return data;
}
