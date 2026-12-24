"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Field, Notice, Select } from "@/features/tools/core/ui";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { CopyButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { bytes } from "@/features/tools/kit/format";
import { MIME_GROUPS, searchMime, sniffBytes, typesForExtension } from "./mime-data";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Checked = { name: string; size: number; byExt: string[]; browser: string; sniffed: { type: string; label: string } | null };

/** Extension ⇄ MIME type lookup with a file checker that reads magic bytes. */
export default function MimeTypeLookup() {
  const t = useT();
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("all");
  const [file, setFile] = useState<Checked | null>(null);
  const list = useMemo(() => searchMime(q, group), [q, group]);
  const extAnswer = useMemo(() => (q.trim() && !q.includes("/") ? typesForExtension(q) : []), [q]);

  const check = async (f: File) => {
    const head = new Uint8Array(await f.slice(0, 512).arrayBuffer());
    setFile({ name: f.name, size: f.size, byExt: typesForExtension(f.name), browser: f.type, sniffed: sniffBytes(head) });
  };

  const mismatch = file && file.sniffed && file.byExt.length > 0 && !file.byExt.includes(file.sniffed.type) && file.sniffed.type !== "application/zip" && file.sniffed.type !== "application/x-ole-storage";

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <div className="relative min-w-[200px] flex-1">
            <Search size={15} className="pointer-events-none absolute bottom-[11px] left-3 text-ink-muted" aria-hidden="true" />
            <Field label={msg("Extension or MIME type")} htmlFor="mime-q">
              <input
                id="mime-q"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder=".webp, docx, image/avif, font…"
                spellCheck={false}
                className="w-full rounded-lg border-2 border-ink bg-white py-2 pl-9 pr-3 font-mono text-sm text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
              />
            </Field>
          </div>
          <div className="w-[160px]">
            <Field label={msg("Group")} htmlFor="mime-group">
              <Select id="mime-group" value={group} onChange={setGroup} options={[{ value: "all", label: msg("All groups") }, ...MIME_GROUPS.map((g) => ({ value: g, label: g }))]} />
            </Field>
          </div>
        </div>

        {extAnswer.length > 0 && (
          <div className="flex items-center gap-3 rounded-xl border-2 border-ink bg-butter p-3 shadow-chunky-sm">
            <p className="min-w-0 flex-1 font-mono text-[15px] font-bold text-ink" aria-live="polite">
              .{q.trim().replace(/^\*?\./, "").split(".").pop()} → {extAnswer[0]}
              {extAnswer.length > 1 && <span className="block text-[12px] font-semibold text-ink-soft">{t("Also seen: {list}", { list: extAnswer.slice(1).join(", ") })}</span>}
            </p>
            <CopyButton text={extAnswer[0]} />
          </div>
        )}

        <Panel title={list.length === 1 ? t("1 media type") : t("{count} media types", { count: list.length })} bodyClassName="p-0">
          <div className="kp-scroll max-h-[calc(100dvh-380px)] min-h-[220px] overflow-auto">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead className="sticky top-0 z-10 bg-butter-soft">
                <tr>
                  <th scope="col" className="border-b-2 border-ink px-3 py-2 font-display text-[11px] font-bold uppercase tracking-wide text-ink">{t("MIME type")}</th>
                  <th scope="col" className="border-b-2 border-ink px-3 py-2 font-display text-[11px] font-bold uppercase tracking-wide text-ink">{t("Extensions")}</th>
                  <th scope="col" className="hidden border-b-2 border-ink px-3 py-2 font-display text-[11px] font-bold uppercase tracking-wide text-ink sm:table-cell">{t("Group")}</th>
                </tr>
              </thead>
              <tbody>
                {list.map((m) => (
                  <tr key={m.type} className="group border-b border-ink/10 odd:bg-white even:bg-cream/60">
                    <td className="px-3 py-1.5 align-top">
                      <span className="flex items-start gap-1">
                        <code className="min-w-0 break-all font-mono text-ink">{m.type}</code>
                        <CopyButton text={m.type} size="icon" label={t("Copy {label}", { label: m.type })} className="-my-1 opacity-50 group-hover:opacity-100" />
                      </span>
                    </td>
                    <td className="px-3 py-1.5 align-top font-mono text-ink-soft">{m.exts.length ? m.exts.map((e) => `.${e}`).join(" ") : "—"}</td>
                    <td className="hidden px-3 py-1.5 align-top text-ink-muted sm:table-cell">{m.group}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!list.length && <p className="p-4 text-sm text-ink-muted">{t("Nothing matches “{query}”. Unknown binary data is usually served as application/octet-stream.", { query: q })}</p>}
          </div>
        </Panel>
      </div>

      <div className="min-w-0 space-y-3">
        <FileDropZone compact accept="" title={msg("Check a file's type")} onFiles={(fs) => void check(fs[0])} />
        <p className="text-[11px] text-ink-muted">{t("Only the first 512 bytes are read, locally. Nothing is uploaded.")}</p>
        {file && (
          <>
            <p className="break-all font-mono text-[12.5px] font-bold text-ink">
              {file.name} <span className="font-normal text-ink-muted">· {bytes(file.size)}</span>
            </p>
            <StatGrid
              columns={2}
              items={[
                { label: msg("By extension"), value: file.byExt[0] ?? t("unknown"), hint: file.byExt.length > 1 ? t("also {list}", { list: file.byExt.slice(1).join(", ") }) : undefined },
                { label: msg("Browser reports"), value: file.browser || t("(empty)"), hint: msg("From your operating system's file associations.") },
                { label: msg("From the bytes"), value: file.sniffed?.type ?? t("not recognised"), hint: file.sniffed?.label ?? msg("Plain text or a format without a known signature.") },
              ]}
            />
            {mismatch && <Notice tone="warning">{t("The bytes look like {type}, but the extension says {extType}. The file may have been renamed.", { type: file.sniffed!.label, extType: file.byExt[0] })}</Notice>}
          </>
        )}
      </div>
    </div>
  );
}
