"use client";

import { useId, useState } from "react";
import { Bookmark, ChartNoAxesColumn, Ellipsis, Globe, Heart, ImagePlus, MessageCircle, MessageSquare, Repeat2, Send, Share, ThumbsUp, X as XIcon } from "lucide-react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Checkbox, Field, Notice, TextArea, TextInput } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { AiAssist } from "../ai-kit/AiAssist";
import { GroupLabel, SplitTool } from "../design/design-ui";
import { countFor, visiblePart } from "./caption-core";
import { LIMIT_BY_ID, type TextLimitId } from "./platforms";
import { adaptPostAction } from "./posts-ai";
import { LimitMeter } from "./posts-ui";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";

type Kind = "x" | "linkedin" | "instagram" | "facebook" | "link";

const KINDS: { value: Kind; label: string; limit: TextLimitId }[] = [
  { value: "x", label: msg("X post"), limit: "x-post" },
  { value: "linkedin", label: "LinkedIn", limit: "linkedin-post" },
  { value: "instagram", label: "Instagram", limit: "instagram-caption" },
  { value: "facebook", label: "Facebook", limit: "facebook-post" },
  { value: "link", label: msg("Link card"), limit: "facebook-post" },
];

const SAMPLE_TEXT =
  "We just shipped dark mode for the whole app.\n\nIt took three tries to get the contrast right, and a lot of feedback from people who read at night. Thanks @nightowls for testing early builds.\n\nTry it today: example.com/dark #DarkMode #ProductDesign";

/** Splits text into plain runs and links, #hashtags and @mentions (drawn in the link colour). */
function Rich({ text, linkClass }: { text: string; linkClass: string }) {
  const parts = text.split(/((?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|org|net|io|co|in|dev|app|ai|me)(?:\/\S*)?|(?<![\p{L}\p{N}_])[#@][\p{L}\p{M}\p{N}_.]+)/giu);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <span key={i} className={linkClass}>
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

function Avatar({ src, name, size = 40, square = false }: { src: string | null; name: string; size?: number; square?: boolean }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => [...w][0] ?? "")
      .join("")
      .toUpperCase() || "?";
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- local object URL
    <img src={src} alt="" width={size} height={size} className={cn("shrink-0 object-cover", square ? "rounded-md" : "rounded-full")} style={{ width: size, height: size }} />
  ) : (
    <span className={cn("flex shrink-0 items-center justify-center bg-lilac font-bold text-ink", square ? "rounded-md" : "rounded-full")} style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">
      {initials}
    </span>
  );
}

function PostImage({ src, className, ratio }: { src: string | null; className?: string; ratio?: string }) {
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element -- local object URL
  return <img src={src} alt="" className={cn("block w-full object-cover", className)} style={ratio ? { aspectRatio: ratio } : undefined} />;
}

/** "Text…more" truncation the way feeds collapse long posts. */
function Collapsed({ text, visible, expanded, more, linkClass, prefix }: { text: string; visible?: number; expanded: boolean; more: string; linkClass: string; prefix?: React.ReactNode }) {
  const { shown, hidden } = visible && !expanded ? visiblePart(text, visible) : { shown: text, hidden: "" };
  return (
    <p className="whitespace-pre-wrap break-words">
      {prefix}
      <Rich text={shown.replace(/\s+$/, "")} linkClass={linkClass} />
      {hidden && <span className="opacity-60">{more}</span>}
    </p>
  );
}

/** Cuts text at the X limit so the overflow can be highlighted the way the composer does. */
function splitAtWeighted(text: string, limit: number): [string, string] {
  if (countFor({ weighted: true }, text) <= limit) return [text, ""];
  const chars = Array.from(text);
  let lo = 0;
  let hi = chars.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (countFor({ weighted: true }, chars.slice(0, mid).join("")) <= limit) lo = mid;
    else hi = mid - 1;
  }
  return [chars.slice(0, lo).join(""), chars.slice(lo).join("")];
}

type Picked = { name: string; url: string } | null;

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("This image couldn't be read."));
    r.readAsDataURL(file);
  });
}

