"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Mail, Menu } from "lucide-react";

interface HeaderProps {
  onOpenMobile: () => void;
}

const SECTION: [prefix: string, label: string][] = [
  ["/tools", "All tools"],
  ["/guides", "Guides"],
  ["/contact", "Contact"],
];

function sectionLabel(pathname: string): string {
  if (pathname === "/") return "Dashboard";
  if (pathname.endsWith("-alternative")) return "Compare";
  return SECTION.find(([p]) => pathname === p || pathname.startsWith(`${p}/`))?.[1] ?? "KissThePDF";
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

  return (
    <header className="sticky top-0 z-30 flex h-[62px] shrink-0 items-center gap-4 border-b-2 border-ink bg-white px-4 sm:px-6">
      <button onClick={onOpenMobile} className="kp-tile h-9 w-9 bg-white md:hidden" aria-label="Open sidebar">
        <Menu size={17} />
      </button>

      <span className="font-mono text-[12px] font-bold uppercase tracking-[0.16em] text-ink">{sectionLabel(pathname)}</span>
      <span className="hidden h-5 w-0.5 bg-ink lg:block" aria-hidden="true" />
      <div className="hidden items-center gap-5 lg:flex">
        <Hint keys={["⌘", "K"]} label="search" />
        <Hint keys={["⌘", "O"]} label="open a file" />
        <Hint keys={["⌘", "V"]} label="paste" />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <span
          className="flex h-9 items-center gap-2 rounded-lg border-2 border-ink bg-mint px-3 font-mono text-[12px] font-bold uppercase tracking-wider text-ink shadow-chunky-sm"
          title="Every tool runs in this browser. Nothing is uploaded."
        >
          <span className="h-2.5 w-2.5 rounded-full border-2 border-ink" aria-hidden="true" />
          Local
        </span>
        <Link href="/docs" className="kp-tile h-9 w-9 bg-white" aria-label="Documentation" title="Docs">
          <BookOpen size={16} />
        </Link>
        <Link href="/contact" className="kp-tile h-9 w-9 bg-white" aria-label="Contact" title="Contact">
          <Mail size={16} />
        </Link>
      </div>
    </header>
  );
}
