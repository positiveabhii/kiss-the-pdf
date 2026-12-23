import Link from "@/i18n/link";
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
import { NEW_TAB } from "@/lib/new-tab";
import { msg } from "@/i18n/msg";
import { getT } from "@/i18n/server";

/* ------------------------------------------------------------ quick actions */

/** Six PDF staples, then the most-wanted tools from the other categories (tiles use the category colours). */
const QUICK: { id: string; name: string; href: string; icon: LucideIcon; tile: string }[] = [
  { id: "merge-pdf", name: msg("Merge PDF"), href: "/merge-pdf", icon: Combine, tile: "bg-sky" },
  { id: "compress-pdf", name: msg("Compress PDF"), href: "/compress-pdf", icon: Minimize2, tile: "bg-teal" },
  { id: "edit-pdf", name: msg("Edit PDF"), href: "/edit-pdf", icon: Type, tile: "bg-butter" },
  { id: "draw-signature", name: msg("Sign PDF"), href: "/draw-signature", icon: PenLine, tile: "bg-pink" },
  { id: "pdf-to-jpg", name: msg("PDF to JPG"), href: "/pdf-to-jpg", icon: ImageDown, tile: "bg-coral" },
  { id: "jpg-to-pdf", name: msg("JPG to PDF"), href: "/jpg-to-pdf", icon: FileImage, tile: "bg-coral" },
  { id: "gst-invoice-generator", name: msg("GST Invoice"), href: "/gst-invoice-generator", icon: ReceiptIndianRupee, tile: "bg-cobalt" },
  { id: "json-formatter", name: msg("JSON Formatter"), href: "/json-formatter", icon: Braces, tile: "bg-stone" },
  { id: "qr-code-generator", name: msg("QR Code Generator"), href: "/qr-code-generator", icon: QrCode, tile: "bg-sand" },
  { id: "free-fonts", name: msg("Free Fonts"), href: "/free-fonts", icon: Type, tile: "bg-plum" },
  { id: "emi-calculator", name: msg("EMI Calculator"), href: "/emi-calculator", icon: Calculator, tile: "bg-sand" },
  { id: "password-generator", name: msg("Password Generator"), href: "/password-generator", icon: KeyRound, tile: "bg-lilac" },
];

export async function QuickActions() {
  const t = await getT();
  return (
    <section className="px-4 py-10 sm:px-8">
      <div>
        <div className="mb-5 flex items-center gap-4">
          <h2 className="font-display text-[28px] font-extrabold uppercase leading-none tracking-[-0.03em] text-ink">{t("Quick actions")}</h2>
          <span className="h-0.5 flex-1 bg-ink" aria-hidden="true" />
          <a href="#categories" className="shrink-0 font-mono text-[12px] font-bold uppercase tracking-wider text-ink hover:text-violet">
            {t("All tools →")}
          </a>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {QUICK.map((q) => {
            const Icon = q.icon;
            return (
              <li key={q.id}>
                <Link href={q.href} {...NEW_TAB} className="kp-card kp-card-hover flex h-full items-center gap-3 p-3">
                  <span className={cn("kp-tile h-10 w-10 shrink-0", q.tile)}>
                    <Icon size={18} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <span className="font-display text-sm font-extrabold leading-tight text-ink">{t(q.name)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
