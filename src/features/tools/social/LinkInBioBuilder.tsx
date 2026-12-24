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
import { bioLength, buildLinkPage, initials, normalizeUrl, pageBackground, type ButtonShadow, type LinkItem, type PageBackground, type PageTheme } from "./bio-core";
import { LINK_THEMES, type LinkTheme } from "./linkinbio-templates";
import { TemplatePicker } from "./template-ui";
import { coverCrop } from "./image-core";
import { bioAction, linkLabelsAction } from "./profiles-ai";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";

const BIO_LIMIT = 160;
const AVATAR_SIZE = 256;

/** Gallery thumbnail: a tiny phone page in the theme, with the user's name and first links. */
function ThemeThumb({ theme, name, bio, labels }: { theme: LinkTheme; name: string; bio: string; labels: string[] }) {
  const t = useT();
  const th = { ...theme, font: stackFor(theme.font) };
  return (
    <div className="absolute inset-0 flex flex-col items-center overflow-hidden px-3 pt-3" style={{ background: pageBackground(th), color: theme.text, fontFamily: th.font }} aria-hidden="true">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[9px] font-bold" style={{ background: theme.button, color: theme.buttonText }}>
        {initials(name) || "?"}
      </span>
      <span className="mt-1 max-w-full truncate text-[10px] font-bold">{name || t("Your name")}</span>
      {bio.trim() && <span className="line-clamp-2 max-w-full text-center text-[7.5px] leading-tight opacity-85">{bio}</span>}
      <div className="mt-1.5 grid w-full gap-1">
        {labels.slice(0, 4).map((l, i) => (
          <span
            key={i}
            className="block truncate px-1.5 py-[3px] text-center text-[8px] font-semibold"
            style={{
              borderRadius: theme.shape === "pill" ? 999 : theme.shape === "rounded" ? 5 : 1.5,
              background: theme.outline ? "transparent" : theme.button,
              color: theme.outline ? theme.text : theme.buttonText,
              border: `1px solid ${theme.outline ? theme.text : theme.button}`,
              boxShadow: theme.shadow === "hard" ? `2px 2px 0 ${theme.text}` : theme.shadow === "soft" ? "0 2px 6px rgba(0,0,0,.18)" : "none",
            }}
          >
            {l || t("Link")}
          </span>
        ))}
      </div>
    </div>
  );
}

let nextId = 0;
const newId = () => `l${Date.now().toString(36)}${(nextId++).toString(36)}`;

