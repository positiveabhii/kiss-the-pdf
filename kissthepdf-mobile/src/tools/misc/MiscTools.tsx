import { useDeferredValue, useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import { ArrowLeftRight, RefreshCw, Shuffle } from "lucide-react-native";
import { convert, formatValue, getQuantity, getUnit, plainValue, QUANTITIES } from "@web/features/tools/utilities/units";
import { randomNumbers, type NumberOptions } from "@web/features/tools/everyday/random-core";
import { amountToWords, CURRENCY_WORDS, currencyWords, groupDigits, numberToWords, ordinalSuffix, parseDecimal, splitAmount, type LetterCase, type NumberSystem } from "@web/features/tools/business/words/words";
import { fleschLabel, graphemeCount, keywordDensity, LIMITS, smsInfo, textStats } from "@web/features/tools/everyday/text-core";
import {
  BLACK,
  contrastRatio,
  formatCmyk,
  formatHsl,
  formatHsv,
  formatOklch,
  formatRgb,
  hslToRgb,
  nearestName,
  parseColor,
  randomRgb,
  readableOn,
  rgbToHex,
  rgbToHsl,
  shade,
  tint,
  WHITE,
  type RGB,
} from "@web/features/tools/design/color";
import { parseNumbers, QUARTILE_METHODS, summarize, type QuartileMethod } from "@web/features/tools/data/stats/stats-core";
import { defaultCurrency, num } from "@/kit/format";
import { CopyButton, DataTable, ResultHero, ShareTextButton, StatGrid } from "@/kit/results";
import { useTheme } from "@/theme/theme";
import { Button, Card, Chip, Field, Notice, NumberField, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";

/*
 * Mobile screens for the website's unit converter, random numbers, number/amount in words,
 * word counter, colour converter and statistics calculator. Logic is the copied website cores.
 */

/* ---------------------------------------------------------- Unit converter */

const PRECISION = [
  { value: "4", label: "4 significant digits" },
  { value: "6", label: "6 significant digits" },
  { value: "10", label: "10 significant digits" },
  { value: "15", label: "Full precision" },
];

export function UnitConverter() {
  const initialQ = getQuantity("length");
  const [qId, setQId] = useState(initialQ.id);
  const [fromId, setFromId] = useState(initialQ.defaults[0]);
  const [toId, setToId] = useState(initialQ.defaults[1]);
  const [raw, setRaw] = useState("1");
  const [sig, setSig] = useState("10");
  const q = getQuantity(qId);
  const a = getUnit(q, fromId);
  const b = getUnit(q, toId);
  const v = raw.trim() === "" ? NaN : Number(raw.replace(/,/g, ""));
  const digits = Number(sig);
  const pickQuantity = (id: string) => {
    const next = getQuantity(id);
    setQId(id);
    setFromId(next.defaults[0]);
    setToId(next.defaults[1]);
  };
  const result = Number.isFinite(v) ? convert(q, v, a.id, b.id) : NaN;
  const linear = a.factor !== undefined && b.factor !== undefined;
  const ratio = linear ? (a.factor as number) / (b.factor as number) : NaN;
  const rows = Number.isFinite(v) ? q.units.map((u) => [u.name, u.symbol, formatValue(convert(q, v, a.id, u.id), digits)]) : [];
  const unitOptions = q.units.map((u) => ({ value: u.id, label: `${u.name} (${u.symbol})` }));
  const unitNotes = [a, b].filter((u, i, arr) => u.note && arr.indexOf(u) === i).map((u) => u.note as string);
  return (
    <View style={{ gap: 16 }}>
      <Row wrap>
        {QUANTITIES.map((x) => (
          <Chip key={x.id} label={x.name} active={x.id === qId} onPress={() => pickQuantity(x.id)} />
        ))}
      </Row>
      <Card>
        <Field label="Value">
          <TextField value={raw} onChangeText={setRaw} keyboardType="numbers-and-punctuation" />
        </Field>
        <Field label="From">
          <Select title="From" value={a.id} onChange={setFromId} options={unitOptions} />
        </Field>
        <Button
          small
          kind="secondary"
          icon={ArrowLeftRight}
          title="Swap units"
          onPress={() => {
            setFromId(b.id);
            setToId(a.id);
            if (Number.isFinite(result)) setRaw(plainValue(result, 12));
          }}
        />
        <Field label="To">
          <Select title="To" value={b.id} onChange={setToId} options={unitOptions} />
        </Field>
        <Field label="Precision">
          <Select title="Precision" value={sig} onChange={setSig} options={PRECISION} />
        </Field>
      </Card>
      {[...unitNotes, ...(q.notes ?? [])].map((n) => (
        <Notice key={n}>{n}</Notice>
      ))}
      {Number.isFinite(v) ? (
        <>
          <ResultHero label={`${a.name} to ${b.name}`} value={`${formatValue(result, digits)} ${b.symbol}`} sub={`${formatValue(v, 15)} ${a.symbol} = ${formatValue(result, digits)} ${b.symbol}`} />
          <CopyButton text={plainValue(result, digits)} label="Copy value" />
          {linear && a.id !== b.id ? (
            <T variant="small">
              Formula: multiply by {formatValue(ratio, 12)} · 1 {b.symbol} = {formatValue(1 / ratio, 12)} {a.symbol}
            </T>
          ) : null}
          <DataTable caption={`${formatValue(v, 15)} ${a.symbol} in every ${q.name.toLowerCase()} unit`} columns={["Unit", "Symbol", "Value"]} rows={rows} csvName={`${q.id}-conversions.csv`} />
        </>
      ) : (
        <Notice tone="warning">Enter a number to convert.</Notice>
      )}
    </View>
  );
}

/* ---------------------------------------------------------- Random numbers */

const PRESETS: { label: string; o: Partial<NumberOptions> }[] = [
  { label: "1–10", o: { min: 1, max: 10, count: 1, unique: false, decimals: 0 } },
  { label: "1–100", o: { min: 1, max: 100, count: 1, unique: false, decimals: 0 } },
  { label: "Lottery 6 of 49", o: { min: 1, max: 49, count: 6, unique: true, decimals: 0, sort: "asc" } },
  { label: "PIN (4 digits)", o: { min: 0, max: 9999, count: 1, unique: false, decimals: 0 } },
  { label: "0–1 decimal", o: { min: 0, max: 1, count: 5, unique: false, decimals: 4 } },
];

export function RandomNumberGenerator() {
  const [o, setO] = useState<NumberOptions>({ min: 1, max: 100, count: 1, unique: false, decimals: 0, sort: "none" });
  const [comma, setComma] = useState(false);
  const [seed, setSeed] = useState(0);
  const set = <K extends keyof NumberOptions>(k: K, v: NumberOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const pad = o.max === 9999 && o.min === 0 && o.decimals === 0 ? 4 : 0;
  const res = useMemo(() => {
    void seed;
    try {
      const vals = randomNumbers(o).map((v) => (pad ? String(v).padStart(pad, "0") : o.decimals ? v.toFixed(o.decimals) : String(v)));
      return { vals, error: null as string | null };
    } catch (e) {
      return { vals: [] as string[], error: e instanceof Error ? e.message : String(e) };
    }
  }, [o, pad, seed]);
  const text = res.vals.join(comma ? ", " : "\n");
  const c = useTheme();
  return (
    <View style={{ gap: 16 }}>
      <Row wrap>
        {PRESETS.map((p) => (
          <Chip key={p.label} label={p.label} onPress={() => setO((x) => ({ ...x, sort: "none", ...p.o }))} />
        ))}
      </Row>
      <Card>
        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Min">
              <NumberField value={o.min} onChange={(v) => set("min", v)} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Max">
              <NumberField value={o.max} onChange={(v) => set("max", v)} />
            </Field>
          </View>
        </Row>
        <Field label="How many">
          <NumberField integer value={o.count} onChange={(v) => set("count", v)} />
        </Field>
        <Field label="Decimal places">
          <Select title="Decimal places" value={String(o.decimals)} onChange={(v) => set("decimals", Number(v))} options={[0, 1, 2, 3, 4, 6].map((d) => ({ value: String(d), label: d ? `${d}` : "Whole numbers" }))} />
        </Field>
        <Segmented
          label="Order"
          value={o.sort}
          onChange={(v) => set("sort", v)}
          options={[
            { value: "none", label: "As drawn" },
            { value: "asc", label: "Smallest first" },
            { value: "desc", label: "Largest first" },
          ]}
        />
        <Toggle label="No repeats (unique)" checked={o.unique} onChange={(v) => set("unique", v)} />
        <Toggle label="One line, comma-separated" checked={comma} onChange={setComma} />
      </Card>
      {res.error ? <Notice tone="error">{res.error}</Notice> : null}
      {res.vals.length ? (
        <Card>
          <T selectable style={{ fontFamily: "Menlo", fontSize: res.vals.length === 1 ? 44 : 16, color: c.ink, textAlign: res.vals.length === 1 ? "center" : "left" }}>
            {text}
          </T>
          <Row wrap>
            <Button small icon={RefreshCw} title="Generate" onPress={() => setSeed((s) => s + 1)} />
            <CopyButton text={text} />
            {res.vals.length > 1 ? <ShareTextButton text={text} fileName="random-numbers.txt" /> : null}
          </Row>
          <T variant="small">
            {num(res.vals.length, 0)} number{res.vals.length === 1 ? "" : "s"} from {o.min} to {o.max}, drawn with crypto.getRandomValues without modulo bias. Every value is equally likely.
          </T>
        </Card>
      ) : null}
    </View>
  );
}

/* --------------------------------------------------------- Amount in words */

const AMOUNT_CASES: { value: LetterCase; label: string }[] = [
  { value: "title", label: "Title Case" },
  { value: "upper", label: "UPPER" },
  { value: "sentence", label: "Sentence" },
  { value: "lower", label: "lower" },
];

export function AmountInWords() {
  const initialCur = CURRENCY_WORDS.some((x) => x.code === defaultCurrency()) ? defaultCurrency() : "USD";
  const [amount, setAmount] = useState("125000.50");
  const [currency, setCurrency] = useState(initialCur);
  const [system, setSystem] = useState<NumberSystem>(currencyWords(initialCur).system);
  const [letterCase, setLetterCase] = useState<LetterCase>("title");
  const [only, setOnly] = useState(true);
  const [useAnd, setUseAnd] = useState(false);
  const [fraction, setFraction] = useState(false);
  const cur = currencyWords(currency);
  const result = useMemo(() => {
    try {
      const opts = { currency, system, case: letterCase, only, useAnd, fraction, hyphen: system !== "indian" };
      const words = amountToWords(amount, opts);
      const { negative, int, frac } = parseDecimal(amount);
      const [whole, minor] = splitAmount(int, frac, cur.minorDigits);
      const figure = `${negative ? "-" : ""}${groupDigits(whole, system)}${cur.minorDigits ? `.${minor.toString().padStart(cur.minorDigits, "0")}` : ""}`;
      return {
        words,
        figure,
        other: amountToWords(amount, { ...opts, system: system === "indian" ? "international" : "indian", hyphen: system === "indian" }),
        upper: amountToWords(amount, { ...opts, case: "upper" }),
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Check the amount." };
    }
  }, [amount, currency, system, letterCase, only, useAnd, fraction, cur.minorDigits]);
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Amount in figures" hint="Commas are fine: 1,25,000.50 or 125,000.50">
          <TextField mono value={amount} onChangeText={setAmount} keyboardType="numbers-and-punctuation" />
        </Field>
        <Field label="Currency">
          <Select
            title="Currency"
            value={currency}
            onChange={(v) => {
              setCurrency(v);
              setSystem(currencyWords(v).system);
              if (!currencyWords(v).minor) setFraction(false);
            }}
            options={CURRENCY_WORDS.map((x) => ({ value: x.code, label: `${x.code}: ${x.major[1]}` }))}
          />
        </Field>
        <Segmented
          label="Number system"
          value={system}
          onChange={setSystem}
          options={[
            { value: "indian", label: "Indian (lakh, crore)" },
            { value: "international", label: "International" },
          ]}
        />
        <Segmented label="Letter case" value={letterCase} onChange={setLetterCase} options={AMOUNT_CASES} />
        <Toggle label='End with "Only"' checked={only} onChange={setOnly} />
        <Toggle label='Use "and" after hundred (One Hundred and Five)' checked={useAnd} onChange={setUseAnd} />
        {cur.minor ? <Toggle label={`Cheque fraction for ${cur.minor[1]} (and 50/100)`} checked={fraction} onChange={setFraction} /> : null}
      </Card>
      {"error" in result ? (
        <Notice tone="warning">{result.error}</Notice>
      ) : (
        <>
          <ResultHero label="In words" value={result.words!} sub={`${currency} ${result.figure}/-`} />
          <CopyButton text={result.words!} label="Copy words" small={false} />
          <StatGrid
            items={[
              { label: system === "indian" ? "International system" : "Indian system", value: result.other! },
              { label: "Upper case", value: result.upper! },
              { label: "Figure", value: `${result.figure}` },
              { label: "Currency units", value: cur.minor ? `${cur.major[1]} and ${cur.minor[1]} (${10 ** cur.minorDigits} = 1)` : `${cur.major[1]} (no sub-unit)` },
            ]}
          />
          <Notice>
            Write the words starting at the very left of the cheque line and end with &ldquo;Only&rdquo; so nothing can be added. Amounts are rounded to the currency&apos;s smallest unit ({cur.minor ? cur.minor[0] : "whole units"}).
          </Notice>
        </>
      )}
    </View>
  );
}

/* --------------------------------------------------------- Number to words */

const NUMBER_CASES: { value: LetterCase; label: string }[] = [
  { value: "sentence", label: "Sentence" },
  { value: "title", label: "Title Case" },
  { value: "upper", label: "UPPER" },
  { value: "lower", label: "lower" },
];

export function NumberToWords() {
  const [input, setInput] = useState("1234567");
  const [system, setSystem] = useState<NumberSystem>("international");
  const [kind, setKind] = useState<"cardinal" | "ordinal">("cardinal");
  const [letterCase, setLetterCase] = useState<LetterCase>("sentence");
  const [useAnd, setUseAnd] = useState(false);
  const [hyphen, setHyphen] = useState(true);
  const lines = input
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const opts = { system, letterCase, useAnd, hyphen, ordinal: kind === "ordinal" };
  const conv = (line: string, o: typeof opts) => numberToWords(line, { system: o.system, case: o.letterCase, useAnd: o.useAnd, hyphen: o.hyphen, ordinal: o.ordinal });
  const single = (() => {
    if (lines.length !== 1) return null;
    try {
      const p = parseDecimal(lines[0]);
      const words = conv(lines[0], opts);
      const whole = !p.frac.replace(/0+$/, "");
      return {
        words,
        items: [
          { label: kind === "ordinal" ? "Cardinal" : "Ordinal", value: whole ? conv(lines[0], { ...opts, ordinal: kind !== "ordinal" }) : "Only for whole numbers" },
          { label: system === "indian" ? "International system" : "Indian system", value: conv(lines[0], { ...opts, system: system === "indian" ? "international" : "indian", ordinal: kind === "ordinal" && whole }) },
          { label: "Indian grouping", value: `${p.negative ? "-" : ""}${groupDigits(p.int, "indian")}${p.frac ? `.${p.frac}` : ""}` },
          { label: "International grouping", value: `${p.negative ? "-" : ""}${groupDigits(p.int, "international")}${p.frac ? `.${p.frac}` : ""}` },
          ...(whole ? [{ label: "Ordinal number", value: ordinalSuffix(p.negative ? -p.int : p.int) }] : []),
          { label: "Digits", value: String(p.int.toString().length) },
        ],
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Check the number." };
    }
  })();
  const rows =
    lines.length < 2
      ? []
      : lines.slice(0, 2000).map((l) => {
          try {
            return [l, conv(l, opts)];
          } catch (e) {
            return [l, e instanceof Error ? e.message : "Invalid"];
          }
        });
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Number (one per line for a list)" hint="Up to 36 digits, with optional decimals and minus sign. Commas and spaces are ignored.">
          <TextField mono multiline value={input} onChangeText={setInput} keyboardType="numbers-and-punctuation" style={{ minHeight: 80 }} />
        </Field>
        <Segmented
          label="Type"
          value={kind}
          onChange={setKind}
          options={[
            { value: "cardinal", label: "Cardinal (twenty-one)" },
            { value: "ordinal", label: "Ordinal (21st)" },
          ]}
        />
        <Segmented
          label="Number system"
          value={system}
          onChange={setSystem}
          options={[
            { value: "international", label: "International" },
            { value: "indian", label: "Indian (lakh, crore)" },
          ]}
        />
        <Segmented label="Letter case" value={letterCase} onChange={setLetterCase} options={NUMBER_CASES} />
        <Toggle label='British "and" (one hundred and five)' checked={useAnd} onChange={setUseAnd} />
        <Toggle label="Hyphens (forty-two)" checked={hyphen} onChange={setHyphen} />
      </Card>
      {lines.length === 0 ? <Notice>Type a number to see it in words.</Notice> : null}
      {single && "error" in single ? <Notice tone="warning">{single.error}</Notice> : null}
      {single && "words" in single && single.words && single.items ? (
        <>
          <ResultHero label="In words" value={single.words} />
          <CopyButton text={single.words} label="Copy words" small={false} />
          <StatGrid items={single.items} />
          <Notice>Decimals are read digit by digit (3.14 = three point one four). For money with rupees and paise or dollars and cents, use Amount in Words.</Notice>
        </>
      ) : null}
      {rows.length ? (
        <>
          <DataTable columns={["Number", "In words"]} rows={rows} caption={`${rows.length} numbers`} csvName="numbers-in-words.csv" />
          <CopyButton text={rows.map((r) => r[1]).join("\n")} label="Copy all words" />
        </>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------ Word counter */

const WC_SAMPLE = `Writing for the web is different from writing for print. Readers scan before they read, so the first sentence of every paragraph has to earn the next one.

Keep sentences short. Use plain words. Put the most important idea first, and cut anything that doesn't help the reader decide or act.

A word counter helps you hit a brief: a 300-word product description, a 150-character meta description, or a 2,000-word article. It also shows which words you repeat too often, so the text reads naturally instead of sounding stuffed with keywords.`;

const minutes = (m: number) => (m < 1 ? `${Math.max(1, Math.round(m * 60))} sec` : `${num(m, 1)} min`);

export function WordCounter() {
  const theme = useTheme();
  const [text, setText] = useState("");
  const [wpm, setWpm] = useState("238");
  const [ngram, setNgram] = useState<1 | 2 | 3>(1);
  const [skipStop, setSkipStop] = useState(true);
  const [target, setTarget] = useState(LIMITS[0].id);
  const deferred = useDeferredValue(text);
  const stats = useMemo(() => textStats(deferred, Number(wpm)), [deferred, wpm]);
  const keywords = useMemo(() => keywordDensity(deferred, ngram, { skipStopWords: skipStop, limit: 15 }), [deferred, ngram, skipStop]);
  const sms = useMemo(() => smsInfo(deferred), [deferred]);
  const t = LIMITS.find((l) => l.id === target) ?? LIMITS[0];
  const used = t.count(deferred);
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <TextField multiline value={text} onChangeText={setText} placeholder="Type or paste your text…" style={{ minHeight: 160, maxHeight: 320 }} autoCorrect />
        <Row wrap>
          <Button small kind="secondary" title="Sample" onPress={() => setText(WC_SAMPLE)} />
          {text ? <Button small kind="ghost" title="Clear" onPress={() => setText("")} /> : null}
        </Row>
      </Card>
      <StatGrid
        items={[
          { label: "Words", value: num(stats.words, 0) },
          { label: "Characters", value: num(stats.characters, 0) },
          { label: "Without spaces", value: num(stats.charactersNoSpaces, 0) },
          { label: "Sentences", value: num(stats.sentences, 0) },
          { label: "Paragraphs", value: num(stats.paragraphs, 0) },
          { label: "Lines", value: num(stats.lines, 0) },
          { label: "Reading time", value: stats.words ? minutes(stats.readingMinutes) : "—" },
          { label: "Speaking time", value: stats.words ? minutes(stats.speakingMinutes) : "—", hint: "at 140 wpm" },
        ]}
      />
      <Field label="Reading speed">
        <Select
          title="Reading speed"
          value={wpm}
          onChange={setWpm}
          options={[
            { value: "180", label: "Slow · 180 wpm" },
            { value: "238", label: "Average adult · 238 wpm" },
            { value: "300", label: "Fast · 300 wpm" },
          ]}
        />
      </Field>
      <Card>
        <T variant="label">Character limit</T>
        <Select title="Character limit" value={target} onChange={setTarget} options={LIMITS.map((l) => ({ value: l.id, label: `${l.label} (${num(l.limit, 0)})` }))} />
        <T variant="bodyBold" color={used > t.limit ? theme.danger : undefined}>
          {num(used, 0)} / {num(t.limit, 0)} {used > t.limit ? `· ${num(used - t.limit, 0)} over` : `· ${num(t.limit - used, 0)} left`}
        </T>
        <T variant="small">{t.note}</T>
        <T variant="small">
          SMS: {sms.segments} message{sms.segments === 1 ? "" : "s"} ({sms.encoding}, {sms.perSegment} per message), {sms.remaining} characters left in this one.
        </T>
        {sms.encoding === "Unicode" && sms.nonGsm.length ? (
          <Notice>
            SMS switched to Unicode (70 characters per message) because of: {sms.nonGsm.slice(0, 8).join(" ")}
            {sms.nonGsm.length > 8 ? " …" : ""}. Replace curly quotes or emoji to fit 160.
          </Notice>
        ) : null}
      </Card>
      <Card>
        <T variant="label">Most used</T>
        <Segmented
          value={ngram}
          onChange={setNgram}
          options={[
            { value: 1, label: "1 word" },
            { value: 2, label: "2 words" },
            { value: 3, label: "3 words" },
          ]}
        />
        <Toggle label="Skip common words" checked={skipStop} onChange={setSkipStop} />
        {keywords.length ? (
          <DataTable columns={["Phrase", "Count", "Density"]} rows={keywords.map((k) => [k.phrase, k.count, `${num(k.density * 100, 1)}%`])} csvName="keywords.csv" />
        ) : (
          <T variant="small">Add some text to see repeated words.</T>
        )}
      </Card>
      <StatGrid
        items={[
          { label: "Unique words", value: num(stats.uniqueWords, 0) },
          { label: "Avg word length", value: stats.words ? `${num(stats.avgWordLength, 1)} letters` : "—" },
          { label: "Avg sentence", value: stats.sentences ? `${num(stats.avgSentenceWords, 1)} words` : "—" },
          { label: "Longest word", value: stats.longestWord || "—" },
          { label: "Readability", value: stats.flesch === null ? "Add more text" : `${num(stats.flesch, 0)} · ${fleschLabel(stats.flesch)}` },
          { label: "Size (UTF-8)", value: `${num(stats.bytesUtf8, 0)} bytes` },
          { label: "Characters (as you see them)", value: num(graphemeCount(deferred), 0) },
        ]}
      />
      <T variant="small">Your text stays on this phone; nothing is saved or sent.</T>
    </View>
  );
}

/* --------------------------------------------------------- Colour converter */

/** From kissthepdf-web/src/features/tools/design/color-palette.ts (not in the sync list): tints toward white, shades toward black. */
function tintsAndShades(base: RGB, steps: number): { tints: RGB[]; shades: RGB[] } {
  const f = (i: number) => (i + 1) / (steps + 1);
  return {
    tints: Array.from({ length: steps }, (_, i) => tint(base, f(i))).reverse(),
    shades: Array.from({ length: steps }, (_, i) => shade(base, f(i))),
  };
}

function Slider({ label, value, min, max, unit, onChange }: { label: string; value: number; min: number; max: number; unit: string; onChange: (v: number) => void }) {
  const step = Math.max(1, Math.round((max - min) / 20));
  return (
    <Field label={`${label}: ${value}${unit}`}>
      <Row>
        <Button small kind="secondary" title={`−${step}`} onPress={() => onChange(Math.max(min, value - step))} />
        <Button small kind="secondary" title="−1" onPress={() => onChange(Math.max(min, value - 1))} />
        <View style={{ flex: 1 }}>
          <NumberField integer value={value} onChange={(v) => Number.isFinite(v) && onChange(Math.max(min, Math.min(max, Math.round(v))))} />
        </View>
        <Button small kind="secondary" title="+1" onPress={() => onChange(Math.min(max, value + 1))} />
        <Button small kind="secondary" title={`+${step}`} onPress={() => onChange(Math.min(max, value + step))} />
      </Row>
    </Field>
  );
}

export function ColorConverter() {
  const c = useTheme();
  const [text, setText] = useState("#5b3df5");
  const [color, setColor] = useState<RGB>({ r: 91, g: 61, b: 245 });
  const valid = !!parseColor(text);
  const set = (x: RGB, updateText = true) => {
    setColor(x);
    if (updateText) setText(x.a !== undefined && x.a < 1 ? rgbToHex(x) : rgbToHex(x, false));
  };
  const hsl = rgbToHsl(color);
  const hex6 = rgbToHex(color, false);
  const name = nearestName(color);
  const onWhite = contrastRatio(color, WHITE);
  const onBlack = contrastRatio(color, BLACK);
  const alpha = color.a ?? 1;
  const formats = [
    { key: "hex", label: "HEX", value: alpha < 1 ? rgbToHex(color) : hex6.toUpperCase() },
    { key: "rgb", label: "RGB", value: formatRgb(color) },
    { key: "hsl", label: "HSL", value: formatHsl(color) },
    { key: "hsv", label: "HSV / HSB", value: formatHsv(color) },
    { key: "oklch", label: "OKLCH", value: formatOklch(color) },
    { key: "cmyk", label: "CMYK", value: formatCmyk(color), hint: "Naive conversion, not an ICC print profile." },
    { key: "name", label: "CSS name", value: name.exact ? name.name : `${name.name} (nearest)`, copy: name.name },
    { key: "rgb-plain", label: "RGB values", value: `${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)}` },
    { key: "android", label: "Android / Flutter", value: `0x${Math.round(alpha * 255).toString(16).padStart(2, "0").toUpperCase()}${hex6.slice(1).toUpperCase()}` },
    { key: "swift", label: "SwiftUI", value: `Color(red: ${num(color.r / 255, 3)}, green: ${num(color.g / 255, 3)}, blue: ${num(color.b / 255, 3)}${alpha < 1 ? `, opacity: ${num(alpha, 2)}` : ""})` },
  ];
  const { tints, shades } = tintsAndShades(color, 4);
  const swatch = rgbToHex(color);
  return (
    <View style={{ gap: 16 }}>
      <View style={{ height: 120, borderRadius: 14, borderWidth: 2, borderColor: c.border, backgroundColor: swatch, alignItems: "center", justifyContent: "center" }}>
        <T variant="title" color={readableOn(color)}>
          {hex6.toUpperCase()}
        </T>
      </View>
      <Row>
        {[
          { bg: "#ffffff", label: "On white", ratio: onWhite },
          { bg: "#000000", label: "On black", ratio: onBlack },
        ].map((s) => (
          <View key={s.label} style={{ flex: 1, backgroundColor: s.bg, borderRadius: 10, borderWidth: 2, borderColor: c.border, padding: 10, alignItems: "center" }}>
            <T style={{ fontSize: 22, fontWeight: "800" }} color={swatch}>
              Aa
            </T>
            <T variant="small" color={s.bg === "#ffffff" ? "#15112E" : "#F1EDFF"}>
              {s.label} {num(s.ratio, 2)}:1
            </T>
          </View>
        ))}
      </Row>
      <Card>
        <Field label="Enter any colour" hint="HEX, rgb(), hsl(), hsv(), hwb(), oklch(), cmyk() or a CSS name such as tomato.">
          <TextField
            mono
            value={text}
            autoCapitalize="none"
            onChangeText={(t) => {
              setText(t);
              const p = parseColor(t);
              if (p) set(p, false);
            }}
          />
        </Field>
        {!valid && text.trim() ? <Notice tone="warning">That isn&apos;t a colour I can read. Try #5b3df5, rgb(91, 61, 245) or hsl(250 90% 60%).</Notice> : null}
        <Button small kind="secondary" icon={Shuffle} title="Random" onPress={() => set(randomRgb())} />
      </Card>
      <Card>
        <T variant="label">Adjust</T>
        <Slider label="Hue" value={Math.round(hsl.h)} min={0} max={360} unit="°" onChange={(h) => set({ ...hslToRgb({ ...hsl, h }), a: color.a })} />
        <Slider label="Saturation" value={Math.round(hsl.s)} min={0} max={100} unit="%" onChange={(s) => set({ ...hslToRgb({ ...hsl, s }), a: color.a })} />
        <Slider label="Lightness" value={Math.round(hsl.l)} min={0} max={100} unit="%" onChange={(l) => set({ ...hslToRgb({ ...hsl, l }), a: color.a })} />
        <Slider label="Opacity" value={Math.round(alpha * 100)} min={0} max={100} unit="%" onChange={(a) => set({ ...color, a: a >= 100 ? undefined : a / 100 })} />
      </Card>
      <Card>
        <T variant="label">Formats</T>
        {formats.map((f) => (
          <Row key={f.key}>
            <View style={{ flex: 1 }}>
              <T variant="small">{f.label}</T>
              <T selectable style={{ fontFamily: "Menlo", fontSize: 13 }}>
                {f.value}
              </T>
              {f.hint ? <T variant="small">{f.hint}</T> : null}
            </View>
            <CopyButton text={f.copy ?? f.value} label="Copy" />
          </Row>
        ))}
      </Card>
      <Card>
        <T variant="label">Tints and shades</T>
        <T variant="small">Tap a swatch to use it.</T>
        <Row gap={4}>
          {[...tints, color, ...shades].map((x, i) => (
            <Pressable key={i} accessibilityLabel={`Use ${rgbToHex(x, false)}`} onPress={() => set(x)} style={{ flex: 1, height: 44, borderRadius: 6, borderWidth: i === 4 ? 3 : 1, borderColor: c.border, backgroundColor: rgbToHex(x) }} />
          ))}
        </Row>
      </Card>
    </View>
  );
}

/* ------------------------------------------------------- Statistics calculator */

const STATS_SAMPLE = "72, 85, 90, 66, 85, 78, 94, 59, 85, 71, 88, 77, 64, 92, 81, 70, 85, 99, 45, 80";
const stat = (v: number, max = 6) => num(v, max);

function skewHint(v: number): string {
  if (Number.isNaN(v)) return "needs 3+ values";
  if (Math.abs(v) < 0.5) return "roughly symmetric";
  return v > 0 ? "right-skewed (long tail of high values)" : "left-skewed (long tail of low values)";
}

export function StatisticsCalculator() {
  const [text, setText] = useState(STATS_SAMPLE);
  const [method, setMethod] = useState<QuartileMethod>("inclusive");
  const deferred = useDeferredValue(text);
  const { values, ignored } = useMemo(() => parseNumbers(deferred), [deferred]);
  const s = useMemo(() => (values.length ? summarize(values, method) : null), [values, method]);
  const groups = s
    ? [
        {
          title: "Centre",
          items: [
            { label: "Count (n)", value: num(s.n, 0) },
            { label: "Sum", value: stat(s.sum) },
            { label: "Mean", value: stat(s.mean) },
            { label: "Median", value: stat(s.median) },
            { label: "Mode", value: s.modes.length ? s.modes.slice(0, 5).map((m) => stat(m)).join(", ") + (s.modes.length > 5 ? "…" : "") : "None", hint: s.modes.length ? `appears ${s.modeCount}×` : "every value is unique" },
            { label: "Geometric mean", value: stat(s.geometricMean), hint: Number.isNaN(s.geometricMean) ? "needs all values > 0" : undefined },
          ],
        },
        {
          title: "Spread",
          items: [
            { label: "Minimum", value: stat(s.min) },
            { label: "Maximum", value: stat(s.max) },
            { label: "Range", value: stat(s.range) },
            { label: "Std dev (sample)", value: stat(s.sdSample), hint: "s, divides by n − 1" },
            { label: "Std dev (population)", value: stat(s.sdPopulation), hint: "σ, divides by n" },
            { label: "Variance (sample)", value: stat(s.varianceSample) },
            { label: "Variance (population)", value: stat(s.variancePopulation) },
            { label: "Standard error", value: stat(s.standardError), hint: "s / √n" },
            { label: "Coeff. of variation", value: Number.isFinite(s.cv) ? `${num(s.cv * 100, 2)}%` : "—", hint: "s / |mean|" },
          ],
        },
        {
          title: "Quartiles & shape",
          items: [
            { label: "Q1 (25th)", value: stat(s.q1) },
            { label: "Q3 (75th)", value: stat(s.q3) },
            { label: "IQR", value: stat(s.iqr), hint: "Q3 − Q1" },
            { label: "Outlier fences", value: `${stat(s.lowerFence)} to ${stat(s.upperFence)}`, hint: "Q1 − 1.5·IQR, Q3 + 1.5·IQR" },
            { label: "Outliers", value: s.outliers.length ? s.outliers.slice(0, 8).map((o) => stat(o)).join(", ") + (s.outliers.length > 8 ? "…" : "") : "None" },
            { label: "Skewness", value: stat(s.skewness, 4), hint: skewHint(s.skewness) },
            { label: "Excess kurtosis", value: stat(s.kurtosis, 4), hint: Number.isNaN(s.kurtosis) ? "needs 4+ values" : "Excel KURT; 0 = normal" },
          ],
        },
      ]
    : [];
  const report = groups.flatMap((g) => g.items.map((i) => `${i.label}\t${i.value}`)).join("\n");
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Numbers">
          <TextField mono multiline value={text} onChangeText={setText} placeholder={"Paste numbers separated by commas, spaces or new lines,\ne.g. 12, 15, 9, 21, 18\nor paste a column from a spreadsheet."} keyboardType="numbers-and-punctuation" style={{ minHeight: 100, maxHeight: 240 }} />
        </Field>
        <Row wrap>
          <Button small kind="secondary" title="Sample" onPress={() => setText(STATS_SAMPLE)} />
          {text ? <Button small kind="ghost" title="Clear" onPress={() => setText("")} /> : null}
        </Row>
        <T variant="small">
          {num(values.length, 0)} number{values.length === 1 ? "" : "s"}
          {ignored.length ? ` · ignored: ${ignored.slice(0, 6).join(", ")}${ignored.length > 6 ? "…" : ""}` : ""}
        </T>
        <Field label="Quartile method" hint={QUARTILE_METHODS.find((m) => m.value === method)?.detail}>
          <Select title="Quartile method" value={method} onChange={setMethod} options={QUARTILE_METHODS.map(({ value, label }) => ({ value, label }))} />
        </Field>
      </Card>
      {!s ? <Notice>Enter some numbers to see the statistics.</Notice> : null}
      {groups.map((g) => (
        <View key={g.title} style={{ gap: 8 }}>
          <T variant="label">{g.title}</T>
          <StatGrid items={g.items} />
        </View>
      ))}
      {s && s.n === 1 ? <T variant="small">Sample variance, standard deviation and skewness need at least two (skewness: three) values.</T> : null}
      {s ? <CopyButton text={report} label="Copy all results" small={false} /> : null}
    </View>
  );
}

