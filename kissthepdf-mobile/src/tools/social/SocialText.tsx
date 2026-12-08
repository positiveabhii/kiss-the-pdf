import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ClipboardPaste, Crop, Eraser, FileText, PenLine, Plus, X } from "lucide-react-native";
import { graphemeCount } from "@web/features/tools/everyday/text-core";
import { BIO_TARGETS, bioLength, generateBios, limitFor, type BioFields, type BioLayout } from "@web/features/tools/social/bio-core";
import { applyBioTemplate, BIO_TEMPLATES } from "@web/features/tools/social/bio-templates";
import { countFor, DEFAULT_CAPTION_OPTIONS, formatCaption, SPACERS, visiblePart, type SpacerKind } from "@web/features/tools/social/caption-core";
import { CAPTION_TEMPLATES } from "@web/features/tools/social/caption-templates";
import { countHashtags, dedupe, extractHashtags, extractMentions, formatList, hashtagsFromList, hashtagsFromText, type ListFormat, type TagStyle } from "@web/features/tools/social/hashtag-core";
import { addSet, HASHTAG_SETS } from "@web/features/tools/social/hashtag-templates";
import { safeRect } from "@web/features/tools/social/image-core";
import { DATA_CHECKED, HASHTAG_RULE_BY_PLATFORM, HASHTAG_RULES, IMAGE_SIZES, LIMIT_BY_ID, PLATFORM_NAMES, SIZE_PLATFORMS, TEXT_LIMITS, type PlatformId, type TextLimitId } from "@web/features/tools/social/platforms";
import { placeholdersIn } from "@web/features/tools/social/template-core";
import { splitThread, THREAD_PLATFORMS, type Numbering, type ThreadPlatform } from "@web/features/tools/social/thread-core";
import { THREAD_TEMPLATES } from "@web/features/tools/social/thread-templates";
import {
  chapterProblems,
  DESCRIPTION_LIMIT,
  DESCRIPTION_VISIBLE,
  descriptionChecks,
  descriptionHashtags,
  formatChapters,
  mergeTags,
  parseChapters,
  parseTags,
  parseTime,
  putChaptersInDescription,
  suggestTags,
  TAGS_LIMIT,
  tagCost,
  tagsLength,
  TITLE_LIMIT,
  TITLE_VISIBLE,
  titleChecks,
  truncateAt,
  type Check,
} from "@web/features/tools/social/youtube-core";
import { applyYoutubeTemplate, YOUTUBE_TEMPLATES } from "@web/features/tools/social/youtube-templates";
import { CopyButton, ShareTextButton } from "@/kit/results";
import { useTheme } from "@/theme/theme";
import { FONT, RADIUS } from "@/theme/tokens";
import { Button, Card, Chip, chunky, Field, Notice, NumberField, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";

/* ============================================================ shared */

const num = (n: number) => n.toLocaleString("en-US");

/** Count against a platform limit, as a bar (the web's LimitMeter). */
export function LimitMeter({ count, limit, label, note }: { count: number; limit: number; label: string; note?: string }) {
  const c = useTheme();
  const pct = Math.min(1, count / Math.max(1, limit));
  const over = count > limit;
  return (
    <View style={{ gap: 4 }} accessible accessibilityLabel={`${label}: ${count} of ${limit} characters${over ? ", over the limit" : ""}`}>
      <Row style={{ justifyContent: "space-between" }}>
        <T variant="label">{label}</T>
        <T variant="bodyBold" color={over ? c.danger : c.ink}>
          {num(count)} / {num(limit)}
        </T>
      </Row>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: c.borderSubtle, overflow: "hidden" }}>
        <View style={{ width: `${pct * 100}%`, height: 8, backgroundColor: over ? c.danger : pct > 0.9 ? c.warn : c.success }} />
      </View>
      {over ? <T variant="small" color={c.danger}>{num(count - limit)} over the limit.</T> : note ? <T variant="small">{note}</T> : null}
    </View>
  );
}

/** A text box with Paste / Sample / Clear (the website's input panel). */
function TextBox({ label, value, onChange, sample, placeholder, minHeight = 160 }: { label: string; value: string; onChange: (v: string) => void; sample?: string; placeholder?: string; minHeight?: number }) {
  return (
    <Card>
      <Row style={{ justifyContent: "space-between" }}>
        <T variant="label">{label}</T>
        <T variant="small">{num(graphemeCount(value))} chars</T>
      </Row>
      <TextField value={value} onChangeText={onChange} multiline placeholder={placeholder} accessibilityLabel={label} style={{ minHeight, maxHeight: 320 }} scrollEnabled />
      <Row wrap>
        <Button
          small
          kind="secondary"
          icon={ClipboardPaste}
          title="Paste"
          onPress={async () => {
            const t = await Clipboard.getStringAsync();
            if (t) onChange(t);
          }}
        />
        {sample ? <Button small kind="secondary" icon={FileText} title="Sample" onPress={() => onChange(sample)} /> : null}
        {value ? <Button small kind="ghost" icon={Eraser} title="Clear" onPress={() => onChange("")} /> : null}
      </Row>
    </Card>
  );
}

