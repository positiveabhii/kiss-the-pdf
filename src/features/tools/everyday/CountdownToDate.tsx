"use client";

import { useState } from "react";
import { PartyPopper } from "lucide-react";
import { Checkbox, Field, TextInput } from "@/features/tools/core/ui";
import { Chip, CopyButton } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { useDocumentTitle, useNow } from "./shared";
import { splitSeconds } from "./time-core";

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
    { label: "New Year", title: `New Year ${next(0, 1).getFullYear()}`, at: next(0, 1) },
    { label: "Christmas", title: "Christmas", at: next(11, 25) },
    { label: "Friday 5 pm", title: "The weekend", at: friday },
    { label: "End of month", title: "End of the month", at: new Date(y, now.getMonth() + 1, 1, 0, 0, 0) },
  ];
}

/** Reads ?title=…&to=ISO from the page URL (used by shared links). */
function fromUrl(): { title: string; at: string } | null {
  try {
    const q = new URLSearchParams(window.location.search);
    const to = q.get("to");
    if (!to) return null;
    const d = new Date(to);
    if (Number.isNaN(d.getTime())) return null;
    return { title: (q.get("title") ?? "").slice(0, 80), at: localInput(d) };
  } catch {
    return null;
  }
}

/** Live countdown to any date and time, shareable as a plain link with the date in the URL. */
export default function CountdownToDate() {
  const [shared] = useState(() => fromUrl());
  const [title, setTitle] = useState(shared?.title ?? presets()[0].title);
  const [at, setAt] = useState(shared?.at ?? localInput(presets()[0].at));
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
    return u.toString();
  };

  const units = [
    { k: "Days", v: s.days },
    { k: "Hours", v: s.hours },
    { k: "Minutes", v: s.minutes },
    { k: "Seconds", v: s.seconds },
  ];

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
      <div className="min-w-0 space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <Field label="Event name" htmlFor="cd-title">
          <TextInput id="cd-title" value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} placeholder="My birthday" />
        </Field>
        <Field label="Date and time" htmlFor="cd-at" hint="In your time zone. Shared links keep the exact moment, so friends abroad see the right countdown.">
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
        <Checkbox id="cd-tab" label="Show the countdown in the browser tab" checked={inTitle} onChange={setInTitle} />
        <div className="space-y-1.5 border-t-2 border-ink/10 pt-3">
          <CopyButton text={shareUrl} label="Copy share link" />
          <p className="text-[11px] text-ink-muted">The link carries the name and date in its address. Nothing is stored on a server.</p>
        </div>
      </div>

      <div className={cn("relative flex min-h-[320px] flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-ink p-6 text-center shadow-chunky-sm", done ? "bg-mint" : "bg-violet-night")}>
        <div className="kp-dot-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
        <p className={cn("relative font-display text-xl font-extrabold sm:text-2xl", done ? "text-ink" : "text-white")}>{title || "Countdown"}</p>
        {valid ? (
          done ? (
            <p className="relative mt-4 inline-flex items-center gap-2 font-display text-4xl font-extrabold text-ink">
              <PartyPopper size={36} aria-hidden="true" /> It&apos;s here!
            </p>
          ) : (
            <div className="relative mt-5 grid w-full max-w-xl grid-cols-4 gap-2 sm:gap-3" role="timer" aria-live="off">
              {units.map((u) => (
                <div key={u.k} className="rounded-xl border-2 border-ink bg-white px-1 py-3 shadow-chunky-sm">
                  <p className="font-display text-[clamp(1.6rem,6vw,3.4rem)] font-extrabold tabular-nums leading-none text-ink">{u.k === "Days" ? num(u.v, 0) : p2(u.v)}</p>
                  <p className="mt-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">{u.k}</p>
                </div>
              ))}
            </div>
          )
        ) : (
          <p className="relative mt-4 text-white">Pick a date and time.</p>
        )}
        {valid && (
          <p className={cn("relative mt-4 text-sm font-semibold", done ? "text-ink-soft" : "text-white/80")}>
            {new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeStyle: "short" }).format(new Date(target))}
            {!done && now > 0 && ` · ${num(left / 3600, 1)} hours · ${num(left / 604800, 1)} weeks`}
          </p>
        )}
      </div>
    </div>
  );
}