const START: LinkItem[] = [
  { id: "a", label: msg("Latest video"), url: "https://youtube.com/@yourchannel" },
  { id: "b", label: msg("Shop my presets"), url: "example.com/shop" },
  { id: "c", label: msg("Email me"), url: "hello@example.com" },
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
  const t = useT();
  const [name, setName] = useState("Priya Sharma");
  const [bio, setBio] = useState("Food photographer in Mumbai.\nNew recipe every Friday.");
  const [description, setDescription] = useState("");
  const [avatar, setAvatar] = useState("");
  const [links, setLinks] = useState<LinkItem[]>(START);
  const [themeId, setThemeId] = useState<string | undefined>(LINK_THEMES[0].id);
  const [colors, setColors] = useState({ bg: LINK_THEMES[0].bg, text: LINK_THEMES[0].text, button: LINK_THEMES[0].button, buttonText: LINK_THEMES[0].buttonText });
  const [bg2, setBg2] = useState("#ff9ccf");
  const [background, setBackground] = useState<PageBackground>("solid");
  const [shadow, setShadow] = useState<ButtonShadow>("none");
  const [shape, setShape] = useState<PageTheme["shape"]>("pill");
  const [outline, setOutline] = useState(false);
  const [font, setFont] = useState("sans");
  const [error, setError] = useState("");

  const theme: PageTheme = { ...colors, shape, outline, font: stackFor(font), bg2, background, shadow };
  const html = useMemo(() => buildLinkPage({ name, bio, avatar, links, theme, description }), [name, bio, avatar, links, description, colors, shape, outline, font, bg2, background, shadow]); // eslint-disable-line react-hooks/exhaustive-deps
  const applyTheme = (t: LinkTheme) => {
    setThemeId(t.id);
    setColors({ bg: t.bg, text: t.text, button: t.button, buttonText: t.buttonText });
    if (t.bg2) setBg2(t.bg2);
    setBackground(t.background);
    setShadow(t.shadow);
    setShape(t.shape);
    setOutline(t.outline);
    setFont(t.font);
  };
  /** Any manual change means the page no longer matches a theme exactly. */
  const custom = <A extends unknown[]>(fn: (...a: A) => void) => (...a: A) => {
    setThemeId(undefined);
    fn(...a);
  };
  const themeName = LINK_THEMES.find((t) => t.id === themeId)?.name ?? t("Custom");
  const labels = links.map((l) => l.label || l.url);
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
              title={msg("AI for your link page")}
              actions={[
                bioAction({ fields: bioFields, current: bio, target: { label: msg("Link-in-bio page intro"), limit: BIO_LIMIT }, apply: setBio }),
                linkLabelsAction({ links, apply: (labels) => setLinks((p) => p.map((l, i) => ({ ...l, label: labels[i] ?? l.label }))) }),
              ]}
            />
            <span className="min-w-0 flex-1 text-[11px] leading-snug text-ink-muted">{t("Write the intro or sharpen your button labels.")}</span>
          </div>

          <div className="space-y-3">
            <GroupLabel>{t("Profile")}</GroupLabel>
            <div className="flex items-center gap-3">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element -- a local data URL preview
                <img src={avatar} alt={t("Your profile photo")} className="h-14 w-14 shrink-0 rounded-full border-2 border-ink object-cover" />
              ) : (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-ink/40 text-[10px] text-ink-muted">{t("No photo")}</span>
              )}
              <div className="min-w-0 flex-1">
                <FileDropZone
                  compact
                  accept="image/png,image/jpeg,image/webp"
                  title={avatar ? msg("Replace photo") : msg("Choose a profile photo")}
                  onFiles={async (f) => {
                    try {
                      setAvatar(await avatarDataUrl(f[0]));
                      setError("");
                    } catch (e) {
                      setError(e instanceof Error ? e.message : msg("This photo couldn't be read."));
                    }
                  }}
                  onRejected={() => setError(msg("Use a PNG, JPG or WebP photo."))}
                />
              </div>
              {avatar && (
                <button type="button" aria-label={t("Remove photo")} onClick={() => setAvatar("")} className="rounded-md p-1.5 hover:bg-coral-soft">
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>
            {error && (
              <p role="alert" className="rounded-lg border-2 border-ink bg-coral-soft px-3 py-2 text-xs font-semibold text-ink">
                {t(error)}
              </p>
            )}
            <Field label={msg("Name")} htmlFor="lib-name">
              <TextInput id="lib-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
            </Field>
            <Field label={t("Short intro ({count}/{limit})", { count: bioLength(bio), limit: BIO_LIMIT })} htmlFor="lib-bio">
              <TextArea id="lib-bio" rows={2} value={bio} onChange={(e) => setBio(e.target.value)} className="min-h-[60px]" aria-invalid={bioLength(bio) > BIO_LIMIT} />
            </Field>
          </div>

          <div className="space-y-2 border-t-2 border-ink/10 pt-3">
            <GroupLabel>{t("Links ({count})", { count: links.length })}</GroupLabel>
            <ol className="space-y-2">
              {links.map((l, i) => {
                const invalid = Boolean(l.url.trim()) && !normalizeUrl(l.url);
                return (
                  <li key={l.id} className="space-y-1.5 rounded-lg border-2 border-ink bg-cream p-2">
                    <div className="flex items-center gap-1">
                      <span className="w-5 shrink-0 font-mono text-[11px] font-bold text-ink-muted">{i + 1}</span>
                      <label htmlFor={`lib-label-${l.id}`} className="sr-only">
                        {t("Button label {n}", { n: i + 1 })}
                      </label>
                      <TextInput id={`lib-label-${l.id}`} value={l.label} onChange={(e) => update(l.id, { label: e.target.value })} placeholder={t("Button label")} className="py-1.5" maxLength={80} />
                      <button type="button" aria-label={t("Move link {n} up", { n: i + 1 })} disabled={i === 0} onClick={() => move(i, -1)} className="rounded-md p-1 hover:bg-butter-soft disabled:opacity-30">
                        <ArrowUp size={14} aria-hidden="true" />
                      </button>
                      <button type="button" aria-label={t("Move link {n} down", { n: i + 1 })} disabled={i === links.length - 1} onClick={() => move(i, 1)} className="rounded-md p-1 hover:bg-butter-soft disabled:opacity-30">
                        <ArrowDown size={14} aria-hidden="true" />
                      </button>
                      <button type="button" aria-label={t("Remove link {n}", { n: i + 1 })} onClick={() => setLinks((p) => p.filter((x) => x.id !== l.id))} className="rounded-md p-1 hover:bg-coral-soft">
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="pl-6">
                      <label htmlFor={`lib-url-${l.id}`} className="sr-only">
                        {t("Link address {n}", { n: i + 1 })}
                      </label>
                      <TextInput
                        id={`lib-url-${l.id}`}
                        value={l.url}
                        onChange={(e) => update(l.id, { url: e.target.value })}
                        placeholder={t("https://…, email or tel:+91…")}
                        className={cn("py-1.5 font-mono text-xs", invalid && "border-coral bg-coral-soft")}
                        aria-invalid={invalid}
                        spellCheck={false}
                      />
                      {invalid && <p className="mt-1 text-[11px] font-semibold text-ink">{t("Not a web address, email or phone link; it is left out of the page.")}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
            <SmallButton onClick={() => setLinks((p) => [...p, { id: newId(), label: "", url: "" }])} disabled={links.length >= 30}>
              <Plus size={13} aria-hidden="true" /> {t("Add link")}
            </SmallButton>
          </div>

          <div className="space-y-3 border-t-2 border-ink/10 pt-3">
            <GroupLabel>{t("Look")}</GroupLabel>
            <div className="flex flex-wrap items-center gap-2">
              <TemplatePicker
                title={msg("Link page themes")}
                buttonLabel={msg("Page themes")}
                templates={LINK_THEMES}
                selectedId={themeId}
                previewClassName="aspect-[4/5]"
                columns="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
                renderPreview={(tpl) => <ThemeThumb theme={tpl} name={name} bio={bio} labels={labels} />}
                onSelect={applyTheme}
              />
              <span className="text-xs text-ink-soft">
                {t("Current:")} <span className="font-bold text-ink">{themeName}</span>
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <ColorField id="lib-bg" label={msg("Background")} value={colors.bg} onChange={custom((v: string) => setColors((p) => ({ ...p, bg: v })))} />
              <ColorField id="lib-text" label={msg("Text")} value={colors.text} onChange={custom((v: string) => setColors((p) => ({ ...p, text: v })))} />
              <ColorField id="lib-btn" label={msg("Button")} value={colors.button} onChange={custom((v: string) => setColors((p) => ({ ...p, button: v })))} />
              <ColorField id="lib-btn-text" label={msg("Button text")} value={colors.buttonText} onChange={custom((v: string) => setColors((p) => ({ ...p, buttonText: v })))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={msg("Background style")} htmlFor="lib-bg-style">
                <Select
                  id="lib-bg-style"
                  value={background}
                  onChange={custom(setBackground)}
                  options={[
                    { value: "solid", label: msg("Solid") },
                    { value: "gradient", label: msg("Gradient") },
                    { value: "glow", label: msg("Soft glow") },
                    { value: "dots", label: msg("Dots") },
                    { value: "grid", label: msg("Grid") },
                    { value: "stripes", label: msg("Stripes") },
                  ]}
                />
              </Field>
              {(background === "gradient" || background === "glow") && <ColorField id="lib-bg2" label={msg("Second colour")} value={bg2} onChange={custom((v: string) => setBg2(v))} />}
            </div>
            <SegmentedControl
              label={msg("Button shadow")}
              size="sm"
              value={shadow}
              onChange={custom(setShadow)}
              options={[
                { value: "none", label: msg("None") },
                { value: "soft", label: msg("Soft") },
                { value: "hard", label: msg("Hard") },
              ]}
            />
            <SegmentedControl
              label={msg("Button shape")}
              size="sm"
              value={shape}
              onChange={custom(setShape)}
              options={[
                { value: "pill", label: msg("Pill") },
                { value: "rounded", label: msg("Rounded") },
                { value: "square", label: msg("Square") },
              ]}
            />
            <div className="flex flex-wrap items-end gap-4">
              <Checkbox id="lib-outline" label={msg("Outline buttons")} checked={outline} onChange={custom(setOutline)} />
              <Field label={msg("Font")} htmlFor="lib-font">
                <Select id="lib-font" value={font} onChange={custom(setFont)} options={FONT_STACKS.map((f) => ({ value: f.value, label: f.label }))} />
              </Field>
            </div>
            <Field label={msg("Page description (optional)")} htmlFor="lib-desc" hint={msg("Shown in search results and link previews. Defaults to your intro.")}>
              <TextInput id="lib-desc" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} />
            </Field>
          </div>
        </>
      }
    >
      <Panel
        title={msg("Preview")}
        actions={
          <>
            <CopyButton text={html} label={msg("Copy HTML")} />
            <DownloadButton data={html} fileName="index.html" mime="text/html;charset=utf-8" label={msg("Download index.html")} />
          </>
        }
        bodyClassName="bg-cream p-3"
      >
        <div className="mx-auto w-full max-w-[400px] overflow-hidden rounded-[28px] border-2 border-ink bg-white shadow-chunky-sm">
          <iframe title={t("Link page preview")} srcDoc={html} sandbox="" className="block h-[clamp(380px,calc(100dvh-330px),640px)] w-full" />
        </div>
      </Panel>
      <div className="space-y-1 rounded-xl border-2 border-ink bg-white p-3 text-xs text-ink-soft shadow-chunky-sm">
        <p>
          <span className="font-bold text-ink">{t("One file, {size}.", { size: bytes(fileSize) })}</span> {t("No scripts, trackers or external requests; the photo is embedded. Upload index.html to any static host (GitHub Pages, Netlify, Cloudflare Pages or your own site) and put that address in your bio.")}
        </p>
        {bad > 0 && <p className="font-semibold text-ink">{bad === 1 ? t("1 link is not valid and left out.") : t("{count} links are not valid and left out.", { count: bad })}</p>}
      </div>
    </SplitTool>
  );
}
