"use client";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";
import { useState } from "react";
import Link from "@/i18n/link";
import { Check, Copy, FileJson } from "lucide-react";

import { downloadBlob } from "@/features/pdf/utils/download-utils";

import { SimplePdfTool } from "../core/SimplePdfTool";
import { openPdfJs } from "../core/pdfjs";
import { outputName } from "../core/pdf-io";
import { Notice, SecondaryButton } from "../core/ui";
import { extractLinks, KIND_LABEL, linksToCsv, linksToJson, type FoundLink } from "./ops/extract-links";

const enc = (s: string) => new TextEncoder().encode(s);

function Report({ links, baseName }: { links: FoundLink[]; baseName: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const unique = [...new Set(links.filter((l) => l.kind !== "internal" && l.kind !== "other").map((l) => l.target))];
  const copy = async () => {
    const clipboard = unique.length ? unique.join("\n") : links.map((l) => `p${l.page}\t${l.target}`).join("\n");
    try {
      await navigator.clipboard.writeText(clipboard);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  if (!links.length) {
    return (
      <Notice>
        {rich(
          t("No links found: no clickable links, and no web or e-mail addresses in the page text. Scanned pages have no text to search — if that's the case, run <a>OCR PDF</a> first."),
          {
            a: (c) => (
              <Link href="/ocr-pdf" className="font-semibold underline">
                {c}
              </Link>
            ),
          }
        )}
      </Notice>
    );
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <SecondaryButton onClick={() => void copy()}>
          {copied ? <Check size={13} /> : <Copy size={13} />} {copied
            ? t("Copied")
            : unique.length === 0
              ? t("Copy all")
              : unique.length === 1
                ? t("Copy 1 unique address")
                : t("Copy {count} unique addresses", { count: unique.length })}
        </SecondaryButton>
        <SecondaryButton onClick={() => downloadBlob(enc(linksToJson(links)), `${baseName}-links.json`, "application/json")}>
          <FileJson size={13} /> {t("Download JSON")}
        </SecondaryButton>
      </div>
      <div className="overflow-x-auto border border-slate-200 rounded-md">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="text-left font-semibold px-3 py-2 w-14">{t("Page")}</th>
              <th className="text-left font-semibold px-3 py-2 w-44">{t("Type")}</th>
              <th className="text-left font-semibold px-3 py-2">{t("Target")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {links.map((l, i) => (
              <tr key={i} className="align-top">
                <td className="px-3 py-1.5 font-mono text-slate-500">{l.page}</td>
                <td className="px-3 py-1.5 text-slate-600">{t(KIND_LABEL[l.kind])}</td>
                <td className="px-3 py-1.5 text-slate-900 break-all">
                  {l.kind === "web" || l.kind === "text" ? (
                    <a href={l.target} target="_blank" rel="noopener noreferrer nofollow" className="hover:underline">
                      {l.target}
                    </a>
                  ) : (
                    l.target
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-slate-500">
        {t("Addresses in the text are found by pattern; one broken across two lines may be cut short.")}
      </p>
    </div>
  );
}

export default function ExtractLinks() {
  const t = useT();
  return (
    <SimplePdfTool
      actionLabel={msg("Find links")}
      processingMessage={msg("Reading links…")}
      intro={
        <Notice>
          {t("Lists clickable links (web, e-mail and links to other pages) and web or e-mail addresses written in the text.")}
        </Notice>
      }
      run={async ({ file, bytes, onProgress, signal }) => {
        const doc = await openPdfJs(bytes);
        try {
          const links = await extractLinks(doc, onProgress, signal);
          const base = outputName(file, "", "x").replace(/\.x$/, "");
          const counts = {
            web: links.filter((l) => l.kind === "web").length,
            internal: links.filter((l) => l.kind === "internal").length,
            text: links.filter((l) => l.kind === "text").length,
          };
          return {
            kind: "report",
            title: links.length === 0 ? msg("No links found") : links.length === 1 ? t("1 link found") : t("{count} links found", { count: links.length }),
            summary: links.length
              ? t("{web} web/e-mail, {internal} internal, {text} written in the text.", counts)
              : undefined,
            content: <Report links={links} baseName={base} />,
            download: links.length
              ? { data: enc(linksToCsv(links)), fileName: `${base}-links.csv`, mimeType: "text/csv", label: msg("Download CSV") }
              : undefined,
          };
        } finally {
          void doc.loadingTask.destroy();
        }
      }}
    />
  );
}
