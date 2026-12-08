export type PdfInfo = {
  pageCount: number;
  /** True when the PDF needed a password to open. */
  encrypted: boolean;
  /** Each page's displayed size in PDF points (rotation applied). */
  pages: { width: number; height: number }[];
};

export type RenderOptions = {
  /** Output width in pixels (height follows the page's aspect ratio). */
  width?: number;
  format?: "jpeg" | "png";
  /** JPEG quality 0–1. */
  quality?: number;
  password?: string;
};

export type RenderedPage = { uri: string; width: number; height: number };
