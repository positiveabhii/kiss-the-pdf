import { ArrowRight, Check, Lock, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Translate } from "@/i18n/format";

const same: Translate = (s) => s;

/**
 * "Show the output" illustrations. Each one is a tiny, hand-built scene of
 * what a tool produces (a smaller file, one merged PDF, a signed page, a
 * redacted line, an AI answer with a page citation). Pure markup, so they are
 * crisp at any size, themeable and cost nothing to load.
 *
 * Used on the landing page, tool pages (compact), docs and the blog.
 */
export type ValueKind =
  | "compress"
  | "merge"
  | "split"
  | "convert"
  | "sign"
  | "redact"
  | "protect"
  | "ai"
  | "edit"
  | "pages"
  | "forms"
  | "read"
  | "enhance"
  | "image";

/** Which illustration fits which tool (by id), falling back to its category. */
const BY_TOOL: Record<string, ValueKind> = {
  "compress-pdf": "compress",
  "merge-pdf": "merge",
  "split-pdf": "split",
  "extract-pdf-pages": "split",
  "redact-pdf": "redact",
  "whiteout-pdf": "redact",
  "protect-pdf": "protect",
  "encrypt-pdf": "protect",
  "draw-signature": "sign",
  "upload-signature": "sign",
  "add-signature-field": "sign",
  "add-initials": "sign",
  "fill-pdf-forms": "forms",
  "pdf-to-txt": "convert",
  "diff-pdf": "ai",
  "chat-with-pdf": "ai",
  "summarize-pdf": "ai",
  "ai-pdf-search": "ai",
  "compare-pdf": "ai",
};
const BY_CATEGORY: Record<string, ValueKind> = {
  Organization: "merge",
  Pages: "pages",
  Convert: "convert",
  Edit: "edit",
  Security: "protect",
  Privacy: "protect",
  Forms: "forms",
  Enhancement: "enhance",
  Reading: "read",
  Images: "image",
  Video: "image",
  Design: "edit",
  Developer: "read",
  Data: "convert",
  Business: "forms",
  Utilities: "pages",
  Fonts: "edit",
  Text: "edit",
  Social: "edit",
};
export function valueKindFor(toolId: string, category: string): ValueKind {
  return BY_TOOL[toolId] ?? BY_CATEGORY[category] ?? "edit";
}

/* ------------------------------------------------------------------ parts */

function Sheet({ className, lines = 5, children, label }: { className?: string; lines?: number; children?: React.ReactNode; label?: string }) {
  return (
    <div className={cn("relative flex flex-col gap-1.5 rounded-md border-2 border-ink bg-white p-2.5 shadow-chunky-sm", className)}>
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="h-1.5 rounded-full bg-ink/15" style={{ width: `${[92, 100, 78, 96, 64, 88, 72][i % 7]}%` }} />
      ))}
      {children}
      {label && (
        <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border-2 border-ink bg-white px-1.5 font-display text-[10px] font-extrabold text-ink">
          {label}
        </span>
      )}
    </div>
  );
}

/** A small framed photo (sky, sun and hills), for the image tools. */
function Photo({ className, label }: { className?: string; label?: string }) {
  return (
    <div className={cn("relative", className)}>
      <div className="absolute inset-0 overflow-hidden rounded-md border-2 border-ink bg-sky-soft shadow-chunky-sm">
        <svg viewBox="0 0 60 44" className="h-full w-full" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <circle cx="44" cy="13" r="5" className="fill-butter stroke-ink" strokeWidth="1.5" />
          <path d="M0 44 L18 22 L30 34 L40 26 L60 44 Z" className="fill-mint stroke-ink" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </div>
      {label && (
        <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border-2 border-ink bg-white px-1.5 font-display text-[10px] font-extrabold text-ink">
          {label}
        </span>
      )}
    </div>
  );
}

function Arrow() {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-butter shadow-chunky-sm">
      <ArrowRight size={14} strokeWidth={2.5} />
    </span>
  );
}

function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2 py-0.5 font-display text-[10px] font-extrabold uppercase tracking-wide text-ink shadow-chunky-sm", className)}>
      {children}
    </span>
  );
}

/* ----------------------------------------------------------------- scenes */

