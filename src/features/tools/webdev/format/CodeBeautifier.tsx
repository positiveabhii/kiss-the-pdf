"use client";

import { useCallback, useMemo, useState } from "react";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { Checkbox, Field, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { bytes, pct } from "@/features/tools/kit/format";
import { balanceWarning, beautify, DEFAULT_BEAUTIFY, type BeautifyIndent, type BeautifyOptions, type WebLang } from "./beautify";
import { explainCode, fixCode, reviewJs, type CodeSource } from "./format-ai";
import { useAiTextBridge } from "./useAiTextBridge";
import { minifyCss, minifyHtml, minifyJs } from "./web-min";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLES: Record<WebLang, string> = {
  html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Pricing</title><style>.card{padding:16px;border:2px solid #111}.card h2{margin:0}</style></head>
<body><!-- hero --><header class="hero"><h1>Simple pricing</h1><p>Pick a plan. <a href="/signup">Start free</a></p></header>
<main><section class="card"><h2>Free</h2><ul><li>All tools</li><li>No upload</li></ul></section><section class="card"><h2>Team</h2><ul><li>Shared presets</li></ul></section></main>
<pre>  keep   this
   spacing </pre><script>document.querySelectorAll('.card').forEach(function(c){c.addEventListener('click',function(){c.classList.toggle('open')})})</script></body></html>`,
  css: `/* Buttons */
:root{--ink:#111;--violet:#6d4aff}
.btn{display:inline-flex;align-items:center;gap:.5rem;padding:.5rem 1rem;border:2px solid var(--ink);border-radius:999px;background:var(--violet);color:#fff;transition:transform .15s ease}
.btn:hover,.btn:focus-visible{transform:translate(-1px,-1px);box-shadow:3px 3px 0 var(--ink)}
@media (max-width:600px){.btn{width:100%;justify-content:center}}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));width:calc(100% - 2rem)}`,
  js: `// Debounce helper and a tiny event bus
function debounce(fn,wait=200){let t;return function(...args){clearTimeout(t);t=setTimeout(()=>fn.apply(this,args),wait)}}
const bus={handlers:{},on(type,fn){(this.handlers[type]||=[]).push(fn);return()=>this.off(type,fn)},off(type,fn){this.handlers[type]=(this.handlers[type]||[]).filter(h=>h!==fn)},emit(type,data){for(const h of this.handlers[type]||[])h(data)}}
const search=debounce(q=>bus.emit('search',{q,at:Date.now()}),300)
if(typeof window!=='undefined'){window.addEventListener('input',e=>search(e.target.value))}else{console.log(\`ready: \${Object.keys(bus).length} methods\`)}`,
};

const NAMES: Record<WebLang, { label: string; ext: string; mime: string; accept: string; placeholder: string }> = {
  html: { label: "HTML", ext: "html", mime: "text/html", accept: ".html,.htm,.xhtml,.vue,.svelte,text/html,text/plain", placeholder: msg("Paste HTML, e.g. <div><p>Hello</p></div>") },
  css: { label: "CSS", ext: "css", mime: "text/css", accept: ".css,.scss,.less,text/css,text/plain", placeholder: msg("Paste CSS, e.g. a{color:red}") },
  js: { label: "JavaScript", ext: "js", mime: "text/javascript", accept: ".js,.mjs,.cjs,.jsx,.ts,.tsx,.json,text/javascript,text/plain", placeholder: msg("Paste JavaScript, e.g. function f(a){return a*2}") },
};

/** Beautify or minify HTML, CSS or JavaScript. `lang` picks the language; `mode` presets Format or Minify. */
export function CodeBeautifier({ lang, mode = "format" }: { lang: WebLang; mode?: string }) {
  const t = useT();
  const [minify, setMinify] = useState(mode === "minify");
  const [opts, setOpts] = useState<BeautifyOptions>(DEFAULT_BEAUTIFY);
  const [keepLicense, setKeepLicense] = useState(true);
  const [interTag, setInterTag] = useState(false);
  const [inline, setInline] = useState(true);
  const set = <K extends keyof BeautifyOptions>(k: K, v: BeautifyOptions[K]) => setOpts((o) => ({ ...o, [k]: v }));
  const meta = NAMES[lang];

  const transform = useCallback(
    async (input: string) => {
      if (!input.trim()) return "";
      const warning = balanceWarning(lang, input, t);
      if (minify) {
        const output =
          lang === "css"
            ? minifyCss(input, keepLicense)
            : lang === "js"
              ? minifyJs(input, keepLicense)
              : minifyHtml(input, { removeComments: true, removeInterTagSpace: interTag, minifyInlineCss: inline, minifyInlineJs: inline });
        const inB = new TextEncoder().encode(input).length;
        const outB = new TextEncoder().encode(output).length;
        const saved = inB - outB;
        return { output, warning, note: saved > 0 ? t("{size} ({saved} or {percent} smaller).", { size: bytes(outB), saved: bytes(saved), percent: pct(saved / inB, 1) }) : t("{size} (no smaller).", { size: bytes(outB) }) };
      }
      const output = await beautify(lang, input, opts);
      return { output, warning };
    },
    [lang, minify, opts, keepLicense, interTag, inline, t]
  );

  const { containerRef, getText, getError, replaceInput, track, toolKey, initialInput } = useAiTextBridge();
  const tracked = useMemo(() => track(transform), [track, transform]);
  const source: CodeSource = { lang, getText: getText, getError: getError, t };
  // HTML: explain + fix; CSS: explain; JavaScript: explain + likely bugs.
  const aiActions =
    lang === "html"
      ? [explainCode(source, { label: msg("Explain markup") }), fixCode(source, replaceInput)]
      : lang === "css"
        ? [explainCode(source, { label: msg("Explain stylesheet"), focus: "Explain selectors, layout and specificity issues where relevant." })]
        : [explainCode(source, { label: msg("Explain code") }), reviewJs(source)];

  return (
    <div ref={containerRef} className="w-full">
      <TextTransformTool
        key={toolKey}
        initialInput={initialInput}
        transform={tracked}
        sample={SAMPLES[lang]}
        inputLabel={meta.label}
        outputLabel={minify ? t("Minified {language}", { language: meta.label }) : t("Formatted {language}", { language: meta.label })}
        inputPlaceholder={meta.placeholder}
        outputFileName={minify ? `minified.min.${meta.ext}` : `formatted.${meta.ext}`}
        outputMime={meta.mime}
        acceptFile={meta.accept}
        belowOutput={minify ? () => <MinifyScope lang={lang} /> : undefined}
        options={
          <>
            <SegmentedControl
              label={msg("Mode")}
              size="sm"
              value={minify ? "min" : "fmt"}
              onChange={(v) => setMinify(v === "min")}
              options={[
                { value: "fmt", label: msg("Beautify") },
                { value: "min", label: msg("Minify") },
              ]}
            />
            {!minify ? (
              <>
                <SegmentedControl
                  label={msg("Indent")}
                  size="sm"
                  value={opts.indent}
                  onChange={(v: BeautifyIndent) => set("indent", v)}
                  options={[
                    { value: "2", label: msg("2 spaces") },
                    { value: "4", label: msg("4 spaces") },
                    { value: "tab", label: msg("Tabs") },
                  ]}
                />
                {lang !== "css" && (
                  <Field label={msg("Braces")} htmlFor={`${lang}-brace`}>
                    <Select
                      id={`${lang}-brace`}
                      value={opts.braceStyle}
                      onChange={(v) => set("braceStyle", v)}
                      options={[
                        { value: "collapse", label: msg("Same line") },
                        { value: "expand", label: msg("Own line") },
                        { value: "end-expand", label: msg("Own line for else") },
                      ]}
                    />
                  </Field>
                )}
                {lang === "html" && (
                  <Field label={msg("Attributes")} htmlFor="html-attrs">
                    <Select
                      id="html-attrs"
                      value={opts.wrapAttributes}
                      onChange={(v) => set("wrapAttributes", v)}
                      options={[
                        { value: "auto", label: msg("Wrap when long") },
                        { value: "force", label: msg("One per line") },
                        { value: "force-aligned", label: msg("One per line, aligned") },
                        { value: "force-expand-multiline", label: msg("Expanded") },
                      ]}
                    />
                  </Field>
                )}
                <Field label={msg("Wrap at")} htmlFor={`${lang}-wrap`}>
                  <Select
                    id={`${lang}-wrap`}
                    value={String(opts.wrap)}
                    onChange={(v) => set("wrap", Number(v))}
                    options={[
                      { value: "0", label: msg("Never") },
                      { value: "80", label: msg("80 chars") },
                      { value: "100", label: msg("100 chars") },
                      { value: "120", label: msg("120 chars") },
                    ]}
                  />
                </Field>
                <div className="pb-1">
                  <Checkbox id={`${lang}-blank`} label={msg("Keep blank lines")} checked={opts.maxBlankLines > 0} onChange={(v) => set("maxBlankLines", v ? 1 : 0)} />
                </div>
              </>
            ) : lang === "html" ? (
              <div className="flex flex-col gap-1.5 pb-1">
                <Checkbox id="html-inline" label={msg("Minify inline <style> and <script>")} checked={inline} onChange={setInline} />
                <Checkbox id="html-intertag" label={msg("Remove spaces between tags")} checked={interTag} onChange={setInterTag} />
              </div>
            ) : (
              <div className="pb-1">
                <Checkbox id={`${lang}-license`} label={msg("Keep /*! licence */ comments")} checked={keepLicense} onChange={setKeepLicense} />
              </div>
            )}
            <AiAssist className="ml-auto self-end" title={t("AI for {name}", { name: meta.label })} actions={aiActions} />
          </>
        }
      />
    </div>
  );
}

/** States plainly what the minifier does and does not do. */
function MinifyScope({ lang }: { lang: WebLang }) {
  const t = useT();
  const text =
    lang === "js"
      ? msg("This is a safe minifier: it removes comments, indentation and spaces next to punctuation, and keeps one statement per line so automatic semicolon insertion works exactly as before. It does not rename variables, remove dead code or join lines, so a bundler such as esbuild or Terser will still shrink production code further.")
      : lang === "css"
        ? msg("Comments and unnecessary whitespace are removed and the last semicolon in each block is dropped. Selectors, values, strings and url() paths are not rewritten, and rules are not merged or reordered, so the result behaves exactly like the original.")
        : msg("Comments are removed (IE conditional comments are kept) and runs of whitespace become a single space, so text still renders the same. <pre> and <textarea> are left exactly as they are. Removing spaces between tags is optional because it can join inline words such as two links next to each other.");
  return <p className="rounded-lg border-2 border-ink bg-white px-3 py-2 text-xs text-ink-soft">{t(text)}</p>;
}
