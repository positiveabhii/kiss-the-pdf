"use client";

import { useCallback, useMemo, useState } from "react";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { bytes, num } from "@/features/tools/kit/format";
import { fixCode } from "./format-ai";
import { useAiTextBridge } from "./useAiTextBridge";
import { checkXml, formatXml, minifyXml, XmlError, xmlErrorText } from "./xml-core";
import type { Translate } from "@/i18n/format";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Mode = "format" | "minify" | "validate";
type Indent = "2" | "4" | "tab";

const SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom"><title>Release notes</title><updated>2026-12-01T09:00:00Z</updated>
<entry id="42" lang="en"><title>Faster PDF merge</title><link href="https://example.com/notes/42" rel="alternate"/>
<!-- summary is shown in the widget --><summary type="html"><![CDATA[Merging is <b>2x</b> faster & lighter.]]></summary></entry>
<entry id="43" lang="en"><title>Dark mode</title><link href="https://example.com/notes/43" rel="alternate"/></entry></feed>`;

/** Runs the browser's own XML parser too, which also checks namespace prefixes. */
function domParserError(input: string, t: Translate): string | null {
  if (typeof DOMParser === "undefined") return null;
  const doc = new DOMParser().parseFromString(input, "application/xml");
  const err = doc.getElementsByTagName("parsererror")[0];
  if (!err) return null;
  const text = (err.textContent ?? "").replace(/\s+/g, " ").trim();
  // Chrome: "This page contains the following errors:error on line 3 at column 9: ... Below is a rendering..."
  const m = /error on line (\d+) at column (\d+):\s*(.*?)(?:Below is a rendering|$)/i.exec(text);
  return m ? t("Line {line}, column {column}: {message}", { line: m[1], column: m[2], message: m[3].trim() }) : text.slice(0, 300);
}

/** XML formatter, minifier and validator with line/column errors. */
export default function XmlFormatter({ mode: initial = "format" }: { mode?: string }) {
  const t = useT();
  const [mode, setMode] = useState<Mode>((["format", "minify", "validate"].includes(initial) ? initial : "format") as Mode);
  const [indent, setIndent] = useState<Indent>("2");
  const [wrapAttrs, setWrapAttrs] = useState(false);
  const [keepComments, setKeepComments] = useState(false);

  const transform = useCallback(
    (input: string) => {
      if (!input.trim()) return "";
      let stats: ReturnType<typeof checkXml>;
      try {
        stats = checkXml(input);
      } catch (e) {
        throw e instanceof XmlError ? new Error(xmlErrorText(e, t)) : e;
      }
      const browser = domParserError(input, t);
      if (browser) throw new Error(browser);
      const summary = [
        t("Well-formed XML. Root <{root}>.", { root: stats.root }),
        t("Elements: {count}, attributes: {attributes}, nesting depth: {depth}.", { count: num(stats.elements), attributes: num(stats.attributes), depth: stats.maxDepth }),
      ].join(" ");
      if (mode === "minify") {
        const output = minifyXml(input, keepComments);
        const saved = new TextEncoder().encode(input).length - new TextEncoder().encode(output).length;
        return { output, note: saved > 0 ? `${summary} ${t("{size} smaller.", { size: bytes(saved) })}` : summary };
      }
      const output = formatXml(input, { indent: indent === "tab" ? "\t" : " ".repeat(Number(indent)), wrapAttributes: wrapAttrs ? 1 : 0 });
      return { output, note: mode === "validate" ? `${summary} ${t("It is not checked against a DTD or XSD schema.")}` : summary };
    },
    [mode, indent, wrapAttrs, keepComments, t]
  );

  const { containerRef, getText, getError, replaceInput, track, toolKey, initialInput } = useAiTextBridge();
  const tracked = useMemo(() => track(transform), [track, transform]);
  const source = { lang: "xml" as const, getText: getText, getError: getError, t };

  return (
    <div ref={containerRef} className="w-full">
      <TextTransformTool
        key={toolKey}
        initialInput={initialInput}
        transform={tracked}
        sample={SAMPLE}
        inputLabel="XML"
        outputLabel={mode === "minify" ? msg("Minified XML") : msg("Formatted XML")}
        inputPlaceholder={msg('Paste XML, e.g. <note><to>Ana</to></note>')}
        outputFileName={mode === "minify" ? "minified.xml" : "formatted.xml"}
        outputMime="application/xml"
        acceptFile=".xml,.svg,.rss,.atom,.xsd,.xsl,.xslt,.plist,.csproj,.config,application/xml,text/xml,text/plain"
        options={
          <>
            <SegmentedControl
              label={msg("Mode")}
              size="sm"
              value={mode}
              onChange={setMode}
              options={[
                { value: "format", label: msg("Format") },
                { value: "minify", label: msg("Minify") },
                { value: "validate", label: msg("Validate") },
              ]}
            />
            {mode !== "minify" ? (
              <>
                <SegmentedControl
                  label={msg("Indentation")}
                  size="sm"
                  value={indent}
                  onChange={setIndent}
                  options={[
                    { value: "2", label: msg("2 spaces") },
                    { value: "4", label: msg("4 spaces") },
                    { value: "tab", label: msg("Tabs") },
                  ]}
                />
                <div className="pb-1">
                  <Checkbox id="xml-wrap" label={msg("One attribute per line")} checked={wrapAttrs} onChange={setWrapAttrs} />
                </div>
              </>
            ) : (
              <div className="pb-1">
                <Checkbox id="xml-comments" label={msg("Keep comments")} checked={keepComments} onChange={setKeepComments} />
              </div>
            )}
            <AiAssist className="ml-auto self-end" title={msg("AI for XML")} actions={[fixCode(source, replaceInput)]} />
          </>
        }
      />
    </div>
  );
}
