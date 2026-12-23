"use client";

import { useEffect, useState } from "react";
import { PartyPopper } from "lucide-react";
import { Checkbox, Field, TextInput } from "@/features/tools/core/ui";
import { Chip, CopyButton, Panel } from "@/features/tools/kit/ui";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { loadFamily, useNearViewport } from "@/features/tools/fonts/font-loader";
import { familyFor as family } from "./theme-fonts";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { useDocumentTitle, useNow } from "./shared";
import { splitSeconds } from "./time-core";
import { COUNTDOWN_THEMES, patternSvg, THEME_BY_ID, type CountdownTheme } from "./countdown-themes";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const p2 = (n: number) => String(n).padStart(2, "0");
const localInput = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;

function presets(): { label: string; title: string; at: Date }[] {
  const now = new Date();
  const y = now.getFullYear();
  const next = (m: number, d: number) => {
    const t = new Date(y, m, d, 0, 0, 0);
    if (t <= now) t.setFullYear(y + 1);
    return t;
  };
  const friday = new Date(now);
  friday.setHours(17, 0, 0, 0);
  friday.setDate(friday.getDate() + ((5 - friday.getDay() + 7) % 7 || (now.getHours() >= 17 ? 7 : 0)));
  return [
    { label: msg("New Year"), title: `New Year ${next(0, 1).getFullYear()}`, at: next(0, 1) },
    { label: msg("Christmas"), title: "Christmas", at: next(11, 25) },
    { label: msg("Friday 5 pm"), title: "The weekend", at: friday },
    { label: msg("End of month"), title: "End of the month", at: new Date(y, now.getMonth() + 1, 1, 0, 0, 0) },
  ];
}

/** Reads ?title=…&to=ISO&theme=… from the page URL (used by shared links). */
function fromUrl(): { title: string; at: string | null; theme: string | null } | null {
  try {
    const q = new URLSearchParams(window.location.search);
    const theme = q.get("theme");
    const to = q.get("to");
    const d = to ? new Date(to) : null;
    const at = d && !Number.isNaN(d.getTime()) ? localInput(d) : null;
    if (!at && !theme) return null;
    return { title: (q.get("title") ?? "").slice(0, 80), at, theme: theme && THEME_BY_ID.has(theme) ? theme : null };
  } catch {
    return null;
  }
}

type Units = { days: number; hours: number; minutes: number; seconds: number };

