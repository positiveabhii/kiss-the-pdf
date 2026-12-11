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
  const pathname = usePathname();
  const section = sectionLabel(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-[62px] shrink-0 items-center gap-4 border-b-2 border-ink bg-white px-4 sm:px-6">
      <button onClick={onOpenMobile} className="kp-tile h-9 w-9 bg-white md:hidden" aria-label={"Open sidebar"}>
        <Menu size={17} />
      </button>

      <span className="font-mono text-[12px] font-bold uppercase tracking-[0.16em] text-ink">{section ? section : "KissThePDF"}</span>
      <span className="hidden h-5 w-0.5 bg-ink lg:block" aria-hidden="true" />
      <div className="hidden items-center gap-5 lg:flex">
        <Hint keys={["⌘", "K"]} label={"search"} />
        <Hint keys={["⌘", "O"]} label={"open a file"} />
        <Hint keys={["⌘", "V"]} label={"paste"} />
      </div>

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
