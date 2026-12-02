import Link from "next/link";
import {
  ArrowRight,
  Check,
  Combine,
  EyeOff,
  FileImage,
  FileType,
  ImageDown,
  Lock,
  MessagesSquare,
  Minimize2,
  PenLine,
  RotateCw,
  SplitSquareHorizontal,
  Type,
  type LucideIcon,
} from "lucide-react";
import { ValueArt, type ValueKind } from "@/components/brand/value-art";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------ quick actions */

const QUICK: { name: string; href: string; icon: LucideIcon; tile: string }[] = [
  { name: "Merge PDF", href: "/merge-pdf", icon: Combine, tile: "bg-sky" },
  { name: "Compress PDF", href: "/compress-pdf", icon: Minimize2, tile: "bg-teal" },
  { name: "Split PDF", href: "/split-pdf", icon: SplitSquareHorizontal, tile: "bg-sky" },
  { name: "Edit PDF", href: "/edit-pdf", icon: Type, tile: "bg-butter" },
  { name: "Sign PDF", href: "/draw-signature", icon: PenLine, tile: "bg-pink" },
  { name: "Redact PDF", href: "/redact-pdf", icon: EyeOff, tile: "bg-lilac" },
  { name: "PDF to JPG", href: "/pdf-to-jpg", icon: ImageDown, tile: "bg-coral" },
  { name: "JPG to PDF", href: "/jpg-to-pdf", icon: FileImage, tile: "bg-coral" },
  { name: "Protect PDF", href: "/protect-pdf", icon: Lock, tile: "bg-lilac" },
  { name: "Rotate PDF", href: "/rotate-pdf", icon: RotateCw, tile: "bg-mint" },
  { name: "PDF to TXT", href: "/pdf-to-txt", icon: FileType, tile: "bg-coral" },
  { name: "Chat with PDF", href: "/chat-with-pdf", icon: MessagesSquare, tile: "bg-violet text-white" },
];

