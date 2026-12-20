/** Image tools, backed by sharp (libvips). The target-size search is the website's own. */
import { readdir, stat } from "node:fs/promises";
import path from "node:path";

import type { McpServer } from "@modelcontextprotocol/server";
import sharp, { type Sharp } from "sharp";
import { z } from "zod";

import { limitSide, searchTarget } from "@/features/tools/image/compress/compress-core";

import { allowedRoots, formatBytes, outputPath, readInput, resolvePath, ToolInputError, writeOutput } from "../files";
import { addTool, filePath, ok, outputDir } from "../tool-kit";

type Format = "jpeg" | "png" | "webp" | "avif";
const EXT: Record<Format, string> = { jpeg: "jpg", png: "png", webp: "webp", avif: "avif" };
const formatArg = z.enum(["jpeg", "png", "webp", "avif"]);

async function open(p: string) {
  const f = await readInput(p);
  const meta = await sharp(f.bytes).metadata().catch(() => null);
  if (!meta?.width || !meta.height || !meta.format) throw new ToolInputError(`${f.name} is not an image this server can read.`);
  // Report the size as displayed (EXIF orientation 5-8 swaps width and height).
  const swapped = (meta.orientation ?? 1) >= 5;
  return { ...f, meta, width: swapped ? meta.height : meta.width, height: swapped ? meta.width : meta.height };
}

/** The input's format if it can be written back, else JPEG (or PNG when it has transparency). */
function keepFormat(fmt: string, hasAlpha: boolean): Format {
  if (fmt === "jpeg" || fmt === "png" || fmt === "webp" || fmt === "avif") return fmt;
  if (fmt === "heif") return "jpeg";
  return hasAlpha ? "png" : "jpeg";
}

function encode(img: Sharp, fmt: Format, quality: number, keepMeta: boolean, flatten: boolean): Sharp {
  let s = keepMeta ? img.keepMetadata() : img;
  if (fmt === "jpeg" && flatten) s = s.flatten({ background: "#ffffff" });
  const q = Math.round(Math.min(1, Math.max(0.01, quality)) * 100);
  if (fmt === "jpeg") return s.jpeg({ quality: q, mozjpeg: true });
  if (fmt === "webp") return s.webp({ quality: q, effort: 5 });
  if (fmt === "avif") return s.avif({ quality: Math.max(1, q - 10), effort: 4 });
  return s.png({ compressionLevel: 9, palette: false, effort: 8 });
}

const saved = (o: { path: string; bytes: number }) => `Saved: ${o.path} (${formatBytes(o.bytes)})`;

