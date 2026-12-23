"use client";

import { useEffect, useState } from "react";
import { List } from "lucide-react";
import { useT } from "@/i18n/client";

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

interface PageTocProps {
  headings: TocHeading[];
}

export function PageToc({ headings }: PageTocProps) {
  const [activeId, setActiveId] = useState<string>("");
  const t = useT();

  useEffect(() => {
    if (!headings.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "0px 0px -60% 0px", threshold: 0.1 }
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (!headings.length) return null;

  return (
    <nav className="hidden w-56 shrink-0 select-none pl-6 text-[13px] xl:block" aria-label={t("On this page")}>
      <div className="sticky top-24 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <p className="mb-3 flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
          <List size={13} />
          {t("On this page")}
        </p>
        <ul className="space-y-1.5">
          {headings.map((h) => {
            const isActive = activeId === h.id;
            return (
              <li key={h.id} style={{ paddingLeft: `${(h.level - 2) * 12}px` }} className="leading-snug">
                <a
                  href={`#${h.id}`}
                  aria-current={isActive ? "location" : undefined}
                  className={`block rounded-md px-2 py-1 line-clamp-2 transition-colors ${
                    isActive ? "bg-butter font-semibold text-ink" : "text-ink-soft hover:bg-butter-soft hover:text-ink"
                  }`}
                >
                  {t(h.text)}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