export function QuickActions() {
  return (
    <section className="border-b-2 border-ink bg-cream py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex items-center gap-4">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Quick actions</h2>
          <span className="h-0.5 flex-1 bg-ink" aria-hidden="true" />
          <a href="#tools" className="font-display text-sm font-bold text-ink hover:text-violet">
            All tools →
          </a>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {QUICK.map((q) => {
            const Icon = q.icon;
            return (
              <li key={q.href}>
                <Link href={q.href} className="kp-card kp-card-hover flex h-full items-center gap-3 p-3">
                  <span className={cn("kp-tile h-10 w-10 shrink-0", q.tile)}>
                    <Icon size={18} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <span className="font-display text-sm font-extrabold leading-tight text-ink">{q.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- "see the output" */

const SHOWCASE: {
  eyebrow: string;
  title: string;
  highlight: string;
  text: string;
  points: string[];
  kind: ValueKind;
  tone: string;
  band: string;
  links: { label: string; href: string }[];
}[] = [
  {
    eyebrow: "Compress",
    title: "Small enough to",
    highlight: "send.",
    text: "Shrink scans and reports for email limits and upload portals, without blurry text.",
    points: ["Hit 100 KB, 200 KB or any target size", "Text stays sharp and searchable", "Keeps your original if it can't do better"],
    kind: "compress",
    tone: "bg-white",
    band: "bg-butter",
    links: [
      { label: "Compress PDF", href: "/compress-pdf" },
      { label: "Compress to 100 KB", href: "/compress-pdf-to-100kb" },
    ],
  },
  {
    eyebrow: "Organize",
    title: "Many files,",
    highlight: "one PDF.",
    text: "Merge, split, reorder and delete pages with drag and drop, in the order you want.",
    points: ["Drag to reorder before merging", "Split by ranges or every page", "Hundreds of pages, no limits"],
    kind: "merge",
    tone: "bg-white",
    band: "bg-sky",
    links: [
      { label: "Merge PDF", href: "/merge-pdf" },
      { label: "Organize PDF", href: "/organize-pdf" },
    ],
  },
  {
    eyebrow: "Sign & fill",
    title: "Signed in",
    highlight: "seconds.",
    text: "Draw or upload your signature, fill forms and add checkboxes, then download a finished document.",
    points: ["Draw, type or upload a signature", "Fill and flatten PDF forms", "Build fillable forms of your own"],
    kind: "sign",
    tone: "bg-white",
    band: "bg-pink",
    links: [
      { label: "Sign PDF", href: "/draw-signature" },
      { label: "Fill PDF forms", href: "/fill-pdf-forms" },
    ],
  },
  {
    eyebrow: "Redact",
    title: "Gone means",
    highlight: "gone.",
    text: "True redaction, not black boxes on top: the text underneath is removed and the result is checked.",
    points: ["Find emails, phone and card numbers", "Verified: no text left under boxes", "Metadata stripped too"],
    kind: "redact",
    tone: "bg-white",
    band: "bg-lilac",
    links: [{ label: "Redact PDF", href: "/redact-pdf" }],
  },
  {
    eyebrow: "Convert",
    title: "Any format you",
    highlight: "need.",
    text: "Turn PDFs into JPG, PNG, WebP, TIFF or plain text, and images back into PDFs.",
    points: ["Pick the resolution and pages", "Multi-page TIFF and ZIP downloads", "Photo albums and contact sheets"],
    kind: "convert",
    tone: "bg-white",
    band: "bg-coral",
    links: [
      { label: "PDF to JPG", href: "/pdf-to-jpg" },
      { label: "PDF to TXT", href: "/pdf-to-txt" },
    ],
  },
  {
    eyebrow: "AI, your own key",
    title: "Ask your PDF",
    highlight: "anything.",
    text: "Chat with a document, summarize it or compare two versions using Claude, ChatGPT or Gemini, with page citations.",
    points: ["Answers cite the page they came from", "Your key, your provider, no middleman", "Nothing saved; chats vanish when you leave"],
    kind: "ai",
    tone: "bg-white",
    band: "bg-violet",
    links: [
      { label: "Chat with PDF", href: "/chat-with-pdf" },
      { label: "Summarize PDF", href: "/summarize-pdf" },
    ],
  },
];

export function Showcase() {
  return (
    <section className="border-b-2 border-ink bg-cream py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-14 max-w-2xl">
          <span className="kp-eyebrow">See the output</span>
          <h2 className="kp-heading mt-5 text-ink">
            Not just tools. <span className="kp-highlight">Results.</span>
          </h2>
          <p className="kp-body-lg mt-4">Here&apos;s what you walk away with, produced on your own device in seconds.</p>
        </div>

        <div className="space-y-8">
          {SHOWCASE.map((s, i) => (
            <article key={s.eyebrow} className="kp-card grid overflow-hidden lg:grid-cols-2">
              <div className={cn("flex flex-col justify-center gap-5 p-7 sm:p-10", i % 2 === 1 && "lg:order-2")}>
                <span className="kp-eyebrow w-fit">{s.eyebrow}</span>
                <h3 className="font-display text-3xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-4xl">
                  {s.title} <span className="kp-highlight">{s.highlight}</span>
                </h3>
                <p className="text-base leading-relaxed text-ink-soft">{s.text}</p>
                <ul className="space-y-2">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-[15px] text-ink">
                      <span className="kp-tile h-5 w-5 shrink-0 bg-mint !shadow-none">
                        <Check size={11} strokeWidth={3.5} />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-3 pt-1">
                  {s.links.map((l, k) => (
                    <Link key={l.href} href={l.href} className={k === 0 ? "kp-btn-primary !px-5 !py-2.5 text-sm" : "kp-btn-secondary !px-5 !py-2.5 text-sm"}>
                      {l.label} {k === 0 && <ArrowRight size={15} />}
                    </Link>
                  ))}
                </div>
              </div>
              <div className={cn("relative border-t-2 border-ink p-6 sm:p-10 lg:border-l-2 lg:border-t-0", s.band, i % 2 === 1 && "lg:order-1 lg:border-l-0 lg:border-r-2")}>
                <div className={cn("pointer-events-none absolute inset-0", s.band === "bg-violet" ? "kp-dot-grid-light" : "kp-dot-grid")} aria-hidden="true" />
                <ValueArt kind={s.kind} tone={s.tone} size="lg" className="relative h-full min-h-[280px] shadow-chunky" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