export function registerImageTools(server: McpServer): void {
  addTool(
    server,
    "image_info",
    {
      title: "Image info",
      description: "Format, pixel size, file size, DPI, transparency and whether an image carries EXIF/GPS metadata.",
      input: { path: filePath("image") },
      readOnly: true,
    },
    async ({ path: p }) => {
      const f = await open(p);
      const m = f.meta;
      return ok(
        `File: ${f.path} (${formatBytes(f.bytes.length)})`,
        `Format: ${m.format}${m.pages && m.pages > 1 ? ` (${m.pages} frames)` : ""}`,
        `Size: ${f.width} × ${f.height} px (${((f.width * f.height) / 1e6).toFixed(1)} MP)`,
        m.density && `DPI: ${m.density}`,
        `Transparency: ${m.hasAlpha ? "yes" : "no"}`,
        `Colour space: ${m.space ?? "unknown"}`,
        `EXIF metadata: ${m.exif ? "yes (may include camera, date and GPS location)" : "no"}`
      );
    }
  );

  addTool(
    server,
    "compress_image",
    {
      title: "Compress image",
      description:
        "Make a JPG, PNG, WebP or AVIF smaller. Give target_kb (e.g. 100) to reach a size limit for an upload form: quality is lowered first, then the image is scaled down only if needed. Or give quality (0.1–1). Camera metadata is removed unless keep_metadata is true. If the result would not be smaller, nothing is saved.",
      input: {
        path: filePath("image"),
        target_kb: z.number().positive().optional().describe("Largest allowed size in KB."),
        quality: z.number().min(0.1).max(1).optional().describe("Fixed quality when no target is given. Default 0.8."),
        format: formatArg.optional().describe("Output format. Default: same as the input (HEIC → JPEG)."),
        max_side: z.number().int().positive().optional().describe("Also shrink so the longest side is at most this many pixels."),
        keep_metadata: z.boolean().optional().describe("Keep EXIF/GPS data. Default false."),
        allow_resize: z.boolean().optional().describe("Allow scaling down to reach target_kb. Default true."),
        output_dir: outputDir,
      },
    },
    async ({ path: p, target_kb, quality = 0.8, format, max_side, keep_metadata = false, allow_resize = true, output_dir }) => {
      const f = await open(p);
      const fmt = format ?? keepFormat(f.meta.format!, !!f.meta.hasAlpha);
      const base = limitSide(f.width, f.height, max_side ?? 0);
      const cache = new Map<string, Buffer>();
      const run = async (scale: number, q: number) => {
        const key = `${scale}|${q}`;
        let buf = cache.get(key);
        if (!buf) {
          const w = Math.max(1, Math.round(base.width * scale));
          const h = Math.max(1, Math.round(base.height * scale));
          const img = sharp(f.bytes).rotate().resize(w, h, { fit: "fill" });
          buf = await encode(img, fmt, q, keep_metadata, true).toBuffer();
          cache.set(key, buf);
        }
        return buf;
      };
      let out: Buffer;
      let note = "";
      if (target_kb) {
        const target = Math.round(target_kb * 1024);
        const r = await searchTarget(async (s, q) => (await run(s, q)).length, target, { lossy: fmt !== "png", allowResize: allow_resize });
        out = await run(r.scale, r.quality);
        const w = Math.round(base.width * r.scale);
        const h = Math.round(base.height * r.scale);
        note = r.fits
          ? `Quality ${Math.round(r.quality * 100)}%${r.scale < 1 ? `, scaled to ${w} × ${h} px` : ""}.`
          : `Could not get under ${target_kb} KB${allow_resize ? "" : " without resizing (allow_resize is false)"}; this is the smallest result.`;
      } else {
        out = await run(1, quality);
      }
      if (out.length >= f.bytes.length && fmt === keepFormat(f.meta.format!, !!f.meta.hasAlpha) && !max_side) {
        return ok(`${f.name} is already well compressed (${formatBytes(f.bytes.length)}); a smaller copy was not possible at these settings, so nothing was saved.`);
      }
      const target = await outputPath({ input: f.path, suffix: "-compressed", ext: EXT[fmt], outputDir: output_dir });
      return ok(
        `${formatBytes(f.bytes.length)} → ${formatBytes(out.length)} (${Math.round((1 - out.length / f.bytes.length) * 100)}% smaller).`,
        note,
        saved(await writeOutput(target, new Uint8Array(out)))
      );
    }
  );

  addTool(
    server,
    "resize_image",
    {
      title: "Resize image",
      description:
        'Resize an image by width and/or height in pixels, or by percent. With both width and height, "fit" decides: "contain" (default, keeps proportions inside the box), "cover" (fills and crops), "fill" (stretches), or "pad" (fits and adds a background).',
      input: {
        path: filePath("image"),
        width: z.number().int().positive().optional(),
        height: z.number().int().positive().optional(),
        percent: z.number().positive().max(1000).optional().describe("Scale by percent instead, e.g. 50."),
        fit: z.enum(["contain", "cover", "fill", "pad"]).optional(),
        background: z.string().optional().describe('Padding colour for fit "pad", e.g. "#ffffff". Default white.'),
        format: formatArg.optional(),
        quality: z.number().min(0.1).max(1).optional().describe("Default 0.9."),
        output_dir: outputDir,
      },
    },
    async ({ path: p, width, height, percent, fit = "contain", background = "#ffffff", format, quality = 0.9, output_dir }) => {
      const f = await open(p);
      if (!width && !height && !percent) throw new ToolInputError("Give width, height or percent.");
      let w = width;
      let h = height;
      if (percent) {
        w = Math.max(1, Math.round((f.width * percent) / 100));
        h = Math.max(1, Math.round((f.height * percent) / 100));
      }
      if (Math.max(w ?? 0, h ?? 0) > 16384) throw new ToolInputError("The largest supported side is 16384 px.");
      const fmt = format ?? keepFormat(f.meta.format!, !!f.meta.hasAlpha);
      const sharpFit = fit === "pad" ? "contain" : fit === "contain" ? "inside" : fit;
      const img = sharp(f.bytes)
        .rotate()
        .resize(w, h, { fit: sharpFit, background, withoutEnlargement: false });
      const buf = await encode(img, fmt, quality, false, true).toBuffer({ resolveWithObject: true });
      const target = await outputPath({ input: f.path, suffix: `-${buf.info.width}x${buf.info.height}`, ext: EXT[fmt], outputDir: output_dir });
      return ok(`${f.width} × ${f.height} → ${buf.info.width} × ${buf.info.height} px.`, saved(await writeOutput(target, new Uint8Array(buf.data))));
    }
  );

  addTool(
    server,
    "convert_image",
    {
      title: "Convert image format",
      description:
        "Convert an image to JPG, PNG, WebP or AVIF (input can also be HEIC, TIFF, GIF or SVG where supported). Transparent areas become white in JPG.",
      input: {
        path: filePath("image"),
        format: formatArg,
        quality: z.number().min(0.1).max(1).optional().describe("For JPG/WebP/AVIF. Default 0.9."),
        background: z.string().optional().describe('Colour behind transparency for JPG. Default "#ffffff".'),
        output_dir: outputDir,
      },
    },
    async ({ path: p, format, quality = 0.9, background = "#ffffff", output_dir }) => {
      const f = await open(p);
      let img = sharp(f.bytes).rotate();
      if (format === "jpeg") img = img.flatten({ background });
      const data = await encode(img, format, quality, false, false).toBuffer();
      const target = await outputPath({ input: f.path, suffix: "", ext: EXT[format], outputDir: output_dir });
      return ok(`${f.meta.format?.toUpperCase()} → ${format.toUpperCase()}.`, saved(await writeOutput(target, new Uint8Array(data))));
    }
  );

  addTool(
    server,
    "edit_image",
    {
      title: "Rotate, flip, crop or adjust image",
      description:
        "Apply simple edits in this order: crop (pixel box), rotate (90/180/270), flip, then grayscale / blur / sharpen. Saves a new file.",
      input: {
        path: filePath("image"),
        crop: z
          .object({ left: z.number().int().min(0), top: z.number().int().min(0), width: z.number().int().positive(), height: z.number().int().positive() })
          .optional()
          .describe("Pixel box on the upright image."),
        rotate: z.union([z.literal(90), z.literal(180), z.literal(270)]).optional().describe("Clockwise degrees."),
        flip: z.enum(["horizontal", "vertical"]).optional(),
        grayscale: z.boolean().optional(),
        blur: z.number().min(0.3).max(100).optional().describe("Blur radius (sigma)."),
        sharpen: z.boolean().optional(),
        format: formatArg.optional(),
        quality: z.number().min(0.1).max(1).optional().describe("Default 0.92."),
        output_dir: outputDir,
      },
    },
    async ({ path: p, crop, rotate, flip, grayscale, blur, sharpen, format, quality = 0.92, output_dir }) => {
      const f = await open(p);
      if (!crop && !rotate && !flip && !grayscale && !blur && !sharpen) throw new ToolInputError("Choose at least one edit.");
      // Bake in EXIF orientation first so the crop box matches what the person sees.
      let img = sharp(await sharp(f.bytes).rotate().toBuffer());
      if (crop) {
        if (crop.left + crop.width > f.width || crop.top + crop.height > f.height) {
          throw new ToolInputError(`The crop box goes outside the ${f.width} × ${f.height} image.`);
        }
        img = img.extract(crop);
      }
      if (rotate) img = img.rotate(rotate);
      if (flip === "horizontal") img = img.flop();
      if (flip === "vertical") img = img.flip();
      if (grayscale) img = img.grayscale();
      if (blur) img = img.blur(blur);
      if (sharpen) img = img.sharpen();
      const fmt = format ?? keepFormat(f.meta.format!, !!f.meta.hasAlpha);
      const buf = await encode(img, fmt, quality, false, true).toBuffer({ resolveWithObject: true });
      const target = await outputPath({ input: f.path, suffix: "-edited", ext: EXT[fmt], outputDir: output_dir });
      return ok(`Edited: now ${buf.info.width} × ${buf.info.height} px.`, saved(await writeOutput(target, new Uint8Array(buf.data))));
    }
  );

  addTool(
    server,
    "list_files",
    {
      title: "List PDFs and images in a folder",
      description:
        'List the PDF and image files in a folder (not recursive unless asked), with sizes, so the right file can be picked. Use "~/Downloads", "~/Desktop" or "~/Documents" when the person does not give a path.',
      input: {
        folder: z.string().min(1).describe('Folder path, e.g. "~/Downloads".'),
        kind: z.enum(["pdf", "image", "all"]).optional().describe("Default all."),
        recursive: z.boolean().optional().describe("Include subfolders (up to 3 levels). Default false."),
      },
      readOnly: true,
    },
    async ({ folder, kind = "all", recursive = false }) => {
      const root = resolvePath(folder);
      const roots = allowedRoots();
      if (!roots.some((r) => !path.relative(r, root).startsWith("..") && !path.isAbsolute(path.relative(r, root)))) {
        throw new ToolInputError(`${root} is outside the folders this server may use (${roots.join(", ")}).`);
      }
      const pdf = /\.pdf$/i;
      const image = /\.(jpe?g|png|webp|avif|heic|heif|gif|tiff?|bmp|svg)$/i;
      const want = (n: string) => (kind === "pdf" ? pdf.test(n) : kind === "image" ? image.test(n) : pdf.test(n) || image.test(n));
      const found: { p: string; size: number; mtime: Date }[] = [];
      const walk = async (dir: string, depth: number) => {
        let entries;
        try {
          entries = await readdir(dir, { withFileTypes: true });
        } catch {
          throw new ToolInputError(`Can't open the folder ${dir}.`);
        }
        for (const e of entries) {
          if (e.name.startsWith(".")) continue;
          const full = path.join(dir, e.name);
          if (e.isDirectory() && recursive && depth < 3) await walk(full, depth + 1).catch(() => {});
          else if (e.isFile() && want(e.name)) {
            const s = await stat(full).catch(() => null);
            if (s) found.push({ p: full, size: s.size, mtime: s.mtime });
          }
          if (found.length >= 500) return;
        }
      };
      await walk(root, 0);
      found.sort((a, b) => b.mtime.getTime() - a.mtime.getTime());
      if (!found.length) return ok(`No ${kind === "all" ? "PDF or image" : kind} files in ${root}.`);
      return ok(
        `${found.length} file${found.length === 1 ? "" : "s"} in ${root} (newest first):`,
        ...found.slice(0, 200).map((x) => `${x.p}  ${formatBytes(x.size)}  ${x.mtime.toISOString().slice(0, 16).replace("T", " ")}`),
        found.length > 200 && `…and ${found.length - 200} more.`
      );
    }
  );
}
