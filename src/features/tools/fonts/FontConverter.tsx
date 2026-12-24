"use client";

import Link from "@/i18n/link";
import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { CodeOutput, DownloadButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { kb, quoteFamily } from "./font-css";
import { fontNames, sfntToWoff } from "./woff";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";
import { errorText } from "../developer/ui-error";

type Item = { id: number; name: string; inBytes: number; out?: Uint8Array; family?: string; style?: string; error?: string; busy: boolean };

let nextId = 1;
const outName = (name: string) => name.replace(/\.(ttf|otf)$/i, "") + ".woff";

function guessWeight(style = ""): number {
  const s = style.toLowerCase();
  const table: [string, number][] = [["thin", 100], ["extralight", 200], ["ultralight", 200], ["light", 300], ["medium", 500], ["semibold", 600], ["demibold", 600], ["extrabold", 800], ["ultrabold", 800], ["black", 900], ["heavy", 900], ["bold", 700]];
  return table.find(([k]) => s.replace(/[\s-]/g, "").includes(k))?.[1] ?? 400;
}

/** TTF/OTF → WOFF 1.0 in the browser, with ready @font-face rules. */
export default function FontConverter() {
  const t = useT();
  const [items, setItems] = useState<Item[]>([]);

  const add = (files: File[]) => {
    for (const file of files) {
      const id = nextId++;
      setItems((list) => [...list, { id, name: file.name, inBytes: file.size, busy: true }]);
      file
        .arrayBuffer()
        .then(async (buf) => {
          const bytes = new Uint8Array(buf);
          const out = await sfntToWoff(bytes);
          const names = fontNames(bytes);
          setItems((list) => list.map((it) => (it.id === id ? { ...it, out, ...names, busy: false } : it)));
        })
        .catch((e: unknown) => {
          const error = e instanceof Error ? errorText(e, t) : t("This file could not be converted.");
          setItems((list) => list.map((it) => (it.id === id ? { ...it, error, busy: false } : it)));
        });
    }
  };

  const done = items.filter((i) => i.out);
  const css = done
    .map((i) => {
      const italic = /italic|oblique/i.test(i.style ?? "");
      return `@font-face {\n  font-family: ${quoteFamily(i.family ?? i.name.replace(/\.\w+$/, ""))};\n  font-style: ${italic ? "italic" : "normal"};\n  font-weight: ${guessWeight(i.style)};\n  font-display: swap;\n  src: url("${outName(i.name)}") format("woff");\n}`;
    })
    .join("\n\n");

  const zipAll = async (): Promise<Blob> => {
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    for (const i of done) zip.file(outName(i.name), i.out!);
    if (css) zip.file("fonts.css", css + "\n");
    return zip.generateAsync({ type: "blob" });
  };

  return (
    <Workbench>
      <FileDropZone onFiles={add} accept=".ttf,.otf,font/ttf,font/otf" multiple title={msg("Drop TTF or OTF fonts")} subtitle={msg("or click to choose files")} formatsLabel={msg("TTF · OTF · converted in your browser")} compact={items.length > 0} />
      {items.length > 0 && (
        <Panel
          title={t("{done} of {total} converted", { done: done.length, total: items.length })}
          actions={
            <>
              {done.length > 1 && <DownloadButton data={zipAll} fileName="woff-fonts.zip" mime="application/zip" label={msg("Download all (ZIP)")} />}
              <button type="button" onClick={() => setItems([])} className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink">
                <Trash2 size={13} aria-hidden="true" /> {t("Clear")}
              </button>
            </>
          }
          bodyClassName="p-0"
        >
          <ul className="kp-scroll max-h-[38vh] divide-y-2 divide-ink/10 overflow-y-auto">
            {items.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center gap-3 px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink">{i.name}</p>
                  <p className="text-[11.5px] text-ink-muted">
                    {i.error ? <span className="font-semibold text-coral">{i.error}</span> : i.busy ? t("Converting…") : `${i.family ?? ""} ${i.style ?? ""} · ${kb(i.inBytes)} → ${kb(i.out!.length)} (${t("{percent}% smaller", { percent: String(Math.round((1 - i.out!.length / i.inBytes) * 100)) })})`}
                  </p>
                </div>
                {i.busy && <Loader2 size={16} className="animate-spin text-ink-muted" aria-label={t("Converting")} />}
                {i.out && <DownloadButton data={i.out} fileName={outName(i.name)} mime="font/woff" label="WOFF" />}
              </li>
            ))}
          </ul>
        </Panel>
      )}
      {css && <CodeOutput title="@font-face" code={css} fileName="fonts.css" mime="text/css" />}
      <Notice>
        {rich(t("WOFF 1.0 wraps the same font data with zlib compression, so the glyphs are untouched and every browser since 2012 can load it. WOFF2 is usually 20–30% smaller still, but its Brotli and glyph transforms need a heavier encoder than this page ships. Only convert fonts whose licence allows web embedding; every font in the <a>free font library</a> does, and its ZIP already includes WOFF2 files."), { a: (c) => <Link className="font-bold underline" href="/free-fonts">{c}</Link> })}
      </Notice>
    </Workbench>
  );
}
