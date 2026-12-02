import type { ReactNode } from "react";
import {
  BrainCircuit,
  BriefcaseBusiness,
  Calculator,
  Code2,
  FilePen,
  FileStack,
  Files,
  ImageIcon,
  LayoutTemplate,
  MonitorPlay,
  Palette,
  Sheet,
  ShieldCheck,
  Sparkles,
  Type,
  type LucideIcon,
} from "lucide-react";

import { categoryStyle } from "@/config/category-style";
import { cn } from "@/lib/utils";

/**
 * Shared building blocks for the docs, so every docs page uses the same
 * chunky look: category tiles, page headers, section cards and callouts.
 */

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Files,
  LayoutTemplate,
  ImageIcon,
  FilePen,
  ShieldCheck,
  FileStack,
  Sparkles,
  MonitorPlay,
  BrainCircuit,
  Palette,
  Code2,
  Sheet,
  BriefcaseBusiness,
  Type,
  Calculator,
};

/** Colored square icon tile for a tool category ("Organization", "AI", …). */
export function CategoryTile({ category, size = "md", className }: { category: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const style = categoryStyle(category);
  const Icon = CATEGORY_ICONS[style.icon] ?? Files;
  const dims = size === "sm" ? "h-6 w-6" : size === "lg" ? "h-12 w-12" : "h-9 w-9";
  const icon = size === "sm" ? 13 : size === "lg" ? 22 : 17;
  return (
    <span className={cn("kp-tile shrink-0", dims, style.tile, className)} aria-hidden="true">
      <Icon size={icon} strokeWidth={2.2} />
    </span>
  );
}

/** Page title block: eyebrow pill, extrabold H1 and a lead paragraph. */
export function DocsPageHeader({
  eyebrow,
  eyebrowIcon,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  eyebrowIcon?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="space-y-4 pb-2">
      <span className="kp-eyebrow">
        {eyebrowIcon}
        {eyebrow}
      </span>
      <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">{title}</h1>
      {lead && <p className="max-w-2xl text-[17px] leading-relaxed text-ink-soft">{lead}</p>}
      {children}
    </header>
  );
}

/** A white chunky card holding one section of a docs article. */
export function DocsCard({ id, title, icon, children, className }: { id?: string; title?: ReactNode; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("kp-card scroll-mt-24 space-y-4 p-5 sm:p-7", className)}>
      {title && (
        <h2 className="flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight text-ink">
          {icon}
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}

const CALLOUT_TONES = {
  info: "bg-sky-soft",
  success: "bg-mint-soft",
  warning: "bg-butter-soft",
  danger: "bg-coral-soft",
  violet: "bg-violet-soft",
} as const;

/** Tinted callout with an ink outline. */
export function DocsCallout({
  tone = "info",
  title,
  icon,
  children,
  className,
}: {
  tone?: keyof typeof CALLOUT_TONES;
  title?: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border-2 border-ink p-4 shadow-chunky-sm sm:p-5", CALLOUT_TONES[tone], className)}>
      {title && (
        <p className="mb-1.5 flex items-center gap-2 font-display text-base font-extrabold text-ink">
          {icon}
          {title}
        </p>
      )}
      <div className="text-[15px] leading-relaxed text-ink-soft">{children}</div>
    </div>
  );
}

/** Body copy style for docs prose blocks. */
export const proseClass =
  "space-y-4 text-[16px] leading-[1.75] text-ink-soft [&_a]:font-semibold [&_a]:text-violet [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-violet-deep [&_code]:rounded [&_code]:border [&_code]:border-ink/20 [&_code]:bg-cream [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.88em] [&_code]:text-ink [&_strong]:font-bold [&_strong]:text-ink";
