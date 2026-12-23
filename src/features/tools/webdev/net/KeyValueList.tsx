"use client";

import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export type KeyValue = { label: string; value: string; hint?: string; copy?: boolean };

/** Compact label → monospaced value rows with copy, for long technical values (IPv6, binary). */
export function KeyValueList({ title, items }: { title: string; items: KeyValue[] }) {
  const t = useT();
  return (
    <Panel title={title} bodyClassName="p-0" actions={<CopyButton text={() => items.map((i) => `${t(i.label)}: ${i.value}`).join("\n")} label={msg("Copy all")} />}>
      <dl className="divide-y divide-ink/10">
        {items.map((it) => (
          <div key={it.label} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-3 py-2 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_auto]">
            <dt className="col-start-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">{t(it.label)}</dt>
            <dd className="col-start-1 min-w-0 sm:col-start-2 sm:row-start-1 break-all font-mono text-[13px] font-semibold text-ink">
              {it.value}
              {it.hint && <span className="ml-2 font-sans text-[11px] font-normal text-ink-muted">{t(it.hint)}</span>}
            </dd>
            <div className="col-start-2 row-span-2 row-start-1 sm:col-start-3 sm:row-span-1">{it.copy !== false && <CopyButton text={it.value} size="icon" label={t("Copy {label}", { label: t(it.label) })} className="opacity-60 group-hover:opacity-100" />}</div>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
