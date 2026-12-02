import Link from "next/link";
import {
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
import { cn } from "@/lib/utils";
import { EN, type I18n } from "@/i18n/core";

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

export function QuickActions({ i18n = EN }: { i18n?: I18n }) {
  const { t, href } = i18n;
  return (
    <section className="px-4 py-10 sm:px-8">
      <div>
        <div className="mb-5 flex items-center gap-4">
          <h2 className="font-display text-[28px] font-extrabold uppercase leading-none tracking-[-0.03em] text-ink">{t("home.quickActions")}</h2>
          <span className="h-0.5 flex-1 bg-ink" aria-hidden="true" />
          <a href="#categories" className="font-mono text-[12px] font-bold uppercase tracking-wider text-ink hover:text-violet">
            {t("home.allToolsArrow")}
          </a>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {QUICK.map((q) => {
            const Icon = q.icon;
            return (
              <li key={q.href}>
                <Link href={href(q.href)} className="kp-card kp-card-hover flex h-full items-center gap-3 p-3">
                  <span className={cn("kp-tile h-10 w-10 shrink-0", q.tile)}>
                    <Icon size={18} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <span className="font-display text-sm font-extrabold leading-tight text-ink">{i18n.toolName(q.href.slice(1), q.name)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
