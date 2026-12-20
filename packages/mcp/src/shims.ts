/**
 * Just enough of `createImageBitmap` and `OffscreenCanvas` for the site's PDF
 * compressor (src/features/pdf/engine/operations/compress.ts) to recompress
 * the JPEG photos inside a PDF in Node, backed by sharp. Only the calls that
 * code makes are supported: decode a JPEG blob, draw it scaled, encode JPEG.
 */
import sharp from "sharp";

type ShimBitmap = { width: number; height: number; data: Buffer; close(): void };

class ShimCanvas {
  private source: ShimBitmap | null = null;
  constructor(
    public width: number,
    public height: number
  ) {}
  getContext(kind: string) {
    if (kind !== "2d") return null;
    return {
      drawImage: (img: ShimBitmap) => {
        this.source = img;
      },
    };
  }
  async convertToBlob(opts: { type?: string; quality?: number } = {}): Promise<Blob> {
    if (!this.source) throw new Error("Nothing drawn");
    if (opts.type && opts.type !== "image/jpeg") throw new Error(`Only JPEG output is supported, not ${opts.type}`);
    const out = await sharp(this.source.data)
      .resize(Math.max(1, Math.round(this.width)), Math.max(1, Math.round(this.height)), { fit: "fill" })
      .jpeg({ quality: Math.round((opts.quality ?? 0.92) * 100), mozjpeg: true })
      .toBuffer();
    return new Blob([new Uint8Array(out)], { type: "image/jpeg" });
  }
}

export function installImageShims(): void {
  const g = globalThis as Record<string, unknown>;
  if (typeof g.createImageBitmap !== "function") {
    g.createImageBitmap = async (blob: Blob): Promise<ShimBitmap> => {
      const data = Buffer.from(await blob.arrayBuffer());
      const meta = await sharp(data).metadata();
      if (!meta.width || !meta.height) throw new Error("Not an image");
      return { width: meta.width, height: meta.height, data, close() {} };
    };
  }
  if (typeof g.OffscreenCanvas !== "function") g.OffscreenCanvas = ShimCanvas;
}
