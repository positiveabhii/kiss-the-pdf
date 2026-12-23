"use client";

import { usePagePath, useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { LanguageMenu } from "@/components/i18n/language-menu";
import Link from "@/i18n/link";
import { Mail, Menu } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AiButton } from "@/features/tools/ai-kit/AiButton";

interface HeaderProps {
  onOpenMobile: () => void;
}

const SECTION: [prefix: string, label: string][] = [
  ["/tools", msg("All tools")],
  ["/templates", msg("Templates")],
  ["/assets", msg("Free Assets")],
  ["/ai-tools", msg("AI tools")],
  ["/government-exam-pdf-tools", msg("Exam & ID PDFs")],
  ["/about", msg("About")],
  ["/contact", msg("Contact")],
  ["/privacy", msg("Privacy")],
  ["/security", msg("Security")],
  ["/terms", msg("Terms")],
];

function sectionLabel(pathname: string): string | undefined {
  if (pathname === "/") return msg("Dashboard");
  return SECTION.find(([p]) => pathname === p || pathname.startsWith(`${p}/`))?.[1];
}

/** Top bar for the dashboard and other non-tool pages (tool pages render their own). */
export function Header({ onOpenMobile }: HeaderProps) {
  const pathname = usePagePath();
  const section = sectionLabel(pathname);
  const t = useT();

  return (
    <header className="sticky top-0 z-30 flex h-[62px] shrink-0 items-center gap-4 border-b-2 border-ink bg-white px-4 sm:px-6">
      <button onClick={onOpenMobile} className="kp-tile h-9 w-9 bg-white md:hidden" aria-label={t("Open sidebar")}>
        <Menu size={17} />
      </button>

      <span className="font-mono text-[12px] font-bold uppercase tracking-[0.16em] text-ink">{section ? t(section) : "KissThePDF"}</span>

      <div className="ml-auto flex items-center gap-2">
        <AiButton />
        <LanguageMenu />
        <ThemeToggle className="hidden sm:inline-flex" />
        <Link href={"/contact"} className="kp-tile h-9 w-9 bg-white" aria-label={t("Contact")} title={t("Contact")}>
          <Mail size={16} />
        </Link>
      </div>
    </header>
  );
}
