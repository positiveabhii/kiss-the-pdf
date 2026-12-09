"use client";

import { useCallback, useState } from "react";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { CopyButton } from "@/features/tools/kit/ui";
import { looksPercentEncoded, urlBreakdown, urlDecode, urlEncode, type UrlMode } from "./encoding-core";
import { asDirection, SwapButton, useSwap } from "./encoding-ui";

const SAMPLE_URL = "https://example.com/search?q=café crème&sort=price:asc#results";
const SAMPLE_VALUE = "crème brûlée & tarte tatin / 50% off?";
const SAMPLE_ENCODED = "https://example.com/search?q=caf%C3%A9%20%26%20cr%C3%A8me%20br%C3%BBl%C3%A9e&sort=price%3Aasc#results";

const MODE_HELP: Record<UrlMode, string> = {
  component: "Encodes everything except A–Z a–z 0–9 - _ . ! ~ * ' ( ). Use for one query value or path segment.",
  uri: "Keeps : / ? # [ ] @ & = + $ , ; intact. Use for a whole URL that only needs spaces and Unicode escaped.",
  form: "HTML form encoding (application/x-www-form-urlencoded): spaces become +, like URLSearchParams.",
};

/** Percent-encode / decode with encodeURIComponent, encodeURI and form modes. */
export default function UrlEncoder({ mode = "encode" }: { mode?: string }) {
  const { dir, setDir, seed, record, swap } = useSwap(asDirection(mode));
  const [kind, setKind] = useState<UrlMode>("component");
  const [repeat, setRepeat] = useState(true);
  // The breakdown reads the encoded form (decoding %26 first would split values wrongly).
  const [encodedUrl, setEncodedUrl] = useState("");

  const transform = useCallback(
    (input: string) => {
      if (dir === "encode") {
        const out = urlEncode(input, kind);
        setEncodedUrl(out);
        const wholeUrl = /^[a-z][a-z0-9+.-]*:\/\/\S+$/i.test(input.trim());
        return {
          output: record(out),
          note: MODE_HELP[kind],
          warning:
            wholeUrl && kind !== "uri"
              ? "This looks like a whole URL. Component and Form modes also escape :// and /, so the result won't work as a link. Choose Full URL to keep it clickable, or encode only the query values."
              : undefined,
        };
      }
      setEncodedUrl(input);
      let out = urlDecode(input, kind);
      let rounds = 1;
      while (repeat && rounds < 5 && looksPercentEncoded(out)) {
        try {
          const next = urlDecode(out, kind);
          if (next === out) break;
          out = next;
          rounds++;
        } catch {
          break;
        }
      }
      return {
        output: record(out),
        note: rounds > 1 ? `The input was encoded ${rounds} times; decoded all ${rounds} layers.` : undefined,
        warning: !repeat && looksPercentEncoded(out) ? "The result still contains %XX escapes, so the text was probably encoded twice. Turn on Decode repeatedly or click Swap." : undefined,
      };
    },
    [dir, kind, repeat, record]
  );

  return (
    <TextTransformTool
      key={seed.key}
      initialInput={seed.input}
      transform={transform}
      sample={dir === "decode" ? SAMPLE_ENCODED : kind === "uri" ? SAMPLE_URL : SAMPLE_VALUE}
      inputLabel={dir === "encode" ? "Text or URL" : "Encoded URL or text"}
      outputLabel={dir === "encode" ? "Encoded" : "Decoded"}
      inputPlaceholder={dir === "encode" ? "Type or paste text or a URL…" : "Paste text with %20-style escapes…"}
      outputFileName={dir === "encode" ? "encoded.txt" : "decoded.txt"}
      acceptFile=".txt,text/plain"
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
          <SegmentedControl
            label="Mode"
            size="sm"
            value={kind}
            onChange={setKind}
            options={[
              { value: "component", label: "Component" },
              { value: "uri", label: "Full URL" },
              { value: "form", label: "Form (+ for space)" },
            ]}
          />
          {dir === "decode" && (
            <div className="pb-2">
              <Checkbox id="url-repeat" label="Decode repeatedly" checked={repeat} onChange={setRepeat} />
            </div>
          )}
          <SwapButton onClick={swap} />
        </>
      }
      belowOutput={() => <UrlParts url={encodedUrl} />}
    />
  );
}

function UrlParts({ url }: { url: string }) {
  const b = urlBreakdown(url);
  if (!b) return null;
  return (
    <details className="rounded-xl border-2 border-ink bg-white shadow-chunky-sm">
      <summary className="cursor-pointer px-3 py-2 font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">
        URL breakdown · {b.params.length} query {b.params.length === 1 ? "parameter" : "parameters"}
      </summary>
      <div className="kp-scroll max-h-[40vh] overflow-auto border-t-2 border-ink">
        <table className="w-full border-collapse text-left text-[12.5px]">
          <tbody>
            {b.parts.map((p) => (
              <tr key={p.part} className="border-b border-ink/10">
                <th scope="row" className="w-32 whitespace-nowrap px-3 py-1.5 font-mono text-[11px] font-bold uppercase text-ink-muted">{p.part}</th>
                <td className="break-all px-3 py-1.5 font-mono text-ink">{p.value}</td>
              </tr>
            ))}
            {b.params.map(([k, v], i) => (
              <tr key={`${k}-${i}`} className="group border-b border-ink/10 bg-cream/60">
                <th scope="row" className="w-32 break-all px-3 py-1.5 text-left font-mono text-[12px] font-bold text-violet">{k}</th>
                <td className="break-all px-3 py-1.5 font-mono text-ink">
                  <span className="flex items-start gap-2">
                    <span className="min-w-0 flex-1">{v || <span className="text-ink-muted">(empty)</span>}</span>
                    <CopyButton text={v} size="icon" label={`Copy ${k}`} className="opacity-60 group-hover:opacity-100" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
