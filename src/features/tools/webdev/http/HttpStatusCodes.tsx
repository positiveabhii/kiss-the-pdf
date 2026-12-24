"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { Chip, CopyButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { CLASS_LABEL, classOf, RETRY_LABEL, searchStatus, type StatusClass, type StatusCode } from "./http-status-data";
import { useT } from "@/i18n/client";

const TONE: Record<StatusClass, string> = { "1": "bg-sky-soft", "2": "bg-mint-soft", "3": "bg-lilac-soft", "4": "bg-butter-soft", "5": "bg-coral-soft", x: "bg-stone-soft" };

function Detail({ c }: { c: StatusCode }) {
  const t = useT();
  return (
    <dl className="grid gap-2 px-3 pb-3 pt-1 text-[12.5px] text-ink sm:grid-cols-[130px_minmax(0,1fr)]">
      <dt className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">{t("When to use")}</dt>
      <dd>{c.use}</dd>
      <dt className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">{t("Client retry")}</dt>
      <dd>{t(RETRY_LABEL[c.retry])}</dd>
      <dt className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">{t("Cacheable")}</dt>
      <dd>{c.cacheable ? t("Yes, by default (heuristic freshness allowed)") : t("Only with explicit Cache-Control or Expires")}</dd>
      <dt className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">{c.vendor ? t("Source") : t("Defined in")}</dt>
      <dd>{c.vendor ? t("{vendor} (not part of the HTTP standard)", { vendor: c.vendor }) : c.spec}</dd>
    </dl>
  );
}

/** Searchable HTTP status code reference with usage and retry guidance. */
export default function HttpStatusCodes() {
  const t = useT();
  const [q, setQ] = useState("");
  const [cls, setCls] = useState<StatusClass | "all">("all");
  const [open, setOpen] = useState<number | null>(null);
  const list = useMemo(() => searchStatus(q, cls), [q, cls]);
  const single = list.length === 1 ? list[0].code : null;

  return (
    <div className="w-full space-y-3 text-left">
      <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("Search: 404, 5xx, rate limit, redirect, timeout…")}
            aria-label={t("Search status codes")}
            className="w-full rounded-lg border-2 border-ink bg-white py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Chip active={cls === "all"} onClick={() => setCls("all")}>
            {t("All")}
          </Chip>
          {(Object.keys(CLASS_LABEL) as StatusClass[]).map((k) => (
            <Chip key={k} active={cls === k} onClick={() => setCls(k)}>
              {t(CLASS_LABEL[k])}
            </Chip>
          ))}
        </div>
      </div>

      <Panel title={list.length === 1 ? t("1 status code") : t("{count} status codes", { count: list.length })} bodyClassName="p-0">
        <ul className="kp-scroll max-h-[calc(100dvh-330px)] min-h-[240px] overflow-auto">
          {list.map((c) => {
            const expanded = open === c.code || single === c.code;
            return (
              <li key={`${c.code}-${c.vendor ?? ""}`} className="border-b border-ink/10 last:border-b-0">
                <div className="flex items-start gap-2 px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setOpen(expanded ? null : c.code)}
                    aria-expanded={expanded}
                    className="flex min-w-0 flex-1 items-start gap-3 text-left"
                  >
                    <span className={cn("shrink-0 rounded-md border-2 border-ink px-2 py-0.5 font-mono text-[13px] font-bold text-ink", TONE[classOf(c)])}>{c.code}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[14px] font-bold text-ink">
                        {c.name}
                        {c.vendor && <span className="ml-2 rounded bg-stone-soft px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-ink-soft">{t("Unofficial")} · {c.vendor}</span>}
                      </span>
                      <span className="block text-[12.5px] text-ink-soft">{c.meaning}</span>
                    </span>
                    <ChevronDown size={16} className={cn("mt-1 shrink-0 text-ink transition-transform", expanded && "rotate-180")} aria-hidden="true" />
                  </button>
                  <CopyButton text={`${c.code} ${c.name}`} size="icon" label={t("Copy {label}", { label: `${c.code} ${c.name}` })} />
                </div>
                {expanded && <Detail c={c} />}
              </li>
            );
          })}
          {!list.length && <li className="p-4 text-sm text-ink-muted">{t("No status code matches “{query}”. Try a number like 503 or words like “not found”.", { query: q })}</li>}
        </ul>
      </Panel>
    </div>
  );
}
