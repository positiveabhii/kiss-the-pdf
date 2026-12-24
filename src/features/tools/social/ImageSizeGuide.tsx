"use client";

import { useState } from "react";
import { Circle, Crop, PenLine, Search } from "lucide-react";
import { useLocalizePath, useT } from "@/i18n/client";
import { TextInput } from "@/features/tools/core/ui";
import { Chip, CopyButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { safeRect } from "./image-core";
import { DATA_CHECKED, IMAGE_SIZES, PLATFORM_NAMES, SIZE_PLATFORMS, TEXT_LIMITS, ratioLabel, type PlatformId } from "./platforms";

type Tab = "images" | "text";

/** Searchable reference of social media image sizes, safe areas and text limits. */
export default function ImageSizeGuide() {
  const t = useT();
  const localize = useLocalizePath();
  const [tab, setTab] = useState<Tab>("images");
  const [platform, setPlatform] = useState<PlatformId | "all">("all");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const sizes = IMAGE_SIZES.filter(
    (s) =>
      (platform === "all" || s.platform === platform) &&
      (!q || `${PLATFORM_NAMES[s.platform]} ${s.label} ${s.use} ${t(s.label)} ${t(s.use)} ${s.width}x${s.height} ${s.width}×${s.height}`.toLowerCase().includes(q))
  );
  const limits = TEXT_LIMITS.filter((l) => (platform === "all" || l.platform === platform) && (!q || `${PLATFORM_NAMES[l.platform]} ${l.label} ${t(l.label)}`.toLowerCase().includes(q)));
  const textPlatforms = new Set(TEXT_LIMITS.map((l) => l.platform));
  const platforms = tab === "images" ? SIZE_PLATFORMS : SIZE_PLATFORMS.filter((p) => textPlatforms.has(p)).concat([...textPlatforms].filter((p) => !SIZE_PLATFORMS.includes(p)));

  return (
    <Workbench>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1.5" role="group" aria-label={t("Reference")}>
          <Chip active={tab === "images"} onClick={() => setTab("images")}>
            {t("Image sizes")}
          </Chip>
          <Chip active={tab === "text"} onClick={() => setTab("text")}>
            {t("Text limits")}
          </Chip>
        </div>
        <label className="relative min-w-0 flex-1 basis-56">
          <span className="sr-only">{t("Search sizes")}</span>
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <TextInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Search: story, banner, 1080, thumbnail…")} className="pl-8" />
        </label>
      </div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Platform")}>
        <Chip active={platform === "all"} onClick={() => setPlatform("all")}>
          {t("All")}
        </Chip>
        {platforms.map((p) => (
          <Chip key={p} active={platform === p} onClick={() => setPlatform(p)}>
            {t(PLATFORM_NAMES[p])}
          </Chip>
        ))}
      </div>

      {tab === "images" ? (
        <Panel title={t("{count} image sizes", { count: sizes.length })} bodyClassName="p-0">
          <ul className="kp-scroll divide-y-2 divide-ink/10 overflow-auto lg:max-h-[calc(100dvh-330px)]">
            {sizes.map((s) => {
              const safe = s.safe ? safeRect(s.width, s.height, s.safe) : null;
              const k = 44 / Math.max(s.width, s.height);
              return (
                <li key={s.id} className="grid gap-3 p-3 sm:grid-cols-[52px_minmax(0,1fr)_auto] sm:items-center">
                  <div className="hidden h-12 w-12 items-center justify-center sm:flex" aria-hidden="true">
                    <div
                      className={`relative border-2 border-ink bg-lilac-soft ${s.round ? "rounded-full" : "rounded-[3px]"}`}
                      style={{ width: Math.max(6, s.width * k), height: Math.max(6, s.height * k) }}
                    >
                      {safe && (safe.w < s.width || safe.h < s.height) && (
                        <span className="absolute border border-dashed border-ink/70" style={{ left: safe.x * k - 2, top: safe.y * k - 2, width: safe.w * k, height: safe.h * k }} />
                      )}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink">
                      {t(s.label)} <span className="font-mono text-[13px] font-semibold text-violet">{s.width}×{s.height}</span>
                      <span className="ml-2 rounded-full bg-cream px-2 py-0.5 font-mono text-[10px] text-ink-soft">{ratioLabel(s.width, s.height)}</span>
                      {s.round && (
                        <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-cream px-2 py-0.5 text-[10px] text-ink-soft">
                          <Circle size={9} aria-hidden="true" /> {t("shown round")}
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-snug text-ink-soft">
                      {t(s.use)}
                      {safe && s.safeNote ? ` ${t("Safe area {size}: {note}", { size: `${Math.round(safe.w)}×${Math.round(safe.h)}`, note: t(s.safeNote) })}` : ""}
                      {s.note ? ` ${t(s.note)}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <CopyButton text={`${s.width}x${s.height}`} label={`${s.width}×${s.height}`} />
                    <a href={localize(`/social-media-image-resizer?size=${s.id}`)} className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2 py-1 text-[11px] font-bold text-ink hover:bg-butter-soft">
                      <Crop size={12} aria-hidden="true" /> {t("Resize")}
                    </a>
                    <a href={localize(`/social-media-post-maker?size=${s.id}`)} className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2 py-1 text-[11px] font-bold text-ink hover:bg-butter-soft">
                      <PenLine size={12} aria-hidden="true" /> {t("Design")}
                    </a>
                  </div>
                </li>
              );
            })}
            {!sizes.length && <li className="p-6 text-center text-sm text-ink-muted">{t("No sizes match “{query}”.", { query })}</li>}
          </ul>
        </Panel>
      ) : (
        <Panel title={t("{count} text limits", { count: limits.length })} bodyClassName="p-0">
          <ul className="kp-scroll divide-y-2 divide-ink/10 overflow-auto lg:max-h-[calc(100dvh-330px)]">
            {limits.map((l) => (
              <li key={l.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 p-3">
                <span className="min-w-0 flex-1 basis-48 text-sm font-bold text-ink">
                  {t(PLATFORM_NAMES[l.platform])} · {t(l.label)}
                </span>
                <span className="font-mono text-sm font-semibold text-violet">{t("{count} characters", { count: num(l.limit) })}</span>
                {l.visible && <span className="font-mono text-[11px] text-ink-soft">{t("about {count} visible before “more”", { count: num(l.visible) })}</span>}
                {l.note && <span className="w-full text-[12px] text-ink-soft">{t(l.note)}</span>}
              </li>
            ))}
            {!limits.length && <li className="p-6 text-center text-sm text-ink-muted">{t("No limits match “{query}”.", { query })}</li>}
          </ul>
        </Panel>
      )}
      <p className="text-[11px] text-ink-muted">
        {t("Recommended sizes and limits at the time of writing (checked {date}). Platforms change them without notice, so check the platform's help pages for anything critical.", { date: t(DATA_CHECKED) })}
      </p>
    </Workbench>
  );
}
