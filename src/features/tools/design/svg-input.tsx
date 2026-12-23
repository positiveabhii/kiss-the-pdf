"use client";

import { useRef, useState } from "react";
import { FileUp, Sparkles, X } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Notice } from "@/features/tools/core/ui";
import { Panel } from "@/features/tools/kit/ui";
import { bytes } from "@/features/tools/kit/format";
import { SAMPLE_SVG } from "./svg-inspect";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export type SvgFile = { name: string; markup: string };

const ACCEPT = ".svg,.svgz,image/svg+xml";

async function readSvgFiles(files: File[]): Promise<SvgFile[]> {
  return Promise.all(files.map(async (f) => ({ name: f.name, markup: await f.text() })));
}

/** Empty state for SVG tools: drop/open files, or paste code, or load a sample. */
export function SvgDrop({ onFiles, multiple = false, title = msg("Drop an SVG") }: { onFiles: (files: SvgFile[]) => void; multiple?: boolean; title?: string }) {
  const t = useT();
  const [paste, setPaste] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="w-full space-y-3 text-left">
      <FileDropZone
        accept={ACCEPT}
        multiple={multiple}
        title={title}
        formatsLabel={msg("SVG · Stays on your device")}
        onFiles={async (files) => {
          setError(null);
          onFiles(await readSvgFiles(files));
        }}
        onRejected={() => setError(msg("Only .svg files can be opened here."))}
      />
      {error && <Notice tone="error">{t(error)}</Notice>}
      <Panel
        title={msg("Or paste SVG code")}
        actions={
          <>
            <button type="button" onClick={() => onFiles([{ name: "sample.svg", markup: SAMPLE_SVG }])} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
              <Sparkles size={13} />{" "}{t("Sample")}
            </button>
            <button
              type="button"
              disabled={!/<svg[\s>]/i.test(paste)}
              onClick={() => onFiles([{ name: "pasted.svg", markup: paste }])}
              className="rounded-lg border-2 border-ink bg-violet px-2.5 py-1 text-xs font-bold text-white disabled:opacity-40"
            >
              {t("Use code")}
            </button>
          </>
        }
      >
        <label htmlFor="svg-paste" className="sr-only">
          {t("SVG code")}
        </label>
        <textarea
          id="svg-paste"
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text");
            if (/<svg[\s>]/i.test(text) && !paste) {
              e.preventDefault();
              setPaste(text);
              onFiles([{ name: "pasted.svg", markup: text }]);
            }
          }}
          spellCheck={false}
          placeholder={'<svg xmlns="http://www.w3.org/2000/svg" …>'}
          className="kp-scroll h-24 w-full resize-y rounded-lg border-2 border-ink bg-white p-2 font-mono text-xs text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        />
      </Panel>
    </div>
  );
}

/** Editable source panel for a loaded SVG, with open/clear actions. */
export function SvgSource({
  file,
  onChange,
  onClear,
  height = "h-40",
}: {
  file: SvgFile;
  onChange: (f: SvgFile) => void;
  onClear: () => void;
  height?: string;
}) {
  const t = useT();
  const ref = useRef<HTMLInputElement>(null);
  return (
    <Panel
      title={
        <span className="normal-case tracking-normal">
          {file.name} <span className="font-mono text-ink-muted">· {bytes(new TextEncoder().encode(file.markup).length)}</span>
        </span>
      }
      bodyClassName="p-0"
      actions={
        <>
          <button type="button" onClick={() => ref.current?.click()} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
            <FileUp size={13} />{" "}{t("Open")}
          </button>
          <button type="button" onClick={onClear} aria-label={t("Close file")} className="rounded-md p-1 text-ink hover:bg-coral-soft">
            <X size={15} />
          </button>
          <input
            ref={ref}
            type="file"
            accept={ACCEPT}
            className="sr-only"
            tabIndex={-1}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) onChange({ name: f.name, markup: await f.text() });
            }}
          />
        </>
      }
    >
      <label htmlFor="svg-source" className="sr-only">
        {t("SVG source code")}
      </label>
      <textarea
        id="svg-source"
        value={file.markup}
        onChange={(e) => onChange({ ...file, markup: e.target.value })}
        spellCheck={false}
        className={`kp-scroll block w-full resize-y border-0 bg-white p-3 font-mono text-[11.5px] leading-relaxed text-ink focus:outline-none ${height}`}
      />
    </Panel>
  );
}

/**
 * Data URL for showing SVG markup through <img>. Images never run scripts or
 * load external resources, so this is safe for untrusted files.
 */
export function svgImgSrc(markup: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
}
