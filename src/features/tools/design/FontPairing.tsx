"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpDown, HardDrive, Shuffle } from "lucide-react";
import { Field, Notice, RangeInput, Select, TextInput } from "@/features/tools/core/ui";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel } from "@/features/tools/kit/ui";
import { SmallButton, SplitTool } from "./design-ui";
import { CodeTabs } from "./type-ui";
import { SYSTEM_STACKS } from "./type-core";

type Option = { id: string; label: string; stack: string; source: "stack" | "local" | "upload" };

/** Curated pairs built from the system stacks: contrast in structure, harmony in proportion. */
const PAIRS: { heading: string; body: string; label: string }[] = [
  { heading: "didone", body: "humanist", label: "Editorial" },
  { heading: "slab", body: "neo-grotesque", label: "Sturdy" },
  { heading: "geometric", body: "transitional", label: "Modern classic" },
  { heading: "old-style", body: "system-ui", label: "Bookish" },
  { heading: "industrial", body: "classical-humanist", label: "Technical" },
  { heading: "rounded", body: "humanist", label: "Friendly" },
  { heading: "antique", body: "geometric", label: "Vintage" },
  { heading: "monospace-code", body: "neo-grotesque", label: "Developer" },
];

type LocalFont = { family: string };
type QueryLocalFonts = () => Promise<LocalFont[]>;

let uploadCounter = 0;

const quote = (family: string) => (/^[a-z-]+$/i.test(family) ? family : `"${family.replace(/"/g, '\\"')}"`);