/** "Pick a template" as a sheet of names. */
function TemplateSelect<Tp extends { id: string; name: string; group?: string }>({ title, items, onPick }: { title: string; items: Tp[]; onPick: (t: Tp) => void }) {
  return (
    <Field label={title}>
      <Select
        title={title}
        value={"" as string}
        onChange={(id) => {
          const t = items.find((x) => x.id === id);
          if (t) onPick(t);
        }}
        options={items.map((t) => ({ value: t.id, label: t.group ? `${t.group} · ${t.name}` : t.name }))}
      />
    </Field>
  );
}

function PlaceholderNote({ text }: { text: string }) {
  const left = placeholdersIn(text).length;
  return left ? <Notice tone="info">{`${left} [bracketed] placeholder${left === 1 ? "" : "s"} left to fill in.`}</Notice> : null;
}

/* ===================================================== size guide */

export function SocialImageSizes() {
  const c = useTheme();
  const [tab, setTab] = useState<"images" | "text">("images");
  const [platform, setPlatform] = useState<PlatformId | "all">("all");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const sizes = IMAGE_SIZES.filter((s) => (platform === "all" || s.platform === platform) && (!q || `${PLATFORM_NAMES[s.platform]} ${s.label} ${s.use} ${s.width}x${s.height} ${s.width}×${s.height}`.toLowerCase().includes(q)));
  const limits = TEXT_LIMITS.filter((l) => (platform === "all" || l.platform === platform) && (!q || `${PLATFORM_NAMES[l.platform]} ${l.label}`.toLowerCase().includes(q)));
  const textPlatforms = new Set(TEXT_LIMITS.map((l) => l.platform));
  const platforms = tab === "images" ? SIZE_PLATFORMS : [...new Set([...SIZE_PLATFORMS.filter((p) => textPlatforms.has(p)), ...textPlatforms])];

  return (
    <View style={{ gap: 14 }}>
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: "images", label: "Image sizes" },
          { value: "text", label: "Text limits" },
        ]}
      />
      <TextField value={query} onChangeText={setQuery} placeholder="Search, e.g. story, 1080, banner" accessibilityLabel="Search sizes" autoCapitalize="none" />
      <Row wrap gap={6}>
        <Chip label="All" active={platform === "all"} onPress={() => setPlatform("all")} />
        {platforms.map((p) => (
          <Chip key={p} label={PLATFORM_NAMES[p]} active={platform === p} onPress={() => setPlatform(p)} />
        ))}
      </Row>
      {tab === "images" ? (
        <View style={{ gap: 10 }}>
          <T variant="small">
            {sizes.length} sizes · checked {DATA_CHECKED}. Platforms change these often.
          </T>
          {sizes.map((s) => {
            const safe = s.safe ? safeRect(s.width, s.height, s.safe) : null;
            const k = 44 / Math.max(s.width, s.height);
            return (
              <Card key={s.id} style={{ gap: 8 }}>
                <Row gap={12} style={{ alignItems: "flex-start" }}>
                  <View style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }} accessibilityElementsHidden>
                    <View style={{ width: Math.max(6, s.width * k), height: Math.max(6, s.height * k), borderWidth: 2, borderColor: c.border, borderRadius: s.round ? 99 : 3, backgroundColor: c.accentSoft, alignItems: "center", justifyContent: "center" }}>
                      {safe && (safe.w < s.width || safe.h < s.height) ? <View style={{ width: safe.w * k, height: safe.h * k, borderWidth: 1, borderStyle: "dashed", borderColor: c.accent }} /> : null}
                    </View>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <T variant="bodyBold">
                      {PLATFORM_NAMES[s.platform]} · {s.label}
                    </T>
                    <T variant="mono">
                      {s.width}×{s.height} px{s.round ? " · shown round" : ""}
                    </T>
                    <T variant="small">
                      {s.use}
                      {safe && s.safeNote ? ` Safe area ${Math.round(safe.w)}×${Math.round(safe.h)}: ${s.safeNote}` : ""}
                      {s.note ? ` ${s.note}` : ""}
                    </T>
                  </View>
                </Row>
                <Row wrap>
                  <CopyButton text={`${s.width}x${s.height}`} label={`Copy ${s.width}×${s.height}`} />
                  <Button small kind="secondary" icon={Crop} title="Resize" accessibilityLabel={`Resize a photo for ${s.label}`} onPress={() => router.push("/tool/social-media-image-resizer")} />
                  <Button small kind="secondary" icon={PenLine} title="Design" accessibilityLabel={`Design a post for ${s.label}`} onPress={() => router.push("/tool/social-media-post-maker")} />
                </Row>
              </Card>
            );
          })}
        </View>
      ) : (
        <Card>
          {limits.map((l) => (
            <View key={l.id} style={{ gap: 2, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: c.borderSubtle }}>
              <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                <T variant="bodyBold" style={{ flex: 1 }}>
                  {PLATFORM_NAMES[l.platform]} · {l.label}
                </T>
                <T variant="mono">
                  {num(l.limit)}
                  {l.visible ? ` (${num(l.visible)} shown)` : ""}
                </T>
              </Row>
              {l.note ? <T variant="small">{l.note}</T> : null}
            </View>
          ))}
        </Card>
      )}
    </View>
  );
}

/* ================================================= caption formatter */

const CAPTION_TARGETS: TextLimitId[] = ["instagram-caption", "linkedin-post", "tiktok-caption", "facebook-post", "threads-post", "x-post"];

