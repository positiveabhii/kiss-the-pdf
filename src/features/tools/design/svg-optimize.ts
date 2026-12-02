/** SVGO configuration from the optimizer's toggles (pure, so it can be tested). */
import type { Config, PluginConfig } from "svgo/browser";

export type OptimizeOptions = {
  multipass: boolean;
  /** Decimal places kept in numbers, 0–6. */
  precision: number;
  /** Keep ids (needed when CSS or JS targets them). */
  keepIds: boolean;
  /** Keep <desc> (accessibility text). <title> is always kept. */
  keepDesc: boolean;
  keepComments: boolean;
  /** Remove width/height so the SVG scales with CSS (viewBox is kept). */
  removeDimensions: boolean;
  /** Turn rect/circle/line… into paths (smaller, but less editable). */
  shapesToPaths: boolean;
  mergePaths: boolean;
  convertColors: boolean;
  inlineStyles: boolean;
  /** Strip <script>, event handlers and javascript: links. */
  removeScripts: boolean;
  removeRaster: boolean;
  /** Pretty-print the output with 2-space indentation. */
  pretty: boolean;
};

export const DEFAULT_OPTIONS: OptimizeOptions = {
  multipass: true,
  precision: 3,
  keepIds: false,
  keepDesc: false,
  keepComments: false,
  removeDimensions: false,
  shapesToPaths: true,
  mergePaths: true,
  convertColors: true,
  inlineStyles: true,
  removeScripts: true,
  removeRaster: false,
  pretty: false,
};

export function svgoConfig(o: OptimizeOptions): Config {
  const plugins: PluginConfig[] = [
    {
      name: "preset-default",
      params: {
        overrides: {
          ...(o.keepIds ? { cleanupIds: false as const } : {}),
          ...(o.keepDesc ? { removeDesc: false as const } : {}),
          ...(o.keepComments ? { removeComments: false as const } : {}),
          ...(o.shapesToPaths ? {} : { convertShapeToPath: false as const, convertEllipseToCircle: false as const }),
          ...(o.mergePaths ? {} : { mergePaths: false as const }),
          ...(o.convertColors ? {} : { convertColors: false as const }),
          ...(o.inlineStyles ? {} : { inlineStyles: false as const, mergeStyles: false as const }),
        },
      },
    },
  ];
  if (o.removeDimensions) plugins.push("removeDimensions");
  if (o.removeScripts) plugins.push("removeScripts");
  if (o.removeRaster) plugins.push("removeRasterImages");
  return {
    multipass: o.multipass,
    floatPrecision: Math.max(0, Math.min(6, Math.round(o.precision))),
    plugins,
    js2svg: o.pretty ? { pretty: true, indent: 2 } : undefined,
  };
}

export function savings(before: number, after: number): { bytes: number; percent: number } {
  const bytes = before - after;
  return { bytes, percent: before > 0 ? (bytes / before) * 100 : 0 };
}
