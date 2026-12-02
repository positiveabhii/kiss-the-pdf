import Link from "next/link";
import {
  Braces,
  Calculator,
  Combine,
  FileImage,
  ImageDown,
  KeyRound,
  Minimize2,
  PenLine,
  QrCode,
  ReceiptIndianRupee,
  Type,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { EN, type I18n } from "@/i18n/core";

/* ------------------------------------------------------------ quick actions */

/** Six PDF staples, then the most-wanted tools from the other categories (tiles use the category colours). */
const QUICK: { id: string; name: string; href: string; icon: LucideIcon; tile: string }[] = [
  { id: "merge-pdf", name: "Merge PDF", href: "/merge-pdf", icon: Combine, tile: "bg-sky" },
  { id: "compress-pdf", name: "Compress PDF", href: "/compress-pdf", icon: Minimize2, tile: "bg-teal" },
  { id: "edit-pdf", name: "Edit PDF", href: "/edit-pdf", icon: Type, tile: "bg-butter" },
  { id: "draw-signature", name: "Sign PDF", href: "/draw-signature", icon: PenLine, tile: "bg-pink" },
  { id: "pdf-to-jpg", name: "PDF to JPG", href: "/pdf-to-jpg", icon: ImageDown, tile: "bg-coral" },
  { id: "jpg-to-pdf", name: "JPG to PDF", href: "/jpg-to-pdf", icon: FileImage, tile: "bg-coral" },
  { id: "gst-invoice-generator", name: "GST Invoice", href: "/gst-invoice-generator", icon: ReceiptIndianRupee, tile: "bg-cobalt" },
  { id: "json-formatter", name: "JSON Formatter", href: "/json-formatter", icon: Braces, tile: "bg-stone" },
  { id: "qr-code-generator", name: "QR Code Generator", href: "/qr-code-generator", icon: QrCode, tile: "bg-sand" },
  { id: "free-fonts", name: "Free Fonts", href: "/free-fonts", icon: Type, tile: "bg-plum" },
  { id: "emi-calculator", name: "EMI Calculator", href: "/emi-calculator", icon: Calculator, tile: "bg-sand" },
  { id: "password-generator", name: "Password Generator", href: "/password-generator", icon: KeyRound, tile: "bg-lilac" },
];

export function QuickActions({ i18n = EN }: { i18n?: I18n }) {
  const { t, href } = i18n;
  return (
    <section className="px-4 py-10 sm:px-8">
      <div>
        <div className="mb-5 flex items-center gap-4">
          <h2 className="font-display text-[28px] font-extrabold uppercase leading-none tracking-[-0.03em] text-ink">{t("home.quickActions")}</h2>
          <span className="h-0.5 flex-1 bg-ink" aria-hidden="true" />
          <a href="#categories" className="shrink-0 font-mono text-[12px] font-bold uppercase tracking-wider text-ink hover:text-violet">
            {t("home.allToolsArrow")}
          </a>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {QUICK.map((q) => {
            const Icon = q.icon;
            return (
              <li key={q.id}>
                <Link href={href(q.href)} className="kp-card kp-card-hover flex h-full items-center gap-3 p-3">
                  <span className={cn("kp-tile h-10 w-10 shrink-0", q.tile)}>
                    <Icon size={18} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <span className="font-display text-sm font-extrabold leading-tight text-ink">{i18n.toolName(q.id, q.name)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
