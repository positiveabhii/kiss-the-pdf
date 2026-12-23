"use client";

import { useDeferredValue, useEffect, useRef, useState } from "react";
import { ClipboardCopy } from "lucide-react";
import { Checkbox, Field, RangeInput, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel } from "@/features/tools/kit/ui";
import { GroupLabel, SmallButton, SplitTool } from "./design-ui";
import { assertCanvasSize, canvasToBlob, makeCanvas } from "./canvas";
import { CODE_THEMES, LANGS, detectLang, expandTabs, tokenizeLines, type CodeTheme, type Lang } from "./code-tokenize";
import { ErrorText, ExportButton } from "./icon-ui";
import { CODE_FRAMES, CODE_TEMPLATES, type CodeTemplate } from "./templates/code";
import { LazyCanvas, TemplatePicker } from "./templates/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `// Debounce: wait until calls stop for \`ms\` milliseconds
export function debounce(fn, ms = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

const onResize = debounce(() => console.log("resized"), 200);
window.addEventListener("resize", onResize);`;

const FRAMES = CODE_FRAMES;

const THUMB_CODE = 'function greet(name) {\n  // say hello\n  return "Hi, " + name;\n}';

const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";

type Opts = {
  code: string;
  lang: Lang;
  theme: CodeTheme;
  frame: (typeof FRAMES)[number];
  padding: number;
  chrome: "mac" | "windows" | "none";
  title: string;
  lineNumbers: boolean;
  fontSize: number;
  tabSize: number;
  shadow: boolean;
};

/** Draws the code card. Returns the canvas at `scale` × its logical size. */
function drawCode(o: Opts, scale: number): HTMLCanvasElement {
  const lines = tokenizeLines(expandTabs(o.code.replace(/\r\n?/g, "\n").replace(/\s+$/, ""), o.tabSize), o.lang);
  const fs = o.fontSize;
  const lh = Math.round(fs * 1.6);
  const font = `${fs}px ${MONO}`;
  const probe = makeCanvas(1, 1).ctx;
  probe.font = font;
  const width = (s: string) => probe.measureText(s).width;
  const contentW = Math.max(...lines.map((l) => l.reduce((n, t) => n + width(t.text), 0)), width("x".repeat(20)));
  const gutter = o.lineNumbers ? width(String(lines.length)) + fs * 1.6 : 0;
  const inner = Math.round(fs * 1.5);
  const chromeH = o.chrome === "none" ? 0 : Math.round(fs * 2.8);
  const winW = Math.ceil(gutter + contentW + inner * 2);
  const winH = Math.ceil(chromeH + lines.length * lh + inner * 2 - (chromeH ? inner * 0.4 : 0));
  const pad = o.frame.stops ? o.padding : Math.min(o.padding, o.shadow ? 40 : 0);
  const W = winW + pad * 2;
  const H = winH + pad * 2;
  assertCanvasSize(W * scale, H * scale);
  const { canvas, ctx } = makeCanvas(W * scale, H * scale);
  ctx.scale(scale, scale);

  if (o.frame.stops) {
    if (o.frame.stops.length > 1) {
      const g = ctx.createLinearGradient(0, 0, W, H);
      o.frame.stops.forEach((c, i) => g.addColorStop(i / (o.frame.stops!.length - 1), c));
      ctx.fillStyle = g;
    } else ctx.fillStyle = o.frame.stops[0];
    ctx.fillRect(0, 0, W, H);
  }

  const radius = pad > 0 ? 12 : 0;
  ctx.save();
  if (o.shadow && pad > 0) {
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
  }
  ctx.fillStyle = o.theme.bg;
  ctx.beginPath();
  ctx.roundRect(pad, pad, winW, winH, radius);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(pad, pad, winW, winH, radius);
  ctx.clip();
  if (chromeH) {
    ctx.fillStyle = o.theme.chrome;
    ctx.fillRect(pad, pad, winW, chromeH);
    const cy = pad + chromeH / 2;
    ctx.font = `600 ${Math.round(fs * 0.9)}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
    ctx.fillStyle = o.theme.lineNo;
    ctx.textBaseline = "middle";
    if (o.chrome === "mac") {
      ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(pad + inner + i * fs * 1.4, cy, fs * 0.45, 0, Math.PI * 2);
        ctx.fill();
      });
      if (o.title.trim()) {
        ctx.fillStyle = o.theme.lineNo;
        ctx.textAlign = "center";
        ctx.fillText(o.title, pad + winW / 2, cy);
      }
    } else {
      if (o.title.trim()) {
        ctx.textAlign = "left";
        ctx.fillText(o.title, pad + inner, cy);
      }
      ctx.strokeStyle = o.theme.lineNo;
      ctx.lineWidth = 1.4;
      const s = fs * 0.32;
      const x0 = pad + winW - inner - s;
      ctx.beginPath();
      // close (×), maximise (□), minimise (–)
      ctx.moveTo(x0 - s, cy - s);
      ctx.lineTo(x0 + s, cy + s);
      ctx.moveTo(x0 + s, cy - s);
      ctx.lineTo(x0 - s, cy + s);
      ctx.rect(x0 - fs * 2 - s, cy - s, s * 2, s * 2);
      ctx.moveTo(x0 - fs * 4 - s, cy);
      ctx.lineTo(x0 - fs * 4 + s, cy);
      ctx.stroke();
    }
  }

  ctx.font = font;
  ctx.textBaseline = "middle";
  const top = pad + chromeH + (chromeH ? inner * 0.6 : inner);
  lines.forEach((line, i) => {
    const y = top + i * lh + lh / 2;
    if (o.lineNumbers) {
      ctx.fillStyle = o.theme.lineNo;
      ctx.textAlign = "right";
      ctx.fillText(String(i + 1), pad + inner + gutter - fs * 1.2, y);
    }
    ctx.textAlign = "left";
    let x = pad + inner + gutter;
    for (const t of line) {
      ctx.fillStyle = o.theme.colors[t.type] ?? o.theme.fg;
      ctx.fillText(t.text, x, y);
      x += width(t.text);
    }
  });
  ctx.restore();
  return canvas;
}

