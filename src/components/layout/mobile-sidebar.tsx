"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { BrandMark } from "./brand-mark";
import { SidebarContent } from "./sidebar-content";
import { useI18n } from "@/i18n/client";

interface MobileSidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

/** The same sidebar as a drawer on small screens. */
export function MobileSidebar({ isOpen, setIsOpen }: MobileSidebarProps) {
  const { t, href } = useI18n();
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;
  const close = () => setIsOpen(false);

  return (
    <div className="relative z-50 md:hidden">
      <div className="fixed inset-0 bg-ink/40" onClick={close} />
      <div className="fixed inset-y-0 left-0 z-10 flex w-[19rem] max-w-[86vw] flex-col border-r-2 border-ink bg-paper">
        <div className="flex h-[62px] shrink-0 items-center justify-between border-b-2 border-ink px-4">
          <BrandMark onClick={close} href={href("/")} />
          <button onClick={close} className="rounded-lg border-2 border-ink bg-white p-1.5 text-ink shadow-chunky-sm" aria-label={t("shell.closeSidebar")}>
            <X size={16} />
          </button>
        </div>
        <SidebarContent onNavigate={close} />
      </div>
    </div>
  );
}