/** Preview heading/body font pairs using only fonts on this device or uploaded files. */
export default function FontPairing() {
  const [heading, setHeading] = useState("didone");
  const [body, setBody] = useState("humanist");
  const [headingWeight, setHeadingWeight] = useState(700);
  const [bodySize, setBodySize] = useState(17);
  const [scale, setScale] = useState(2.4);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [title, setTitle] = useState("Small details make the difference");
  const [local, setLocal] = useState<Option[]>([]);
  const [uploads, setUploads] = useState<Option[]>([]);
  const [localState, setLocalState] = useState<"idle" | "loading" | "denied" | "unsupported" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const faces = useRef<FontFace[]>([]);

  useEffect(() => () => faces.current.forEach((f) => document.fonts.delete(f)), []);

  const options: Option[] = useMemo(
    () => [...uploads, ...SYSTEM_STACKS.map((s) => ({ id: s.id, label: s.label, stack: s.stack, source: "stack" as const })), ...local],
    [uploads, local]
  );
  const find = (id: string) => options.find((o) => o.id === id) ?? options.find((o) => o.source === "stack")!;
  const h = find(heading);
  const b = find(body);
  const selectOptions = options.map((o) => ({ value: o.id, label: o.source === "upload" ? `Uploaded: ${o.label}` : o.source === "local" ? `Installed: ${o.label}` : o.label }));

  const loadLocal = async () => {
    const q = (window as unknown as { queryLocalFonts?: QueryLocalFonts }).queryLocalFonts;
    if (!q) {
      setLocalState("unsupported");
      return;
    }
    setLocalState("loading");
    try {
      const fonts = await q();
      const families = [...new Set(fonts.map((f) => f.family))].sort((x, y) => x.localeCompare(y));
      setLocal(families.map((f) => ({ id: `local:${f}`, label: f, stack: `${quote(f)}, system-ui, sans-serif`, source: "local" })));
      setLocalState("done");
    } catch {
      setLocalState("denied");
    }
  };

  const onFiles = async (files: File[]) => {
    setError(null);
    const added: Option[] = [];
    for (const file of files) {
      try {
        const family = `kp-pair-${++uploadCounter}`;
        const face = new FontFace(family, await file.arrayBuffer());
        await face.load();
        document.fonts.add(face);
        faces.current.push(face);
        added.push({ id: family, label: file.name.replace(/\.[^.]+$/, ""), stack: `"${family}", system-ui, sans-serif`, source: "upload" });
      } catch {
        setError(`${file.name} couldn't be loaded as a font. Use a TTF, OTF, WOFF or WOFF2 file.`);
      }
    }
    if (added.length) {
      setUploads((u) => [...u, ...added]);
      setHeading(added[0].id);
      if (added[1]) setBody(added[1].id);
    }
  };

  const shuffle = () => {
    const pool = options.filter((o) => o.source !== "local" || options.length < 40);
    const pick = () => pool[Math.floor(Math.random() * pool.length)].id;
    const nh = pick();
    let nb = pick();
    for (let i = 0; i < 5 && nb === nh; i++) nb = pick();
    setHeading(nh);
    setBody(nb);
  };

  const cssName = (o: Option) => (o.source === "upload" ? `"${o.label}", system-ui, sans-serif` : o.stack);
  const css = `:root {\n  --font-heading: ${cssName(h)};\n  --font-body: ${cssName(b)};\n}\n\nh1, h2, h3 {\n  font-family: var(--font-heading);\n  font-weight: ${headingWeight};\n  line-height: 1.15;\n}\n\nbody {\n  font-family: var(--font-body);\n  font-size: ${bodySize}px;\n  line-height: 1.6;\n}`;
  const tw = `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      fontFamily: {\n        heading: [${cssName(h).split(/,\s*/).map((f) => `'${f.replace(/"/g, "\\\"")}'`).join(", ")}],\n        body: [${cssName(b).split(/,\s*/).map((f) => `'${f.replace(/"/g, "\\\"")}'`).join(", ")}],\n      },\n    },\n  },\n};`;
  const dark = theme === "dark";

  return (
    <SplitTool
      wide
      controls={
        <>
          <div className="space-y-2">
            <span className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Curated pairs</span>
            <div className="flex flex-wrap gap-1.5">
              {PAIRS.map((p) => (
                <SmallButton key={p.label} active={heading === p.heading && body === p.body} onClick={() => { setHeading(p.heading); setBody(p.body); }}>
                  {p.label}
                </SmallButton>
              ))}
            </div>
          </div>
          <Field label="Heading font" htmlFor="fp-h">
            <Select id="fp-h" value={h.id} onChange={setHeading} options={selectOptions} />
          </Field>
          <Field label="Body font" htmlFor="fp-b">
            <Select id="fp-b" value={b.id} onChange={setBody} options={selectOptions} />
          </Field>
          <div className="flex flex-wrap gap-2">
            <SmallButton onClick={() => { setHeading(b.id); setBody(h.id); }}>
              <ArrowUpDown size={13} /> Swap
            </SmallButton>
            <SmallButton onClick={shuffle}>
              <Shuffle size={13} /> Random pair
            </SmallButton>
            <SmallButton onClick={() => void loadLocal()} disabled={localState === "loading" || localState === "done"}>
              <HardDrive size={13} /> {localState === "done" ? `${local.length} installed fonts added` : "Use installed fonts"}
            </SmallButton>
          </div>
          {localState === "unsupported" && <Notice>This browser doesn&apos;t let pages list installed fonts (only Chrome and Edge on desktop do). Use the font stacks above, or upload font files below.</Notice>}
          {localState === "denied" && <Notice tone="warning">Permission to read installed fonts was declined. Allow &quot;Fonts&quot; in the site settings to try again, or upload font files.</Notice>}
          <FileDropZone compact multiple accept=".ttf,.otf,.woff,.woff2,font/*" onFiles={(f) => void onFiles(f)} onRejected={() => setError("Only TTF, OTF, WOFF and WOFF2 files can be used.")} title="Upload your own fonts" />
          {error && <Notice tone="error">{error}</Notice>}
          <Field label="Heading weight" htmlFor="fp-w">
            <RangeInput id="fp-w" min={100} max={900} step={100} value={headingWeight} onChange={setHeadingWeight} />
          </Field>
          <Field label="Body size" htmlFor="fp-size">
            <RangeInput id="fp-size" min={12} max={24} value={bodySize} onChange={setBodySize} format={(v) => `${v}px`} />
          </Field>
          <Field label="Heading scale" htmlFor="fp-scale" hint="Heading size as a multiple of the body size">
            <RangeInput id="fp-scale" min={1.4} max={4} step={0.1} value={scale} onChange={setScale} format={(v) => `${v}×`} />
          </Field>
          <Field label="Headline" htmlFor="fp-title">
            <TextInput id="fp-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
        </>
      }
    >
      <Panel
        title={`${h.label} + ${b.label}`}
        bodyClassName="p-0"
        actions={
          <SegmentedControl
            size="sm"
            value={theme}
            onChange={setTheme}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
          />
        }
      >
        <article className={`kp-scroll max-h-[48dvh] overflow-auto p-5 sm:p-7 ${dark ? "bg-ink text-white" : "bg-white text-ink"}`} style={{ fontFamily: b.stack, fontSize: bodySize, lineHeight: 1.6 }}>
          <p className={`mb-2 text-[0.75em] font-semibold uppercase tracking-[0.14em] ${dark ? "text-white/60" : "text-ink-muted"}`}>Field notes · 6 min read</p>
          <h3 className="break-words" style={{ fontFamily: h.stack, fontWeight: headingWeight, fontSize: `${scale}em`, lineHeight: 1.12 }}>
            {title || "Headline"}
          </h3>
          <p className="mt-3 max-w-prose">
            A good pairing gives each font one job. The heading sets the tone and earns attention; the body stays out of the way so long passages read comfortably. Contrast in structure, such as a serif with a sans, usually works better than two fonts that are nearly the same.
          </p>
          <h4 className="mt-5" style={{ fontFamily: h.stack, fontWeight: headingWeight, fontSize: `${Math.max(1.2, scale * 0.55)}em`, lineHeight: 1.2 }}>
            Check it at real sizes
          </h4>
          <p className="mt-2 max-w-prose">
            Look at numbers like 1,234.56 and 07:45, quotes, and italics: <em>the details people actually read</em>. Then try <strong>bold body text</strong> and a short list.
          </p>
          <ul className="mt-2 list-disc pl-5">
            <li>Headings in the first font</li>
            <li>Running text in the second</li>
          </ul>
        </article>
      </Panel>
      <CodeTabs
        maxHeight="22dvh"
        outputs={[
          { label: "CSS", code: css, fileName: "fonts.css", mime: "text/css" },
          { label: "Tailwind", code: tw, fileName: "tailwind.config.js", mime: "text/javascript" },
        ]}
      />
      {(h.source === "upload" || b.source === "upload") && <Notice>Uploaded fonts preview here only. To use them on a site, add an @font-face rule that points to the font file on your own server.</Notice>}
    </SplitTool>
  );
}
