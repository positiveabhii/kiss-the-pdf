// The standalone PDF.js decoder bundle has no declaration for its module path.
declare module "pdfjs-dist/image_decoders/pdf.image_decoders.mjs" {
  export class JpegImage {
    constructor(options: { colorTransform?: number });
    parse(data: Uint8Array): void;
    width: number;
    height: number;
    numComponents: number;
    getData(options: { width: number; height: number; isSourcePDF: boolean }): Uint8ClampedArray;
  }
}