/** Turns code into a polished, syntax-highlighted PNG. */
export default function CodeToImage() {
  const t = useT();
  const [code, setCode] = useState(SAMPLE);
  const [lang, setLang] = useState<Lang | "auto">("auto");
  const [themeName, setThemeName] = useState(CODE_THEMES[0].name);
  const [frameName, setFrameName] = useState(FRAMES[0].name);
  const [padding, setPadding] = useState(48);
  const [chrome, setChrome] = useState<Opts["chrome"]>("mac");
  const [title, setTitle] = useState("debounce.js");
  const [lineNumbers, setLineNumbers] = useState(true);
  const [fontSize, setFontSize] = useState(15);
  const [tabSize, setTabSize] = useState("2");
  const [shadow, setShadow] = useState(true);
  const [scale, setScale] = useState("2");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [templateId, setTemplateId] = useState<string | undefined>();
  /** Changes the look only; your code and title stay. */
  const applyTemplate = (t: CodeTemplate) => {
    setTemplateId(t.id);
    setThemeName(t.theme);
    setFrameName(t.frame);
    setPadding(t.padding);
    setChrome(t.chrome);
    setLineNumbers(t.lineNumbers);
    setFontSize(t.fontSize);
    setShadow(t.shadow);
  };
  const ref = useRef<HTMLCanvasElement>(null);
  const deferred = useDeferredValue(code);

  const effectiveLang = lang === "auto" ? detectLang(deferred) : lang;
  const opts: Opts = {
    code: deferred,
    lang: effectiveLang,
    theme: CODE_THEMES.find((t) => t.name === themeName) ?? CODE_THEMES[0],
    frame: FRAMES.find((f) => f.name === frameName) ?? FRAMES[0],
    padding,
    chrome,
    title,
    lineNumbers,
    fontSize,
    tabSize: Number(tabSize),
    shadow,
  };
  const key = JSON.stringify({ ...opts, theme: opts.theme.name, frame: opts.frame.name });

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    try {
      const out = drawCode(opts, 2);
      c.width = out.width;
      c.height = out.height;
      c.style.width = `${out.width / 2}px`;
      c.getContext("2d")?.drawImage(out, 0, 0);
    } catch {
      /* size errors are reported on export */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` captures every option
  }, [key]);

  const fileName = `${(title.trim() || "code").replace(/[^\w.-]+/g, "-").replace(/\.[a-z0-9]+$/i, "")}.png`;
  const canCopy = typeof window !== "undefined" && "ClipboardItem" in window && !!navigator.clipboard?.write;

  return (
    <SplitTool
      wide
      controls={
        <>
          <TemplatePicker
            title={msg("Code card templates")}
            columns="grid-cols-2"
            templates={CODE_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            previewClassName="aspect-[16/10]"
            renderPreview={(t) => (
              <div className="kp-checker h-full w-full">
                <LazyCanvas
                  width={176}
                  height={110}
                  drawKey={t.id}
                  draw={(ctx, w, h) => {
                    const out = drawCode(
                      {
                        code: THUMB_CODE,
                        lang: "javascript",
                        theme: CODE_THEMES.find((x) => x.name === t.theme) ?? CODE_THEMES[0],
                        frame: FRAMES.find((f) => f.name === t.frame) ?? FRAMES[0],
                        padding: t.padding,
                        chrome: t.chrome,
                        title: "greet.js",
                        lineNumbers: t.lineNumbers,
                        fontSize: 15,
                        tabSize: 2,
                        shadow: t.shadow,
                      },
                      1
                    );
                    const k = Math.min(w / out.width, h / out.height);
                    ctx.drawImage(out, (w - out.width * k) / 2, (h - out.height * k) / 2, out.width * k, out.height * k);
                  }}
                />
              </div>
            )}
          />
          <Field label={msg("Code")} htmlFor="cti-code">
            <TextArea id="cti-code" rows={8} spellCheck={false} value={code} onChange={(e) => setCode(e.target.value)} className="kp-scroll min-h-[150px] font-mono text-[12px] leading-snug" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={msg("Language")} htmlFor="cti-lang" hint={lang === "auto" ? t("Detected: {language}", { language: LANGS.find((l) => l.value === effectiveLang)?.label ?? "" }) : undefined}>
              <Select id="cti-lang" value={lang} onChange={setLang} options={[{ value: "auto", label: msg("Auto-detect") }, ...LANGS]} />
            </Field>
            <Field label={msg("Theme")} htmlFor="cti-theme">
              <Select id="cti-theme" value={themeName} onChange={setThemeName} options={CODE_THEMES.map((t) => ({ value: t.name, label: t.name }))} />
            </Field>
          </div>
          <div className="space-y-1.5">
            <GroupLabel>{t("Background")}</GroupLabel>
            <div className="flex flex-wrap gap-1.5">
              {FRAMES.map((f) => (
                <SmallButton key={f.name} active={frameName === f.name} onClick={() => setFrameName(f.name)}>
                  <span className="kp-checker h-3 w-3 rounded-sm border border-ink" style={{ background: f.stops ? f.css : undefined }} aria-hidden="true" />
                  {f.name}
                </SmallButton>
              ))}
            </div>
          </div>
          <Field label={msg("Padding")} htmlFor="cti-pad">
            <RangeInput id="cti-pad" min={0} max={128} step={4} value={padding} onChange={setPadding} format={(v) => `${v}px`} />
          </Field>
          <SegmentedControl
            label={msg("Window")}
            size="sm"
            value={chrome}
            onChange={setChrome}
            options={[
              { value: "mac", label: "macOS" },
              { value: "windows", label: "Windows" },
              { value: "none", label: msg("None") },
            ]}
          />
          {chrome !== "none" && (
            <Field label={msg("Title")} htmlFor="cti-title">
              <TextInput id="cti-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label={msg("Font size")} htmlFor="cti-fs">
              <RangeInput id="cti-fs" min={11} max={24} value={fontSize} onChange={setFontSize} format={(v) => `${v}px`} />
            </Field>
            <Field label={msg("Tab width")} htmlFor="cti-tab">
              <Select
                id="cti-tab"
                value={tabSize}
                onChange={setTabSize}
                options={[
                  { value: "2", label: msg("2 spaces") },
                  { value: "4", label: msg("4 spaces") },
                ]}
              />
            </Field>
          </div>
          <div className="flex flex-wrap gap-4">
            <Checkbox id="cti-ln" label={msg("Line numbers")} checked={lineNumbers} onChange={setLineNumbers} />
            <Checkbox id="cti-shadow" label={msg("Shadow")} checked={shadow} onChange={setShadow} />
          </div>
        </>
      }
    >
      <Panel title={msg("Preview")} bodyClassName="p-0">
        <div className="kp-checker kp-scroll flex h-[clamp(240px,52dvh,560px)] items-start justify-center overflow-auto p-4">
          {code.trim() ? (
            <canvas ref={ref} role="img" aria-label={t("Code image preview")} className="max-w-full" style={{ height: "auto" }} />
          ) : (
            <p className="self-center rounded-lg bg-white px-3 py-2 text-sm text-ink-muted">{t("Paste some code to make an image.")}</p>
          )}
        </div>
      </Panel>
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton primary label={msg("Download PNG")} fileName={fileName} disabled={!code.trim()} onError={setError} make={() => canvasToBlob(drawCode({ ...opts, code }, Number(scale)))} />
        <Select
          id="cti-scale"
          value={scale}
          onChange={setScale}
          options={[
            { value: "1", label: msg("1× size") },
            { value: "2", label: msg("2× (sharp)") },
            { value: "3", label: msg("3× (print)") },
          ]}
        />
        {canCopy && (
          <SmallButton
            disabled={!code.trim()}
            onClick={async () => {
              try {
                const blob = await canvasToBlob(drawCode({ ...opts, code }, Number(scale)));
                await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
                setCopied(msg("Image copied"));
                setError("");
                setTimeout(() => setCopied(""), 1500);
              } catch {
                setError(msg("Your browser blocked copying images. Download the PNG instead."));
              }
            }}
          >
            <ClipboardCopy size={13} /> {copied ? t(copied) : t("Copy image")}
          </SmallButton>
        )}
      </div>
      <ErrorText>{error}</ErrorText>
    </SplitTool>
  );
}
