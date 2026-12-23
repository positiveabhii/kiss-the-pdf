"use client";

import { useState } from "react";
import { Chip, CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";

/** Code output with tabs (CSS / Tailwind / JSON…), copy and download. Used by the typography tools. */
export function CodeTabs({ outputs, maxHeight = "28dvh" }: { outputs: { label: string; code: string; fileName?: string; mime?: string }[]; maxHeight?: string }) {
  const t = useT();
  const [tab, setTab] = useState(0);
  const current = outputs[Math.min(tab, outputs.length - 1)];
  if (!current) return null;
  return (
    <Panel
      title={
        <span className="flex flex-wrap gap-1.5 normal-case tracking-normal">
          {outputs.map((o, i) => (
            <Chip key={o.label} active={i === tab} onClick={() => setTab(i)}>
              {t(o.label)}
            </Chip>
          ))}
        </span>
      }
      bodyClassName="p-0"
      actions={
        <>
          {current.fileName && <DownloadButton data={current.code} fileName={current.fileName} mime={current.mime} />}
          <CopyButton text={current.code} />
        </>
      }
    >
      <pre className="kp-scroll overflow-auto whitespace-pre p-3 font-mono text-[12.5px] leading-relaxed text-ink" style={{ maxHeight }}>
        {current.code}
      </pre>
    </Panel>
  );
}
