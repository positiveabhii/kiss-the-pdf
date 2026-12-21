"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";

import { releaseCanvas } from "../core/pdfjs";
import { renderPage, type RenderHandle } from "../reading/viewer/render";

/**
 * Rendered PDF pages, most recently used first. Views copy the pixels into
 * their own canvas, so an evicted entry can be released right away.
 */
export class PdfCanvasCache {
  private entries = new Map<string, { handle: RenderHandle; canvas: HTMLCanvasElement | null }>();
  private disposed = false;

  constructor(
    private doc: PDFDocumentProxy,
    private max = 10
  ) {}

  private key(page: number, scale: number) {
    return `${page}@${scale.toFixed(2)}`;
  }

  get(page: number, cssScale: number): Promise<HTMLCanvasElement> {
    const scale = Math.max(0.05, Math.round(cssScale * 100) / 100);
    const key = this.key(page, scale);
    const hit = this.entries.get(key);
    if (hit) {
      this.entries.delete(key);
      this.entries.set(key, hit);
      return hit.handle.promise;
    }
    let cancelled = false;
    let inner: RenderHandle | null = null;
    const handle: RenderHandle = {
      promise: this.doc.getPage(page).then((p) => {
        if (cancelled || this.disposed) throw new Error("cancelled");
        inner = renderPage(p, scale);
        return inner.promise;
      }),
      cancel: () => {
        cancelled = true;
        inner?.cancel();
      },
    };
    const entry = { handle, canvas: null as HTMLCanvasElement | null };
    handle.promise.then(
      (c) => (entry.canvas = c),
      () => this.entries.get(key) === entry && this.entries.delete(key)
    );
    this.entries.set(key, entry);
    this.evict();
    return handle.promise;
  }

  /** A finished render, if there is one (to draw without waiting a frame). */
  peek(page: number, cssScale: number): HTMLCanvasElement | null {
    const scale = Math.max(0.05, Math.round(cssScale * 100) / 100);
    return this.entries.get(this.key(page, scale))?.canvas ?? null;
  }

  /** Warm the cache for pages about to be shown. */
  prefetch(pages: { page: number; scale: number }[]) {
    for (const p of pages) void this.get(p.page, p.scale).catch(() => undefined);
  }

  private evict() {
    while (this.entries.size > this.max) {
      const [key, e] = this.entries.entries().next().value as [string, { handle: RenderHandle; canvas: HTMLCanvasElement | null }];
      this.entries.delete(key);
      if (e.canvas) releaseCanvas(e.canvas);
      else e.handle.cancel();
    }
  }

  /** Undo dispose(): effects can be cleaned up and run again on the same cache (React's development double-mount). */
  revive() {
    this.disposed = false;
  }

  dispose() {
    this.disposed = true;
    for (const e of this.entries.values()) {
      if (e.canvas) releaseCanvas(e.canvas);
      else e.handle.cancel();
    }
    this.entries.clear();
  }
}