function Scene({ kind, t }: { kind: ValueKind; t: Translate }) {
  switch (kind) {
    case "image":
      return (
        <div className="flex items-end gap-3">
          <Photo className="h-24 w-28" label="3.1 MB" />
          <Arrow />
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-1">
              <Badge className="bg-coral-soft">JPG</Badge>
              <Badge className="bg-mint">WebP</Badge>
            </div>
            <Photo className="h-14 w-[4.5rem]" label="96 KB" />
          </div>
        </div>
      );
    case "compress":
      return (
        <div className="flex items-end gap-3">
          <Sheet className="h-28 w-20" lines={7} label="4.2 MB" />
          <Arrow />
          <div className="flex flex-col items-center gap-2">
            <Badge className="bg-mint">−77%</Badge>
            <Sheet className="h-[4.5rem] w-14" lines={4} label="980 KB" />
          </div>
        </div>
      );
    case "merge":
      return (
        <div className="flex items-center gap-3">
          <div className="relative h-24 w-20">
            <Sheet className="absolute left-0 top-0 h-16 w-12 -rotate-6 bg-sky-soft" lines={3} />
            <Sheet className="absolute left-4 top-3 h-16 w-12 rotate-3 bg-coral-soft" lines={3} />
            <Sheet className="absolute left-7 top-7 h-16 w-12 bg-mint-soft" lines={3} />
          </div>
          <Arrow />
          <Sheet className="h-24 w-[4.5rem]" lines={6} label="1 PDF · 12 p" />
        </div>
      );
    case "split":
      return (
        <div className="flex items-center gap-3">
          <Sheet className="h-24 w-[4.5rem]" lines={6} label="24 p" />
          <Arrow />
          <div className="relative h-24 w-24">
            <Sheet className="absolute left-0 top-1 h-14 w-11 -rotate-12 bg-sky-soft" lines={3} label="1–8" />
            <Sheet className="absolute left-7 top-0 h-14 w-11 bg-butter-soft" lines={3} label="9–16" />
            <Sheet className="absolute left-14 top-1 h-14 w-11 rotate-12 bg-mint-soft" lines={3} label="17–24" />
          </div>
        </div>
      );
    case "convert":
      return (
        <div className="flex items-center gap-3">
          <Sheet className="h-24 w-[4.5rem]" lines={6} label="PDF" />
          <Arrow />
          <div className="grid grid-cols-2 gap-1.5">
            {["JPG", "PNG", "TXT", "TIFF"].map((t, i) => (
              <span
                key={t}
                className={cn(
                  "flex h-10 w-12 items-center justify-center rounded-md border-2 border-ink font-display text-[10px] font-extrabold shadow-chunky-sm",
                  ["bg-coral-soft", "bg-sky-soft", "bg-butter-soft", "bg-mint-soft"][i]
                )}
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      );
    case "sign":
      return (
        <Sheet className="h-28 w-44" lines={4}>
          <svg viewBox="0 0 120 34" className="mt-1 h-9 w-28 text-violet" aria-hidden="true">
            <path d="M4 24c10-14 16-20 20-14s-6 18 2 14 10-18 16-14-2 16 6 12 8-10 14-8 4 8 10 6 12-6 22-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <span className="h-0.5 w-28 bg-ink" />
          <Badge className="absolute -right-3 -top-3 rotate-6 bg-mint">
            <Check size={11} strokeWidth={3} /> Signed
          </Badge>
        </Sheet>
      );
    case "redact":
      return (
        <div className="relative w-48 space-y-2 rounded-md border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold text-ink">
            Name: <span className="h-3 w-16 rounded-sm bg-ink" />
          </p>
          <p className="flex items-center gap-1.5 text-[10px] font-semibold text-ink">
            Card: <span className="h-3 w-24 rounded-sm bg-ink" />
          </p>
          <p className="flex items-center gap-1.5 text-[10px] font-semibold text-ink">
            Email: <span className="h-3 w-20 rounded-sm bg-ink" />
          </p>
          <Badge className="absolute -bottom-3 -right-3 -rotate-3 bg-butter">{t("0 text left")}</Badge>
        </div>
      );
    case "protect":
      return (
        <div className="relative">
          <Sheet className="h-28 w-24" lines={7} />
          <span className="absolute -right-5 top-6 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-ink bg-lilac shadow-chunky-sm">
            <Lock size={24} strokeWidth={2.5} />
          </span>
          <Badge className="absolute -bottom-3 -left-3 bg-white">AES-256</Badge>
        </div>
      );
    case "ai":
      return (
        <div className="w-52 space-y-2">
          <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm border-2 border-ink bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink shadow-chunky-sm">
            When can we cancel?
          </p>
          <p className="w-fit max-w-[92%] rounded-2xl rounded-bl-sm border-2 border-ink bg-violet px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-chunky-sm">
            With 30 days&apos; written notice <span className="rounded bg-butter px-1 text-ink">p. 3</span>
          </p>
          <Badge className="bg-butter">
            <Sparkles size={11} /> Your own AI key
          </Badge>
        </div>
      );
    case "edit":
      return (
        <Sheet className="h-28 w-44" lines={0}>
          <span className="h-1.5 w-[92%] rounded-full bg-ink/15" />
          <span className="relative h-1.5 w-[80%] rounded-full bg-ink/15">
            <span className="absolute -inset-y-1 left-2 w-20 rounded-sm bg-butter/80" />
          </span>
          <span className="h-1.5 w-[95%] rounded-full bg-ink/15" />
          <span className="mt-1 w-fit rounded border-2 border-dashed border-violet px-1.5 text-[11px] font-bold text-violet">{t("Approved ✓")}</span>
          <span className="h-1.5 w-[70%] rounded-full bg-ink/15" />
          <span className="absolute bottom-3 right-3 h-6 w-6 rounded-full border-[3px] border-coral" />
        </Sheet>
      );
    case "pages":
      return (
        <div className="flex items-center gap-3">
          <Sheet className="h-20 w-28 rotate-90 scale-75" lines={4} />
          <Arrow />
          <div className="relative">
            <Sheet className="h-24 w-[4.5rem]" lines={6} label="A4" />
            <span className="absolute inset-1.5 rounded border-2 border-dashed border-violet" />
          </div>
        </div>
      );
    case "forms":
      return (
        <div className="w-48 space-y-2 rounded-md border-2 border-ink bg-white p-3 shadow-chunky-sm">
          {[t("Full name"), t("Start date")].map((l) => (
            <div key={l}>
              <p className="text-[9px] font-bold uppercase tracking-wide text-ink-muted">{l}</p>
              <div className="h-5 rounded border-2 border-ink bg-cream" />
            </div>
          ))}
          <div className="flex gap-3">
            {[t("Yes"), t("No")].map((l, i) => (
              <span key={l} className="flex items-center gap-1 text-[10px] font-bold text-ink">
                <span className={cn("flex h-3.5 w-3.5 items-center justify-center rounded-sm border-2 border-ink", i === 0 && "bg-mint")}>
                  {i === 0 && <Check size={9} strokeWidth={4} />}
                </span>
                {l}
              </span>
            ))}
          </div>
        </div>
      );
    case "read":
      return (
        <div className="w-52 rounded-lg border-2 border-ink bg-ink p-2 shadow-chunky-sm">
          <div className="flex items-center gap-1 pb-1.5">
            {["bg-coral", "bg-butter", "bg-mint"].map((c) => (
              <span key={c} className={cn("h-2 w-2 rounded-full", c)} />
            ))}
            <span className="ml-auto font-display text-[9px] font-bold text-white/70">3 / 12</span>
          </div>
          <Sheet className="mx-auto h-24 w-20" lines={6} />
        </div>
      );
    case "enhance":
      return (
        <Sheet className="h-28 w-24 overflow-hidden" lines={6}>
          <span className="pointer-events-none absolute inset-0 flex -rotate-30 items-center justify-center font-display text-lg font-extrabold text-coral/50">{t("DRAFT")}</span>
          <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 font-display text-[10px] font-extrabold text-ink">— 7 —</span>
        </Sheet>
      );
  }
}

/**
 * A framed illustration of a tool's result. `tone` is the panel background
 * (a bg-* class, usually the category's soft colour).
 */
const SCALE = { sm: "scale-[0.8]", md: "", lg: "scale-110 sm:scale-[1.35]" } as const;

export function ValueArt({
  kind,
  tone = "bg-butter-soft",
  className,
  caption,
  size = "md",
  t = same,
}: {
  kind: ValueKind;
  tone?: string;
  className?: string;
  caption?: string;
  /** Scales the scene inside the frame: "sm" for compact headers, "lg" for big showcase panels. */
  size?: keyof typeof SCALE;
  /** Translates the scene's sample text (useT() or getT() from the caller); English by default. */
  t?: Translate;
}) {
  return (
    <figure className={cn("relative flex flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl border-2 border-ink p-6", tone, className)} aria-hidden={caption ? undefined : true}>
      <div className="kp-stripes pointer-events-none absolute inset-0 opacity-60" />
      <div className={cn("relative", SCALE[size])}>
        <Scene kind={kind} t={t} />
      </div>
      {caption && <figcaption className="relative font-display text-xs font-bold text-ink">{caption}</figcaption>}
    </figure>
  );
}