const CAPTION_SAMPLE = `Three things I wish I knew before my first solo trip

1. Pack half of what you think you need.
2. Book the first night, wing the rest.


3. Talk to the people running your guesthouse. They know everything.

Which one surprised you? Tell me below #travel #SoloTravel #travel #backpacking #TravelTips #India #wanderlust`;

/** Spacer characters made visible for checking. */
const showSpacers = (s: string) => s.replace(/⠀/g, "⠿").replace(/​/g, "¦");

export function CaptionFormatter() {
  const c = useTheme();
  const [target, setTarget] = useState<TextLimitId>("instagram-caption");
  const [input, setInput] = useState("");
  const [o, setO] = useState(DEFAULT_CAPTION_OPTIONS);
  const [capTags, setCapTags] = useState(true);
  const [reveal, setReveal] = useState(false);
  const limit = LIMIT_BY_ID.get(target)!;
  const tagRule = HASHTAG_RULE_BY_PLATFORM.get(limit.platform);
  const cap = tagRule?.max;
  const result = formatCaption(input, { ...o, maxHashtags: o.hashtagsToEnd && capTags ? cap : undefined });
  const length = countFor(limit, result.text);
  const tagCount = o.hashtagsToEnd ? result.hashtags.length : countHashtags(result.text);
  const preview = limit.visible ? visiblePart(result.text, limit.visible) : { shown: result.text, hidden: "" };
  const set = <K extends keyof typeof o>(k: K, v: (typeof o)[K]) => setO((p) => ({ ...p, [k]: v }));

  return (
    <View style={{ gap: 14 }}>
      <Card>
        <Field label="Platform">
          <Select title="Platform" value={target} onChange={setTarget} options={CAPTION_TARGETS.map((id) => ({ value: id, label: LIMIT_BY_ID.get(id)!.label }))} />
        </Field>
        <Field label="Blank-line spacer" hint={SPACERS[o.spacer].hint}>
          <Select title="Blank-line spacer" value={o.spacer} onChange={(v: SpacerKind) => set("spacer", v)} options={(Object.keys(SPACERS) as SpacerKind[]).map((k) => ({ value: k, label: SPACERS[k].label }))} />
        </Field>
        <Toggle label="Trim line ends" checked={o.trimLines} onChange={(v) => set("trimLines", v)} />
        <Toggle label="One blank line max" checked={o.collapseBlank} onChange={(v) => set("collapseBlank", v)} />
        <Toggle label="Remove duplicate hashtags" checked={o.dedupeHashtags} onChange={(v) => set("dedupeHashtags", v)} />
        <Toggle label="Move hashtags to the end" checked={o.hashtagsToEnd} onChange={(v) => set("hashtagsToEnd", v)} />
        {o.hashtagsToEnd ? <Toggle label="Dotted gap before hashtags" checked={o.hashtagGap} onChange={(v) => set("hashtagGap", v)} /> : null}
        {o.hashtagsToEnd && cap !== undefined ? <Toggle label={`Keep only ${cap}`} checked={capTags} onChange={setCapTags} /> : null}
        <TemplateSelect title={`Caption templates (${CAPTION_TEMPLATES.length})`} items={CAPTION_TEMPLATES} onPick={(t) => setInput(t.body)} />
      </Card>
      <TextBox label="Your caption" value={input} onChange={setInput} sample={CAPTION_SAMPLE} placeholder="Paste or type your caption. Blank lines, hashtags and emoji are all fine." />
      <PlaceholderNote text={input} />
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="label">Formatted caption</T>
          <Toggle label="Show spacers" checked={reveal} onChange={setReveal} />
        </Row>
        <View style={[chunky(c, "sm"), { boxShadow: "none", padding: 12, minHeight: 80 }]}>
          {result.text ? (
            <Text selectable accessibilityLiveRegion="polite" style={{ fontFamily: FONT.body, fontSize: 15, lineHeight: 21, color: c.ink }}>
              {reveal ? showSpacers(preview.shown) : preview.shown}
              {preview.hidden ? (
                <>
                  <Text style={{ backgroundColor: c.highlight, color: c.onPastel, fontFamily: FONT.bodyBold, fontSize: 12 }}> …more </Text>
                  <Text style={{ color: c.inkMuted }}>{reveal ? showSpacers(preview.hidden) : preview.hidden}</Text>
                </>
              ) : null}
            </Text>
          ) : (
            <T variant="small">The formatted caption appears here. Copy it and paste it straight into the app.</T>
          )}
        </View>
        <Row wrap>
          <CopyButton text={result.text} label="Copy caption" small={false} />
          <ShareTextButton text={result.text} fileName="caption.txt" label="Share" />
        </Row>
      </Card>
      <Card>
        <LimitMeter count={length} limit={limit.limit} label={limit.label} note={limit.note ?? `Limit at the time of writing (checked ${DATA_CHECKED}).`} />
        <T variant="small">
          {tagCount} hashtag{tagCount === 1 ? "" : "s"} · {result.spacedLines} blank line{result.spacedLines === 1 ? "" : "s"} kept with a spacer
          {result.duplicates.length ? ` · removed ${result.duplicates.length} duplicate${result.duplicates.length === 1 ? "" : "s"}` : ""}
        </T>
        {tagRule ? <T variant="small">{tagRule.advice}</T> : null}
      </Card>
      {result.overCap.length ? <Notice tone="warning">{`Left out ${result.overCap.length} hashtag${result.overCap.length === 1 ? "" : "s"} over the ${cap}-tag limit: ${result.overCap.map((t) => `#${t}`).join(" ")}`}</Notice> : null}
      {!o.hashtagsToEnd && cap !== undefined && tagCount > cap ? <Notice tone="warning">{`This caption has ${tagCount} hashtags; ${limit.label.split(" ")[0]} accepts at most ${cap}. Turn on “Move hashtags to the end” to keep only the first ${cap}.`}</Notice> : null}
    </View>
  );
}

/* ================================================= hashtag generator */

type HashMode = "generate" | "extract" | "mentions";

const HASH_SAMPLES: Record<HashMode, string> = {
  generate: "street food\nmumbai\nvada pav\nmonsoon evenings\nfood blogger\nindian snacks",
  extract: "Monsoon in Mumbai means one thing: vada pav. #MumbaiFood #StreetFood #monsoon\n\nBest spots near Dadar this week #mumbaifood #VadaPav #StreetFood #FoodBlogger\n\nRaining again. Chai time #monsoon #chai",
  mentions: "Huge thanks to @priya.cooks and @streetbites_mum for the tips! Shot on a phone, edited by @priya.cooks. Questions? Mail hello@example.com or ask @user@mastodon.social.",
};

export function HashtagGenerator() {
  const c = useTheme();
  const [mode, setMode] = useState<HashMode>("generate");
  const [input, setInput] = useState("");
  const [source, setSource] = useState<"list" | "text">("list");
  const [style, setStyle] = useState<TagStyle>("camel");
  const [accents, setAccents] = useState(false);
  const [format, setFormat] = useState<ListFormat>("space");
  const [platform, setPlatform] = useState<PlatformId>("instagram");
  const [removed, setRemoved] = useState<string[]>([]);
  const prefix = mode === "mentions" ? "@" : "#";
  const found = useMemo(() => (mode === "extract" ? extractHashtags(input) : mode === "mentions" ? extractMentions(input) : []), [mode, input]);
  const tags = useMemo(() => {
    const base = mode === "generate" ? (source === "list" ? hashtagsFromList(input, style, accents) : hashtagsFromText(input, style, accents)) : found.map((f) => f.value);
    const drop = new Set(removed.map((r) => r.toLocaleLowerCase()));
    return dedupe(base).filter((t) => !drop.has(t.toLocaleLowerCase()));
  }, [mode, source, input, style, accents, found, removed]);
  const counts = new Map(found.map((f) => [f.value.toLocaleLowerCase(), f.count]));
  const output = formatList(tags, format, prefix);
  const rule = HASHTAG_RULE_BY_PLATFORM.get(platform);
  const over = mode !== "mentions" && rule?.max !== undefined && tags.length > rule.max;

  return (
    <View style={{ gap: 14 }}>
      <Segmented
        value={mode}
        onChange={(m) => {
          setMode(m);
          setRemoved([]);
        }}
        options={[
          { value: "generate", label: "Make" },
          { value: "extract", label: "Extract #" },
          { value: "mentions", label: "Extract @" },
        ]}
      />
      <Card>
        {mode === "generate" ? (
          <>
            <Segmented
              label="Input is"
              value={source}
              onChange={setSource}
              options={[
                { value: "list", label: "Words or phrases" },
                { value: "text", label: "Free text" },
              ]}
            />
            <Field label="Style">
              <Select
                title="Style"
                value={style}
                onChange={setStyle}
                options={[
                  { value: "camel", label: "CamelCase (#StreetFood)" },
                  { value: "lower", label: "lowercase (#streetfood)" },
                  { value: "keep", label: "Keep my casing" },
                ]}
              />
            </Field>
            <Toggle label="Remove accents (é → e)" checked={accents} onChange={setAccents} />
          </>
        ) : null}
        <Field label="Output">
          <Select
            title="Output"
            value={format}
            onChange={setFormat}
            options={[
              { value: "space", label: "Space-separated" },
              { value: "lines", label: "One per line" },
              { value: "comma", label: "Comma-separated" },
            ]}
          />
        </Field>
        {mode !== "mentions" ? (
          <>
            <Field label="Platform">
              <Select title="Platform" value={platform} onChange={setPlatform} options={HASHTAG_RULES.map((r) => ({ value: r.platform, label: PLATFORM_NAMES[r.platform] }))} />
            </Field>
            <TemplateSelect
              title={`Starter sets (${HASHTAG_SETS.length})`}
              items={HASHTAG_SETS}
              onPick={(t) => {
                if (mode !== "generate" || source !== "list") {
                  setMode("generate");
                  setSource("list");
                  setRemoved([]);
                  setInput(t.phrases.join("\n"));
                } else setInput(addSet(input, t.phrases));
              }}
            />
          </>
        ) : null}
      </Card>
      <TextBox
        label={mode === "generate" ? (source === "list" ? "Words or phrases, one per line or comma-separated" : "Your text") : "Text to search"}
        value={input}
        onChange={setInput}
        sample={HASH_SAMPLES[mode]}
        minHeight={120}
      />
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="label">
            {tags.length} {mode === "mentions" ? "mention" : "hashtag"}
            {tags.length === 1 ? "" : "s"}
          </T>
          {removed.length ? <Button small kind="ghost" title={`Restore ${removed.length}`} onPress={() => setRemoved([])} /> : null}
        </Row>
        <Row wrap gap={6}>
          {tags.map((t) => (
            <Pressable
              key={t}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${prefix}${t}`}
              onPress={() => setRemoved((r) => [...r, t])}
              style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 2, borderColor: c.border, backgroundColor: c.accentSoft }}
            >
              <Text style={{ fontFamily: FONT.bodyBold, fontSize: 13, color: c.ink }}>
                {prefix}
                {t}
                {counts.get(t.toLocaleLowerCase()) && counts.get(t.toLocaleLowerCase())! > 1 ? ` ×${counts.get(t.toLocaleLowerCase())}` : ""}
              </Text>
              <X size={12} color={c.ink} />
            </Pressable>
          ))}
        </Row>
        {!tags.length ? <T variant="small">{mode === "generate" ? "Type a few words to turn into hashtags." : "Paste text to pull them out."}</T> : null}
        <Row wrap>
          <CopyButton text={output} label="Copy all" small={false} />
          <ShareTextButton text={output} fileName={mode === "mentions" ? "mentions.txt" : "hashtags.txt"} label="Share" />
        </Row>
      </Card>
      {mode !== "mentions" && rule ? <Notice tone={over ? "warning" : "info"}>{over ? `${tags.length} tags is over ${PLATFORM_NAMES[platform]}'s limit of ${rule.max}. ${rule.advice}` : rule.advice}</Notice> : null}
    </View>
  );
}

/* =================================================== thread splitter */

const THREAD_SAMPLE = `Most people think a budget is about cutting back. It isn't. A budget is a plan for where your money goes before it goes there.

Start with what actually came in last month, after tax. Not what you hope to earn. The real number.

Then list the fixed costs: rent, EMIs, insurance, school fees, phone and internet. These are the bills you can't skip.

Whatever is left is what you get to decide on. Split it into three buckets: needs like groceries and fuel, wants like eating out and shopping, and future you, which means savings and investments.

A simple rule of thumb is 50/30/20, but treat it as a starting point. If rent eats half your income, the ratio has to bend.

The trick that makes it stick: move the savings on payday, automatically. If the money never sits in your spending account, you never miss it.
---
Track for one month without judging yourself. You'll be surprised where the small amounts go. Then adjust, and do it again next month.`;

export function ThreadSplitter() {
  const c = useTheme();
  const [platform, setPlatform] = useState<ThreadPlatform>("x");
  const [custom, setCustom] = useState(280);
  const [numbering, setNumbering] = useState<Numbering>("slash");
  const [position, setPosition] = useState<"start" | "end">("end");
  const [input, setInput] = useState("");
  const p = platform === "custom" ? { label: "Custom", limit: Number.isFinite(custom) ? custom : 280, weighted: false } : THREAD_PLATFORMS[platform];
  const limit = Math.max(20, Math.min(100_000, Math.round(p.limit)));
  const posts = useMemo(() => splitThread(input, { limit, weighted: p.weighted, numbering, position }), [input, limit, p.weighted, numbering, position]);
  const all = posts.map((x) => x.text).join("\n\n");

  return (
    <View style={{ gap: 14 }}>
      <Card>
        <Field label="Platform">
          <Select
            title="Platform"
            value={platform}
            onChange={setPlatform}
            options={[...Object.entries(THREAD_PLATFORMS).map(([k, v]) => ({ value: k as ThreadPlatform, label: `${v.label} · ${v.limit}` })), { value: "custom" as ThreadPlatform, label: "Custom limit" }]}
          />
        </Field>
        {platform === "custom" ? (
          <Field label="Characters per post">
            <NumberField value={custom} integer onChange={setCustom} />
          </Field>
        ) : null}
        <Segmented
          label="Numbering"
          value={numbering}
          onChange={setNumbering}
          options={[
            { value: "slash", label: "1/7" },
            { value: "paren", label: "(1/7)" },
            { value: "short", label: "1/" },
            { value: "none", label: "None" },
          ]}
        />
        {numbering !== "none" ? (
          <Segmented
            label="Number goes"
            value={position}
            onChange={setPosition}
            options={[
              { value: "end", label: "At the end" },
              { value: "start", label: "At the start" },
            ]}
          />
        ) : null}
        <TemplateSelect title={`Thread templates (${THREAD_TEMPLATES.length})`} items={THREAD_TEMPLATES} onPick={(t) => setInput(t.body)} />
      </Card>
      <TextBox label="Your text" value={input} onChange={setInput} sample={THREAD_SAMPLE} placeholder={"Paste your long post, notes or article.\n\nBlank lines mark paragraphs. A line with only --- starts a new post."} />
      <PlaceholderNote text={input} />
      <Row style={{ justifyContent: "space-between" }}>
        <T variant="heading">{posts.length ? `${posts.length} post${posts.length === 1 ? "" : "s"}` : "Thread"}</T>
        <Row>
          <CopyButton text={all} label="Copy all" />
          <ShareTextButton text={all} fileName="thread.txt" label="Share" />
        </Row>
      </Row>
      {posts.map((post, i) => {
        const pct = post.length / limit;
        return (
          <Card key={i} style={{ gap: 8 }}>
            <Text selectable style={{ fontFamily: FONT.body, fontSize: 15, lineHeight: 21, color: c.ink }}>
              {post.text}
            </Text>
            <Row style={{ justifyContent: "space-between" }}>
              <T variant="small" color={pct > 1 ? c.danger : undefined}>
                {num(post.length)} / {num(limit)}
              </T>
              <CopyButton text={post.text} label={`Copy ${i + 1}`} />
            </Row>
          </Card>
        );
      })}
      <T variant="small">
        Posts break at paragraphs first, then lines, sentences and words; links and words are never cut unless a single word is longer than a post.
        {p.weighted ? " X counting applies: every link counts as 23 characters, and emoji and CJK characters as 2." : ""}
      </T>
    </View>
  );
}

/* ================================================ YouTube tag helper */

const YT_SAMPLE = {
  title: "Mumbai Vada Pav at Home: Easy Street Food Recipe",
  description:
    "Make crisp, spicy Mumbai vada pav at home in about 30 minutes, with green chutney and dry garlic chutney from scratch.\n\nWhat you'll learn:\n- How to keep the potato filling soft but not mushy\n- The right batter for a crisp coating\n- Two chutneys that make it taste like the street stalls\n\nIngredients and printable recipe: https://example.com/vada-pav\n\n#vadapav #streetfood #mumbaifood",
  tags: ["vada pav", "vada pav recipe", "mumbai street food"],
  chapters: "0:00 Intro\n0:42 Potato filling\n3:15 Green chutney\n5:30 Dry garlic chutney\n7:05 Batter and frying\n10:20 Assembling and tasting",
  length: "12:08",
};

function Checks({ items }: { items: Check[] }) {
  const c = useTheme();
  return (
    <View style={{ gap: 6 }} accessibilityLiveRegion="polite">
      {items.map((ch, i) => (
        <View key={i} style={{ padding: 8, borderRadius: RADIUS.sm, borderWidth: 2, borderColor: c.border, backgroundColor: ch.level === "ok" ? c.successSoft : ch.level === "warn" ? c.warnSoft : c.dangerSoft }}>
          <T variant="small" color={c.ink}>
            {ch.level === "ok" ? "✓ " : ch.level === "warn" ? "! " : "✕ "}
            {ch.text}
          </T>
        </View>
      ))}
    </View>
  );
}

export function YoutubeTagGenerator() {
  const c = useTheme();
  const [tab, setTab] = useState<"tags" | "title" | "description" | "chapters">("tags");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [chapters, setChapters] = useState("");
  const [length, setLength] = useState("");
  const [note, setNote] = useState("");
  const tagLen = tagsLength(tags);
  const tagText = tags.join(", ");
  const ideas = useMemo(() => suggestTags(title, description).filter((s) => !tags.some((t) => t.toLocaleLowerCase() === s.toLocaleLowerCase())), [title, description, tags]);
  const parsed = useMemo(() => parseChapters(chapters), [chapters]);
  const videoSeconds = parseTime(length) ?? undefined;
  const chProblems = useMemo(() => (chapters.trim() ? chapterProblems(parsed.entries, videoSeconds) : []), [chapters, parsed, videoSeconds]);
  const hashtags = useMemo(() => descriptionHashtags(description), [description]);
  const addTags = (list: string[]) => {
    const r = mergeTags(tags, list);
    setTags(r.tags);
    setNote(r.skipped.length ? `${r.skipped.length} tag${r.skipped.length > 1 ? "s" : ""} didn't fit in the ${TAGS_LIMIT}-character budget: ${r.skipped.join(", ")}` : "");
  };
  const titleField = (
    <Field label={`Video title (${num(graphemeCount(title))}/${TITLE_LIMIT})`}>
      <TextField value={title} onChangeText={setTitle} placeholder="e.g. Mumbai vada pav at home" />
    </Field>
  );

  return (
    <View style={{ gap: 14 }}>
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: "tags", label: "Tags" },
          { value: "title", label: "Title" },
          { value: "description", label: "Description" },
          { value: "chapters", label: "Chapters" },
        ]}
      />
      <Row wrap>
        <Button
          small
          kind="secondary"
          icon={FileText}
          title="Sample"
          onPress={() => {
            setTitle(YT_SAMPLE.title);
            setDescription(YT_SAMPLE.description);
            setTags(YT_SAMPLE.tags);
            setChapters(YT_SAMPLE.chapters);
            setLength(YT_SAMPLE.length);
            setNote("");
          }}
        />
        <Button
          small
          kind="ghost"
          icon={Eraser}
          title="Clear all"
          onPress={() => {
            setTitle("");
            setDescription("");
            setTags([]);
            setChapters("");
            setLength("");
            setNote("");
          }}
        />
      </Row>

      {tab === "tags" ? (
        <>
          <Card>
            {titleField}
            <Field label="Add tags" hint="Separate with commas. Press Add or the return key.">
              <Row>
                <TextField
                  style={{ flex: 1 }}
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="e.g. vada pav, street food"
                  returnKeyType="done"
                  onSubmitEditing={() => {
                    addTags(parseTags(draft));
                    setDraft("");
                  }}
                />
                <Button
                  small
                  icon={Plus}
                  title="Add"
                  disabled={!draft.trim()}
                  onPress={() => {
                    addTags(parseTags(draft));
                    setDraft("");
                  }}
                />
              </Row>
            </Field>
            <LimitMeter count={tagLen} limit={TAGS_LIMIT} label="Tag budget" note="Commas count, and a tag with spaces counts its quotes." />
            <Row wrap gap={6}>
              {tags.map((t) => (
                <Pressable
                  key={t}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove tag ${t}`}
                  onPress={() => setTags((x) => x.filter((y) => y !== t))}
                  style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 2, borderColor: c.border, backgroundColor: c.accentSoft }}
                >
                  <Text style={{ fontFamily: FONT.bodyBold, fontSize: 13, color: c.ink }}>
                    {t} <Text style={{ color: c.inkMuted, fontSize: 11 }}>{tagCost(t)}</Text>
                  </Text>
                  <X size={12} color={c.ink} />
                </Pressable>
              ))}
            </Row>
            {note ? <Notice tone="warning">{note}</Notice> : null}
            <Row wrap>
              <CopyButton text={tagText} label="Copy tags" small={false} />
              {tags.length ? <Button small kind="ghost" title="Clear tags" onPress={() => setTags([])} /> : null}
            </Row>
          </Card>
          <Card>
            <T variant="label">Ideas from your title and description ({ideas.length})</T>
            {ideas.length ? (
              <>
                <Row wrap gap={6}>
                  {ideas.map((s) => (
                    <Chip key={s} label={`+ ${s}`} onPress={() => addTags([s])} />
                  ))}
                </Row>
                <Button small kind="secondary" title="Add all ideas" onPress={() => addTags(ideas)} />
              </>
            ) : (
              <T variant="small">Type a title (and a description) to get keyword ideas. They're picked from your own words, on this phone.</T>
            )}
          </Card>
        </>
      ) : null}

      {tab === "title" ? (
        <Card>
          {titleField}
          <View style={[chunky(c, "sm"), { boxShadow: "none", padding: 10, gap: 4 }]} accessible accessibilityLabel="How the title shows in search">
            <View style={{ height: 90, borderRadius: 8, backgroundColor: c.borderSubtle, alignItems: "flex-end", justifyContent: "flex-end", padding: 6 }}>
              <Text style={{ backgroundColor: "#000", color: "#fff", fontSize: 11, paddingHorizontal: 4, borderRadius: 3 }}>{length || "10:24"}</Text>
            </View>
            <T variant="bodyBold">{truncateAt(title || "Your video title", TITLE_VISIBLE).shown}</T>
            <T variant="small">Your channel · 1.2K views · 1 day ago</T>
          </View>
          <Checks items={titleChecks(title)} />
        </Card>
      ) : null}

      {tab === "description" ? (
        <>
          <Card>
            <TemplateSelect
              title={`Description templates (${YOUTUBE_TEMPLATES.length})`}
              items={YOUTUBE_TEMPLATES}
              onPick={(t) => setDescription(applyYoutubeTemplate(t, { title, tags, chapters }))}
            />
            <Field label={`Description (${num(graphemeCount(description))}/${num(DESCRIPTION_LIMIT)})`}>
              <TextField value={description} onChangeText={setDescription} multiline style={{ minHeight: 180 }} placeholder="What the video is about, links, chapters, hashtags…" />
            </Field>
            <PlaceholderNote text={description} />
            <T variant="small">Above “…more” (about {DESCRIPTION_VISIBLE} characters):</T>
            <T>{truncateAt(description.replace(/\s+/g, " ") || "The start of your description appears here.", DESCRIPTION_VISIBLE).shown}</T>
            {hashtags.length ? <T variant="small">Hashtags shown above the title: {hashtags.slice(0, 3).map((h) => `#${h}`).join(" ")}</T> : null}
            <Row wrap>
              <CopyButton text={description} label="Copy description" small={false} />
              <ShareTextButton text={description} fileName="description.txt" label="Share" />
            </Row>
          </Card>
          <Checks items={descriptionChecks(description)} />
        </>
      ) : null}

      {tab === "chapters" ? (
        <Card>
          <Field label="Chapters" hint="One per line: 0:00 Intro. The first must start at 0:00.">
            <TextField value={chapters} onChangeText={setChapters} multiline style={{ minHeight: 140 }} placeholder={"0:00 Intro\n1:30 First step"} autoCapitalize="none" />
          </Field>
          <Field label="Video length (optional)">
            <TextField value={length} onChangeText={setLength} placeholder="e.g. 12:08" keyboardType="numbers-and-punctuation" />
          </Field>
          {parsed.ignored.length ? <Notice tone="warning">{`Ignored ${parsed.ignored.length} line${parsed.ignored.length === 1 ? "" : "s"} without a timestamp: ${parsed.ignored.join(" · ")}`}</Notice> : null}
          {chapters.trim() ? (chProblems.length ? <Checks items={chProblems.map((t) => ({ level: "error" as const, text: t }))} /> : <Checks items={[{ level: "ok", text: `${parsed.entries.length} chapters. YouTube will show them on the progress bar.` }]} />) : null}
          <T variant="mono">{formatChapters(parsed.entries)}</T>
          <Row wrap>
            <CopyButton text={formatChapters(parsed.entries)} label="Copy chapters" small={false} />
            <Button small kind="secondary" title="Put in description" disabled={!parsed.entries.length} onPress={() => (setDescription(putChaptersInDescription(description, parsed.entries)), setTab("description"))} />
          </Row>
        </Card>
      ) : null}
    </View>
  );
}

/* ===================================================== bio generator */

const EMPTY_BIO: BioFields = { role: "", topics: "", audience: "", location: "", proof: "", cta: "" };
const SAMPLE_BIO: BioFields = { role: "Food photographer", topics: "street food, monsoon recipes", audience: "home cooks", location: "Mumbai", proof: "Shot for 40+ cafés", cta: "New recipe every Friday" };
const BIO_FIELDS: { key: keyof BioFields; label: string; placeholder: string }[] = [
  { key: "role", label: "What you are", placeholder: "e.g. Product designer, Yoga teacher" },
  { key: "topics", label: "What you post about", placeholder: "e.g. UX tips, design systems" },
  { key: "audience", label: "Who it's for", placeholder: "e.g. early-stage founders" },
  { key: "location", label: "Where you are", placeholder: "e.g. Bengaluru" },
  { key: "proof", label: "Something that builds trust", placeholder: "e.g. 10 years at Acme, 50K readers" },
  { key: "cta", label: "Call to action", placeholder: "e.g. Free guide below, DM for collabs" },
];

export function BioGenerator() {
  const c = useTheme();
  const [target, setTarget] = useState<TextLimitId>("instagram-bio");
  const [layout, setLayout] = useState<BioLayout>("lines");
  const [fields, setFields] = useState<BioFields>(EMPTY_BIO);
  const [bio, setBio] = useState("");
  const limit = limitFor(target);
  const label = LIMIT_BY_ID.get(target)?.label ?? "Bio";
  const ideas = useMemo(() => generateBios(fields, layout === "lines" && target === "linkedin-headline" ? "pipes" : layout), [fields, layout, target]);
  const filled = Object.values(fields).some((v) => v.trim());

  return (
    <View style={{ gap: 14 }}>
      <Card>
        <Field label="Platform">
          <Select title="Platform" value={target} onChange={setTarget} options={BIO_TARGETS.map((id) => ({ value: id, label: `${LIMIT_BY_ID.get(id)!.label} (${limitFor(id)})` }))} />
        </Field>
        <Segmented
          label="Layout"
          value={layout}
          onChange={setLayout}
          options={[
            { value: "lines", label: "Lines" },
            { value: "pipes", label: "A | B" },
            { value: "dots", label: "A · B" },
            { value: "sentence", label: "Sentences" },
          ]}
        />
        <TemplateSelect title={`Bio templates (${BIO_TEMPLATES.length})`} items={BIO_TEMPLATES} onPick={(t) => setBio(applyBioTemplate(t, fields))} />
      </Card>
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="label">About you</T>
          <Row>
            <Button small kind="secondary" icon={FileText} title="Sample" onPress={() => setFields(SAMPLE_BIO)} />
            {filled ? <Button small kind="ghost" icon={Eraser} title="Clear" onPress={() => setFields(EMPTY_BIO)} /> : null}
          </Row>
        </Row>
        {BIO_FIELDS.map((f) => (
          <Field key={f.key} label={f.label}>
            <TextField value={fields[f.key]} placeholder={f.placeholder} onChangeText={(v) => setFields((p) => ({ ...p, [f.key]: v }))} />
          </Field>
        ))}
        <T variant="small">Fill in what applies; empty fields are left out. Ideas update as you type.</T>
      </Card>
      <Card>
        <T variant="label">Your {label.toLowerCase()}</T>
        <TextField value={bio} onChangeText={setBio} multiline style={{ minHeight: 110 }} placeholder="Pick an idea below or write your own…" accessibilityLabel={`Your ${label}`} />
        <LimitMeter count={bioLength(bio)} limit={limit} label={label} note={LIMIT_BY_ID.get(target)?.note ?? "Emoji and accented letters count as one character."} />
        <PlaceholderNote text={bio} />
        <Row wrap>
          <CopyButton text={bio} label="Copy bio" small={false} />
        </Row>
      </Card>
      <T variant="heading">Ideas ({ideas.length})</T>
      {ideas.length ? (
        ideas.map((idea, i) => {
          const n = bioLength(idea);
          return (
            <Card key={i} style={{ gap: 8 }}>
              <Text selectable style={{ fontFamily: FONT.body, fontSize: 15, lineHeight: 21, color: c.ink }}>
                {idea}
              </Text>
              <Row style={{ justifyContent: "space-between" }}>
                <T variant="small" color={n > limit ? c.danger : undefined}>
                  {n}/{limit}
                  {n > limit ? " over" : ""}
                </T>
                <Button small kind="secondary" title="Use" accessibilityLabel={`Use idea ${i + 1}`} onPress={() => setBio(idea)} />
              </Row>
            </Card>
          );
        })
      ) : (
        <T variant="small">Fill in at least two fields, or press Sample, to see bio ideas.</T>
      )}
    </View>
  );
}
