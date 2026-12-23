"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { DEFAULT_HTML_TO_MD, htmlToMarkdown, type HtmlToMdOptions } from "./html-to-md";
import { InputPanel, OptionsBar, OutputPanel, StatusLine, useUndoableText } from "./shell";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `<article>
  <h1>Release notes</h1>
  <p>Version <strong>2.4</strong> is out. Read the <a href="https://example.com/blog" title="Blog">full post</a>.</p>
  <h2>What's new</h2>
  <ul>
    <li>Faster exports</li>
    <li>Dark mode
      <ul><li>Follows your system setting</li></ul>
    </li>
  </ul>
  <table>
    <tr><th>Plan</th><th align="right">Price</th></tr>
    <tr><td>Free</td><td align="right">$0</td></tr>
  </table>
  <pre><code class="language-bash">npm install example@2.4</code></pre>
  <blockquote><p>Thanks to everyone who reported bugs.</p></blockquote>
  <script>trackVisit()</script>
</article>`;

/** Convert HTML (a page, an email, a CMS export) to clean GitHub-flavoured Markdown. */
export default function HtmlToMarkdown() {
  const t = useT();
  const input = useUndoableText();
  const [o, setO] = useState<HtmlToMdOptions>(DEFAULT_HTML_TO_MD);
  const set = <K extends keyof HtmlToMdOptions>(k: K, v: HtmlToMdOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const deferred = useDeferredValue(input.text);
  const output = useMemo(() => (deferred.trim() ? htmlToMarkdown(deferred, o) : ""), [deferred, o]);

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar>
        <SegmentedControl
          label={msg("Bullets")}
          size="sm"
          value={o.bullet}
          onChange={(v) => set("bullet", v)}
          options={[
            { value: "-", label: msg("- dash") },
            { value: "*", label: msg("* star") },
          ]}
        />
        <SegmentedControl
          label={msg("Headings")}
          size="sm"
          value={o.headings}
          onChange={(v) => set("headings", v)}
          options={[
            { value: "atx", label: msg("# Hash") },
            { value: "setext", label: msg("Underlined") },
          ]}
        />
        <div className="flex flex-wrap gap-x-4 gap-y-2 pb-2">
          <Checkbox id="hm-links" label={msg("Keep links")} checked={o.links} onChange={(v) => set("links", v)} />
          <Checkbox id="hm-images" label={msg("Keep images")} checked={o.images} onChange={(v) => set("images", v)} />
          <Checkbox id="hm-tables" label={msg("Pipe tables")} checked={o.tables} onChange={(v) => set("tables", v)} />
        </div>
      </OptionsBar>
      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel title="HTML" value={input.text} onChange={input.set} sample={SAMPLE} canUndo={input.canUndo} onUndo={input.undo} mono placeholder={msg("Paste HTML, or open an .html file…")} accept=".html,.htm,.xhtml,.txt,text/html" id="hm-input" />
        <OutputPanel title="Markdown" value={output} fileName="converted.md" mime="text/markdown;charset=utf-8" mono />
      </div>
      <StatusLine>{t("Scripts, styles, forms and iframes are removed · nothing is loaded from the HTML")}</StatusLine>
    </div>
  );
}
