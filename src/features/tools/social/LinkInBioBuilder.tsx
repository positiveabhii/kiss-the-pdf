"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Checkbox, Field, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { bytes } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { AiAssist } from "../ai-kit/AiAssist";
import { ColorField, GroupLabel, SmallButton, SplitTool } from "../design/design-ui";
import { loadImage, makeCanvas } from "../design/canvas";
import { FONT_STACKS, stackFor } from "../design/icon-render";
import { bioLength, buildLinkPage, normalizeUrl, type LinkItem, type PageTheme } from "./bio-core";
import { coverCrop } from "./image-core";
import { bioAction, linkLabelsAction } from "./profiles-ai";

const BIO_LIMIT = 160;
const AVATAR_SIZE = 256;

const THEMES: { name: string; theme: Omit<PageTheme, "shape" | "outline" | "font"> }[] = [
  { name: "Paper", theme: { bg: "#fffaf0", text: "#1a1625", button: "#5b3df5", buttonText: "#ffffff" } },
  { name: "Night", theme: { bg: "#0f172a", text: "#f8fafc", button: "#38bdf8", buttonText: "#0f172a" } },
  { name: "Mint", theme: { bg: "#e7f9ef", text: "#10231a", button: "#10231a", buttonText: "#ffffff" } },
  { name: "Coral", theme: { bg: "#ff8a6b", text: "#1a1625", button: "#ffffff", buttonText: "#1a1625" } },
  { name: "Mono", theme: { bg: "#ffffff", text: "#111111", button: "#111111", buttonText: "#ffffff" } },
];

let nextId = 0;
const newId = () => `l${Date.now().toString(36)}${(nextId++).toString(36)}`;

const START: LinkItem[] = [
  { id: "a", label: "Latest video", url: "https://youtube.com/@yourchannel" },
  { id: "b", label: "Shop my presets", url: "example.com/shop" },
  { id: "c", label: "Email me", url: "hello@example.com" },
];

/** Downscale and centre-crop the avatar to a small square data URL so the page stays light. */
async function avatarDataUrl(file: File): Promise<string> {
  const img = await loadImage(file);
  const { canvas, ctx } = makeCanvas(AVATAR_SIZE, AVATAR_SIZE);
  const r = coverCrop(img.naturalWidth, img.naturalHeight, AVATAR_SIZE, AVATAR_SIZE);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
  return file.type === "image/png" ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.86);
}