/** The countdown display for a theme; the gallery thumbnails use the same component in compact form. */
function CountdownCard({ theme: t, title, units, done, dateLine, compact = false }: { theme: CountdownTheme; title: string; units: Units | null; done: boolean; dateLine?: string; compact?: boolean }) {
  const t = useT();
  const radius = Math.min(t.radius, 999) * (compact ? 0.4 : 1);
  const boxed = t.tile !== "minimal";
  const tileStyle: React.CSSProperties =
    t.tile === "card"
      ? { background: t.tileBg, border: `${compact ? 1 : 2}px solid ${t.tileBorder}`, boxShadow: `${compact ? 2 : 4}px ${compact ? 2 : 4}px 0 ${t.tileBorder}` }
      : t.tile === "soft"
        ? { background: t.tileBg, boxShadow: compact ? "0 2px 6px rgba(0,0,0,0.18)" : "0 10px 30px rgba(0,0,0,0.22)" }
        : t.tile === "flip"
          ? { background: t.tileBg, border: `1px solid ${t.tileBorder}` }
          : t.tile === "outline"
            ? { border: `${compact ? 1 : 2}px solid ${t.tileBorder}` }
            : {};
  const list = units
    ? [
        { k: "Days", v: units.days },
        { k: "Hours", v: units.hours },
        { k: "Minutes", v: units.minutes },
        { k: "Seconds", v: units.seconds },
      ]
    : [];
  return (
    <div
      className={cn("relative flex h-full w-full flex-col items-center justify-center overflow-hidden text-center", compact ? "p-2" : "min-h-[320px] rounded-xl lg:min-h-[440px] border-2 border-ink p-6 shadow-chunky-sm")}
      style={{ background: `linear-gradient(${t.angle}deg, ${t.stops[0]}, ${t.stops[1]})`, color: t.fg }}
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true" dangerouslySetInnerHTML={{ __html: patternSvg(t.pattern, t.patternColors) }} />
      <p className={cn("relative max-w-full truncate leading-tight", compact ? "text-[11px]" : "text-2xl sm:text-3xl")} style={{ fontFamily: family(t.font), fontWeight: 700 }}>
        {title || "Countdown"}
      </p>
      {done ? (
        <p className={cn("relative inline-flex items-center gap-2 font-extrabold", compact ? "mt-1 text-sm" : "mt-4 text-4xl")} style={{ fontFamily: family(t.font) }}>
          <PartyPopper size={compact ? 14 : 36} aria-hidden="true" />{" "}{t("It's here!")}
        </p>
      ) : units ? (
        <div className={cn("relative grid w-full grid-cols-4", compact ? "mt-1.5 gap-1" : "mt-5 max-w-xl gap-2 sm:gap-3")} role={compact ? undefined : "timer"} aria-live="off">
          {list.map((u) => (
            <div key={u.k} className={cn("relative overflow-hidden", boxed && (compact ? "py-1" : "px-1 py-3"))} style={{ ...tileStyle, borderRadius: radius }}>
              {t.tile === "flip" && <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/35" aria-hidden="true" />}
              <p className={cn("tabular-nums leading-none", compact ? "text-[15px]" : "text-[clamp(1.6rem,6vw,3.4rem)]")} style={{ color: t.tileFg, fontFamily: family(t.numFont), fontWeight: 700 }}>
                {u.k === "Days" ? num(u.v, 0) : p2(u.v)}
              </p>
              <p className={cn("font-bold uppercase", compact ? "mt-0.5 text-[6.5px] tracking-[0.08em]" : "mt-1 text-[10px] tracking-[0.14em]")} style={{ color: t.tileLabel, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
                {u.k}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="relative mt-4">{t("Pick a date and time.")}</p>
      )}
      {dateLine && <p className="relative mt-4 text-sm font-semibold">{dateLine}</p>}
    </div>
  );
}

const SAMPLE_UNITS: Units = { days: 12, hours: 5, minutes: 33, seconds: 8 };

/** Live countdown to any date and time, shareable as a plain link with the date in the URL. */
export default function CountdownToDate() {
  const t = useT();
  const [shared] = useState(() => fromUrl());
  const [title, setTitle] = useState(shared?.at ? shared.title : presets()[0].title);
  const [at, setAt] = useState(shared?.at ?? localInput(presets()[0].at));
  const [themeId, setThemeId] = useState(shared?.theme ?? "classic");
  const theme = THEME_BY_ID.get(themeId) ?? COUNTDOWN_THEMES[0];
  const [galleryRef, galleryNear] = useNearViewport<HTMLDivElement>();
  useEffect(() => {
    void loadFamily(theme.font);
    void loadFamily(theme.numFont);
  }, [theme]);
  useEffect(() => {
    if (!galleryNear) return;
    for (const t of COUNTDOWN_THEMES) {
      void loadFamily(t.font);
      void loadFamily(t.numFont);
    }
  }, [galleryNear]);
  const [inTitle, setInTitle] = useState(false);
  const now = useNow(1000);

  const target = new Date(at).getTime();
  const valid = Number.isFinite(target);
  const left = valid && now ? Math.round((target - now) / 1000) : 0;
  const done = valid && now > 0 && left <= 0;
  const s = splitSeconds(Math.max(0, left));
  const label = done ? `${title || "Countdown"}: it's here` : `${s.days}d ${p2(s.hours)}:${p2(s.minutes)}:${p2(s.seconds)} · ${title || "Countdown"}`;
  useDocumentTitle(inTitle && now ? label : null);

  const shareUrl = () => {
    if (!valid) return "";
    const u = new URL(window.location.href);
    u.search = "";
    u.hash = "";
    u.searchParams.set("title", title);
    u.searchParams.set("to", new Date(target).toISOString());
    if (themeId !== "classic") u.searchParams.set("theme", themeId);
    return u.toString();
  };

  const dateLine = valid
    ? `${new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeStyle: "short" }).format(new Date(target))}${!done && now > 0 ? ` · ${num(left / 3600, 1)} hours · ${num(left / 604800, 1)} weeks` : ""}`
    : undefined;

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
      <div className="kp-scroll min-w-0 space-y-4 lg:max-h-[calc(100dvh-170px)] lg:overflow-auto lg:pr-1">
        <div className="space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
          <Field label={msg("Event name")} htmlFor="cd-title">
            <TextInput id="cd-title" value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} placeholder={t("My birthday")} />
          </Field>
          <Field label={msg("Date and time")} htmlFor="cd-at" hint={msg("In your time zone. Shared links keep the exact moment, so friends abroad see the right countdown.")}>
            <TextInput id="cd-at" type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} className="font-mono" />
          </Field>
          <div className="flex flex-wrap gap-1.5">
            {presets().map((p) => (
              <Chip
                key={p.label}
                onClick={() => {
                  setTitle(p.title);
                  setAt(localInput(p.at));
                }}
              >
                {p.label}
              </Chip>
            ))}
          </div>
          <Checkbox id="cd-tab" label={msg("Show the countdown in the browser tab")} checked={inTitle} onChange={setInTitle} />
          <div className="space-y-1.5 border-t-2 border-ink/10 pt-3">
            <CopyButton text={shareUrl} label={msg("Copy share link")} />
            <p className="text-[11px] text-ink-muted">{t("The link carries the name, date and theme in its address. Nothing is stored on a server.")}</p>
          </div>
        </div>
        <Panel title={msg("Themes")}>
          <div ref={galleryRef}>
            <TemplateGallery
              title={msg("Countdown themes")}
              templates={COUNTDOWN_THEMES}
              selectedId={themeId}
              onSelect={(t) => setThemeId(t.id)}
              columns="grid-cols-2"
              previewClassName="aspect-[16/10]"
              renderPreview={(t) => <CountdownCard theme={t} title={t.sample} units={SAMPLE_UNITS} done={false} compact />}
            />
          </div>
        </Panel>
      </div>

      <div className="min-w-0 lg:self-start">
        <CountdownCard theme={theme} title={title} units={valid ? s : null} done={done} dateLine={dateLine} />
      </div>
    </div>
  );
}
