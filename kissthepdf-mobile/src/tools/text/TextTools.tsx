import { useDeferredValue, useMemo, useState } from "react";
import { View } from "react-native";
import { Eraser, Plus, Shuffle, Trash2 } from "lucide-react-native";
import { cleanText, presetOptions, type CleanOptions, type EmptyMode, type JoinMode, type TrimMode } from "@web/features/tools/text/clean-core";
import { sortLines, DEFAULT_SORT, type SortMode, type SortOptions } from "@web/features/tools/text/sort-core";
import { replaceAll, previewMatches, DEFAULT_REPLACE_OPTIONS, type ReplaceOptions, type ReplaceRule } from "@web/features/tools/text/replace-core";
import { addLineNumbers, removeLineNumbers, NUMBER_FORMATS, DEFAULT_LINE_NUMBERS, type LineNumberOptions, type NumberFormat } from "@web/features/tools/text/lines-core";
import { flipText, unflip, untransformed, FLIP_MODES, LINE_STYLES, lineStyle, removeLineStyles, type FlipMode, type LineStyle } from "@web/features/tools/text/flip-core";
import { toPlainText, DEFAULT_PLAIN, type PlainOptions } from "@web/features/tools/text/plain-core";
import { FANCY_STYLES, unchangedLetters, type FancyGroup, type FancyStyle } from "@web/features/tools/fonts/fancy-text";
import { CopyButton } from "@/kit/results";
import { Button, Card, Chip, Field, IconButton, Notice, NumberField, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { InputPanel, OutputPanel, StatusLine, useUndoableText } from "./shell";

/*
 * Mobile screens for the website's text tools (kissthepdf-web/src/features/tools/text/*.tsx
 * and fonts/FancyTextGenerator.tsx). The logic is the copied *-core files; the
 * AI assist buttons on the website are not part of the app.
 */

/* ------------------------------------------------------------ Text Cleaner */

const CLEAN_SAMPLE = `<p>Meeting notes&nbsp;&ndash; “Q3 plan”</p>
Action items:
  - Send   the deck to Priya
  - Send   the deck to Priya

  - Book the venue…
This line was copied from a PDF and is
broken in the middle of the sentence.



Thanks​ everyone!   `;

const EMPTY_OPTIONS: { value: EmptyMode; label: string }[] = [
  { value: "keep", label: "Keep" },
  { value: "collapse", label: "Max one in a row" },
  { value: "remove", label: "Remove all" },
];
const TRIM_OPTIONS: { value: TrimMode; label: string }[] = [
  { value: "none", label: "Don't trim" },
  { value: "end", label: "Trailing spaces" },
  { value: "start", label: "Leading spaces" },
  { value: "both", label: "Both ends" },
];
const JOIN_OPTIONS: { value: JoinMode; label: string }[] = [
  { value: "keep", label: "Keep line breaks" },
  { value: "paragraphs", label: "Join lines in paragraphs" },
  { value: "all", label: "Join everything" },
];

export function TextCleaner() {
  const input = useUndoableText();
  const [o, setO] = useState<CleanOptions>(() => presetOptions("default"));
  const set = <K extends keyof CleanOptions>(k: K, v: CleanOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const deferred = useDeferredValue(input.text);
  const result = useMemo(() => cleanText(deferred, o), [deferred, o]);
  const lines = (s: string) => (s ? s.split("\n").length : 0);
  return (
    <View style={{ gap: 16 }}>
      <InputPanel input={input} sample={CLEAN_SAMPLE} />
      <Card>
        <Field label="Empty lines">
          <Select title="Empty lines" value={o.empty} onChange={(v) => set("empty", v)} options={EMPTY_OPTIONS} />
        </Field>
        <Field label="Trim">
          <Select title="Trim" value={o.trim} onChange={(v) => set("trim", v)} options={TRIM_OPTIONS} />
        </Field>
        <Field label="Line breaks">
          <Select title="Line breaks" value={o.join} onChange={(v) => set("join", v)} options={JOIN_OPTIONS} />
        </Field>
        {o.join !== "keep" ? (
          <Field label="Join with" hint="\n = new line, \t = tab">
            <TextField mono value={o.joinWith} onChangeText={(v) => set("joinWith", v)} autoCapitalize="none" />
          </Field>
        ) : null}
        <Toggle label="Remove duplicate lines" checked={o.dedupe} onChange={(v) => set("dedupe", v)} />
        {o.dedupe ? <Toggle label="Ignore case" checked={o.dedupeIgnoreCase} onChange={(v) => set("dedupeIgnoreCase", v)} /> : null}
        <Toggle label="Collapse extra spaces" checked={o.collapseSpaces} onChange={(v) => set("collapseSpaces", v)} />
        <Toggle label="Strip HTML tags" checked={o.stripHtml} onChange={(v) => set("stripHtml", v)} />
        <Toggle label="Straighten quotes" checked={o.smartQuotes} onChange={(v) => set("smartQuotes", v)} />
        <Toggle label="Dashes and … to ASCII" checked={o.typography} onChange={(v) => set("typography", v)} />
        <Toggle label="Remove invisible characters" checked={o.invisible} onChange={(v) => set("invisible", v)} />
        <Toggle label="Normalise odd spaces" checked={o.unicodeSpaces} onChange={(v) => set("unicodeSpaces", v)} />
      </Card>
      {deferred ? <Notice>{result.changes.length ? result.changes.join(" · ") : "Nothing to clean with these options."}</Notice> : null}
      <OutputPanel title="Cleaned text" value={result.output} fileName="cleaned.txt" onUseAsInput={() => input.replace(result.output)} />
      <StatusLine>
        {lines(input.text).toLocaleString()} lines → {lines(result.output).toLocaleString()} lines · {input.text.length.toLocaleString()} → {result.output.length.toLocaleString()} characters
      </StatusLine>
    </View>
  );
}

/* -------------------------------------------------------------- Sort Lines */

const SORT_SAMPLE = `The Hobbit
file10.txt
file2.txt
banana
Apple
apple
2. Second chapter
10. Tenth chapter
1. First chapter
cherry
A Tale of Two Cities`;

const SORT_MODES: { value: SortMode; label: string }[] = [
  { value: "alpha", label: "A–Z" },
  { value: "natural", label: "Natural (2 before 10)" },
  { value: "numeric", label: "By number" },
  { value: "length", label: "By length" },
  { value: "words", label: "By word count" },
  { value: "reverse", label: "Reverse order" },
  { value: "shuffle", label: "Shuffle (random)" },
  { value: "none", label: "Keep order" },
];

export function SortLines() {
  const input = useUndoableText();
  const [o, setO] = useState<SortOptions>(DEFAULT_SORT);
  const [seed, setSeed] = useState(0);
  const set = <K extends keyof SortOptions>(k: K, v: SortOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const deferred = useDeferredValue(input.text);
  const result = useMemo(() => {
    void seed;
    return sortLines(deferred, o);
  }, [deferred, o, seed]);
  const directional = !["reverse", "shuffle", "none"].includes(o.mode);
  const lenLike = o.mode === "length" || o.mode === "words";
  return (
    <View style={{ gap: 16 }}>
      <InputPanel title="Lines" input={input} sample={SORT_SAMPLE} placeholder="One item per line…" />
      <Card>
        <Field label="Sort">
          <Select title="Sort" value={o.mode} onChange={(v) => set("mode", v)} options={SORT_MODES} />
        </Field>
        {directional ? (
          <Segmented
            label="Direction"
            value={o.descending ? "desc" : "asc"}
            onChange={(v) => set("descending", v === "desc")}
            options={[
              { value: "asc", label: lenLike ? "Shortest first" : o.mode === "numeric" ? "Smallest first" : "A → Z" },
              { value: "desc", label: lenLike ? "Longest first" : o.mode === "numeric" ? "Largest first" : "Z → A" },
            ]}
          />
        ) : null}
        {o.mode === "shuffle" ? <Button small kind="secondary" icon={Shuffle} title="Shuffle again" onPress={() => setSeed((s) => s + 1)} /> : null}
        <Toggle label="Remove duplicates" checked={o.dedupe} onChange={(v) => set("dedupe", v)} />
        <Toggle label="Remove empty lines" checked={o.removeEmpty} onChange={(v) => set("removeEmpty", v)} />
        <Toggle label="Trim spaces" checked={o.trim} onChange={(v) => set("trim", v)} />
        <Toggle label="Case sensitive" checked={o.caseSensitive} onChange={(v) => set("caseSensitive", v)} />
        {o.mode === "alpha" || o.mode === "natural" ? <Toggle label="Ignore The / A / An" checked={o.ignoreArticles} onChange={(v) => set("ignoreArticles", v)} /> : null}
      </Card>
      <OutputPanel title="Sorted" value={result.output} fileName="sorted.txt" onUseAsInput={() => input.replace(result.output)} />
      <StatusLine>
        {result.count.toLocaleString()} lines{result.removed ? ` · ${result.removed.toLocaleString()} removed (empty or duplicate)` : ""}
      </StatusLine>
    </View>
  );
}

/* -------------------------------------------------------- Find and Replace */

const FR_SAMPLE = `Dear Customer,
Your order #4521 was shipped on 2026-12-01 and will arrive by 2026-12-05.
Contact: Sharma, Priya — priya@example.com
Colour options: grey, Grey, GREY.
Thank you for shopping with us, dear customer.`;

export function FindAndReplace() {
  const input = useUndoableText();
  const [rules, setRules] = useState<ReplaceRule[]>([{ id: 1, find: "", replace: "" }]);
  const [nextId, setNextId] = useState(2);
  const [o, setO] = useState<ReplaceOptions>(DEFAULT_REPLACE_OPTIONS);
  const deferred = useDeferredValue(input.text);
  const deferredRules = useDeferredValue(rules);
  const result = useMemo(() => replaceAll(deferred, deferredRules, o), [deferred, deferredRules, o]);
  const preview = useMemo(() => {
    const first = deferredRules.find((r) => r.find);
    if (!first) return [];
    try {
      return previewMatches(deferred, first.find, o, 50);
    } catch {
      return [];
    }
  }, [deferred, deferredRules, o]);
  const setOpt = <K extends keyof ReplaceOptions>(k: K, v: ReplaceOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const update = (id: number, patch: Partial<ReplaceRule>) => setRules((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const errors = result.results.filter((r) => r.error);
  return (
    <View style={{ gap: 16 }}>
      <InputPanel input={input} sample={FR_SAMPLE} />
      <Card>
        {rules.map((r, i) => {
          const res = result.results.find((x) => x.id === r.id);
          return (
            <View key={r.id} style={{ gap: 6 }}>
              <Row style={{ justifyContent: "space-between" }}>
                <T variant="label">Rule {i + 1}</T>
                <Row>
                  <T variant="small">{r.find ? (res?.error ? "error" : `${res?.count ?? 0} hit${res?.count === 1 ? "" : "s"}`) : ""}</T>
                  <IconButton
                    icon={Trash2}
                    label={`Remove rule ${i + 1}`}
                    onPress={() => setRules((rs) => (rs.length > 1 ? rs.filter((x) => x.id !== r.id) : [{ id: r.id, find: "", replace: "" }]))}
                  />
                </Row>
              </Row>
              <TextField mono placeholder={o.regex ? "Find (regex)" : "Find"} value={r.find} onChangeText={(v) => update(r.id, { find: v })} autoCapitalize="none" />
              <TextField mono placeholder="Replace with" value={r.replace} onChangeText={(v) => update(r.id, { replace: v })} autoCapitalize="none" />
            </View>
          );
        })}
        <Button
          small
          kind="secondary"
          icon={Plus}
          title="Add rule"
          onPress={() => {
            setRules((rs) => [...rs, { id: nextId, find: "", replace: "" }]);
            setNextId((n) => n + 1);
          }}
        />
        <Toggle label="Regex" checked={o.regex} onChange={(v) => setOpt("regex", v)} />
        <Toggle label="Match case" checked={o.caseSensitive} onChange={(v) => setOpt("caseSensitive", v)} />
        <Toggle label="Whole words" checked={o.wholeWord} onChange={(v) => setOpt("wholeWord", v)} />
        <Toggle label="Keep case (cat → Dog → DOG)" checked={o.preserveCase} onChange={(v) => setOpt("preserveCase", v)} />
      </Card>
      {errors.map((e) => (
        <Notice key={e.id} tone="error">
          {e.error}
        </Notice>
      ))}
      {preview.length > 0 ? (
        <Card>
          <T variant="label">
            Matches of rule 1 ({preview.length}
            {preview.length === 50 ? "+" : ""})
          </T>
          {preview.slice(0, 20).map((m) => (
            <T key={m.index} variant="small" style={{ fontFamily: "Menlo" }}>
              L{m.line} {m.before}
              <T variant="bodyBold">{m.match}</T>
              {m.after}
            </T>
          ))}
        </Card>
      ) : null}
      <OutputPanel title="Result" value={deferred ? result.output : ""} fileName="replaced.txt" onUseAsInput={() => input.replace(result.output)} />
      <StatusLine>
        {result.total.toLocaleString()} replacement{result.total === 1 ? "" : "s"}
        {o.regex ? " · regex: $1, $<name> and \\n work in replacements" : ""}
      </StatusLine>
    </View>
  );
}

/* -------------------------------------------------------- Add Line Numbers */

const LN_SAMPLE = `function greet(name) {
  const message = "Hello, " + name;
  console.log(message);
  return message;
}`;

const LN_FORMATS: { value: NumberFormat; label: string }[] = [...NUMBER_FORMATS.map((f) => ({ value: f.value, label: f.label })), { value: "custom", label: "Custom…" }];

export function AddLineNumbers() {
  const input = useUndoableText();
  const [action, setAction] = useState<"add" | "remove">("add");
  const [o, setO] = useState<LineNumberOptions>(DEFAULT_LINE_NUMBERS);
  const set = <K extends keyof LineNumberOptions>(k: K, v: LineNumberOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const deferred = useDeferredValue(input.text);
  const safe = { ...o, start: Number.isFinite(o.start) ? o.start : 1, step: Number.isFinite(o.step) ? o.step : 1 };
  const result = useMemo(
    () => (action === "add" ? { output: deferred ? addLineNumbers(deferred, safe) : "", removed: 0 } : removeLineNumbers(deferred)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deferred, o, action]
  );
  return (
    <View style={{ gap: 16 }}>
      <Segmented
        label="Action"
        value={action}
        onChange={setAction}
        options={[
          { value: "add", label: "Add numbers" },
          { value: "remove", label: "Remove numbers" },
        ]}
      />
      <InputPanel input={input} mono sample={action === "add" ? LN_SAMPLE : addLineNumbers(LN_SAMPLE, DEFAULT_LINE_NUMBERS)} />
      {action === "add" ? (
        <Card>
          <Field label="Format">
            <Select title="Format" value={o.format} onChange={(v) => set("format", v)} options={LN_FORMATS} />
          </Field>
          {o.format === "custom" ? (
            <Field label="Template" hint="# is the number">
              <TextField mono value={o.template} onChangeText={(v) => set("template", v)} autoCapitalize="none" />
            </Field>
          ) : null}
          <Row>
            <View style={{ flex: 1 }}>
              <Field label="Start at">
                <NumberField integer value={o.start} onChange={(v) => set("start", v)} />
              </Field>
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Step">
                <NumberField integer value={o.step} onChange={(v) => set("step", v)} />
              </Field>
            </View>
          </Row>
          <Segmented
            label="Padding"
            value={o.pad}
            onChange={(v) => set("pad", v)}
            options={[
              { value: "none", label: "None" },
              { value: "zeros", label: "Zeros (09)" },
              { value: "spaces", label: "Spaces" },
            ]}
          />
          <Toggle label="Skip empty lines" checked={o.skipEmpty} onChange={(v) => set("skipEmpty", v)} />
        </Card>
      ) : null}
      {action === "remove" && deferred ? <Notice>{result.removed ? `Removed numbers from ${result.removed.toLocaleString()} lines.` : "No line numbers found at the start of the lines."}</Notice> : null}
      <OutputPanel mono title={action === "add" ? "Numbered" : "Without numbers"} value={result.output} fileName={action === "add" ? "numbered.txt" : "text.txt"} onUseAsInput={() => input.replace(result.output)} />
      <StatusLine>{input.text ? input.text.split("\n").length.toLocaleString() : 0} lines</StatusLine>
    </View>
  );
}

/* --------------------------------------------------------- Upside-down text */

type FlipChoice = FlipMode | "unflip";

export function UpsideDownText() {
  const input = useUndoableText();
  const [m, setM] = useState<FlipChoice>("upside-down");
  const deferred = useDeferredValue(input.text);
  const output = useMemo(() => (m === "unflip" ? unflip(deferred) : flipText(deferred, m)), [deferred, m]);
  const missing = m === "unflip" ? [] : untransformed(deferred, m);
  const hint = m === "unflip" ? "Turns upside-down text back to normal" : FLIP_MODES.find((x) => x.value === m)!.hint;
  const sample = "Hello world! Can you read this?";
  return (
    <View style={{ gap: 16 }}>
      <Row wrap>
        {FLIP_MODES.map((x) => (
          <Chip key={x.value} label={x.label} active={m === x.value} onPress={() => setM(x.value)} />
        ))}
        <Chip label="Flip back to normal" active={m === "unflip"} onPress={() => setM("unflip")} />
      </Row>
      <T variant="small">{hint}</T>
      <InputPanel input={input} sample={m === "unflip" ? flipText(sample, "upside-down") : sample} placeholder="Type something to flip…" />
      <OutputPanel big value={output} fileName="flipped.txt" onUseAsInput={() => input.replace(output)} placeholder="Your flipped text appears here." />
      {missing.length > 0 ? (
        <Notice tone="warning">
          No flipped look-alike exists for {missing.slice(0, 12).join(" ")}, so {missing.length === 1 ? "it stays" : "they stay"} as typed.
        </Notice>
      ) : null}
      <StatusLine>Made of ordinary Unicode characters · works in Instagram, WhatsApp, X, Discord and most apps</StatusLine>
    </View>
  );
}

/* -------------------------------------------------------- Strikethrough text */

export function StrikethroughText() {
  const input = useUndoableText();
  const [spaces, setSpaces] = useState(true);
  const deferred = useDeferredValue(input.text);
  const results = useMemo(() => LINE_STYLES.map((s) => ({ ...s, out: deferred ? lineStyle(deferred, s.value as LineStyle, spaces) : "" })), [deferred, spaces]);
  return (
    <View style={{ gap: 16 }}>
      <InputPanel input={input} sample="This price is wrong" placeholder="Type the words to cross out or underline…" />
      <Toggle label="Continue the line across spaces" checked={spaces} onChange={setSpaces} />
      <Button small kind="secondary" icon={Eraser} title="Remove lines from my text" disabled={!input.text} onPress={() => input.replace(removeLineStyles(input.text))} />
      {results.map((s) => (
        <Card key={s.value} style={{ padding: 12 }}>
          <Row>
            <View style={{ flex: 1 }}>
              <T variant="label">{s.label}</T>
              <T selectable style={{ fontSize: 18 }} color={s.out ? undefined : "#999"}>
                {s.out || lineStyle("Sample text", s.value as LineStyle, spaces)}
              </T>
            </View>
            <CopyButton text={s.out} />
          </Row>
        </Card>
      ))}
      <StatusLine>Each character gets a Unicode combining mark · looks best in apps that render combining marks well</StatusLine>
    </View>
  );
}

/* ----------------------------------------------------- Fancy text → plain */

const FP_SAMPLE = `𝐊𝐢𝐬𝐬𝐓𝐡𝐞𝐏𝐃𝐅 ✨ 𝓯𝓻𝓮𝓮 𝓽𝓸𝓸𝓵𝓼
ⓝⓞ ⓤⓟⓛⓞⓐⓓ · ꜱᴍᴀʟʟ ᴄᴀᴘꜱ · ｗｉｄｅ ｔｅｘｔ
𝔊𝔬𝔱𝔥𝔦𝔠 and 𝕕𝕠𝕦𝕓𝕝𝕖 and s̶t̶r̶i̶k̶e̶ and u̲n̲d̲e̲r̲l̲i̲n̲e̲`;

export function FancyToPlain() {
  const input = useUndoableText();
  const [o, setO] = useState<PlainOptions>(DEFAULT_PLAIN);
  const set = <K extends keyof PlainOptions>(k: K, v: PlainOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const deferred = useDeferredValue(input.text);
  const result = useMemo(() => toPlainText(deferred, o), [deferred, o]);
  return (
    <View style={{ gap: 16 }}>
      <InputPanel title="Fancy text" input={input} sample={FP_SAMPLE} placeholder="Paste a styled bio, name or caption…" />
      <Card>
        <Toggle label="Also normalise ligatures, fractions and full-width" checked={o.nfkc} onChange={(v) => set("nfkc", v)} />
        <Toggle label="Remove strikethrough and underline" checked={o.lines} onChange={(v) => set("lines", v)} />
        <Toggle label="Text is upside down" checked={o.upsideDown} onChange={(v) => set("upsideDown", v)} />
        <Toggle label="Remove decorations (★ ♡ ✿)" checked={o.decorations} onChange={(v) => set("decorations", v)} />
      </Card>
      {deferred ? (
        <Notice>
          {result.changed
            ? `${result.changed.toLocaleString()} styled character${result.changed === 1 ? "" : "s"} converted to normal letters.`
            : "No styled letters found: this text is already plain."}
        </Notice>
      ) : null}
      <OutputPanel title="Plain text" value={result.output} fileName="plain.txt" />
      <StatusLine>Plain text is searchable, read correctly by screen readers and accepted by forms that reject symbols</StatusLine>
    </View>
  );
}

/* ---------------------------------------------------- Fancy text generator */

const GROUPS: ("All" | FancyGroup)[] = ["All", "Bold & italic", "Script & gothic", "Sans & mono", "Enclosed", "Small & raised", "Lines", "Wide & flipped"];

function StyleRow({ s, source }: { s: FancyStyle; source: string }) {
  const out = s.convert(source);
  const missing = unchangedLetters(s.id, source);
  return (
    <Card style={{ padding: 12 }}>
      <Row>
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="label">
            {s.name}
            {s.support === "patchy" ? " · may not show everywhere" : ""}
          </T>
          <T selectable style={{ fontSize: 19 }}>
            {out}
          </T>
          {missing.length > 0 && missing.length < 20 ? (
            <T variant="small">
              No {s.name.toLowerCase()} form for: {missing.join(" ")}
            </T>
          ) : null}
        </View>
        <CopyButton text={out} />
      </Row>
    </Card>
  );
}

export function FancyTextGenerator() {
  const [text, setText] = useState("");
  const [group, setGroup] = useState<(typeof GROUPS)[number]>("All");
  const deferred = useDeferredValue(text);
  const source = deferred || "Your Name Here";
  const rows = useMemo(() => FANCY_STYLES.filter((s) => group === "All" || s.group === group), [group]);
  return (
    <View style={{ gap: 12 }}>
      <Field label="Text to convert" hint={`${Array.from(text).length} characters`}>
        <TextField value={text} onChangeText={setText} maxLength={500} placeholder="Your Name Here" multiline />
      </Field>
      <Notice tone="warning">
        These are Unicode look-alike characters, not real fonts. Screen readers may read them letter by letter or skip them, search (on Instagram, X, LinkedIn and Google) may not match them, and some devices show boxes. Keep them to a name or a short accent.
      </Notice>
      <Row wrap>
        {GROUPS.map((g) => (
          <Chip key={g} label={g} active={group === g} onPress={() => setGroup(g)} />
        ))}
      </Row>
      {rows.map((s) => (
        <StyleRow key={s.id} s={s} source={source} />
      ))}
    </View>
  );
}
