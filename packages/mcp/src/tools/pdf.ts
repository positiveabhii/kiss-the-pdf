/**
 * PDF tools. Each one wraps the same code the KissThePDF website runs in the
 * browser (src/features/tools/**), so results match the site.
 */
import type { McpServer } from "@modelcontextprotocol/server";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { z } from "zod";

import { extractTables } from "@/features/tools/convert/ops/pdf-table";
import { extractText } from "@/features/tools/convert/ops/pdf-text";
import { writeXlsx } from "@/features/tools/convert/ops/xlsx-write";
import { loadPdf, UserFacingError } from "@/features/tools/core/pdf-io";
import { addPageNumbers } from "@/features/tools/enhancement/ops/stamp-text";
import { addWatermark } from "@/features/tools/enhancement/ops/watermark";
import { stripMetadata } from "@/features/tools/forms/ops/metadata";
import { mergePdfs } from "@/features/tools/organization/ops/merge";
import { deletePages, extractPages, reorderPages } from "@/features/tools/organization/ops/pages";
import { parsePages } from "@/features/tools/organization/ops/ranges";
import { splitPdf } from "@/features/tools/organization/ops/split";
import { rotatePages } from "@/features/tools/pages/ops/rotate";
import { compressSafely } from "@/features/tools/reading/ops/compress";
import { readEncryptionInfo } from "@/features/tools/security/ops/encryption-info";
import { ALL_ALLOWED, type Permissions } from "@/features/tools/security/ops/permissions";
import { encryptPdf, inspectLock, unlockPdf } from "@/features/tools/security/ops/qpdf-ops";

import { formatBytes, outputPath, readInput, ToolInputError, writeOutput } from "../files";
import { openPdfJs } from "../pdfjs-node";
import { runQpdfNode } from "../qpdf-node";
import { addTool, filePath, ok, outputDir, pageSpec } from "../tool-kit";

const FONTS = ["Helvetica", "Helvetica-Bold", "Times-Roman", "Times-Bold", "Courier", "Courier-Bold"] as const;
const hex = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex colour like "#000000".')
  .optional();

async function pageCountOf(bytes: Uint8Array): Promise<number> {
  return (await loadPdf(bytes)).getPageCount();
}

async function saveNextTo(input: string, suffix: string, data: Uint8Array, dir?: string, ext = "pdf") {
  return writeOutput(await outputPath({ input, suffix, ext, outputDir: dir }), data);
}

const saved = (o: { path: string; bytes: number }) => `Saved: ${o.path} (${formatBytes(o.bytes)})`;

