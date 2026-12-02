"use client";

import Link from "next/link";
import { BookOpen, Mail, Menu } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { useAppPathname, useI18n } from "@/i18n/client";
import type { MessageKey } from "@/i18n/messages/en";
import { AiButton } from "@/features/tools/ai-kit/AiButton";

interface HeaderProps {
  onOpenMobile: () => void;
}

const SECTION: [prefix: string, label: MessageKey][] = [
  ["/tools", "common.allTools"],
  ["/ai-tools", "sidebar.aiTools"],
  ["/guides", "common.guides"],
  ["/contact", "common.contact"],
];

function sectionLabel(pathname: string): MessageKey | undefined {
  if (pathname === "/") return "header.dashboard";
  if (pathname.endsWith("-alternative")) return "header.compare";
  return SECTION.find(([p]) => pathname === p || pathname.startsWith(`${p}/`))?.[1];
}

function Hint({ keys, label }: { keys: string[]; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
      <span className="flex gap-0.5">
        {keys.map((k) => (
          <kbd key={k} className="kp-kbd">
            {k}
          </kbd>
        ))}
      </span>
      {label}
    </span>
  );
}

/** Top bar for the dashboard and other non-tool pages (tool pages render their own). */
export function Header({ onOpenMobile }: HeaderProps) {
  const pathname = useAppPathname();
  const { t, href } = useI18n();
  const section = sectionLabel(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-[62px] shrink-0 items-center gap-4 border-b-2 border-ink bg-white px-4 sm:px-6">
      <button onClick={onOpenMobile} className="kp-tile h-9 w-9 bg-white md:hidden" aria-label={t("shell.openSidebar")}>
        <Menu size={17} />
      </button>

      <span className="font-mono text-[12px] font-bold uppercase tracking-[0.16em] text-ink">{section ? t(section) : "KissThePDF"}</span>
      <span className="hidden h-5 w-0.5 bg-ink lg:block" aria-hidden="true" />
      <div className="hidden items-center gap-5 lg:flex">
        <Hint keys={["⌘", "K"]} label={t("header.hintSearch")} />
        <Hint keys={["⌘", "O"]} label={t("header.hintOpen")} />
        <Hint keys={["⌘", "V"]} label={t("header.hintPaste")} />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <AiButton />
        <ThemeToggle className="hidden sm:inline-flex" />
        <Link href={href("/docs")} className="kp-tile h-9 w-9 bg-white" aria-label={t("header.documentation")} title={t("common.docs")}>
          <BookOpen size={16} />
        </Link>
        <Link href={href("/contact")} className="kp-tile h-9 w-9 bg-white" aria-label={t("common.contact")} title={t("common.contact")}>
          <Mail size={16} />
        </Link>
      </div>
    </header>
  );
}
