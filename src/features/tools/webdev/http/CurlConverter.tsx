"use client";

import { useCallback, useState } from "react";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { parseCurl } from "./curl-parse";
import { generate, TARGETS, type Target } from "./request-codegen";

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
  const [lang, setLang] = useState<Target>((TARGETS.some((t) => t.value === target) ? target : "fetch") as Target);
  const [follow, setFollow] = useState(false);

  const transform = useCallback(
    (input: string) => {
      const { request, warnings } = parseCurl(input);
      if (follow) request.followRedirects = true;
      const body =
        request.body.type === "json"
          ? "JSON body"
          : request.body.type === "text"
            ? "text body"
            : request.body.type === "multipart"
              ? `multipart form (${request.body.parts.length} fields)`
              : "no body";
      return {
        output: generate(request, lang),
        note: `${request.method} ${request.url} · ${request.headers.length} header${request.headers.length === 1 ? "" : "s"} · ${body}${request.auth.type === "basic" ? " · Basic auth" : ""}`,
        warning: warnings.length ? warnings.join(" ") : undefined,
      };
    },
    [lang, follow]
  );

  const file = TARGETS.find((t) => t.value === lang)?.file ?? "request.txt";

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      inputLabel="cURL command"
      outputLabel={`${TARGETS.find((t) => t.value === lang)?.label ?? ""} code`}
      inputPlaceholder="Paste a cURL command, e.g. from your browser's DevTools: right-click a request → Copy → Copy as cURL"
      outputFileName={file}
      stats={false}
      options={
        <>
          <SegmentedControl label="Convert to" size="sm" value={lang} onChange={setLang} options={OUTPUTS.map((t) => ({ value: t.value, label: t.label }))} />
          <Checkbox id="curl-follow" label="Follow redirects (as if -L)" checked={follow} onChange={setFollow} />
        </>
      }
    />
  );
}
