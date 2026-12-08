import QRCode from "qrcode";
import { encodePngRaw } from "@web/features/tools/convert/ops/png-encode";
import type { QrLevel } from "@web/features/tools/reading/ops/qr";

const rgb = (hex: string): [number, number, number] => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? parseInt(m[1], 16) : 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/**
 * A QR code as PNG bytes, made in plain JS (the website draws it on a canvas,
 * which React Native doesn't have). `scale` pixels per module keeps edges
 * crisp when the PDF scales it; `margin` is the quiet zone in modules.
 */
export async function qrPng(payload: string, o: { level: QrLevel; dark: string; light: string; margin: number; scale?: number }): Promise<{ png: Uint8Array; modules: number }> {
  const qr = QRCode.create(payload, { errorCorrectionLevel: o.level });
  const n = qr.modules.size;
  const scale = o.scale ?? 8;
  const side = (n + o.margin * 2) * scale;
  const dark = rgb(o.dark);
  const light = rgb(o.light);
  const px = new Uint8Array(side * side * 3);
  for (let y = 0; y < side; y++) {
    const r = Math.floor(y / scale) - o.margin;
    for (let x = 0; x < side; x++) {
      const c = Math.floor(x / scale) - o.margin;
      const on = r >= 0 && c >= 0 && r < n && c < n && !!qr.modules.get(r, c);
      px.set(on ? dark : light, (y * side + x) * 3);
    }
  }
  return { png: await encodePngRaw(px, side, side, 3), modules: n };
}
