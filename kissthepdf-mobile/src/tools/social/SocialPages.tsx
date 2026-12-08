import { Image } from "expo-image";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import { captureRef } from "react-native-view-shot";
import { ArrowDown, ArrowUp, Eye, Heart, MessageCircle, Plus, Repeat2, Share2, Trash2, X } from "lucide-react-native";
import { coverCrop } from "@web/features/tools/social/image-core";
import { buildLinkPage, initials, normalizeUrl, type ButtonShadow, type LinkItem, type PageBackground, type PageTheme } from "@web/features/tools/social/bio-core";
import { countFor, visiblePart } from "@web/features/tools/social/caption-core";
import { LINK_THEMES, type LinkTheme } from "@web/features/tools/social/linkinbio-templates";
import { LIMIT_BY_ID, type TextLimitId } from "@web/features/tools/social/platforms";
import { FONT_STACKS } from "@web/features/tools/social/tpl-visual-fonts";
import { CopyButton } from "@/kit/results";
import { errorMessage, previewFile, readBytes, shareFile, writeResult } from "@/lib/files";
import { SaveToPhotosButton } from "../shared/SaveToPhotos";
import { useTheme } from "@/theme/theme";
import { FONT } from "@/theme/tokens";
import { Button, Card, Chip, Field, IconButton, Notice, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { LimitMeter } from "./SocialText";
import type { SvgImage } from "./svg-canvas";
import { ColorField, PhotoButtons, useShotRef } from "./ui";

/* ======================================================= post preview */

type Kind = "x" | "linkedin" | "instagram" | "facebook" | "link";
const KINDS: { value: Kind; label: string; limit: TextLimitId }[] = [
  { value: "x", label: "X", limit: "x-post" },
  { value: "linkedin", label: "LinkedIn", limit: "linkedin-post" },
  { value: "instagram", label: "Instagram", limit: "instagram-caption" },
  { value: "facebook", label: "Facebook", limit: "facebook-post" },
  { value: "link", label: "Link card", limit: "facebook-post" },
];

const SAMPLE_TEXT =
  "We just shipped dark mode for the whole app.\n\nIt took three tries to get the contrast right, and a lot of feedback from people who read at night. Thanks @nightowls for testing early builds.\n\nTry it today: example.com/dark #DarkMode #ProductDesign";

const RICH_RE = /((?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|org|net|io|co|in|dev|app|ai|me)(?:\/\S*)?|(?<![\p{L}\p{N}_])[#@][\p{L}\p{M}\p{N}_.]+)/giu;

/** Links, #hashtags and @mentions in the platform's link colour (the web's Rich). */
function Rich({ text, color, link }: { text: string; color: string; link: string }) {
  const parts = text.split(RICH_RE);
  return (
    <Text style={{ color }}>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <Text key={i} style={{ color: link }}>
            {p}
          </Text>
        ) : (
          p
        )
      )}
    </Text>
  );
}

function Avatar({ uri, name, size = 40, square = false }: { uri: string | null; name: string; size?: number; square?: boolean }) {
  const ini =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => [...w][0] ?? "")
      .join("")
      .toUpperCase() || "?";
  const radius = square ? 6 : size / 2;
  return uri ? (
    <Image source={{ uri }} style={{ width: size, height: size, borderRadius: radius }} contentFit="cover" accessibilityIgnoresInvertColors />
  ) : (
    <View style={{ width: size, height: size, borderRadius: radius, backgroundColor: "#c9b8ff", alignItems: "center", justifyContent: "center" }}>
      <Text style={{ fontFamily: FONT.bodyBold, fontSize: size * 0.38, color: "#1a1625" }}>{ini}</Text>
    </View>
  );
}

