"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Mail, Menu } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AiButton } from "@/features/tools/ai-kit/AiButton";

interface HeaderProps {
  onOpenMobile: () => void;
}

const SECTION: [prefix: string, label: string][] = [
  ["/tools", "All tools"],
  ["/templates", "Templates"],
  ["/assets", "Free Assets"],
  ["/ai-tools", "AI tools"],
  ["/government-exam-pdf-tools", "Exam & ID PDFs"],
  ["/about", "About"],
  ["/contact", "Contact"],
  ["/privacy", "Privacy"],
  ["/security", "Security"],
  ["/terms", "Terms"],
];

function sectionLabel(pathname: string): string | undefined {
  if (pathname === "/") return "Dashboard";
  return SECTION.find(([p]) => pathname === p || pathname.startsWith(`${p}/`))?.[1];
}

/** Top bar for the dashboard and other non-tool pages (tool pages render their own). */
export function Header({ onOpenMobile }: HeaderProps) {
  const pathname = usePathname();
  const section = sectionLabel(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-[62px] shrink-0 items-center gap-4 border-b-2 border-ink bg-white px-4 sm:px-6">
      <button onClick={onOpenMobile} className="kp-tile h-9 w-9 bg-white md:hidden" aria-label={"Open sidebar"}>
        <Menu size={17} />
      </button>

      <span className="font-mono text-[12px] font-bold uppercase tracking-[0.16em] text-ink">{section ? section : "KissThePDF"}</span>

      <div className="ml-auto flex items-center gap-2">
        <AiButton />
        <ThemeToggle className="hidden sm:inline-flex" />
        <Link href={"/contact"} className="kp-tile h-9 w-9 bg-white" aria-label={"Contact"} title={"Contact"}>
          <Mail size={16} />
        </Link>
      </div>
    </header>
  );
}
