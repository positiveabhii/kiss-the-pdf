import { useMemo, useState } from "react";
import { useWindowDimensions, View } from "react-native";
import { X } from "lucide-react-native";
import { fitWithin, sizeError } from "@web/features/tools/social/image-core";
import { ratioLabel, SIZE_BY_ID } from "@web/features/tools/social/platforms";
import { POST_TEMPLATE_BY_ID, POST_TEMPLATES, type PostTemplate } from "@web/features/tools/social/post-templates";
import { LAYOUT_FIELDS, POST_LAYOUTS, type PostDesign, type PostLayout } from "@web/features/tools/social/tpl-visual-post";
import { PATTERN_LABELS, PATTERNS, type Pattern } from "@web/features/tools/social/tpl-visual-patterns";
import { Button, Card, Chip, Field, Notice, NumberField, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { useTemplateFonts } from "./fonts";
import { MOBILE_FONT_OPTIONS, postSvg } from "./render";
import type { SvgImage } from "./svg-canvas";
import { ArtBoard, ColorField, displaySize, ExportButtons, GuideOverlay, PhotoButtons, PresetPicker, StepField, TemplateStrip, Thumb, useShotRef } from "./ui";

/** Quick colour themes (the website's post maker THEMES). */
const THEMES = [
  { name: "Violet", bg: "#5b3df5", bg2: "#2a1a8a", fg: "#ffffff", accent: "#ffd45c", accentInk: "#1a1625" },
  { name: "Paper", bg: "#fffaf0", bg2: "#f3ead7", fg: "#1a1625", accent: "#be123c", accentInk: "#ffffff" },
  { name: "Night", bg: "#0f172a", bg2: "#1e3a8a", fg: "#f8fafc", accent: "#38bdf8", accentInk: "#1a1625" },
  { name: "Mint", bg: "#9bebc2", bg2: "#ffd45c", fg: "#10231a", accent: "#1a1625", accentInk: "#ffffff" },
  { name: "Red", bg: "#b91c1c", bg2: "#7f1d1d", fg: "#ffffff", accent: "#facc15", accentInk: "#111111" },
];

const TEXT_KEYS = ["headline", "subtext", "handle", "eyebrow", "cta", "badge"] as const;

const fromTemplate = (tp: PostTemplate): PostDesign => ({ layout: tp.layout, ...tp.sample, ...tp.style, focusX: 0.5, focusY: 0.5, scale: 1 });

const slug = (s: string, fallback: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || fallback;

export function SocialPostMaker() {
  const first = POST_TEMPLATE_BY_ID.get("announcement") ?? POST_TEMPLATES[0];
  const [presetId, setPresetId] = useState("instagram-portrait");
  const [customW, setCustomW] = useState(1200);
  const [customH, setCustomH] = useState(1200);
  const [d, setD] = useState<PostDesign>(() => fromTemplate(first));
  const [templateId, setTemplateId] = useState(first.id);
  const [sample, setSample] = useState(first.sample);
  const [keepText, setKeepText] = useState(true);
  const [tab, setTab] = useState<"templates" | "text" | "style">("templates");
  const [photo, setPhoto] = useState<(SvgImage & { name: string }) | null>(null);
  const [showSafe, setShowSafe] = useState(true);
  const shot = useShotRef();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const set = <K extends keyof PostDesign>(k: K, v: PostDesign[K]) => setD((prev) => ({ ...prev, [k]: v }));

  const p = presetId === "custom" ? undefined : SIZE_BY_ID.get(presetId);
  const customError = presetId === "custom" ? sizeError(customW, customH) : "";
  const ok = !customError;
  const W = p ? p.width : Math.round(customW) || 1;
  const H = p ? p.height : Math.round(customH) || 1;
  const fields = LAYOUT_FIELDS[d.layout];
  const fontKeys = useMemo(() => [d.font, d.bodyFont, ...POST_TEMPLATES.flatMap((t) => [t.style.font, t.style.bodyFont])], [d.font, d.bodyFont]);
  const { resolver } = useTemplateFonts(fontKeys);

  const xml = useMemo(() => (ok ? postSvg(d, W, H, d.bgType === "photo" ? photo : null, p, resolver) : ""), [d, W, H, photo, p, resolver, ok]);

  const thumb = fitWithin(ok ? W : 1080, ok ? H : 1350, 96);
  const thumbs = useMemo(() => {
    const tw = ok ? W : 1080;
    const th = ok ? H : 1350;
    return new Map(POST_TEMPLATES.map((tp) => [tp.id, postSvg(fromTemplate(tp), tw, th, null, p, resolver, thumb.width, thumb.height)]));
  }, [W, H, ok, p, resolver, thumb.width, thumb.height]);

  const applyTemplate = (tp: PostTemplate) => {
    setTemplateId(tp.id);
    setD((prev) => {
      const next: PostDesign = { ...fromTemplate(tp), focusX: prev.focusX, focusY: prev.focusY, scale: prev.scale };
      if (keepText) for (const k of TEXT_KEYS) if (prev[k] !== sample[k] && prev[k].trim()) next[k] = prev[k];
      if (photo && prev.bgType === "photo") {
        next.bgType = "photo";
        next.dim = Math.max(prev.dim, 0.35);
      }
      return next;
    });
    setSample(tp.sample);
  };

  const maxW = Math.min(screenW - 40, 520);
  const disp = displaySize(W, H, maxW, Math.round(screenH * 0.5));
  const current = POST_TEMPLATE_BY_ID.get(templateId);

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <PresetPicker value={presetId} onChange={setPresetId} />
        {presetId === "custom" ? (
          <Row>
            <View style={{ flex: 1 }}>
              <Field label="Width">
                <NumberField value={customW} integer suffix="px" onChange={setCustomW} />
              </Field>
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Height">
                <NumberField value={customH} integer suffix="px" onChange={setCustomH} />
              </Field>
            </View>
          </Row>
        ) : null}
      </Card>

      {ok ? (
        <View style={{ gap: 8 }}>
          <ArtBoard
            xml={xml}
            width={W}
            height={H}
            maxWidth={maxW}
            maxHeight={Math.round(screenH * 0.5)}
            shotRef={shot}
            label={`Post image preview: ${d.headline}`}
            overlay={<GuideOverlay width={W} height={H} preset={p} showSafe={showSafe} showRound={false} displayW={disp.width} displayH={disp.height} />}
          />
          <T variant="small" style={{ textAlign: "center" }}>
            {W}×{H} · {ratioLabel(W, H)}
            {current ? ` · ${current.name}` : ""}
          </T>
          {p?.safe ? <Toggle label="Show the safe area" hint={p.safeNote} checked={showSafe} onChange={setShowSafe} /> : null}
        </View>
      ) : (
        <Notice tone="warning">{customError}</Notice>
      )}

      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: "templates", label: `Templates · ${POST_TEMPLATES.length}` },
          { value: "text", label: "Text" },
          { value: "style", label: "Style" },
        ]}
      />

      {tab === "templates" ? (
        <Card>
          <Toggle label="Keep the text I've typed when switching" checked={keepText} onChange={setKeepText} />
          <TemplateStrip items={POST_TEMPLATES} selectedId={templateId} onSelect={applyTemplate} thumbW={thumb.width} thumbH={thumb.height} renderThumb={(tp) => <Thumb xml={thumbs.get(tp.id) ?? ""} width={thumb.width} height={thumb.height} />} />
          {current?.description ? <T variant="small">{current.description}</T> : null}
        </Card>
      ) : null}

      {tab === "text" ? (
        <Card>
          <Field label="Layout">
            <Select title="Layout" value={d.layout} onChange={(v) => set("layout", v as PostLayout)} options={POST_LAYOUTS.map((l) => ({ value: l.value, label: `${l.label}: ${l.hint}` }))} />
          </Field>
          {fields.eyebrow ? (
            <Field label="Label above the headline">
              <TextField value={d.eyebrow} placeholder="e.g. New, Tip #3, Now hiring" onChangeText={(v) => set("eyebrow", v)} />
            </Field>
          ) : null}
          {fields.badge ? (
            <Field label={fields.badge}>
              <TextField value={d.badge} multiline style={{ minHeight: 56 }} onChangeText={(v) => set("badge", v)} />
            </Field>
          ) : null}
          <Field label={fields.headLabel}>
            <TextField value={d.headline} multiline style={{ minHeight: 64 }} onChangeText={(v) => set("headline", v)} />
          </Field>
          <Field label={fields.subLabel}>
            <TextField value={d.subtext} multiline={fields.multiline} style={fields.multiline ? { minHeight: 96 } : undefined} onChangeText={(v) => set("subtext", v)} />
          </Field>
          {fields.cta ? (
            <Field label="Button text">
              <TextField value={d.cta} placeholder="e.g. Shop now" onChangeText={(v) => set("cta", v)} />
            </Field>
          ) : null}
          <Field label="Handle or website">
            <TextField value={d.handle} autoCapitalize="none" onChangeText={(v) => set("handle", v)} />
          </Field>
          <StepField label="Text size" value={d.scale} min={0.6} max={1.5} step={0.05} onChange={(v) => set("scale", v)} format={(v) => `${Math.round(v * 100)}%`} />
        </Card>
      ) : null}

      {tab === "style" ? (
        <Card>
          <Segmented
            label="Background"
            value={d.bgType}
            onChange={(v) => set("bgType", v)}
            options={[
              { value: "solid", label: "Colour" },
              { value: "gradient", label: "Gradient" },
              { value: "photo", label: "Photo" },
            ]}
          />
          {d.bgType === "photo" ? (
            <View style={{ gap: 10 }}>
              {photo ? (
                <Row>
                  <T variant="small" style={{ flex: 1 }} numberOfLines={1}>
                    {photo.name} · {photo.naturalWidth}×{photo.naturalHeight}
                  </T>
                  <Button small kind="ghost" icon={X} title="Remove" accessibilityLabel="Remove the background photo" onPress={() => setPhoto(null)} />
                </Row>
              ) : (
                <T variant="small">Choose a background photo; until then the colour is used.</T>
              )}
              <PhotoButtons compact label={photo ? "Replace photo" : "Choose photo"} onPick={setPhoto} />
              <StepField label="Darken photo" value={d.dim} min={0} max={0.85} step={0.05} onChange={(v) => set("dim", v)} format={(v) => `${Math.round(v * 100)}%`} />
              <StepField label="Photo focus (left–right)" value={d.focusX} min={0} max={1} step={0.05} onChange={(v) => set("focusX", v)} format={(v) => `${Math.round(v * 100)}%`} />
              <StepField label="Photo focus (top–bottom)" value={d.focusY} min={0} max={1} step={0.05} onChange={(v) => set("focusY", v)} format={(v) => `${Math.round(v * 100)}%`} />
            </View>
          ) : null}
          <Field label="Colour themes">
            <Row wrap>
              {THEMES.map((t) => (
                <Chip key={t.name} label={t.name} onPress={() => setD((prev) => ({ ...prev, bg: t.bg, bg2: t.bg2, fg: t.fg, accent: t.accent, accentInk: t.accentInk, decoA: t.accent, decoB: t.bg2 }))} />
              ))}
            </Row>
          </Field>
          {d.bgType !== "photo" ? <ColorField label="Background" value={d.bg} onChange={(v) => set("bg", v)} /> : null}
          {d.bgType === "gradient" ? (
            <>
              <ColorField label="Gradient end" value={d.bg2} onChange={(v) => set("bg2", v)} />
              <StepField label="Gradient angle" value={d.angle} min={0} max={360} step={15} onChange={(v) => set("angle", v)} format={(v) => `${v}°`} />
            </>
          ) : null}
          <ColorField label="Text" value={d.fg} onChange={(v) => set("fg", v)} />
          <ColorField label="Accent" value={d.accent} onChange={(v) => set("accent", v)} />
          <ColorField label="Text on accent" value={d.accentInk} onChange={(v) => set("accentInk", v)} />
          {d.layout === "card" || d.layout === "review" ? (
            <>
              <ColorField label="Card" value={d.panel} onChange={(v) => set("panel", v)} />
              <ColorField label="Text on card" value={d.panelInk} onChange={(v) => set("panelInk", v)} />
            </>
          ) : null}
          {d.bgType !== "photo" ? (
            <>
              <Field label="Pattern">
                <Select title="Pattern" value={d.deco} onChange={(v) => set("deco", v as Pattern)} options={PATTERNS.map((x) => ({ value: x, label: PATTERN_LABELS[x] }))} />
              </Field>
              {d.deco !== "none" ? <ColorField label="Pattern colour" value={d.decoA} onChange={(v) => set("decoA", v)} /> : null}
            </>
          ) : null}
          <Field label="Headline font">
            <Select title="Headline font" value={d.font} onChange={(v) => set("font", v)} options={MOBILE_FONT_OPTIONS} />
          </Field>
          <Field label="Body font">
            <Select title="Body font" value={d.bodyFont} onChange={(v) => set("bodyFont", v)} options={MOBILE_FONT_OPTIONS} />
          </Field>
          <Toggle label="Text outline" checked={d.outline} onChange={(v) => set("outline", v)} />
          <Toggle label="Headline in capitals" checked={d.uppercase} onChange={(v) => set("uppercase", v)} />
        </Card>
      ) : null}

      <ExportButtons shotRef={shot} width={W} height={H} disabled={!ok} fileBase={`${slug(d.headline, "post")}-${W}x${H}`} />
      <T variant="small">Fonts the app doesn&apos;t include are drawn with the closest bundled font (named in the font list). The safe-area guide isn&apos;t exported.</T>
    </View>
  );
}
