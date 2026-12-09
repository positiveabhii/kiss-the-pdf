"use client";

import { useCallback, useState } from "react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { num } from "@/features/tools/kit/format";
import { htmlDecode, htmlEncode, type EntityFormat, type EntityScope } from "./encoding-core";
import { asDirection, SwapButton, useSwap } from "./encoding-ui";

const SAMPLE_TEXT = `<p class="note">Tom & Jerry's "café" costs €5 — © 2024</p>`;
const SAMPLE_HTML = "&lt;p class=&quot;note&quot;&gt;Tom &amp; Jerry&#39;s &ldquo;caf&eacute;&rdquo; costs &euro;5 &mdash; &copy; 2024&lt;/p&gt; &#x2713; &bigstar;";

/**
 * Resolves names outside our built-in table with the browser's own HTML
 * parser (DOMParser is inert: nothing in it runs or loads). Only exact
 * `&name;` tokens are passed in.
 */
function browserDecode(entities: string[]): Map<string, string> {
  const out = new Map<string, string>();
  if (typeof DOMParser === "undefined") return out;
  const parser = new DOMParser();
  for (const e of entities) {
    const value = parser.parseFromString(`<p>${e}</p>`, "text/html").body.textContent ?? e;
    // A whole-name match yields one or two characters; legacy prefix matches
    // (e.g. "&notreal;" → "¬real;") keep the rest of the name, so reject those.
    if (value !== e && Array.from(value).length <= 2) out.set(e, value);
  }
  return out;
}

/** Escape and unescape HTML character references (named, decimal, hex). */
export default function HtmlEntityEncoder({ mode = "encode" }: { mode?: string }) {
  const { dir, setDir, seed, record, swap } = useSwap(asDirection(mode));
  const [scope, setScope] = useState<EntityScope>("special");
  const [format, setFormat] = useState<EntityFormat>("named");

  const transform = useCallback(
    (input: string) => {
      if (dir === "encode") {
        const out = htmlEncode(input, scope, format);
        const refs = out.match(/&[#A-Za-z0-9]+;/g)?.length ?? 0;
        return { output: record(out), note: `${num(refs)} character ${refs === 1 ? "reference" : "references"} written.` };
      }
      const { text, unknown } = htmlDecode(input);
      let out = text;
      let still = unknown;
      if (unknown.length) {
        const extra = browserDecode(unknown);
        for (const [k, v] of extra) out = out.split(k).join(v);
        still = unknown.filter((u) => !extra.has(u));
      }
      return {
        output: record(out),
        warning: still.length ? `Left unchanged because they aren't valid entity names: ${still.slice(0, 8).join(" ")}${still.length > 8 ? " …" : ""}` : undefined,
      };
    },
    [dir, scope, format, record]
  );

  return (
    <TextTransformTool
      key={seed.key}
      initialInput={seed.input}
      transform={transform}
      sample={dir === "encode" ? SAMPLE_TEXT : SAMPLE_HTML}
      inputLabel={dir === "encode" ? "Text or HTML" : "Encoded HTML"}
      outputLabel={dir === "encode" ? "Escaped" : "Decoded"}
      inputPlaceholder={dir === "encode" ? "Type or paste text to escape…" : "Paste text with &amp;, &#169; or &#xA9;…"}
      outputFileName={dir === "encode" ? "escaped.html" : "decoded.txt"}
      outputMime={dir === "encode" ? "text/html;charset=utf-8" : undefined}
      acceptFile=".txt,.html,.htm,.xml,text/plain,text/html"
      options={
        <>
          <SegmentedControl
            label="Direction"
            size="sm"
            value={dir}
            onChange={setDir}
            options={[
              { value: "encode", label: "Encode" },
              { value: "decode", label: "Decode" },
            ]}
          />
          {dir === "encode" && (
            <>
              <SegmentedControl
                label="Escape"
                size="sm"
                value={scope}
                onChange={setScope}
                options={[
                  { value: "special", label: "& < > \" ' only" },
                  { value: "nonascii", label: "+ non-ASCII" },
                  { value: "all", label: "Everything" },
                ]}
              />
              <SegmentedControl
                label="Format"
                size="sm"
                value={format}
                onChange={setFormat}
                options={[
                  { value: "named", label: "Named (&eacute;)" },
                  { value: "decimal", label: "Decimal (&#233;)" },
                  { value: "hex", label: "Hex (&#xE9;)" },
                ]}
              />
            </>
          )}
          <SwapButton onClick={swap} />
        </>
      }
    />
  );
}