function ImagePicker({ label, file, onChange }: { label: string; file: Picked; onChange: (f: Picked) => void }) {
  const t = useT();
  const id = useId();
  return (
    <div className="min-w-0 space-y-1.5">
      <GroupLabel>{t(label)}</GroupLabel>
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft focus-within:ring-2 focus-within:ring-violet">
          <ImagePlus size={13} aria-hidden="true" />
          {file ? t("Replace") : t("Choose image")}
          <input
            id={id}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f && f.type.startsWith("image/")) readAsDataUrl(f).then((url) => onChange({ name: f.name, url }), () => onChange(null));
            }}
          />
        </label>
        {file && (
          <>
            <span className="min-w-0 flex-1 truncate text-[11px] text-ink-muted">{file.name}</span>
            <button type="button" aria-label={t("Remove {name}", { name: t(label).toLowerCase() })} onClick={() => onChange(null)} className="rounded-md p-1 hover:bg-coral-soft">
              <XIcon size={14} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Local mock-ups of an X, LinkedIn, Instagram or Facebook post and a link card. Nothing is fetched or posted. */
export default function PostPreview({ platform }: { platform?: string }) {
  const t = useT();
  const [kind, setKind] = useState<Kind>(KINDS.some((k) => k.value === platform) ? (platform as Kind) : "x");
  const [name, setName] = useState("Asha Rao");
  const [handle, setHandle] = useState("asharao");
  const [headline, setHeadline] = useState("Product designer · Building calm software");
  const [text, setText] = useState(SAMPLE_TEXT);
  const [dark, setDark] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [avatarFile, setAvatarFile] = useState<Picked>(null);
  const [imageFile, setImageFile] = useState<Picked>(null);
  const [link, setLink] = useState({ title: "Dark mode is here: easier on your eyes at night", description: "How we tuned contrast, colours and images for reading in the dark, and how to switch it on.", domain: "example.com" });
  const avatar = avatarFile?.url ?? null;
  const image = imageFile?.url ?? null;

  const def = KINDS.find((k) => k.value === kind)!;
  const limit = LIMIT_BY_ID.get(def.limit)!;
  const isLink = kind === "link";
  const length = isLink ? 0 : countFor(limit, text);
  const cleanHandle = handle.replace(/^@+/, "").trim() || "handle";
  const displayName = name.trim() || t("Your name");
  const aiTarget = isLink ? { label: msg("a link preview card (title up to about 60 characters, description up to about 160)"), limit: 220 } : { label: limit.label, limit: limit.limit, visible: limit.visible, weighted: limit.weighted };

  const copyText = isLink ? `${link.title}\n${link.description}` : text;

  let preview: React.ReactNode;
  if (kind === "x") {
    const [ok, over] = splitAtWeighted(text, limit.limit);
    preview = (
      <article className={cn("rounded-xl border p-4 font-sans", dark ? "border-[#2f3336] bg-black text-[#e7e9ea]" : "border-[#e1e8ed] bg-white text-[#0f1419]")} aria-label={t("X post preview")}>
        <div className="flex gap-3">
          <Avatar src={avatar} name={displayName} />
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-1 text-[15px]">
              <span className="truncate font-bold">{displayName}</span>
              <span className={cn("truncate", dark ? "text-[#71767b]" : "text-[#536471]")}>@{cleanHandle} · 1m</span>
              <Ellipsis size={18} className={cn("ml-auto shrink-0", dark ? "text-[#71767b]" : "text-[#536471]")} aria-hidden="true" />
            </div>
            <p className="mt-0.5 whitespace-pre-wrap break-words text-[15px] leading-[1.35]">
              <Rich text={ok} linkClass="text-[#1d9bf0]" />
              {over && (
                <span className="rounded-sm bg-[#f4212e]/25">
                  <Rich text={over} linkClass="text-[#1d9bf0]" />
                </span>
              )}
            </p>
            <PostImage src={image} ratio="16 / 9" className={cn("mt-3 rounded-2xl border", dark ? "border-[#2f3336]" : "border-[#cfd9de]")} />
            <div className={cn("mt-3 flex max-w-md justify-between text-[13px]", dark ? "text-[#71767b]" : "text-[#536471]")} aria-hidden="true">
              <MessageCircle size={17} />
              <Repeat2 size={17} />
              <Heart size={17} />
              <ChartNoAxesColumn size={17} />
              <Bookmark size={17} />
              <Share size={17} />
            </div>
          </div>
        </div>
      </article>
    );
  } else if (kind === "linkedin") {
    preview = (
      <article className="rounded-lg border border-[#e0dfdc] bg-white font-sans text-[#191919]" aria-label={t("LinkedIn post preview")}>
        <div className="flex gap-2 p-3 pb-2">
          <Avatar src={avatar} name={displayName} size={48} />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[14px] font-semibold">{displayName}</p>
            <p className="truncate text-[12px] text-[#666]">{headline}</p>
            <p className="flex items-center gap-1 text-[12px] text-[#666]">
              1m · <Globe size={11} aria-hidden="true" />
            </p>
          </div>
          <Ellipsis size={20} className="shrink-0 text-[#666]" aria-hidden="true" />
        </div>
        <div className="px-3 pb-2 text-[14px] leading-[1.45]">
          <Collapsed text={text} visible={limit.visible} expanded={expanded} more={t("…more")} linkClass="font-semibold text-[#0a66c2]" />
        </div>
        <PostImage src={image} />
        <div className="mx-3 flex justify-between border-t border-[#e0dfdc] py-1.5 text-[13px] font-semibold text-[#666]" aria-hidden="true">
          {[
            [ThumbsUp, msg("Like")],
            [MessageSquare, msg("Comment")],
            [Repeat2, msg("Repost")],
            [Send, msg("Send")],
          ].map(([Icon, l]) => {
            const I = Icon as typeof ThumbsUp;
            return (
              <span key={l as string} className="flex items-center gap-1 px-1 py-1">
                <I size={16} />
                <span className="hidden sm:inline">{t(l as string)}</span>
              </span>
            );
          })}
        </div>
      </article>
    );
  } else if (kind === "instagram") {
    preview = (
      <article className="mx-auto max-w-[470px] rounded-lg border border-[#dbdbdb] bg-white font-sans text-[#000]" aria-label={t("Instagram post preview")}>
        <div className="flex items-center gap-2.5 p-2.5">
          <span className="rounded-full bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] p-[2px]">
            <span className="block rounded-full bg-white p-[2px]">
              <Avatar src={avatar} name={displayName} size={30} />
            </span>
          </span>
          <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{cleanHandle}</span>
          <Ellipsis size={18} aria-hidden="true" />
        </div>
        {image ? (
          <PostImage src={image} ratio="4 / 5" />
        ) : (
          <div className="flex aspect-[4/5] w-full items-center justify-center bg-[#efefef] text-[13px] text-[#737373]">{t("Add a post image to see it here (4:5)")}</div>
        )}
        <div className="flex items-center gap-4 px-3 pt-2.5" aria-hidden="true">
          <Heart size={22} />
          <MessageCircle size={22} />
          <Send size={22} />
          <Bookmark size={22} className="ml-auto" />
        </div>
        <div className="space-y-1 px-3 pb-3 pt-2 text-[14px] leading-[1.4]">
          <p className="font-semibold">{t("{count} likes", { count: 1024 })}</p>
          <Collapsed text={text} visible={limit.visible} expanded={expanded} more={t("… more")} linkClass="text-[#00376b]" prefix={<span className="mr-1 font-semibold">{cleanHandle}</span>} />
        </div>
      </article>
    );
  } else if (kind === "facebook") {
    preview = (
      <article className="rounded-lg border border-[#dadde1] bg-white font-sans text-[#050505]" aria-label={t("Facebook post preview")}>
        <div className="flex items-center gap-2 p-3 pb-2">
          <Avatar src={avatar} name={displayName} size={40} />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[15px] font-semibold">{displayName}</p>
            <p className="flex items-center gap-1 text-[13px] text-[#65676b]">
              {t("Just now")} · <Globe size={12} aria-hidden="true" />
            </p>
          </div>
          <Ellipsis size={20} className="text-[#65676b]" aria-hidden="true" />
        </div>
        <div className="px-3 pb-2 text-[15px] leading-[1.35]">
          <Collapsed text={text} visible={limit.visible} expanded={expanded} more={t("… See more")} linkClass="text-[#385898]" />
        </div>
        <PostImage src={image} />
        <div className="mx-3 flex justify-around border-t border-[#ced0d4] py-1.5 text-[14px] font-semibold text-[#65676b]" aria-hidden="true">
          <span className="flex items-center gap-1.5">
            <ThumbsUp size={17} /> {t("Like")}
          </span>
          <span className="flex items-center gap-1.5">
            <MessageCircle size={17} /> {t("Comment")}
          </span>
          <span className="flex items-center gap-1.5">
            <Share size={17} /> {t("Share")}
          </span>
        </div>
      </article>
    );
  } else {
    const domain = link.domain.replace(/^https?:\/\//, "").replace(/\/.*$/, "") || "example.com";
    preview = (
      <div className="space-y-4" aria-label={t("Link preview cards")}>
        <div>
          <GroupLabel className="mb-1.5">{t("Large card (most apps)")}</GroupLabel>
          <article className="overflow-hidden rounded-xl border border-[#cfd9de] bg-white font-sans text-[#0f1419]">
            {image ? <PostImage src={image} ratio="1.91 / 1" /> : <div className="flex aspect-[1.91/1] items-center justify-center bg-[#eff3f4] text-[13px] text-[#536471]">{t("Add a 1200×630 image")}</div>}
            <div className="space-y-0.5 border-t border-[#cfd9de] p-3">
              <p className="text-[12px] uppercase tracking-wide text-[#536471]">{domain}</p>
              <p className="line-clamp-2 text-[15px] font-semibold leading-snug">{link.title || t("Page title")}</p>
              <p className="line-clamp-2 text-[13px] text-[#536471]">{link.description}</p>
            </div>
          </article>
        </div>
        <div>
          <GroupLabel className="mb-1.5">{t("Compact card (chat apps)")}</GroupLabel>
          <article className="flex overflow-hidden rounded-lg border-l-4 border-[#25d366] bg-[#f0f2f5] font-sans text-[#111b21]">
            <div className="min-w-0 flex-1 space-y-0.5 p-2.5">
              <p className="line-clamp-1 text-[14px] font-semibold">{link.title || t("Page title")}</p>
              <p className="line-clamp-2 text-[13px] text-[#54656f]">{link.description}</p>
              <p className="text-[12px] text-[#667781]">{domain}</p>
            </div>
            {image && (
              // eslint-disable-next-line @next/next/no-img-element -- local object URL
              <img src={image} alt="" className="h-auto w-20 shrink-0 object-cover sm:w-24" />
            )}
          </article>
        </div>
      </div>
    );
  }

  return (
    <SplitTool
      wide
      title={msg("Post")}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-2">
            <AiAssist title={msg("AI post help")} actions={[adaptPostAction({ text: isLink ? `${link.title}\n${link.description}` : text, target: aiTarget, apply: (adapted) => {
              if (!isLink) return setText(adapted);
              const [first, ...rest] = adapted.split("\n");
              setLink((p) => ({ ...p, title: first.trim(), description: rest.join(" ").trim() || p.description }));
            } })]} />
            <span className="min-w-0 flex-1 text-[11px] leading-snug text-ink-muted">{t("Rewrite the text for the platform you picked.")}</span>
          </div>
          <SegmentedControl label={msg("Platform")} size="sm" value={kind} onChange={setKind} options={KINDS.map((k) => ({ value: k.value, label: k.label }))} />
          {isLink ? (
            <>
              <Field label={msg("Title (og:title)")} htmlFor="pp-title">
                <TextInput id="pp-title" value={link.title} onChange={(e) => setLink((p) => ({ ...p, title: e.target.value }))} />
              </Field>
              <Field label={msg("Description (og:description)")} htmlFor="pp-desc">
                <TextArea id="pp-desc" rows={3} value={link.description} onChange={(e) => setLink((p) => ({ ...p, description: e.target.value }))} className="min-h-[72px]" />
              </Field>
              <Field label={msg("Domain")} htmlFor="pp-domain">
                <TextInput id="pp-domain" value={link.domain} onChange={(e) => setLink((p) => ({ ...p, domain: e.target.value }))} />
              </Field>
              <p className="font-mono text-[11px] text-ink-muted">
                {t("Title {title} characters (about 60 fit) · description {description} (about 160 fit)", { title: [...link.title].length, description: [...link.description].length })}
              </p>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label={msg("Name")} htmlFor="pp-name">
                  <TextInput id="pp-name" value={name} onChange={(e) => setName(e.target.value)} />
                </Field>
                {kind === "linkedin" ? (
                  <Field label={msg("Headline")} htmlFor="pp-headline">
                    <TextInput id="pp-headline" value={headline} onChange={(e) => setHeadline(e.target.value)} />
                  </Field>
                ) : (
                  <Field label={msg("Handle")} htmlFor="pp-handle">
                    <TextInput id="pp-handle" value={handle} onChange={(e) => setHandle(e.target.value)} />
                  </Field>
                )}
              </div>
              <Field label={msg("Post text")} htmlFor="pp-text">
                <TextArea id="pp-text" rows={7} value={text} onChange={(e) => setText(e.target.value)} className="min-h-[140px]" />
              </Field>
              <ImagePicker label={msg("Profile photo")} file={avatarFile} onChange={setAvatarFile} />
            </>
          )}
          <ImagePicker label={isLink ? msg("Link image") : msg("Post image")} file={imageFile} onChange={setImageFile} />
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {kind === "x" && <Checkbox id="pp-dark" label={msg("Dark mode")} checked={dark} onChange={setDark} />}
            {(kind === "linkedin" || kind === "instagram" || kind === "facebook") && <Checkbox id="pp-expand" label={msg("Show full text (expand “more”)")} checked={expanded} onChange={setExpanded} />}
          </div>
        </>
      }
    >
      <Panel title={t("Preview · {name}", { name: t(def.label) })} bodyClassName="kp-scroll overflow-auto bg-cream p-3 lg:max-h-[calc(100dvh-330px)]" actions={<CopyButton text={copyText} label={msg("Copy text")} />}>
        {preview}
      </Panel>
      {!isLink && (
        <div className="rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <LimitMeter count={length} limit={limit.limit} label={limit.label} note={limit.note ?? (limit.visible ? t("About {count} characters show before the text collapses.", { count: limit.visible }) : undefined)} />
        </div>
      )}
      <Notice>{t("An approximate preview drawn on your device: real apps vary by screen, font and version. Nothing is posted, and no link is fetched.")}</Notice>
    </SplitTool>
  );
}