export function registerPdfTools(server: McpServer): void {
  addTool(
    server,
    "pdf_info",
    {
      title: "PDF info",
      description:
        "Page count, page size, file size, password protection and document properties (title, author…) of a PDF. Use it first to check a file before other tools.",
      input: { path: filePath("PDF") },
      readOnly: true,
    },
    async ({ path: p }) => {
      const f = await readInput(p);
      const enc = await readEncryptionInfo(f.bytes);
      if (enc.encrypted) {
        const lock = await inspectLock(f.bytes, runQpdfNode);
        return ok(
          `File: ${f.path} (${formatBytes(f.bytes.length)})`,
          lock.kind === "needs-password"
            ? "Password protected: it needs a password to open. Use unlock_pdf with the password first."
            : "Encrypted with permission restrictions only (it opens without a password). unlock_pdf with an empty password removes them."
        );
      }
      const doc = await PDFDocument.load(f.bytes, { updateMetadata: false });
      const first = doc.getPageCount() ? doc.getPage(0) : null;
      const size = first ? first.getSize() : null;
      const props: [string, string | undefined][] = [
        ["Title", doc.getTitle()],
        ["Author", doc.getAuthor()],
        ["Subject", doc.getSubject()],
        ["Creator", doc.getCreator()],
        ["Producer", doc.getProducer()],
        ["Created", doc.getCreationDate()?.toISOString()],
        ["Modified", doc.getModificationDate()?.toISOString()],
      ];
      return ok(
        `File: ${f.path} (${formatBytes(f.bytes.length)})`,
        `Pages: ${doc.getPageCount()}`,
        size && `First page: ${Math.round(size.width)} × ${Math.round(size.height)} pt (${(size.width / 72 * 25.4).toFixed(0)} × ${(size.height / 72 * 25.4).toFixed(0)} mm)`,
        `Form fields: ${doc.getForm().getFields().length}`,
        ...props.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`)
      );
    }
  );

  addTool(
    server,
    "merge_pdfs",
    {
      title: "Merge PDFs",
      description:
        "Combine several PDFs into one, in the order given. Each file can be limited to some of its pages. Bookmarks and links inside each file are kept where possible.",
      input: {
        files: z
          .array(
            z.object({
              path: filePath("PDF"),
              pages: z.string().optional().describe('Pages of this file to include, e.g. "1-3, 5". Default: all.'),
            })
          )
          .min(2)
          .describe("The PDFs, in the order they should appear."),
        output_name: z.string().optional().describe('File name for the result, e.g. "combined.pdf". Default: "<first file>-merged.pdf".'),
        output_dir: outputDir,
      },
    },
    async ({ files, output_name, output_dir }) => {
      const inputs = [];
      for (const f of files) {
        const r = await readInput(f.path);
        inputs.push({ bytes: r.bytes, name: r.name, range: f.pages, path: r.path });
      }
      const out = await mergePdfs(inputs);
      const target = await outputPath({ input: inputs[0].path, suffix: "-merged", ext: "pdf", outputDir: output_dir, name: output_name });
      return ok(`Merged ${inputs.length} files into ${out.pageCount} pages.`, saved(await writeOutput(target, out.data)));
    }
  );

  addTool(
    server,
    "split_pdf",
    {
      title: "Split PDF",
      description:
        'Split a PDF into several files: one per page ("single"), every N pages ("every"), or one file per range ("ranges", e.g. "1-3, 4-6, 7-"). Results go in a new folder next to the PDF.',
      input: {
        path: filePath("PDF"),
        mode: z.enum(["single", "every", "ranges"]),
        every: z.number().int().min(1).optional().describe('Pages per file, for mode "every".'),
        ranges: z.string().optional().describe('Comma-separated ranges, one file each, for mode "ranges".'),
        output_dir: outputDir,
      },
    },
    async ({ path: p, mode, every, ranges, output_dir }) => {
      const f = await readInput(p);
      if (mode === "every" && !every) throw new ToolInputError('Give "every" (pages per file) for mode "every".');
      if (mode === "ranges" && !ranges?.trim()) throw new ToolInputError('Give "ranges" for mode "ranges", like "1-3, 4-6".');
      const parts = await splitPdf(
        f.bytes,
        f.name,
        mode === "single" ? { mode } : mode === "every" ? { mode, size: every! } : { mode, ranges: ranges! }
      );
      const dir = output_dir ?? (await outputPath({ input: f.path, suffix: "-split", ext: "x" })).replace(/\.x$/, "");
      const written = [];
      for (const part of parts) {
        const target = await outputPath({ input: f.path, suffix: "", ext: "pdf", outputDir: dir, name: part.fileName });
        written.push(`${(await writeOutput(target, part.data)).path} (${part.pageCount} page${part.pageCount === 1 ? "" : "s"})`);
      }
      return ok(`Split into ${parts.length} files in ${dir}:`, ...written.slice(0, 50), written.length > 50 && `…and ${written.length - 50} more.`);
    }
  );

  addTool(
    server,
    "extract_pages",
    {
      title: "Extract PDF pages",
      description: "Save some pages of a PDF as a new PDF (in document order).",
      input: { path: filePath("PDF"), pages: pageSpec("Pages to keep"), output_dir: outputDir },
    },
    async ({ path: p, pages, output_dir }) => {
      const f = await readInput(p);
      const out = await extractPages(f.bytes, parsePages(pages, await pageCountOf(f.bytes)));
      return ok(`New PDF with ${out.pageCount} pages.`, saved(await saveNextTo(f.path, "-pages", out.data, output_dir)));
    }
  );

  addTool(
    server,
    "delete_pages",
    {
      title: "Delete PDF pages",
      description: "Save a copy of a PDF without the given pages. The original file is not changed.",
      input: { path: filePath("PDF"), pages: pageSpec("Pages to remove"), output_dir: outputDir },
    },
    async ({ path: p, pages, output_dir }) => {
      const f = await readInput(p);
      const out = await deletePages(f.bytes, parsePages(pages, await pageCountOf(f.bytes)));
      return ok(`Removed pages; ${out.pageCount} remain.`, saved(await saveNextTo(f.path, "-edited", out.data, output_dir)));
    }
  );

  addTool(
    server,
    "reorder_pages",
    {
      title: "Reorder PDF pages",
      description:
        'Save a copy of a PDF with its pages in a new order. Give every page exactly once, e.g. "3, 1, 2" for a 3-page PDF, or use reverse: true.',
      input: {
        path: filePath("PDF"),
        order: z.string().optional().describe('New order of the 1-based pages, e.g. "3, 1, 2, 4-10".'),
        reverse: z.boolean().optional().describe("Reverse the page order instead."),
        output_dir: outputDir,
      },
    },
    async ({ path: p, order, reverse, output_dir }) => {
      const f = await readInput(p);
      const count = await pageCountOf(f.bytes);
      let indices: number[];
      if (reverse) indices = Array.from({ length: count }, (_, i) => count - 1 - i);
      else {
        if (!order?.trim()) throw new ToolInputError('Give "order" or set reverse: true.');
        // Keep the order typed (parsePages sorts), so parse each part separately.
        indices = order
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .flatMap((part) => parsePages(part, count))
          .map((n) => n - 1);
        if (indices.length !== count || new Set(indices).size !== count) {
          throw new ToolInputError(`List each of the ${count} pages exactly once (you listed ${indices.length}, ${new Set(indices).size} distinct).`);
        }
      }
      const out = await reorderPages(f.bytes, indices);
      return ok("Pages reordered.", saved(await saveNextTo(f.path, "-reordered", out.data, output_dir)));
    }
  );

  addTool(
    server,
    "rotate_pages",
    {
      title: "Rotate PDF pages",
      description: "Rotate all or some pages of a PDF clockwise by 90, 180 or 270 degrees.",
      input: {
        path: filePath("PDF"),
        angle: z.union([z.literal(90), z.literal(180), z.literal(270)]).describe("Clockwise degrees."),
        pages: z.string().optional().describe('Pages to rotate, e.g. "1, 3-4". Default: all.'),
        output_dir: outputDir,
      },
    },
    async ({ path: p, angle, pages, output_dir }) => {
      const f = await readInput(p);
      const count = await pageCountOf(f.bytes);
      const chosen = pages?.trim() ? new Set(parsePages(pages, count).map((n) => n - 1)) : null;
      const out = await rotatePages(f.bytes, (i) => (!chosen || chosen.has(i) ? angle : 0));
      return ok(`Rotated ${out.rotated} page${out.rotated === 1 ? "" : "s"} by ${angle}°.`, saved(await saveNextTo(f.path, "-rotated", out.bytes, output_dir)));
    }
  );

  addTool(
    server,
    "compress_pdf",
    {
      title: "Compress PDF",
      description:
        'Make a PDF smaller by recompressing its photos and cleaning up its structure. Levels: "balanced" (default), "maximum-quality" (lossless clean-up only), "smaller" (stronger image compression). Or give target_kb to aim for a size. If the result would not be smaller, nothing is saved.',
      input: {
        path: filePath("PDF"),
        level: z.enum(["maximum-quality", "balanced", "smaller"]).optional(),
        target_kb: z.number().positive().optional().describe("Aim for at most this size in KB (best effort)."),
        output_dir: outputDir,
      },
    },
    async ({ path: p, level, target_kb, output_dir }) => {
      const f = await readInput(p);
      const r = target_kb
        ? await compressSafely(f.bytes, "target-size", Math.round(target_kb * 1024))
        : await compressSafely(f.bytes, level ?? "balanced");
      if (r.keptOriginal) {
        return ok(
          `This PDF is already well compressed (${formatBytes(r.originalSize)}): the compressed copy was not smaller, so no file was written.`,
          r.warning
        );
      }
      return ok(
        `${formatBytes(r.originalSize)} → ${formatBytes(r.newSize)} (${r.savedPercent.toFixed(0)}% smaller, ${r.imagesOptimized} image${r.imagesOptimized === 1 ? "" : "s"} recompressed).`,
        target_kb && r.targetAchieved === false && `Could not reach ${target_kb} KB without wrecking quality; this is the smallest good result.`,
        r.warning,
        saved(await saveNextTo(f.path, "-compressed", r.bytes, output_dir))
      );
    }
  );

  addTool(
    server,
    "protect_pdf",
    {
      title: "Password-protect PDF",
      description:
        "Encrypt a PDF with AES-256 so it needs a password to open. Optionally block printing, copying or editing. The output is verified by reopening it.",
      input: {
        path: filePath("PDF"),
        password: z.string().min(1).describe("Password needed to open the PDF."),
        owner_password: z
          .string()
          .optional()
          .describe("Separate password for changing permissions. Default: the same as password (then restrictions are only advisory)."),
        allow_printing: z.boolean().optional().describe("Default true."),
        allow_copying: z.boolean().optional().describe("Copying text and images. Default true."),
        allow_editing: z.boolean().optional().describe("Editing, comments, forms and page changes. Default true."),
        output_dir: outputDir,
      },
    },
    async ({ path: p, password, owner_password, allow_printing = true, allow_copying = true, allow_editing = true, output_dir }) => {
      const f = await readInput(p);
      const permissions: Permissions = {
        ...ALL_ALLOWED,
        print: allow_printing ? "full" : "none",
        extract: allow_copying,
        modifyOther: allow_editing,
        annotate: allow_editing,
        fillForms: allow_editing,
        assemble: allow_editing,
      };
      const { data } = await encryptPdf(
        f.bytes,
        { userPassword: password, ownerPassword: owner_password || password, bits: 256, encryptMetadata: true, permissions },
        runQpdfNode
      );
      return ok("Encrypted with AES-256 and verified: the password opens it, and it does not open without one.", saved(await saveNextTo(f.path, "-protected", data, output_dir)));
    }
  );

  addTool(
    server,
    "unlock_pdf",
    {
      title: "Remove PDF password",
      description:
        "Save a decrypted copy of a password-protected PDF, using the password the person knows. Use an empty password for files that open freely but block printing or copying.",
      input: { path: filePath("PDF"), password: z.string().describe('The open or owner password ("" for restriction-only files).'), output_dir: outputDir },
    },
    async ({ path: p, password, output_dir }) => {
      const f = await readInput(p);
      const lock = await inspectLock(f.bytes, runQpdfNode);
      if (lock.kind === "not-encrypted") return ok("This PDF is not encrypted; nothing to unlock.");
      const data = await unlockPdf(f.bytes, password, runQpdfNode);
      return ok("Password and restrictions removed.", saved(await saveNextTo(f.path, "-unlocked", data, output_dir)));
    }
  );

  addTool(
    server,
    "extract_pdf_text",
    {
      title: "Extract text from PDF",
      description:
        "Read the text of a PDF (all or some pages) and return it, optionally also saving it as a .txt file. Scanned pages have no text layer and come back empty.",
      input: {
        path: filePath("PDF"),
        pages: z.string().optional().describe('Pages to read, e.g. "1-5". Default: all.'),
        password: z.string().optional().describe("Password, if the PDF needs one to open."),
        keep_layout: z.boolean().optional().describe("Pad with spaces to keep columns roughly aligned. Default false."),
        save_txt: z.boolean().optional().describe("Also save the text as a .txt file next to the PDF. Default false."),
        max_chars: z.number().int().positive().optional().describe("Return at most this many characters (default 60000)."),
      },
      readOnly: false,
    },
    async ({ path: p, pages, password, keep_layout = false, save_txt = false, max_chars = 60000 }) => {
      const f = await readInput(p);
      const doc = await openPdfJs(f.bytes, password).catch((e: Error) => {
        if (e?.name === "PasswordException") throw new UserFacingError(password ? "That password is incorrect." : "This PDF needs a password. Pass it as password.");
        throw e;
      });
      try {
        const nums = pages?.trim() ? parsePages(pages, doc.numPages) : Array.from({ length: doc.numPages }, (_, i) => i + 1);
        const r = await extractText(doc, nums, { keepLayout: keep_layout, separators: true });
        const out = save_txt ? await saveNextTo(f.path, "", new TextEncoder().encode(r.text), undefined, "txt") : null;
        const clipped = r.text.length > max_chars;
        return ok(
          `Read ${r.pages} page${r.pages === 1 ? "" : "s"}.`,
          r.emptyPages.length > 0 && `No text on page(s) ${r.emptyPages.join(", ")}: probably scanned images (use OCR at https://www.kissthepdf.space/tools/ocr-pdf).`,
          out && saved(out),
          clipped && `Showing the first ${max_chars} of ${r.text.length} characters.`,
          "",
          clipped ? r.text.slice(0, max_chars) : r.text
        );
      } finally {
        await doc.loadingTask.destroy();
      }
    }
  );

  addTool(
    server,
    "pdf_to_excel",
    {
      title: "PDF tables to Excel",
      description:
        "Turn the tables in a text-based PDF into an Excel .xlsx file (one sheet per page) or a .csv. Works on PDFs made from software, not scans.",
      input: {
        path: filePath("PDF"),
        pages: z.string().optional().describe("Pages to convert. Default: all."),
        format: z.enum(["xlsx", "csv"]).optional().describe("Default xlsx."),
        table_rows_only: z.boolean().optional().describe("Drop single-cell lines such as titles and paragraphs. Default true."),
        output_dir: outputDir,
      },
    },
    async ({ path: p, pages, format = "xlsx", table_rows_only = true, output_dir }) => {
      const f = await readInput(p);
      const doc = await openPdfJs(f.bytes);
      try {
        const nums = pages?.trim() ? parsePages(pages, doc.numPages) : Array.from({ length: doc.numPages }, (_, i) => i + 1);
        const r = await extractTables(doc, nums, { tableRowsOnly: table_rows_only });
        const withRows = r.pages.filter((pg) => pg.rows.length > 0);
        if (!withRows.length) return ok("No tables or text found. If this is a scan, run OCR first.");
        let data: Uint8Array;
        if (format === "csv") {
          const cell = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
          data = new TextEncoder().encode("\uFEFF" + withRows.flatMap((pg) => pg.rows.map((row) => row.map(cell).join(","))).join("\r\n"));
        } else {
          data = await writeXlsx(withRows.map((pg) => ({ name: `Page ${pg.page}`, rows: pg.rows })), { numbers: true });
        }
        const rows = withRows.reduce((n, pg) => n + pg.rows.length, 0);
        return ok(
          `${rows} rows from ${withRows.length} page${withRows.length === 1 ? "" : "s"}.`,
          r.emptyPages.length > 0 && `No text on page(s) ${r.emptyPages.join(", ")} (scanned?).`,
          saved(await saveNextTo(f.path, "", data, output_dir, format))
        );
      } finally {
        await doc.loadingTask.destroy();
      }
    }
  );

  addTool(
    server,
    "add_page_numbers",
    {
      title: "Add page numbers",
      description: 'Stamp page numbers on a PDF. The format can include {page} and {total}, e.g. "Page {page} of {total}".',
      input: {
        path: filePath("PDF"),
        format: z.string().optional().describe('Default "{page}".'),
        position: z
          .enum(["bottom-center", "bottom-right", "bottom-left", "top-center", "top-right", "top-left"])
          .optional()
          .describe("Default bottom-center."),
        start_number: z.number().int().optional().describe("Number shown on the first numbered page. Default 1."),
        skip_first: z.number().int().min(0).optional().describe("Leave the first N pages (e.g. a cover) unnumbered. Default 0."),
        font_size: z.number().min(4).max(72).optional().describe("Default 11."),
        font: z.enum(FONTS).optional(),
        color: hex,
        output_dir: outputDir,
      },
    },
    async ({ path: p, format = "{page}", position = "bottom-center", start_number = 1, skip_first = 0, font_size = 11, font = "Helvetica", color = "#000000", output_dir }) => {
      const f = await readInput(p);
      const [valign, halign] = position.split("-") as ["top" | "bottom", "left" | "center" | "right"];
      const { bytes: data, replacedChars } = await addPageNumbers(f.bytes, {
        font,
        size: font_size,
        color,
        valign,
        halign,
        template: format,
        startNumber: start_number,
        skipFirst: skip_first,
        pages: [],
        margin: 28,
      });
      return ok("Page numbers added.", replacedChars && "Some characters are not in the standard PDF fonts and were replaced with \"?\".", saved(await saveNextTo(f.path, "-numbered", data, output_dir)));
    }
  );

  addTool(
    server,
    "add_text_watermark",
    {
      title: "Add text watermark",
      description: 'Stamp a text watermark such as "CONFIDENTIAL" or "DRAFT" across PDF pages, once per page or tiled.',
      input: {
        path: filePath("PDF"),
        text: z.string().min(1).max(200),
        layout: z.enum(["center", "tiled"]).optional().describe("Default center."),
        angle: z.number().min(-90).max(90).optional().describe("Degrees counter-clockwise. Default 45."),
        opacity: z.number().min(0.05).max(1).optional().describe("Default 0.25."),
        color: hex,
        font: z.enum(FONTS).optional().describe("Default Helvetica-Bold."),
        font_size: z.number().min(6).max(400).optional().describe("Default: sized to fit the page."),
        behind_content: z.boolean().optional().describe("Place under the page content instead of over it. Default false."),
        pages: z.string().optional().describe("Pages to mark. Default: all."),
        output_dir: outputDir,
      },
    },
    async ({ path: p, text, layout = "center", angle = 45, opacity = 0.25, color = "#808080", font = "Helvetica-Bold", font_size, behind_content = false, pages, output_dir }) => {
      const f = await readInput(p);
      const nums = pages?.trim() ? parsePages(pages, await pageCountOf(f.bytes)) : [];
      const { bytes: data, replacedChars: wmReplaced } = await addWatermark(f.bytes, {
        mark: { kind: "text", text, font, size: font_size ?? "auto", color, opacity, angle, layout },
        layer: behind_content ? "under" : "over",
        pages: nums,
      });
      return ok("Watermark added.", wmReplaced && "Some characters are not in the standard PDF fonts and were replaced with \"?\". Use plain Latin text.", saved(await saveNextTo(f.path, "-watermarked", data, output_dir)));
    }
  );

  addTool(
    server,
    "remove_pdf_metadata",
    {
      title: "Remove PDF metadata",
      description: "Save a copy of a PDF with its hidden properties removed: title, author, software, dates and XMP metadata.",
      input: { path: filePath("PDF"), output_dir: outputDir },
    },
    async ({ path: p, output_dir }) => {
      const f = await readInput(p);
      const r = await stripMetadata(f.bytes, { pageLevel: true });
      return ok("Metadata removed.", saved(await saveNextTo(f.path, "-clean", r.data, output_dir)));
    }
  );

  addTool(
    server,
    "images_to_pdf",
    {
      title: "Images to PDF",
      description: "Make one PDF from images (JPG, PNG, WebP, HEIC/AVIF where supported, TIFF, GIF), one image per page, in the order given.",
      input: {
        images: z.array(filePath("image")).min(1),
        page_size: z.enum(["fit", "a4", "letter"]).optional().describe('"fit" (default): each page is the size of its image. A4/Letter: the image is centred with a margin.'),
        margin_mm: z.number().min(0).max(50).optional().describe("Margin for A4/Letter pages. Default 10."),
        output_name: z.string().optional(),
        output_dir: outputDir,
      },
    },
    async ({ images, page_size = "fit", margin_mm = 10, output_name, output_dir }) => {
      const doc = await PDFDocument.create();
      let firstPath = "";
      for (const img of images) {
        const f = await readInput(img);
        firstPath ||= f.path;
        const meta = await sharp(f.bytes).metadata().catch(() => null);
        if (!meta?.width || !meta.height) throw new ToolInputError(`${f.name} is not an image this server can read.`);
        const upright = !meta.orientation || meta.orientation === 1;
        let embedded;
        if (meta.format === "jpeg" && upright) embedded = await doc.embedJpg(f.bytes);
        else if (meta.format === "png" && upright) embedded = await doc.embedPng(f.bytes);
        else if (!meta.hasAlpha) embedded = await doc.embedJpg(await sharp(f.bytes).rotate().jpeg({ quality: 92 }).toBuffer());
        else embedded = await doc.embedPng(await sharp(f.bytes).rotate().png().toBuffer());
        const w = embedded.width;
        const h = embedded.height;
        if (page_size === "fit") {
          // 1 px = 0.75 pt (96 dpi), so a 1600 px wide photo makes a ~42 cm page.
          const page = doc.addPage([w * 0.75, h * 0.75]);
          page.drawImage(embedded, { x: 0, y: 0, width: w * 0.75, height: h * 0.75 });
        } else {
          const [pw0, ph0] = page_size === "a4" ? [595.28, 841.89] : [612, 792];
          const [pw, ph] = w > h ? [ph0, pw0] : [pw0, ph0];
          const m = (margin_mm / 25.4) * 72;
          const k = Math.min((pw - 2 * m) / w, (ph - 2 * m) / h);
          const page = doc.addPage([pw, ph]);
          page.drawImage(embedded, { x: (pw - w * k) / 2, y: (ph - h * k) / 2, width: w * k, height: h * k });
        }
      }
      const data = await doc.save();
      const target = await outputPath({ input: firstPath, suffix: "", ext: "pdf", outputDir: output_dir, name: output_name ?? (images.length > 1 ? "images" : undefined) });
      return ok(`PDF with ${images.length} page${images.length === 1 ? "" : "s"}.`, saved(await writeOutput(target, data)));
    }
  );
}

