import { useMemo, useState } from "react";
import { useWindowDimensions, View } from "react-native";
import { X } from "lucide-react-native";
import { sizeError } from "@web/features/tools/social/image-core";
import { MEME_TEMPLATE_BY_ID, MEME_TEMPLATES, type MemeTemplate, type MemeText } from "@web/features/tools/social/meme-templates";
import { MAX_SIDE, MEME_LAYOUTS, slotsFor, type Meme, type MemeLayout } from "@web/features/tools/social/tpl-visual-meme";
import { PATTERN_LABELS, PATTERNS, type Pattern } from "@web/features/tools/social/tpl-visual-patterns";
import { Button, Card, Field, Notice, NumberField, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { useTemplateFonts } from "./fonts";
import { memeSvg, MOBILE_FONT_OPTIONS } from "./render";
import type { SvgImage } from "./svg-canvas";
import { ArtBoard, ColorField, ExportButtons, PhotoButtons, StepField, TemplateStrip, Thumb, useShotRef } from "./ui";

const MEME_FONTS = [{ value: "impact", label: "Impact (classic meme) → drawn as Montserrat Bold" }, ...MOBILE_FONT_OPTIONS];
const TEXT_KEYS = ["top", "bottom", "caption", "name", "handle"] as const;
const TWO_PART: MemeLayout[] = ["classic", "compare", "stack", "poster"];

const fromTemplate = (tp: MemeTemplate): Meme => ({ layout: tp.layout, ...tp.text, labels: [...tp.text.labels], ...tp.style });

type Pic = (SvgImage & { name: string }) | null;

export function MemeGenerator() {
  const first = MEME_TEMPLATE_BY_ID.get("classic-white") ?? MEME_TEMPLATES[0];
  const [m, setM] = useState<Meme>(() => fromTemplate(first));
  const [templateId, setTemplateId] = useState(first.id);
  const [sample, setSample] = useState<MemeText>(first.text);
  const [keepText, setKeepText] = useState(true);
  const [tab, setTab] = useState<"templates" | "text" | "style">("templates");
  const [pics, setPics] = useState<Pic[]>([null, null, null, null]);
  const [blankW, setBlankW] = useState(1080);
  const [blankH, setBlankH] = useState(1080);
  const shot = useShotRef();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const set = <K extends keyof Meme>(k: K, v: Meme[K]) => setM((p) => ({ ...p, [k]: v }));
  const setLabel = (i: number, v: string) => setM((p) => ({ ...p, labels: p.labels.map((l, j) => (j === i ? v : l)) }));

  const slots = slotsFor(m.layout);
  const imgs = useMemo(() => pics.map((p) => p as SvgImage | null), [pics]);
  const blankError = pics[0] ? "" : sizeError(blankW, blankH);
  const src = useMemo(() => ({ imgs: imgs as never[], blankW: Math.round(blankW) || 1, blankH: Math.round(blankH) || 1 }), [imgs, blankW, blankH]);
  const fontKeys = useMemo(() => [m.font === "impact" ? "anton" : m.font, "inter", ...MEME_TEMPLATES.map((t) => (t.style.font === "impact" ? "anton" : t.style.font))], [m.font]);
  const { resolver } = useTemplateFonts(fontKeys);
  const out = useMemo(() => (blankError ? null : memeSvg(m, src, resolver)), [m, src, resolver, blankError]);

  const thumbSrc = useMemo(() => ({ imgs: imgs as never[], blankW: 1080, blankH: 1080 }), [imgs]);
  const thumbs = useMemo(
    () =>
      new Map(
        MEME_TEMPLATES.map((tp) => {
          const r = memeSvg(fromTemplate(tp), thumbSrc, resolver, 1);
          const k = Math.min(96 / r.width, 110 / r.height);
          return [tp.id, { xml: r.xml, w: Math.round(r.width * k), h: Math.round(r.height * k) }];
        })
      ),
    [thumbSrc, resolver]
  );

  const applyTemplate = (tp: MemeTemplate) => {
    setTemplateId(tp.id);
    setM((prev) => {
      const next = fromTemplate(tp);
      if (keepText) {
        for (const k of TEXT_KEYS) if (prev[k] !== sample[k] && prev[k].trim()) next[k] = prev[k];
        // Top/bottom text carries over between the two-part layouts.
        if (!TWO_PART.includes(tp.layout) && prev.top !== sample.top && prev.top.trim() && !next.caption.trim()) next.caption = prev.top;
      }
      return next;
    });
    setSample(tp.text);
  };

  const pickSlot = (i: number) => (img: SvgImage & { name: string }) => setPics((p) => p.map((x, j) => (j === i ? img : x)));
  const removePic = (i: number) => setPics((p) => p.map((x, j) => (j === i ? null : x)));
  const isBar = m.layout === "caption" || m.layout === "subtitle";
  const usesTopBottom = m.layout === "classic" || m.layout === "poster";
  const usesCaption = !["classic", "poster"].includes(m.layout);
  const usesLabels = m.layout === "compare" || m.layout === "stack" || m.layout === "grid4" || m.layout === "live";
  const fileBase = `meme-${(m.top || m.caption || "image").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "image"}`;
  const maxW = Math.min(screenW - 40, 520);

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <T variant="label">{slots > 1 ? `Pictures (${slots})` : "Picture"}</T>
        {Array.from({ length: slots }, (_, i) => (
          <View key={i} style={{ gap: 6 }}>
            {pics[i] ? (
              <Row>
                <T variant="small" numberOfLines={1} style={{ flex: 1 }}>
                  {slots > 1 ? `${i + 1}. ` : ""}
                  {pics[i]!.name} · {pics[i]!.naturalWidth}×{pics[i]!.naturalHeight}
                </T>
                <Button small kind="ghost" icon={X} title="Remove" accessibilityLabel={`Remove picture ${i + 1}`} onPress={() => removePic(i)} />
              </Row>
            ) : null}
            <PhotoButtons compact maxSide={MAX_SIDE} label={pics[i] ? `Replace ${slots > 1 ? i + 1 : "picture"}` : slots > 1 ? `Picture ${i + 1}` : "Choose picture"} onPick={pickSlot(i)} />
          </View>
        ))}
        {!pics[0] ? (
          <>
            <T variant="small">No picture yet: an original pattern fills the frame. Blank size:</T>
            <Row>
              <View style={{ flex: 1 }}>
                <NumberField value={blankW} integer suffix="px" onChange={setBlankW} />
              </View>
              <T>×</T>
              <View style={{ flex: 1 }}>
                <NumberField value={blankH} integer suffix="px" onChange={setBlankH} />
              </View>
            </Row>
          </>
        ) : null}
      </Card>

      {out ? (
        <View style={{ gap: 6 }}>
          <ArtBoard xml={out.xml} width={out.width} height={out.height} maxWidth={maxW} maxHeight={Math.round(screenH * 0.5)} shotRef={shot} label={`Meme preview: ${[m.top, m.caption, m.bottom].filter(Boolean).join(" ")}`} />
          <T variant="small" style={{ textAlign: "center" }}>
            {out.width}×{out.height} px
          </T>
        </View>
      ) : (
        <Notice tone="warning">{blankError}</Notice>
      )}

      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: "templates", label: `Templates · ${MEME_TEMPLATES.length}` },
          { value: "text", label: "Text" },
          { value: "style", label: "Style" },
        ]}
      />

      {tab === "templates" ? (
        <Card>
          <Toggle label="Keep the text I've typed when switching" checked={keepText} onChange={setKeepText} />
          <TemplateStrip
            items={MEME_TEMPLATES}
            selectedId={templateId}
            onSelect={applyTemplate}
            thumbW={96}
            thumbH={110}
            renderThumb={(tp) => {
              const t = thumbs.get(tp.id);
              return t ? <Thumb xml={t.xml} width={t.w} height={t.h} /> : null;
            }}
          />
          {MEME_TEMPLATE_BY_ID.get(templateId)?.description ? <T variant="small">{MEME_TEMPLATE_BY_ID.get(templateId)!.description}</T> : null}
        </Card>
      ) : null}

      {tab === "text" ? (
        <Card>
          <Field label="Layout">
            <Select title="Layout" value={m.layout} onChange={(v) => set("layout", v as MemeLayout)} options={MEME_LAYOUTS.map((l) => ({ value: l.value, label: l.label }))} />
          </Field>
          {usesTopBottom ? (
            <>
              <Field label={m.layout === "poster" ? "Title" : "Top text"}>
                <TextField value={m.top} onChangeText={(v) => set("top", v)} />
              </Field>
              <Field label={m.layout === "poster" ? "Subtitle" : "Bottom text"}>
                <TextField value={m.bottom} onChangeText={(v) => set("bottom", v)} />
              </Field>
            </>
          ) : null}
          {m.layout === "post" ? (
            <>
              <Field label="Display name">
                <TextField value={m.name} onChangeText={(v) => set("name", v)} />
              </Field>
              <Field label="Handle">
                <TextField value={m.handle} autoCapitalize="none" onChangeText={(v) => set("handle", v)} />
              </Field>
            </>
          ) : null}
          {usesCaption ? (
            <Field label={m.layout === "compare" || m.layout === "grid4" ? "Title (optional)" : m.layout === "post" ? "Post text" : m.layout === "live" ? "Headline" : "Caption"}>
              <TextField value={m.caption} multiline style={{ minHeight: 72 }} onChangeText={(v) => set("caption", v)} />
            </Field>
          ) : null}
          {usesLabels
            ? m.labels.slice(0, m.layout === "live" ? 1 : slots).map((l, i) => (
                <Field key={i} label={m.layout === "live" ? "Tag" : `${m.layout === "grid4" ? "Panel" : m.layout === "stack" ? "Row" : "Label"} ${i + 1}`}>
                  <TextField value={l} onChangeText={(v) => setLabel(i, v)} />
                </Field>
              ))
            : null}
          <Toggle label="Capital letters" checked={m.uppercase} onChange={(v) => set("uppercase", v)} />
          {isBar ? (
            <StepField label="Text size" value={m.captionSize} min={2.5} max={9} step={0.25} onChange={(v) => set("captionSize", v)} format={(v) => `${v}%`} />
          ) : (
            <StepField label="Text size" value={m.sizeScale} min={0.4} max={1.6} step={0.05} onChange={(v) => set("sizeScale", v)} format={(v) => `${Math.round(v * 100)}%`} />
          )}
        </Card>
      ) : null}

      {tab === "style" ? (
        <Card>
          <Field label="Font">
            <Select title="Font" value={m.font} onChange={(v) => set("font", v)} options={MEME_FONTS} />
          </Field>
          {m.layout === "classic" || m.layout === "compare" || m.layout === "stack" || m.layout === "grid4" ? (
            <>
              <ColorField label="Text colour" value={m.fill} onChange={(v) => set("fill", v)} />
              <ColorField label="Outline colour" value={m.stroke} onChange={(v) => set("stroke", v)} />
              <StepField label="Outline" value={m.strokeScale} min={0} max={2} step={0.1} onChange={(v) => set("strokeScale", v)} format={(v) => (v ? `${v.toFixed(1)}×` : "Off")} />
            </>
          ) : null}
          {m.layout === "caption" ? (
            <Segmented
              label="Position"
              value={m.position}
              onChange={(v) => set("position", v)}
              options={[
                { value: "above", label: "Above" },
                { value: "below", label: "Below" },
              ]}
            />
          ) : null}
          {m.layout !== "classic" ? (
            <>
              <ColorField label={isBar ? "Bar colour" : "Card / frame colour"} value={m.bar} onChange={(v) => set("bar", v)} />
              <ColorField label={isBar ? "Text on bar" : "Text colour"} value={m.ink} onChange={(v) => set("ink", v)} />
            </>
          ) : null}
          {!pics[0] ? (
            <>
              <ColorField label="Blank picture colour" value={m.blankColor} onChange={(v) => set("blankColor", v)} />
              <Field label="Pattern">
                <Select title="Pattern" value={m.pattern} onChange={(v) => set("pattern", v as Pattern)} options={PATTERNS.map((x) => ({ value: x, label: PATTERN_LABELS[x] }))} />
              </Field>
            </>
          ) : null}
        </Card>
      ) : null}

      <ExportButtons shotRef={shot} width={out?.width ?? 1} height={out?.height ?? 1} disabled={!out} fileBase={fileBase} />
      <T variant="small">Large pictures are scaled to {MAX_SIDE.toLocaleString()} px on the long side. Original layouts only: no copyrighted meme images. No watermark.</T>
    </View>
  );
}
