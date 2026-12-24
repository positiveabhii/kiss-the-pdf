"use client";

import { useCallback, useMemo, useState } from "react";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { parseCurl } from "./curl-parse";
import { generate, TARGETS, type Target } from "./request-codegen";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { writeCurlAction } from "./http-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `curl 'https://api.example.com/v1/orders?expand=items' \\
  -X POST \\
  -H 'Accept: application/json' \\
  -H 'Content-Type: application/json' \\
  -u 'shop_admin:s3cret' \\
  --data-raw '{"customer":"Ann Lee","items":[{"sku":"KP-1","qty":2}],"gift":false}' \\
  --compressed`;

const OUTPUTS = TARGETS.filter((t) => t.value !== "curl").concat(TARGETS.filter((t) => t.value === "curl"));

/** Converts a cURL command into fetch, Axios, Python, Go, PHP, Node or HTTPie code. */
export default function CurlConverter({ target = "fetch" }: { target?: string }) {
  const t = useT();
  const [lang, setLang] = useState<Target>((TARGETS.some((t) => t.value === target) ? target : "fetch") as Target);
  const [follow, setFollow] = useState(false);
  // An AI-written command replaces the input: remount the editor with it.
  const [seed, setSeed] = useState<{ key: number; text: string }>({ key: 0, text: "" });
  const aiActions = useMemo(
    () => [
      {
        ...writeCurlAction((command) => setSeed((s) => ({ key: s.key + 1, text: command }))),
        render: (r: { command: string; notes: string }) => (
          <div className="space-y-2">
            <pre className="kp-scroll overflow-auto whitespace-pre-wrap break-all rounded-md bg-cream p-2 font-mono text-[12px] text-ink">{r.command}</pre>
            {r.notes && <p className="text-[12px] text-ink-soft">{r.notes}</p>}
          </div>
        ),
      },
    ],
    []
  );

  const transform = useCallback(
    (input: string) => {
      const { request, warnings } = parseCurl(input, t);
      if (follow) request.followRedirects = true;
      const body =
        request.body.type === "json"
          ? t("JSON body")
          : request.body.type === "text"
            ? t("text body")
            : request.body.type === "multipart"
              ? t("multipart form ({count} fields)", { count: request.body.parts.length })
              : t("no body");
      return {
        output: generate(request, lang),
        note: `${request.method} ${request.url} · ${request.headers.length === 1 ? t("1 header") : t("{count} headers", { count: request.headers.length })} · ${body}${request.auth.type === "basic" ? ` · ${t("Basic auth")}` : ""}`,
        warning: warnings.length ? warnings.join(" ") : undefined,
      };
    },
    [lang, follow, t]
  );

  const file = TARGETS.find((x) => x.value === lang)?.file ?? "request.txt";

  return (
    <TextTransformTool
      key={seed.key}
      initialInput={seed.text}
      transform={transform}
      sample={SAMPLE}
      inputLabel={msg("cURL command")}
      outputLabel={t("{language} code", { language: TARGETS.find((x) => x.value === lang)?.label ?? "" })}
      inputPlaceholder={msg("Paste a cURL command, e.g. from your browser's DevTools: right-click a request → Copy → Copy as cURL")}
      outputFileName={file}
      stats={false}
      options={
        <>
          <SegmentedControl label={msg("Convert to")} size="sm" value={lang} onChange={setLang} options={OUTPUTS.map((x) => ({ value: x.value, label: x.label }))} />
          <Checkbox id="curl-follow" label={msg("Follow redirects (as if -L)")} checked={follow} onChange={setFollow} />
          <AiAssist actions={aiActions} title={msg("Write a cURL command")} className="ml-auto" />
        </>
      }
    />
  );
}
