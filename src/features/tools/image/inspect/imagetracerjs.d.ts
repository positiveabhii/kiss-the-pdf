/** Minimal types for imagetracerjs (Unlicense), which ships none. Only what Image to SVG uses. */
declare module "imagetracerjs" {
  type ImageDataLike = { width: number; height: number; data: Uint8ClampedArray };
  const ImageTracer: {
    imagedataToTracedata(imgd: ImageDataLike, options?: Record<string, unknown>): {
      layers: { segments: { type: string; x1: number; y1: number; x2: number; y2: number; x3?: number; y3?: number }[]; holechildren: number[]; isholepath: boolean }[][];
      palette: { r: number; g: number; b: number; a: number }[];
      width: number;
      height: number;
    };
  };
  export default ImageTracer;
}
