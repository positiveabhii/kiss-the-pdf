"use client";

import { infoLabel, type MetadataReport } from "../ops/metadata";
import { useT } from "@/i18n/client";

function Row({ k, v }: { k: string; v: string }) {
  const t = useT();
  return (
    <tr className="align-top">
      <th scope="row" className="py-1.5 pr-3 text-left font-medium text-ink-muted whitespace-nowrap">
        {k}
      </th>
      <td className="py-1.5 text-ink break-all">{v || <span className="text-ink-muted">{t("(empty)")}</span>}</td>
    </tr>
  );
}

/** Everything a metadata report found, or a clear "nothing" line. */
export function MetadataTable({ report, includePages }: { report: MetadataReport; includePages: boolean }) {
  const t = useT();
  const pageBits = [
    report.pagesWithMetadata ? t("{count} page(s) with their own XMP metadata", { count: report.pagesWithMetadata }) : null,
    report.pagesWithPieceInfo ? t("{count} page(s) with private app data (PieceInfo)", { count: report.pagesWithPieceInfo }) : null,
    report.catalogPieceInfo ? t("Document-level private app data (PieceInfo)") : null,
  ].filter(Boolean) as string[];
  const empty = report.info.length === 0 && report.xmpBytes === null && (!includePages || pageBits.length === 0);
  if (empty) return <p className="text-xs text-ink-soft">{t("No metadata.")}</p>;
  return (
    <div className="space-y-3 text-xs">
      {report.info.length > 0 && (
        <div>
          <p className="font-semibold text-ink-soft mb-1">{t("Document properties (Info dictionary)")}</p>
          <table className="w-full">
            <tbody className="divide-y divide-ink/10">
              {report.info.map((e) => (
                <Row key={e.key} k={t(infoLabel(e.key))} v={e.value} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {report.xmpBytes !== null && (
        <div>
          <p className="font-semibold text-ink-soft mb-1">
            {t("XMP metadata stream ({count} bytes)", { count: report.xmpBytes })}
          </p>
          {report.xmpFields.length > 0 ? (
            <table className="w-full">
              <tbody className="divide-y divide-ink/10">
                {report.xmpFields.map((e) => (
                  <Row key={e.key} k={t(e.key)} v={e.value} />
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-ink-muted">{t("No common properties recognised (it may hold editing history or IDs).")}</p>
          )}
        </div>
      )}
      {pageBits.length > 0 && (
        <ul className="list-disc pl-4 text-ink-soft">
          {pageBits.map((b) => (
            <li key={b}>
              {b}
              {!includePages && ` — ${t("kept")}`}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
