"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Field, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { HEADER_GROUPS, searchHeaders, type HeaderGroup } from "./http-headers-data";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const KIND_TONE = { request: "bg-sky-soft", response: "bg-mint-soft", both: "bg-lilac-soft" } as const;

/** Searchable reference of HTTP request and response headers. */
export default function HttpHeadersReference() {
  const t = useT();
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<HeaderGroup | "all">("all");
  const [kind, setKind] = useState<"all" | "request" | "response">("all");
  const list = useMemo(() => searchHeaders(q, group, kind), [q, group, kind]);

  return (
    <div className="w-full space-y-3 text-left">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <div className="relative min-w-[220px] flex-1">
          <Search size={15} className="pointer-events-none absolute bottom-[11px] left-3 text-ink-muted" aria-hidden="true" />
          <Field label={msg("Search")} htmlFor="hdr-q">
            <input
              id="hdr-q"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("cache, cors, clickjacking, cookie, Accept…")}
              className="w-full rounded-lg border-2 border-ink bg-white py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            />
          </Field>
        </div>
        <div className="w-[190px]">
          <Field label={msg("Group")} htmlFor="hdr-group">
            <Select<HeaderGroup | "all"> id="hdr-group" value={group} onChange={setGroup} options={[{ value: "all", label: msg("All groups") }, ...HEADER_GROUPS.map((g) => ({ value: g, label: g }))]} />
          </Field>
        </div>
        <SegmentedControl
          label={msg("Sent in")}
          size="sm"
          value={kind}
          onChange={setKind}
          options={[
            { value: "all", label: msg("Any") },
            { value: "request", label: msg("Request") },
            { value: "response", label: msg("Response") },
          ]}
        />
      </div>

      <Panel title={list.length === 1 ? t("1 header") : t("{count} headers", { count: list.length })} bodyClassName="p-0">
        <ul className="kp-scroll max-h-[calc(100dvh-330px)] min-h-[240px] overflow-auto">
          {list.map((h) => (
            <li key={h.name} className="border-b border-ink/10 px-3 py-2.5 last:border-b-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className={cn("font-mono text-[14px] font-bold text-ink", h.deprecated && "line-through decoration-ink/40")}>{h.name}</h3>
                <span className={cn("rounded border border-ink/30 px-1.5 font-mono text-[10px] font-bold uppercase text-ink-soft", KIND_TONE[h.kind])}>{h.kind === "both" ? t("request + response") : h.kind === "request" ? t("request") : t("response")}</span>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wide text-ink-muted">{h.group}</span>
                {h.deprecated && <span className="rounded bg-coral-soft px-1.5 font-mono text-[10px] font-bold uppercase text-ink">{t("Deprecated")}</span>}
              </div>
              <p className="mt-0.5 text-[12.5px] text-ink-soft">{h.description}</p>
              <div className="mt-1.5 flex items-start gap-1.5 rounded-md border border-ink/20 bg-cream/70 px-2 py-1">
                <code className="min-w-0 flex-1 break-all font-mono text-[12px] text-ink">{h.example}</code>
                <CopyButton text={h.example} size="icon" label={t("Copy {name} example", { name: h.name })} />
              </div>
              {h.notes && <p className="mt-1 text-[11.5px] text-ink-muted">{h.notes}</p>}
            </li>
          ))}
          {!list.length && <li className="p-4 text-sm text-ink-muted">{t("No header matches. Try a shorter word, or set Group to All groups.")}</li>}
        </ul>
      </Panel>
    </div>
  );
}