function Collapsed({ text, visible, expanded, more, color, link }: { text: string; visible?: number; expanded: boolean; more: string; color: string; link: string }) {
  const { shown, hidden } = visible && !expanded ? visiblePart(text, visible) : { shown: text, hidden: "" };
  return (
    <Text style={{ fontSize: 14, lineHeight: 20 }}>
      <Rich text={shown.replace(/\s+$/, "")} color={color} link={link} />
      {hidden ? <Text style={{ color, opacity: 0.6 }}>{more}</Text> : null}
    </Text>
  );
}

export function SocialPostPreview() {
  const c = useTheme();
  const [kind, setKind] = useState<Kind>("x");
  const [name, setName] = useState("Asha Rao");
  const [handle, setHandle] = useState("asharao");
  const [headline, setHeadline] = useState("Product designer · Building calm software");
  const [text, setText] = useState(SAMPLE_TEXT);
  const [dark, setDark] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [avatar, setAvatar] = useState<SvgImage | null>(null);
  const [image, setImage] = useState<SvgImage | null>(null);
  const [link, setLink] = useState({ title: "Dark mode is here: easier on your eyes at night", description: "How we tuned contrast, colours and images for reading in the dark, and how to switch it on.", domain: "example.com" });
  const [err, setErr] = useState<string | null>(null);
  const shot = useShotRef();
  const def = KINDS.find((k) => k.value === kind)!;
  const limit = LIMIT_BY_ID.get(def.limit)!;
  const isLink = kind === "link";
  const length = isLink ? 0 : countFor(limit, text);
  const cleanHandle = handle.replace(/^@+/, "").trim() || "handle";
  const displayName = name.trim() || "Your name";
  const bg = dark ? "#0f0f14" : "#ffffff";
  const fg = dark ? "#f1f1f4" : "#0f1419";
  const muted = dark ? "#9ca3af" : "#536471";
  const linkColor = kind === "linkedin" ? (dark ? "#71b7fb" : "#0a66c2") : kind === "instagram" ? (dark ? "#e0f1ff" : "#00376b") : "#1d9bf0";
  const av = avatar?.uri ?? null;
  const img = image?.uri ?? null;
  const ratio = image ? image.naturalWidth / image.naturalHeight : 1;

  const actions = (icons: typeof Heart[]) => (
    <Row style={{ justifyContent: "space-between", paddingTop: 6 }}>
      {icons.map((I, i) => (
        <I key={i} size={18} color={muted} />
      ))}
    </Row>
  );

  let card: React.ReactNode;
  if (kind === "x") {
    card = (
      <Row gap={10} style={{ alignItems: "flex-start", padding: 12 }}>
        <Avatar uri={av} name={displayName} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text numberOfLines={1} style={{ color: fg, fontFamily: FONT.bodyBold, fontSize: 14 }}>
            {displayName} <Text style={{ color: muted, fontFamily: FONT.body }}>@{cleanHandle} · 2h</Text>
          </Text>
          <Collapsed text={text} visible={length > 280 ? 280 : undefined} expanded={expanded} more="… Show more" color={fg} link={linkColor} />
          {img ? <Image source={{ uri: img }} style={{ width: "100%", aspectRatio: Math.max(0.75, Math.min(1.91, ratio)), borderRadius: 14 }} contentFit="cover" /> : null}
          {actions([MessageCircle, Repeat2, Heart, Share2])}
        </View>
      </Row>
    );
  } else if (kind === "linkedin") {
    card = (
      <View style={{ gap: 8, paddingVertical: 12 }}>
        <Row gap={10} style={{ paddingHorizontal: 12, alignItems: "flex-start" }}>
          <Avatar uri={av} name={displayName} size={44} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: fg, fontFamily: FONT.bodyBold, fontSize: 14 }}>{displayName}</Text>
            <Text numberOfLines={1} style={{ color: muted, fontSize: 12 }}>
              {headline}
            </Text>
            <Text style={{ color: muted, fontSize: 12 }}>2h · 🌐</Text>
          </View>
        </Row>
        <View style={{ paddingHorizontal: 12 }}>
          <Collapsed text={text} visible={limit.visible} expanded={expanded} more="…more" color={fg} link={linkColor} />
        </View>
        {img ? <Image source={{ uri: img }} style={{ width: "100%", aspectRatio: Math.max(0.8, Math.min(1.91, ratio)) }} contentFit="cover" /> : null}
        <View style={{ paddingHorizontal: 12 }}>{actions([Heart, MessageCircle, Repeat2, Share2])}</View>
      </View>
    );
  } else if (kind === "instagram") {
    card = (
      <View style={{ gap: 8, paddingBottom: 12 }}>
        <Row gap={8} style={{ padding: 10 }}>
          <Avatar uri={av} name={displayName} size={32} />
          <Text style={{ color: fg, fontFamily: FONT.bodyBold, fontSize: 13 }}>{cleanHandle}</Text>
        </Row>
        {img ? <Image source={{ uri: img }} style={{ width: "100%", aspectRatio: Math.max(0.8, Math.min(1.91, ratio)) }} contentFit="cover" /> : <View style={{ width: "100%", aspectRatio: 1, backgroundColor: dark ? "#26262e" : "#efefef", alignItems: "center", justifyContent: "center" }}><Text style={{ color: muted }}>Add a photo</Text></View>}
        <View style={{ paddingHorizontal: 12, gap: 4 }}>
          {actions([Heart, MessageCircle, Share2])}
          <Text style={{ fontSize: 14, lineHeight: 20 }}>
            <Text style={{ color: fg, fontFamily: FONT.bodyBold }}>{cleanHandle} </Text>
            <Collapsed text={text} visible={limit.visible} expanded={expanded} more="… more" color={fg} link={linkColor} />
          </Text>
        </View>
      </View>
    );
  } else if (kind === "facebook") {
    card = (
      <View style={{ gap: 8, paddingVertical: 12 }}>
        <Row gap={10} style={{ paddingHorizontal: 12 }}>
          <Avatar uri={av} name={displayName} />
          <View>
            <Text style={{ color: fg, fontFamily: FONT.bodyBold, fontSize: 14 }}>{displayName}</Text>
            <Text style={{ color: muted, fontSize: 12 }}>2h · 🌐</Text>
          </View>
        </Row>
        <View style={{ paddingHorizontal: 12 }}>
          <Collapsed text={text} visible={limit.visible} expanded={expanded} more="… See more" color={fg} link={linkColor} />
        </View>
        {img ? <Image source={{ uri: img }} style={{ width: "100%", aspectRatio: Math.max(0.8, Math.min(1.91, ratio)) }} contentFit="cover" /> : null}
        <View style={{ paddingHorizontal: 12 }}>{actions([Heart, MessageCircle, Share2])}</View>
      </View>
    );
  } else {
    card = (
      <View style={{ margin: 12, borderRadius: 12, borderWidth: 1, borderColor: dark ? "#33333d" : "#e5e7eb", overflow: "hidden" }}>
        {img ? <Image source={{ uri: img }} style={{ width: "100%", aspectRatio: 1.91 }} contentFit="cover" /> : <View style={{ width: "100%", aspectRatio: 1.91, backgroundColor: dark ? "#26262e" : "#efefef", alignItems: "center", justifyContent: "center" }}><Text style={{ color: muted }}>1200×630 link image</Text></View>}
        <View style={{ padding: 10, gap: 2, backgroundColor: dark ? "#1b1b22" : "#f7f7f8" }}>
          <Text style={{ color: muted, fontSize: 11, textTransform: "uppercase" }}>{link.domain}</Text>
          <Text numberOfLines={2} style={{ color: fg, fontFamily: FONT.bodyBold, fontSize: 15 }}>
            {link.title}
          </Text>
          <Text numberOfLines={2} style={{ color: muted, fontSize: 13 }}>
            {link.description}
          </Text>
        </View>
      </View>
    );
  }

  const mockupFile = async () => writeResult(`${kind}-post-preview.png`, await readBytes(await captureRef(shot, { format: "png", result: "tmpfile" })), "image/png");

  return (
    <View style={{ gap: 14 }}>
      <Segmented value={kind} onChange={setKind} options={KINDS.map((k) => ({ value: k.value, label: k.label }))} />
      <View ref={shot} collapsable={false} accessible accessibilityLabel={`${def.label} post mock-up`} style={{ backgroundColor: bg, borderRadius: 12, borderWidth: 2, borderColor: c.border, overflow: "hidden" }}>
        {card}
      </View>
      <Row wrap>
        <Toggle label="Dark mode" checked={dark} onChange={setDark} />
        {!isLink ? <Toggle label="Expand “more”" checked={expanded} onChange={setExpanded} /> : null}
      </Row>
      <Row wrap>
        <Button
          small
          icon={Share2}
          title="Save mock-up as image"
          onPress={async () => {
            setErr(null);
            try {
              await shareFile(await mockupFile());
            } catch (e) {
              setErr(errorMessage(e));
            }
          }}
        />
        <SaveToPhotosButton files={async () => [await mockupFile()]} />
        <CopyButton text={isLink ? `${link.title}\n${link.description}` : text} label="Copy text" />
      </Row>
      {err ? <Notice tone="error">{err}</Notice> : null}
      {!isLink ? (
        <Card>
          <Field label="Post text">
            <TextField value={text} onChangeText={setText} multiline style={{ minHeight: 140 }} />
          </Field>
          <LimitMeter count={length} limit={limit.limit} label={limit.label} note={limit.note} />
        </Card>
      ) : (
        <Card>
          <Field label="Title">
            <TextField value={link.title} onChangeText={(v) => setLink((l) => ({ ...l, title: v }))} />
          </Field>
          <Field label="Description">
            <TextField value={link.description} multiline onChangeText={(v) => setLink((l) => ({ ...l, description: v }))} />
          </Field>
          <Field label="Domain">
            <TextField value={link.domain} autoCapitalize="none" onChangeText={(v) => setLink((l) => ({ ...l, domain: v }))} />
          </Field>
        </Card>
      )}
      <Card>
        <Field label="Name">
          <TextField value={name} onChangeText={setName} />
        </Field>
        <Field label="Handle">
          <TextField value={handle} autoCapitalize="none" onChangeText={setHandle} />
        </Field>
        {kind === "linkedin" ? (
          <Field label="Headline">
            <TextField value={headline} onChangeText={setHeadline} />
          </Field>
        ) : null}
        <T variant="label">Profile photo</T>
        <Row>
          <View style={{ flex: 1 }}>
            <PhotoButtons compact maxSide={256} label={avatar ? "Replace" : "Choose"} onPick={setAvatar} />
          </View>
          {avatar ? <IconButton icon={X} label="Remove profile photo" onPress={() => setAvatar(null)} /> : null}
        </Row>
        <T variant="label">{isLink ? "Link image" : "Post image"}</T>
        <Row>
          <View style={{ flex: 1 }}>
            <PhotoButtons compact maxSide={1600} label={image ? "Replace" : "Choose"} onPick={setImage} />
          </View>
          {image ? <IconButton icon={X} label="Remove image" onPress={() => setImage(null)} /> : null}
        </Row>
      </Card>
      <T variant="small">A local mock-up: nothing is fetched or posted. Real apps change their layouts often, so treat it as a close guide.</T>
    </View>
  );
}

