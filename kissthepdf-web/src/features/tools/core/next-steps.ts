import { matchesAccept } from "@/lib/accept";

/**
 * "Continue with" after a result: which tools make sense next, and whether the
 * result file can be handed to them (see src/lib/file-handoff.ts). Pure data
 * and functions, so it is unit-tested against the real tool list.
 */

const PDF = "application/pdf,.pdf";

/**
 * Tools that pick up a handed-over file when they open (their drop zone calls
 * takePendingFiles on mount), with what they accept. A next step not listed
 * here is still linked, just without the file.
 */
export const HANDOFF_ACCEPT: Record<string, string> = {
  "compress-pdf": PDF,
  "merge-pdf": PDF,
  "split-pdf": PDF,
  "page-numbers": PDF,
  "protect-pdf": PDF,
  "watermark-pdf": PDF,
  "rotate-pdf": PDF,
  "edit-pdf-metadata": PDF,
  "redact-pdf": PDF,
  "ocr-pdf": PDF,
  "pdf-to-word": PDF,
  "pdf-to-txt": PDF,
  "flatten-pdf-form": PDF,
  "images-to-pdf": "image/jpeg,image/png,image/webp,image/gif,image/bmp,image/tiff,.jpg,.jpeg,.png,.webp,.gif,.bmp,.tif,.tiff",
  "exif-remover": "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp,.heic,.heif,.avif,.tif,.tiff,.gif",
  "image-redact": "image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif",
};

const IMAGES_TO_PDF = ["images-to-pdf", "compress-pdf", "merge-pdf", "page-numbers", "ocr-pdf"];
const PAGE_EDIT = ["compress-pdf", "merge-pdf", "page-numbers", "protect-pdf"];
const UNLOCKED = ["compress-pdf", "merge-pdf", "redact-pdf", "edit-pdf-metadata"];
const PDF_TO_IMAGES = ["images-to-pdf", "image-redact"];
/** An encrypted or restricted PDF can't be opened by the other tools, so offer nothing. */
const LOCKED: string[] = [];

/** Hand-picked next tools, in order. An empty list means "show nothing". */
export const NEXT_STEPS: Record<string, readonly string[]> = {
  "merge-pdf": ["compress-pdf", "page-numbers", "protect-pdf", "split-pdf"],
  "compress-pdf": ["protect-pdf", "merge-pdf", "split-pdf", "edit-pdf-metadata"],
  "split-pdf": ["compress-pdf", "merge-pdf", "page-numbers", "rotate-pdf"],
  "organize-pdf": PAGE_EDIT,
  "rotate-pdf": ["compress-pdf", "merge-pdf", "page-numbers"],
  "crop-pdf": ["compress-pdf", "merge-pdf", "page-numbers"],
  "images-to-pdf": IMAGES_TO_PDF.slice(1),
  "jpg-to-pdf": IMAGES_TO_PDF.slice(1),
  "png-to-pdf": IMAGES_TO_PDF.slice(1),
  "webp-to-pdf": IMAGES_TO_PDF.slice(1),
  "photo-album-pdf": ["compress-pdf", "merge-pdf", "protect-pdf"],
  "text-to-pdf": ["merge-pdf", "page-numbers", "watermark-pdf", "protect-pdf"],
  "pdf-to-word": ["word-counter"],
  "pdf-to-txt": ["word-counter", "text-cleaner"],
  "ocr-pdf": ["pdf-to-word", "pdf-to-txt", "compress-pdf", "redact-pdf"],
  "redact-pdf": ["protect-pdf", "compress-pdf", "edit-pdf-metadata"],
  "remove-pdf-password": UNLOCKED,
  "decrypt-pdf": UNLOCKED,
  "repair-pdf": ["compress-pdf", "pdf-to-word", "merge-pdf"],
  "page-numbers": ["protect-pdf", "compress-pdf", "watermark-pdf"],
  "watermark-pdf": ["protect-pdf", "compress-pdf", "page-numbers"],
  "fill-pdf-forms": ["flatten-pdf-form", "protect-pdf", "compress-pdf"],
  "flatten-pdf-form": ["protect-pdf", "compress-pdf", "merge-pdf"],
  "edit-pdf-metadata": ["protect-pdf", "compress-pdf"],
  "pdf-to-jpg": PDF_TO_IMAGES,
  "pdf-to-png": PDF_TO_IMAGES,
  "pdf-to-webp": PDF_TO_IMAGES,
  "exif-remover": ["image-redact", "images-to-pdf"],
  "image-redact": ["exif-remover", "images-to-pdf"],
  "protect-pdf": LOCKED,
  "encrypt-pdf": LOCKED,
  "change-pdf-password": LOCKED,
  "pdf-permissions": LOCKED,
  "printing-permissions": LOCKED,
  "copy-permissions": LOCKED,
  "editing-permissions": LOCKED,
  "comment-permissions": LOCKED,
};

/** For a PDF result from a tool with no entry above. */
export const DEFAULT_PDF_NEXT = ["compress-pdf", "merge-pdf", "page-numbers", "protect-pdf"] as const;

const MAX = 4;

/** The tool a page belongs to: its own href, or a preset page whose slug extends it (/compress-pdf-to-100kb). */
export function resolveToolId(pathname: string, tools: readonly { id: string; href: string }[]): string | undefined {
  const path = pathname.replace(/\/+$/, "") || "/";
  const exact = tools.find((t) => t.href === path);
  if (exact) return exact.id;
  let best: { id: string; href: string } | undefined;
  for (const t of tools) {
    if (path.startsWith(`${t.href}-`) && (!best || t.href.length > best.href.length)) best = t;
  }
  return best?.id;
}

export type NextStep = { id: string; handoff: boolean };

/** Up to four next tools for this result; `handoff` when the tool accepts at least one of the files. */
export function nextStepsFor(toolId: string | undefined, files: readonly File[]): NextStep[] {
  const isPdf = files.some((f) => matchesAccept(f, PDF));
  const mapped = toolId ? NEXT_STEPS[toolId] : undefined;
  const ids = mapped ?? (isPdf ? DEFAULT_PDF_NEXT : []);
  return ids
    .filter((id) => id !== toolId)
    .slice(0, MAX)
    .map((id) => {
      const accept = HANDOFF_ACCEPT[id];
      return { id, handoff: !!accept && files.some((f) => matchesAccept(f, accept)) };
    });
}