/** Builds a one-file link-in-bio page with a live preview; nothing is hosted or uploaded. */
export default function LinkInBioBuilder() {
  const [name, setName] = useState("Priya Sharma");
  const [bio, setBio] = useState("Food photographer in Mumbai.\nNew recipe every Friday.");
  const [description, setDescription] = useState("");
  const [avatar, setAvatar] = useState("");
  const [links, setLinks] = useState<LinkItem[]>(START);
  const [colors, setColors] = useState(THEMES[0].theme);
  const [shape, setShape] = useState<PageTheme["shape"]>("pill");
  const [outline, setOutline] = useState(false);
  const [font, setFont] = useState("sans");
  const [error, setError] = useState("");

  const theme: PageTheme = { ...colors, shape, outline, font: stackFor(font) };
  const html = useMemo(() => buildLinkPage({ name, bio, avatar, links, theme, description }), [name, bio, avatar, links, description, colors, shape, outline, font]); // eslint-disable-line react-hooks/exhaustive-deps
  const bad = links.filter((l) => l.url.trim() && !normalizeUrl(l.url)).length;
  const fileSize = new Blob([html]).size;

  const update = (id: string, patch: Partial<LinkItem>) => setLinks((p) => p.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const move = (i: number, d: -1 | 1) =>
    setLinks((p) => {
      const j = i + d;
      if (j < 0 || j >= p.length) return p;
      const n = [...p];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const bioFields = { role: name, topics: "", audience: "", location: "", proof: "", cta: "" };

  return (
    <SplitTool
      wide
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <AiAssist
              title="AI for your link page"
              actions={[
                bioAction({ fields: bioFields, current: bio, target: { label: "Link-in-bio page intro", limit: BIO_LIMIT }, apply: setBio }),
                linkLabelsAction({ links, apply: (labels) => setLinks((p) => p.map((l, i) => ({ ...l, label: labels[i] ?? l.label }))) }),
              ]}
            />
            <span className="min-w-0 flex-1 text-[11px] leading-snug text-ink-muted">Write the intro or sharpen your button labels.</span>
          </div>

          <div className="space-y-3">
            <GroupLabel>Profile</GroupLabel>
            <div className="flex items-center gap-3">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element -- a local data URL preview
                <img src={avatar} alt="Your profile photo" className="h-14 w-14 shrink-0 rounded-full border-2 border-ink object-cover" />
              ) : (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-ink/40 text-[10px] text-ink-muted">No photo</span>
              )}
              <div className="min-w-0 flex-1">
                <FileDropZone
                  compact
                  accept="image/png,image/jpeg,image/webp"
                  title={avatar ? "Replace photo" : "Choose a profile photo"}
                  onFiles={async (f) => {
                    try {
                      setAvatar(await avatarDataUrl(f[0]));
                      setError("");
                    } catch (e) {
                      setError(e instanceof Error ? e.message : "This photo couldn't be read.");
                    }
                  }}
                  onRejected={() => setError("Use a PNG, JPG or WebP photo.")}
                />
              </div>
              {avatar && (
                <button type="button" aria-label="Remove photo" onClick={() => setAvatar("")} className="rounded-md p-1.5 hover:bg-coral-soft">
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>
            {error && (
              <p role="alert" className="rounded-lg border-2 border-ink bg-coral-soft px-3 py-2 text-xs font-semibold text-ink">
                {error}
              </p>
            )}
            <Field label="Name" htmlFor="lib-name">
              <TextInput id="lib-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
            </Field>
            <Field label={`Short intro (${bioLength(bio)}/${BIO_LIMIT})`} htmlFor="lib-bio">
              <TextArea id="lib-bio" rows={2} value={bio} onChange={(e) => setBio(e.target.value)} className="min-h-[60px]" aria-invalid={bioLength(bio) > BIO_LIMIT} />
            </Field>
          </div>

          <div className="space-y-2 border-t-2 border-ink/10 pt-3">
            <GroupLabel>Links ({links.length})</GroupLabel>
            <ol className="space-y-2">
              {links.map((l, i) => {
                const invalid = Boolean(l.url.trim()) && !normalizeUrl(l.url);
                return (
                  <li key={l.id} className="space-y-1.5 rounded-lg border-2 border-ink bg-cream p-2">
                    <div className="flex items-center gap-1">
                      <span className="w-5 shrink-0 font-mono text-[11px] font-bold text-ink-muted">{i + 1}</span>
                      <label htmlFor={`lib-label-${l.id}`} className="sr-only">
                        Button label {i + 1}
                      </label>
                      <TextInput id={`lib-label-${l.id}`} value={l.label} onChange={(e) => update(l.id, { label: e.target.value })} placeholder="Button label" className="py-1.5" maxLength={80} />
                      <button type="button" aria-label={`Move link ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)} className="rounded-md p-1 hover:bg-butter-soft disabled:opacity-30">
                        <ArrowUp size={14} aria-hidden="true" />
                      </button>
                      <button type="button" aria-label={`Move link ${i + 1} down`} disabled={i === links.length - 1} onClick={() => move(i, 1)} className="rounded-md p-1 hover:bg-butter-soft disabled:opacity-30">
                        <ArrowDown size={14} aria-hidden="true" />
                      </button>
                      <button type="button" aria-label={`Remove link ${i + 1}`} onClick={() => setLinks((p) => p.filter((x) => x.id !== l.id))} className="rounded-md p-1 hover:bg-coral-soft">
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="pl-6">
                      <label htmlFor={`lib-url-${l.id}`} className="sr-only">
                        Link address {i + 1}
                      </label>
                      <TextInput
                        id={`lib-url-${l.id}`}
                        value={l.url}
                        onChange={(e) => update(l.id, { url: e.target.value })}
                        placeholder="https://…, email or tel:+91…"
                        className={cn("py-1.5 font-mono text-xs", invalid && "border-coral bg-coral-soft")}
                        aria-invalid={invalid}
                        spellCheck={false}
                      />
                      {invalid && <p className="mt-1 text-[11px] font-semibold text-ink">Not a web address, email or phone link; it is left out of the page.</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
            <SmallButton onClick={() => setLinks((p) => [...p, { id: newId(), label: "", url: "" }])} disabled={links.length >= 30}>
              <Plus size={13} aria-hidden="true" /> Add link
            </SmallButton>
          </div>

          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <GroupLabel>Look</GroupLabel>
            <div className="flex flex-wrap gap-1.5">
              {THEMES.map((t) => (
                <SmallButton key={t.name} onClick={() => setColors(t.theme)} active={t.theme.bg === colors.bg && t.theme.button === colors.button}>
                  <span className="h-3 w-3 rounded-sm border border-ink" style={{ background: `linear-gradient(135deg, ${t.theme.bg} 50%, ${t.theme.button} 50%)` }} aria-hidden="true" />
                  {t.name}
                </SmallButton>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <ColorField id="lib-bg" label="Background" value={colors.bg} onChange={(v) => setColors((p) => ({ ...p, bg: v }))} />
              <ColorField id="lib-text" label="Text" value={colors.text} onChange={(v) => setColors((p) => ({ ...p, text: v }))} />
              <ColorField id="lib-btn" label="Button" value={colors.button} onChange={(v) => setColors((p) => ({ ...p, button: v }))} />
              <ColorField id="lib-btn-text" label="Button text" value={colors.buttonText} onChange={(v) => setColors((p) => ({ ...p, buttonText: v }))} />
            </div>
            <SegmentedControl
              label="Button shape"
              size="sm"
              value={shape}
              onChange={setShape}
              options={[
                { value: "pill", label: "Pill" },
                { value: "rounded", label: "Rounded" },
                { value: "square", label: "Square" },
              ]}
            />
            <div className="flex flex-wrap items-end gap-4">
              <Checkbox id="lib-outline" label="Outline buttons" checked={outline} onChange={setOutline} />
              <Field label="Font" htmlFor="lib-font">
                <Select id="lib-font" value={font} onChange={setFont} options={FONT_STACKS.map((f) => ({ value: f.value, label: f.label }))} />
              </Field>
            </div>
            <Field label="Page description (optional)" htmlFor="lib-desc" hint="Shown in search results and link previews. Defaults to your intro.">
              <TextInput id="lib-desc" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} />
            </Field>
          </div>
        </>
      }
    >
      <Panel
        title="Preview"
        actions={
          <>
            <CopyButton text={html} label="Copy HTML" />
            <DownloadButton data={html} fileName="index.html" mime="text/html;charset=utf-8" label="Download index.html" />
          </>
        }
        bodyClassName="bg-cream p-3"
      >
        <div className="mx-auto w-full max-w-[400px] overflow-hidden rounded-[28px] border-2 border-ink bg-white shadow-chunky-sm">
          <iframe title="Link page preview" srcDoc={html} sandbox="" className="block h-[clamp(380px,calc(100dvh-330px),640px)] w-full" />
        </div>
      </Panel>
      <div className="space-y-1 rounded-xl border-2 border-ink bg-white p-3 text-xs text-ink-soft shadow-chunky-sm">
        <p>
          <span className="font-bold text-ink">One file, {bytes(fileSize)}.</span> No scripts, trackers or external requests; the photo is embedded. Upload index.html to any static host (GitHub Pages, Netlify, Cloudflare Pages or your own site) and put that address in your bio.
        </p>
        {bad > 0 && <p className="font-semibold text-ink">{bad} link{bad > 1 ? "s are" : " is"} not valid and left out.</p>}
      </div>
    </SplitTool>
  );
}