/* ================================================== link in bio page */

const AVATAR_SIZE = 224;
const START: LinkItem[] = [
  { id: "a", label: "Latest video", url: "https://youtube.com/@yourchannel" },
  { id: "b", label: "Shop my presets", url: "example.com/shop" },
  { id: "c", label: "Email me", url: "hello@example.com" },
];
let nextId = 0;
const newId = () => `l${Date.now().toString(36)}${(nextId++).toString(36)}`;
const stackFor = (key: string) => (FONT_STACKS.find((f) => f.value === key) ?? FONT_STACKS[0]).stack;

/** The avatar as a small centre-cropped data URL so the exported page stays one light file. */
async function avatarDataUrl(img: SvgImage): Promise<string> {
  const r = coverCrop(img.naturalWidth, img.naturalHeight, AVATAR_SIZE, AVATAR_SIZE);
  const ctx = ImageManipulator.manipulate(img.uri)
    .crop({ originX: Math.round(r.x), originY: Math.round(r.y), width: Math.max(1, Math.round(r.w)), height: Math.max(1, Math.round(r.h)) })
    .resize({ width: AVATAR_SIZE, height: AVATAR_SIZE });
  const ref = await ctx.renderAsync();
  try {
    const saved = await ref.saveAsync({ format: SaveFormat.JPEG, compress: 0.86, base64: true });
    if (!saved.base64) throw new Error("The photo couldn't be prepared.");
    return `data:image/jpeg;base64,${saved.base64}`;
  } finally {
    ref.release();
    ctx.release();
  }
}

/** A native approximation of the page for the live preview (the exported HTML is the real thing). */
function PagePreview({ name, bio, avatar, links, theme }: { name: string; bio: string; avatar: string; links: LinkItem[]; theme: PageTheme }) {
  const radius = theme.shape === "pill" ? 999 : theme.shape === "rounded" ? 14 : 4;
  const shadow = theme.shadow === "hard" ? `4px 4px 0px 0px ${theme.text}` : theme.shadow === "soft" ? "0px 4px 12px 0px rgba(0,0,0,0.18)" : undefined;
  const bgImage = theme.background === "gradient" && theme.bg2 ? `linear-gradient(160deg, ${theme.bg}, ${theme.bg2})` : undefined;
  const valid = links.filter((l) => normalizeUrl(l.url));
  return (
    <View accessible accessibilityLabel="Page preview" style={{ borderRadius: 16, borderWidth: 2, borderColor: "#1a1625", overflow: "hidden", backgroundColor: theme.bg, experimental_backgroundImage: bgImage, paddingVertical: 28, paddingHorizontal: 18, alignItems: "center", gap: 10 }}>
      {avatar ? (
        <Image source={{ uri: avatar }} style={{ width: 84, height: 84, borderRadius: 42 }} />
      ) : (
        <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: theme.button, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: theme.buttonText, fontSize: 30, fontFamily: FONT.bodyExtra }}>{initials(name) || "?"}</Text>
        </View>
      )}
      <Text style={{ color: theme.text, fontSize: 20, fontFamily: FONT.bodyExtra, textAlign: "center" }}>{name.trim() || "Your name"}</Text>
      {bio.trim() ? <Text style={{ color: theme.text, opacity: 0.85, fontSize: 14, textAlign: "center", maxWidth: 280 }}>{bio.trim()}</Text> : null}
      <View style={{ alignSelf: "stretch", gap: 10, marginTop: 8 }}>
        {valid.map((l) => (
          <View key={l.id} style={{ paddingVertical: 12, paddingHorizontal: 14, borderRadius: radius, backgroundColor: theme.outline ? "transparent" : theme.button, borderWidth: 2, borderColor: theme.outline ? theme.text : theme.button, boxShadow: shadow }}>
            <Text numberOfLines={2} style={{ textAlign: "center", fontFamily: FONT.bodyBold, color: theme.outline ? theme.text : theme.buttonText }}>
              {l.label || l.url}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function LinkInBioBuilder() {
  const [name, setName] = useState("Priya Sharma");
  const [bio, setBio] = useState("Food photographer in Mumbai.\nNew recipe every Friday.");
  const [description, setDescription] = useState("");
  const [avatar, setAvatar] = useState("");
  const [links, setLinks] = useState<LinkItem[]>(START);
  const [themeId, setThemeId] = useState<string>(LINK_THEMES[0].id);
  const [colors, setColors] = useState({ bg: LINK_THEMES[0].bg, text: LINK_THEMES[0].text, button: LINK_THEMES[0].button, buttonText: LINK_THEMES[0].buttonText });
  const [bg2, setBg2] = useState("#ff9ccf");
  const [background, setBackground] = useState<PageBackground>("solid");
  const [shadow, setShadow] = useState<ButtonShadow>("none");
  const [shape, setShape] = useState<PageTheme["shape"]>("pill");
  const [outline, setOutline] = useState(false);
  const [font, setFont] = useState("sans");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const theme: PageTheme = { ...colors, shape, outline, font: stackFor(font), bg2, background, shadow };
  const html = buildLinkPage({ name, bio, avatar, links, theme, description });
  const bad = links.filter((l) => l.url.trim() && !normalizeUrl(l.url));
  const groups = useMemo(() => [...new Set(LINK_THEMES.map((t) => t.group ?? ""))], []);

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
  const setLink = (id: string, k: "label" | "url", v: string) => setLinks((ls) => ls.map((l) => (l.id === id ? { ...l, [k]: v } : l)));
  const move = (i: number, d: number) =>
    setLinks((ls) => {
      const j = i + d;
      if (j < 0 || j >= ls.length) return ls;
      const next = [...ls];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const fileName = `${(name.trim() || "links").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "links"}.html`;

  return (
    <View style={{ gap: 14 }}>
      <PagePreview name={name} bio={bio} avatar={avatar} links={links} theme={theme} />
      <Row wrap>
        <Button
          icon={Share2}
          title="Save HTML page"
          busy={busy}
          onPress={async () => {
            setBusy(true);
            setErr(null);
            try {
              await shareFile(writeResult(fileName, html, "text/html"));
            } catch (e) {
              setErr(errorMessage(e));
            } finally {
              setBusy(false);
            }
          }}
        />
        <Button kind="secondary" icon={Eye} title="Open" accessibilityLabel="Open the page in the viewer" onPress={() => previewFile(writeResult(fileName, html, "text/html")).catch((e) => setErr(errorMessage(e)))} />
      </Row>
      <T variant="small">One self-contained file: no scripts, no trackers, no external requests. Host it anywhere (GitHub Pages, Netlify, your own site) and put that link in your bio. {(html.length / 1024).toFixed(1)} KB.</T>
      {err ? <Notice tone="error">{err}</Notice> : null}

      <Card>
        <T variant="label">Theme ({LINK_THEMES.length})</T>
        {groups.map((g) => (
          <View key={g} style={{ gap: 6 }}>
            <T variant="small">{g}</T>
            <Row wrap gap={6}>
              {LINK_THEMES.filter((t) => t.group === g).map((t) => (
                <Chip key={t.id} label={t.name} active={t.id === themeId} color={t.button === "#ffffff" ? t.bg : undefined} onPress={() => applyTheme(t)} />
              ))}
            </Row>
          </View>
        ))}
        {LINK_THEMES.find((t) => t.id === themeId)?.description ? <T variant="small">{LINK_THEMES.find((t) => t.id === themeId)!.description}</T> : null}
      </Card>

      <Card>
        <Field label="Name">
          <TextField value={name} onChangeText={setName} />
        </Field>
        <Field label="Bio">
          <TextField value={bio} onChangeText={setBio} multiline style={{ minHeight: 72 }} />
        </Field>
        <Field label="Page description (optional)" hint="For search engines and link previews. Defaults to your bio.">
          <TextField value={description} onChangeText={setDescription} />
        </Field>
        <T variant="label">Profile photo</T>
        <Row>
          <View style={{ flex: 1 }}>
            <PhotoButtons
              compact
              maxSide={1200}
              label={avatar ? "Replace photo" : "Choose photo"}
              onPick={async (img) => {
                try {
                  setAvatar(await avatarDataUrl(img));
                } catch (e) {
                  setErr(errorMessage(e));
                }
              }}
            />
          </View>
          {avatar ? <IconButton icon={X} label="Remove profile photo" onPress={() => setAvatar("")} /> : null}
        </Row>
        <T variant="small">Embedded in the page at {AVATAR_SIZE}×{AVATAR_SIZE} px.</T>
      </Card>

      <Card>
        <T variant="label">Links ({links.length})</T>
        {links.map((l, i) => (
          <View key={l.id} style={{ gap: 6, paddingBottom: 8 }}>
            <Row>
              <T variant="bodyBold" style={{ flex: 1 }}>
                Link {i + 1}
              </T>
              <IconButton icon={ArrowUp} label={`Move link ${i + 1} up`} onPress={() => move(i, -1)} />
              <IconButton icon={ArrowDown} label={`Move link ${i + 1} down`} onPress={() => move(i, 1)} />
              <IconButton icon={Trash2} label={`Delete link ${i + 1}`} onPress={() => setLinks((ls) => ls.filter((x) => x.id !== l.id))} />
            </Row>
            <TextField value={l.label} placeholder="Button text" accessibilityLabel={`Link ${i + 1} text`} onChangeText={(v) => setLink(l.id, "label", v)} />
            <TextField value={l.url} placeholder="https://…, email or phone" autoCapitalize="none" keyboardType="url" accessibilityLabel={`Link ${i + 1} address`} onChangeText={(v) => setLink(l.id, "url", v)} />
          </View>
        ))}
        <Button small kind="secondary" icon={Plus} title="Add link" onPress={() => setLinks((ls) => [...ls, { id: newId(), label: "", url: "" }])} />
        {bad.length ? <Notice tone="warning">{`${bad.length} link${bad.length === 1 ? " isn't" : "s aren't"} a web address, email or phone number and won't be on the page.`}</Notice> : null}
      </Card>

      <Card>
        <ColorField label="Background" value={colors.bg} onChange={(v) => setColors((x) => ({ ...x, bg: v }))} />
        <Field label="Background style">
          <Select
            title="Background style"
            value={background}
            onChange={setBackground}
            options={[
              { value: "solid", label: "Solid" },
              { value: "gradient", label: "Gradient" },
              { value: "dots", label: "Dots" },
              { value: "grid", label: "Grid" },
              { value: "stripes", label: "Stripes" },
              { value: "glow", label: "Glow" },
            ]}
          />
        </Field>
        {background === "gradient" || background === "glow" ? <ColorField label="Second colour" value={bg2} onChange={setBg2} /> : null}
        <ColorField label="Text" value={colors.text} onChange={(v) => setColors((x) => ({ ...x, text: v }))} />
        <ColorField label="Buttons" value={colors.button} onChange={(v) => setColors((x) => ({ ...x, button: v }))} />
        <ColorField label="Button text" value={colors.buttonText} onChange={(v) => setColors((x) => ({ ...x, buttonText: v }))} />
        <Segmented
          label="Button shape"
          value={shape}
          onChange={setShape}
          options={[
            { value: "pill", label: "Pill" },
            { value: "rounded", label: "Rounded" },
            { value: "square", label: "Square" },
          ]}
        />
        <Segmented
          label="Button shadow"
          value={shadow}
          onChange={setShadow}
          options={[
            { value: "none", label: "None" },
            { value: "soft", label: "Soft" },
            { value: "hard", label: "Hard" },
          ]}
        />
        <Toggle label="Outlined buttons" checked={outline} onChange={setOutline} />
        <Field label="Font" hint="The page uses the visitor's own system fonts, so it loads instantly.">
          <Select title="Font" value={font} onChange={setFont} options={FONT_STACKS.map((f) => ({ value: f.value, label: f.label }))} />
        </Field>
      </Card>
    </View>
  );
}
