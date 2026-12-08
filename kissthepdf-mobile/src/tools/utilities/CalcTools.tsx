import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import Svg, { Line, Rect } from "react-native-svg";
import { Plus, Trash2 } from "lucide-react-native";
import { evaluate, formatResult, type AngleMode } from "@web/features/tools/utilities/expr";
import { factorial, factorialTrailingZeros, parseNumberList, scientific, stats, weightedAverage } from "@web/features/tools/utilities/math";
import { cumulative, gpa, UGC_GRADES, US_GRADES } from "@web/features/tools/utilities/grades";
import { electricityBill, type ARow, type SlabRow } from "./calc-core";
import { BAND_ROLES, colour, COLOURS, decode, encode, eSeries, formatOhms, optionsFor, parseOhms, type BandRole } from "@web/features/tools/utilities/resistor";
import { CURRENCIES, defaultCurrency, money, num } from "@/kit/format";
import { BreakdownBar, CopyButton, DataTable, ResultHero, ShareTextButton, StatGrid } from "@/kit/results";
import { useTheme } from "@/theme/theme";
import { FONT, PASTEL, RADIUS } from "@/theme/tokens";
import { Button, Card, chunky, Field, IconButton, inputStyle, Notice, Row, Segmented, Select, T, TextField } from "@/ui/primitives";

/*
 * Mobile screens for the website's utility calculators that aren't plain
 * CalculatorTool schemas (kissthepdf-web/src/features/tools/utilities/*.tsx).
 * The maths comes from the copied cores in src/web/features/tools/utilities.
 */

/** A compact text box for table-like rows. */
function Cell({ value, onChange, label, numeric, flex = 1, placeholder }: { value: string; onChange: (v: string) => void; label: string; numeric?: boolean; flex?: number; placeholder?: string }) {
  const c = useTheme();
  return (
    <TextInput
      accessibilityLabel={label}
      value={value}
      placeholder={placeholder}
      placeholderTextColor={c.inkMuted}
      onChangeText={(t) => onChange(numeric ? t.replace(",", ".") : t)}
      keyboardType={numeric ? "decimal-pad" : "default"}
      autoCorrect={false}
      style={[inputStyle(c), { flex, minWidth: 0, paddingHorizontal: 8, paddingVertical: 8, fontSize: 14 }, numeric ? { fontFamily: "Menlo", fontSize: 13 } : null]}
    />
  );
}

function Heads({ labels, flex }: { labels: string[]; flex: number[] }) {
  return (
    <Row gap={6}>
      {labels.map((l, i) => (
        <T key={l} variant="label" style={{ flex: flex[i] }} numberOfLines={1}>
          {l}
        </T>
      ))}
      <View style={{ width: 32 }} />
    </Row>
  );
}

const n6 = (v: number) => num(v, 6);

/* ------------------------------------------------------ Scientific calculator */

type Key = { label: string; insert?: string; action?: "eval" | "clear" | "back" | "neg" | "inv" | "ans"; tone?: "num" | "op" | "fn" | "eq" | "clear"; aria?: string; inv?: { label: string; insert: string } };

const KEYS: Key[] = [
  { label: "Inv", action: "inv", tone: "fn", aria: "Inverse functions" },
  { label: "sin", insert: "sin(", tone: "fn", inv: { label: "sin⁻¹", insert: "asin(" } },
  { label: "cos", insert: "cos(", tone: "fn", inv: { label: "cos⁻¹", insert: "acos(" } },
  { label: "tan", insert: "tan(", tone: "fn", inv: { label: "tan⁻¹", insert: "atan(" } },
  { label: "(", insert: "(", tone: "fn", aria: "Open bracket" },
  { label: ")", insert: ")", tone: "fn", aria: "Close bracket" },
  { label: "ln", insert: "ln(", tone: "fn", inv: { label: "eˣ", insert: "e^" } },
  { label: "log", insert: "log(", tone: "fn", inv: { label: "10ˣ", insert: "10^" } },
  { label: "√", insert: "√(", tone: "fn", aria: "Square root", inv: { label: "x²", insert: "^2" } },
  { label: "xʸ", insert: "^", tone: "fn", aria: "Power", inv: { label: "ʸ√x", insert: "^(1/" } },
  { label: "n!", insert: "!", tone: "fn", aria: "Factorial" },
  { label: "⌫", action: "back", tone: "clear", aria: "Backspace" },
  { label: "π", insert: "π", tone: "fn", aria: "Pi" },
  { label: "7", insert: "7", tone: "num" },
  { label: "8", insert: "8", tone: "num" },
  { label: "9", insert: "9", tone: "num" },
  { label: "÷", insert: "÷", tone: "op", aria: "Divide" },
  { label: "AC", action: "clear", tone: "clear", aria: "All clear" },
  { label: "e", insert: "e", tone: "fn", aria: "Euler's number" },
  { label: "4", insert: "4", tone: "num" },
  { label: "5", insert: "5", tone: "num" },
  { label: "6", insert: "6", tone: "num" },
  { label: "×", insert: "×", tone: "op", aria: "Multiply" },
  { label: "%", insert: "%", tone: "fn", aria: "Percent" },
  { label: "1/x", insert: "1/(", tone: "fn", aria: "Reciprocal" },
  { label: "1", insert: "1", tone: "num" },
  { label: "2", insert: "2", tone: "num" },
  { label: "3", insert: "3", tone: "num" },
  { label: "−", insert: "-", tone: "op", aria: "Minus" },
  { label: "mod", insert: " mod ", tone: "fn", aria: "Modulo" },
  { label: "Ans", action: "ans", tone: "fn", aria: "Previous answer" },
  { label: "±", action: "neg", tone: "num", aria: "Change sign" },
  { label: "0", insert: "0", tone: "num" },
  { label: ".", insert: ".", tone: "num", aria: "Decimal point" },
  { label: "+", insert: "+", tone: "op", aria: "Plus" },
  { label: "=", action: "eval", tone: "eq", aria: "Equals" },
];

type Entry = { expr: string; result: string };
const HISTORY_KEY = "kp-sci-history";

export function ScientificCalculator() {
  const c = useTheme();
  const [expr, setExpr] = useState("");
  const [angle, setAngle] = useState<AngleMode>("deg");
  const [inv, setInv] = useState(false);
  const [ans, setAns] = useState(0);
  const [memory, setMemory] = useState(0);
  const [history, setHistory] = useState<Entry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [justEvaluated, setJustEvaluated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(HISTORY_KEY)
      .then((raw) => {
        const saved = JSON.parse(raw ?? "[]");
        if (Array.isArray(saved)) setHistory(saved.slice(0, 50));
      })
      .catch(() => {});
  }, []);

  const saveHistory = (h: Entry[]) => {
    setHistory(h);
    AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(h)).catch(() => {});
  };

  const preview = useMemo(() => {
    if (!expr.trim()) return null;
    try {
      return formatResult(evaluate(expr, { angle, ans, memory }));
    } catch {
      return null;
    }
  }, [expr, angle, ans, memory]);

  const insert = (text: string) => {
    setError(null);
    let base = expr;
    if (justEvaluated) {
      // After "=", a number starts fresh; an operator continues from the answer.
      if (/^[0-9.(πe√a-z]/i.test(text) && !/^ mod /.test(text)) base = "";
      setJustEvaluated(false);
    }
    setExpr(base + text);
  };

  const run = () => {
    if (!expr.trim()) return;
    try {
      const v = evaluate(expr, { angle, ans, memory });
      if (!Number.isFinite(v)) throw new Error("The result is too large to show.");
      const text = formatResult(v);
      saveHistory([{ expr, result: text }, ...history].slice(0, 50));
      setAns(v);
      setExpr(text);
      setError(null);
      setJustEvaluated(true);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const press = (k: Key) => {
    const insertText = inv && k.inv ? k.inv.insert : k.insert;
    if (insertText !== undefined) {
      insert(insertText);
      if (inv && k.inv) setInv(false);
      return;
    }
    switch (k.action) {
      case "eval":
        return run();
      case "clear":
        setExpr("");
        setError(null);
        setJustEvaluated(false);
        return;
      case "back": {
        if (!expr) return;
        const m = expr.match(/(asin|acos|atan|sin|cos|tan|ln|log|sqrt|√|mod )\(?$|Ans$| mod $|.$/);
        setExpr(expr.slice(0, expr.length - (m ? m[0].length : 1)));
        setJustEvaluated(false);
        return;
      }
      case "neg":
        setExpr((x) => (x.startsWith("-(") && x.endsWith(")") ? x.slice(2, -1) : x ? `-(${x})` : "-"));
        setJustEvaluated(false);
        return;
      case "inv":
        return setInv((x) => !x);
      case "ans":
        return insert("Ans");
    }
  };

  const currentValue = () => {
    try {
      return evaluate(expr || "0", { angle, ans, memory });
    } catch {
      return NaN;
    }
  };

  const toneBg = (k: Key) => {
    if (k.action === "inv" && inv) return c.ink;
    switch (k.tone) {
      case "op":
        return PASTEL.butter;
      case "fn":
        return c.bgAlt;
      case "eq":
        return c.accent;
      case "clear":
        return PASTEL.coral;
      default:
        return c.surface;
    }
  };
  const toneFg = (k: Key) => (k.action === "inv" && inv ? c.bg : k.tone === "eq" ? c.onAccent : k.tone === "op" || k.tone === "clear" ? c.onPastel : c.ink);

  const memBtn = (label: string, aria: string, onPress: () => void, disabled = false) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityLabel={aria}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, opacity: disabled ? 0.4 : 1 }}
    >
      <Text style={{ fontFamily: "Menlo", fontSize: 12, fontWeight: "700", color: c.ink }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Segmented
          label="Angle"
          value={angle}
          onChange={setAngle}
          options={[
            { value: "deg", label: "DEG" },
            { value: "rad", label: "RAD" },
            { value: "grad", label: "GRAD" },
          ]}
        />
        <Row wrap gap={6}>
          {memBtn("MC", "Memory clear", () => setMemory(0), memory === 0)}
          {memBtn("MR", "Memory recall", () => insert("M"))}
          {memBtn("M+", "Add to memory", () => Number.isFinite(currentValue()) && setMemory((m) => m + currentValue()))}
          {memBtn("M−", "Subtract from memory", () => Number.isFinite(currentValue()) && setMemory((m) => m - currentValue()))}
          <T variant="small" accessibilityLiveRegion="polite">
            M = {formatResult(memory)}
          </T>
        </Row>
        <View style={{ borderWidth: 2, borderColor: c.border, borderRadius: RADIUS.md, backgroundColor: c.bgAlt, padding: 12, gap: 4 }}>
          <TextInput
            accessibilityLabel="Expression"
            value={expr}
            placeholder="Type or tap, e.g. 2sin(30) + √16"
            placeholderTextColor={c.inkMuted}
            autoCorrect={false}
            autoCapitalize="none"
            onChangeText={(t) => {
              setExpr(t);
              setError(null);
              setJustEvaluated(false);
            }}
            onSubmitEditing={run}
            returnKeyType="done"
            style={{ fontFamily: "Menlo", fontSize: 20, color: c.ink, textAlign: "right", paddingVertical: 4 }}
          />
          {error ? (
            <T accessibilityRole="alert" style={{ textAlign: "right", color: c.danger }}>
              {error}
            </T>
          ) : (
            <Row style={{ justifyContent: "flex-end", minHeight: 40 }}>
              <Text selectable accessibilityLiveRegion="polite" style={{ fontFamily: FONT.display, fontSize: 28, color: justEvaluated ? c.ink : c.inkMuted, textAlign: "right", flexShrink: 1 }} adjustsFontSizeToFit numberOfLines={2}>
                {justEvaluated ? `= ${expr}` : preview !== null ? `= ${preview}` : ""}
              </Text>
            </Row>
          )}
          {(justEvaluated || preview) && !error ? (
            <Row style={{ justifyContent: "flex-end" }}>
              <CopyButton text={justEvaluated ? expr : (preview ?? "")} label="Copy result" />
            </Row>
          ) : null}
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {KEYS.map((k) => {
            const label = inv && k.inv ? k.inv.label : k.label;
            return (
              <Pressable
                key={k.label}
                accessibilityRole="button"
                accessibilityLabel={k.aria ?? label}
                accessibilityState={k.action === "inv" ? { selected: inv } : undefined}
                onPress={() => press(k)}
                style={({ pressed }) => [
                  chunky(c, "sm"),
                  {
                    flexBasis: "15%",
                    flexGrow: 1,
                    height: 48,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: toneBg(k),
                    transform: pressed ? [{ translateX: 2 }, { translateY: 2 }] : [],
                  },
                  pressed ? { boxShadow: "none" } : null,
                ]}
              >
                <Text style={{ fontFamily: "Menlo", fontWeight: "700", fontSize: k.tone === "num" ? 18 : 14, color: toneFg(k) }}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
        <T variant="small">Also understands ^, *, /, nCr(n,r), nPr(n,r), log(x, base), root(x, n), abs(), |x|, sinh(), phi, tau, Ans and M.</T>
      </Card>

      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="label">History</T>
          {history.length > 0 ? <IconButton icon={Trash2} label="Clear history" onPress={() => saveHistory([])} /> : null}
        </Row>
        {history.length === 0 ? (
          <T variant="small">Calculations you finish with = appear here. Tap one to reuse it. History stays on this phone only.</T>
        ) : (
          history.slice(0, 20).map((h, i) => (
            <Pressable
              key={`${i}-${h.expr}`}
              accessibilityRole="button"
              accessibilityLabel={`${h.expr} equals ${h.result}. Use again`}
              onPress={() => {
                setExpr(h.expr);
                setJustEvaluated(false);
              }}
              style={{ paddingVertical: 6, borderTopWidth: i ? 1 : 0, borderColor: c.borderSubtle }}
            >
              <T variant="small" numberOfLines={1} style={{ textAlign: "right", fontFamily: "Menlo" }}>
                {h.expr}
              </T>
              <T variant="bodyBold" numberOfLines={1} style={{ textAlign: "right", fontFamily: "Menlo" }}>
                = {h.result}
              </T>
            </Pressable>
          ))
        )}
      </Card>
    </View>
  );
}

/* ---------------------------------------------------------------- Average */

const AVG_SAMPLE = "72, 85, 85, 90, 64, 78, 85, 92, 70, 88";

export function AverageCalculator() {
  const [text, setText] = useState(AVG_SAMPLE);
  const deferred = useDeferredValue(text);
  const result = useMemo(() => {
    if (!deferred.trim()) return { error: "Type or paste some numbers." };
    try {
      return { s: stats(parseNumberList(deferred)) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [deferred]);

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Numbers" hint="Separate with commas, spaces or new lines. You can paste a column from a spreadsheet.">
          <TextField multiline mono value={text} onChangeText={setText} accessibilityLabel="Numbers" />
        </Field>
        <Row>
          <Button small kind="secondary" title="Sample" onPress={() => setText(AVG_SAMPLE)} />
          <Button small kind="secondary" title="Clear" onPress={() => setText("")} />
        </Row>
      </Card>
      {"error" in result ? (
        <Notice tone="warning">{result.error}</Notice>
      ) : (
        <>
          <ResultHero label="Mean (average)" value={n6(result.s.mean)} sub={`Sum ${n6(result.s.sum)} ÷ count ${result.s.count}`} />
          <StatGrid
            items={[
              { label: "Median", value: n6(result.s.median), hint: "Middle value when sorted" },
              {
                label: "Mode",
                value: result.s.modes.length ? result.s.modes.map(n6).join(", ") : "None",
                hint: result.s.modes.length ? `Appears ${result.s.modeCount} times` : "Every value appears once",
              },
              { label: "Range", value: n6(result.s.range), hint: `${n6(result.s.min)} to ${n6(result.s.max)}` },
              { label: "Count", value: String(result.s.count) },
              { label: "Sum", value: n6(result.s.sum) },
              { label: "Geometric mean", value: n6(result.s.geometric), hint: Number.isNaN(result.s.geometric) ? "Needs all values > 0" : undefined },
              { label: "Harmonic mean", value: n6(result.s.harmonic), hint: Number.isNaN(result.s.harmonic) ? "Needs all values > 0" : undefined },
              { label: "Std dev (sample)", value: n6(result.s.sampleSd), hint: "Divides by n − 1" },
              { label: "Std dev (population)", value: n6(result.s.popSd), hint: "Divides by n" },
            ]}
          />
          <Card>
            <T variant="label">Sorted</T>
            <T selectable variant="small" style={{ fontFamily: "Menlo" }} numberOfLines={8}>
              {result.s.sorted.map(n6).join(", ")}
            </T>
          </Card>
          <Notice>Use the sample standard deviation when your numbers are a sample of a larger group (most cases), and the population one when you have every value.</Notice>
        </>
      )}
    </View>
  );
}

/* ------------------------------------------------------- Weighted average */

type WRow = { id: number; label: string; value: string; weight: string };
const W_START: WRow[] = [
  { id: 1, label: "Assignments", value: "88", weight: "20" },
  { id: 2, label: "Midterm", value: "74", weight: "30" },
  { id: 3, label: "Final exam", value: "81", weight: "50" },
];

export function WeightedAverageCalculator() {
  const [rows, setRows] = useState<WRow[]>(W_START);
  const [nextId, setNextId] = useState(4);
  const update = (id: number, patch: Partial<WRow>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const result = useMemo(() => {
    const parsed = rows.filter((r) => r.value.trim() !== "" || r.weight.trim() !== "").map((r) => ({ label: r.label, value: Number(r.value), weight: Number(r.weight) }));
    const bad = parsed.find((r) => !Number.isFinite(r.value) || !Number.isFinite(r.weight));
    if (bad) return { error: `Check "${bad.label || "a row"}": both the value and the weight must be numbers.` };
    try {
      const r = weightedAverage(parsed);
      const plain = parsed.reduce((s, x) => s + x.value, 0) / parsed.length;
      return { ...r, plain, parsed };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [rows]);

  const flex = [1.4, 1, 1];
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="label">Values and weights</T>
          <Button
            small
            kind="secondary"
            icon={Plus}
            title="Add row"
            onPress={() => {
              setRows((rs) => [...rs, { id: nextId, label: `Item ${rs.length + 1}`, value: "", weight: "" }]);
              setNextId((x) => x + 1);
            }}
          />
        </Row>
        <Heads labels={["Label", "Value", "Weight"]} flex={flex} />
        {rows.map((r, i) => (
          <Row key={r.id} gap={6}>
            <Cell flex={flex[0]} label={`Label ${i + 1}`} value={r.label} onChange={(v) => update(r.id, { label: v })} />
            <Cell flex={flex[1]} numeric label={`Value ${i + 1}`} value={r.value} onChange={(v) => update(r.id, { value: v })} />
            <Cell flex={flex[2]} numeric label={`Weight ${i + 1}`} value={r.weight} onChange={(v) => update(r.id, { weight: v })} />
            <IconButton icon={Trash2} label={`Remove row ${i + 1}`} onPress={() => setRows((rs) => rs.filter((x) => x.id !== r.id))} />
          </Row>
        ))}
        <T variant="small">Weights can be percentages, credits, quantities or any relative importance. They don&apos;t need to add up to 100.</T>
      </Card>
      {"error" in result ? (
        <Notice tone="warning">{result.error}</Notice>
      ) : (
        <>
          <ResultHero label="Weighted average" value={n6(result.avg)} sub={`Σ(value × weight) ${n6(result.sumProducts)} ÷ Σweight ${n6(result.totalWeight)}`} />
          <StatGrid
            items={[
              { label: "Total weight", value: n6(result.totalWeight) },
              { label: "Simple (unweighted) average", value: n6(result.plain) },
            ]}
          />
          <BreakdownBar parts={result.parsed.map((r, i) => ({ label: `${i + 1}. ${r.label || "Item"}`, value: r.weight, tone: ["violet", "butter", "mint", "coral", "sky", "pink", "teal", "peach"][i % 8] }))} />
        </>
      )}
    </View>
  );
}

/* ---------------------------------------------------------------- Factorial */

/** Lower than the website's 25,000: Hermes formats huge BigInts much more slowly than a desktop browser. */
const MOBILE_FACTORIAL_LIMIT = 5000;

export function FactorialCalculator() {
  const [raw, setRaw] = useState("52");
  const deferred = useDeferredValue(raw);
  const result = useMemo(() => {
    const t = deferred.trim();
    if (!t) return { error: "Enter a whole number." };
    if (!/^\d+$/.test(t)) return { error: "Factorial is defined for whole numbers 0, 1, 2, … (for decimals use the Scientific Calculator: 0.5! works there)." };
    const n = Number(t);
    if (n > MOBILE_FACTORIAL_LIMIT) return { error: `Enter a number up to ${num(MOBILE_FACTORIAL_LIMIT, 0)} (${num(MOBILE_FACTORIAL_LIMIT, 0)}! already has 16,326 digits). The website goes up to 25,000.` };
    const s = factorial(n).toString();
    return { n, s, zeros: factorialTrailingZeros(n) };
  }, [deferred]);

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="n" hint={`Whole number from 0 to ${num(MOBILE_FACTORIAL_LIMIT, 0)}. Exact result, no rounding.`}>
          <TextField mono value={raw} onChangeText={setRaw} keyboardType="number-pad" accessibilityLabel="n" />
        </Field>
        <Row wrap gap={6}>
          {[5, 10, 20, 52, 100, 1000].map((x) => (
            <Button key={x} small kind="secondary" title={`${x}!`} accessibilityLabel={`${x} factorial`} onPress={() => setRaw(String(x))} />
          ))}
        </Row>
        <T variant="small">n! = n × (n − 1) × … × 2 × 1, and 0! = 1 by definition. 52! is the number of ways to shuffle a deck of cards.</T>
      </Card>
      {"error" in result ? (
        <Notice tone="warning">{result.error}</Notice>
      ) : (
        <>
          <ResultHero
            label={`${result.n}!`}
            value={result.s.length <= 20 ? BigInt(result.s).toLocaleString("en-US") : scientific(result.s, 10)}
            sub={result.s.length > 20 ? "Approximation shown; the exact value is below." : undefined}
          />
          <StatGrid
            items={[
              { label: "Digits", value: num(result.s.length, 0) },
              { label: "Trailing zeros", value: num(result.zeros, 0), hint: "⌊n/5⌋ + ⌊n/25⌋ + …" },
              { label: "Scientific", value: scientific(result.s, 8) },
            ]}
          />
          <Card>
            <Row style={{ justifyContent: "space-between" }}>
              <T variant="label">Exact value</T>
              <Row>
                <CopyButton text={result.s} />
                <ShareTextButton text={result.s} fileName={`factorial-${result.n}.txt`} label="Share" />
              </Row>
            </Row>
            <T selectable variant="small" style={{ fontFamily: "Menlo" }} numberOfLines={result.s.length > 3000 ? 40 : undefined}>
              {result.s}
            </T>
            {result.s.length > 3000 ? <T variant="small">Shortened here; Copy or Share gives all {num(result.s.length, 0)} digits.</T> : null}
          </Card>
        </>
      )}
    </View>
  );
}

/* ---------------------------------------------------------------------- GPA */

type Scale = "us4" | "ugc10" | "points";
type GRow = { id: number; name: string; credits: string; grade: string };
const SCALES: Record<Scale, { label: string; max: number; grades?: typeof US_GRADES }> = {
  us4: { label: "4.0 letter", max: 4, grades: US_GRADES },
  ugc10: { label: "10-point (UGC)", max: 10, grades: UGC_GRADES },
  points: { label: "Grade points", max: 10 },
};
const GPA_DEFAULTS: Record<Scale, string[]> = { us4: ["A", "B+", "A-", "B"], ugc10: ["A+", "O", "A", "B+"], points: ["9", "8", "8.5", "7"] };
const makeRows = (scale: Scale): GRow[] => ["Course 1", "Course 2", "Course 3", "Course 4"].map((name, i) => ({ id: i + 1, name, credits: String([4, 3, 3, 2][i]), grade: GPA_DEFAULTS[scale][i] }));

export function GpaCalculator() {
  const [scale, setScale] = useState<Scale>("us4");
  const [rows, setRows] = useState<GRow[]>(() => makeRows("us4"));
  const [nextId, setNextId] = useState(10);
  const [prevGpa, setPrevGpa] = useState("");
  const [prevCredits, setPrevCredits] = useState("");
  const s = SCALES[scale];
  const upd = (id: number, patch: Partial<GRow>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const result = useMemo(() => {
    const courses = rows.map((r) => ({ name: r.name, credits: Number(r.credits), points: s.grades ? (s.grades.find((g) => g.value === r.grade)?.points ?? NaN) : Number(r.grade) }));
    const bad = courses.find((c) => !(c.credits > 0) || !Number.isFinite(c.points) || c.points < 0 || c.points > s.max);
    if (bad) return { error: `Check "${bad.name || "a course"}": credits must be a number above 0 and the grade must be on the ${s.max}-point scale.` };
    try {
      const g = gpa(courses);
      const pg = Number(prevGpa);
      const pc = Number(prevCredits);
      const hasPrev = prevGpa.trim() !== "" && prevCredits.trim() !== "" && pg >= 0 && pg <= s.max && pc > 0;
      return { ...g, cum: hasPrev ? cumulative(pg, pc, g) : null, totalCredits: hasPrev ? pc + g.credits : g.credits };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [rows, s, prevGpa, prevCredits]);

  const flex = [1.5, 0.8, 1.4];
  return (
    <View style={{ gap: 16 }}>
      <Segmented
        label="Grading scale"
        value={scale}
        onChange={(v) => {
          setScale(v);
          setRows(makeRows(v));
        }}
        options={(Object.keys(SCALES) as Scale[]).map((k) => ({ value: k, label: SCALES[k].label }))}
      />
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="label">This term&apos;s courses</T>
          <Button
            small
            kind="secondary"
            icon={Plus}
            title="Course"
            accessibilityLabel="Add course"
            onPress={() => {
              setRows((rs) => [...rs, { id: nextId, name: `Course ${rs.length + 1}`, credits: "3", grade: s.grades ? s.grades[0].value : "" }]);
              setNextId((x) => x + 1);
            }}
          />
        </Row>
        <Heads labels={["Course", "Credits", s.grades ? "Grade" : `Points 0–${s.max}`]} flex={flex} />
        {rows.map((r, i) => (
          <Row key={r.id} gap={6}>
            <Cell flex={flex[0]} label={`Course ${i + 1} name`} value={r.name} onChange={(v) => upd(r.id, { name: v })} />
            <Cell flex={flex[1]} numeric label={`Course ${i + 1} credits`} value={r.credits} onChange={(v) => upd(r.id, { credits: v })} />
            <View style={{ flex: flex[2], minWidth: 0 }}>
              {s.grades ? (
                <Select title={`Course ${i + 1} grade`} value={r.grade} onChange={(v) => upd(r.id, { grade: v })} options={s.grades.map((g) => ({ value: g.value, label: g.label }))} />
              ) : (
                <Cell numeric label={`Course ${i + 1} grade points`} value={r.grade} onChange={(v) => upd(r.id, { grade: v })} />
              )}
            </View>
            <IconButton icon={Trash2} label={`Remove course ${i + 1}`} onPress={() => setRows((rs) => rs.filter((x) => x.id !== r.id))} />
          </Row>
        ))}
      </Card>
      <Card>
        <T variant="label">Previous terms (optional, for cumulative GPA)</T>
        <Row gap={8}>
          <View style={{ flex: 1 }}>
            <Field label={`Current CGPA (of ${s.max})`}>
              <Cell numeric label="Current CGPA" value={prevGpa} onChange={setPrevGpa} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Credits done">
              <Cell numeric label="Credits completed" value={prevCredits} onChange={setPrevCredits} />
            </Field>
          </View>
        </Row>
      </Card>
      {"error" in result ? (
        <Notice tone="warning">{result.error}</Notice>
      ) : (
        <>
          <ResultHero label={result.cum !== null ? "Cumulative GPA" : "Term GPA"} value={num(result.cum ?? result.gpa, 2)} sub={`Out of ${s.max} · ${num(result.totalCredits, 1)} credits`} />
          <StatGrid
            items={[
              { label: "Term GPA", value: num(result.gpa, 3) },
              { label: "Term credits", value: num(result.credits, 1) },
              { label: "Quality points", value: num(result.qualityPoints, 2), hint: "Σ credits × grade points" },
              ...(scale !== "us4" ? [{ label: "× 9.5 percentage (indicative)", value: `${num((result.cum ?? result.gpa) * 9.5, 2)}%` }] : []),
            ]}
          />
          <Notice>GPA = Σ(credits × grade points) ÷ Σ credits. Grade-point tables differ between schools (some give A+ 4.3 or use 5-point scales); choose Grade points to enter your own values.</Notice>
        </>
      )}
    </View>
  );
}

/* ------------------------------------------------------- Electricity bill */

const PRESETS: { name: string; watts: number; hours: number }[] = [
  { name: "Ceiling fan", watts: 75, hours: 10 },
  { name: "LED bulb", watts: 9, hours: 6 },
  { name: "Refrigerator (average draw)", watts: 150, hours: 24 },
  { name: "Air conditioner 1.5 ton", watts: 1500, hours: 6 },
  { name: "Television", watts: 100, hours: 4 },
  { name: "Washing machine", watts: 500, hours: 1 },
  { name: "Water heater (geyser)", watts: 2000, hours: 0.5 },
  { name: "Laptop", watts: 65, hours: 6 },
  { name: "Desktop PC", watts: 250, hours: 4 },
  { name: "Microwave", watts: 1200, hours: 0.25 },
  { name: "Wi-Fi router", watts: 10, hours: 24 },
  { name: "Iron", watts: 1000, hours: 0.3 },
];
const E_START: ARow[] = [
  { id: 1, name: "Ceiling fan", watts: "75", qty: "3", hours: "10" },
  { id: 2, name: "LED bulb", watts: "9", qty: "6", hours: "6" },
  { id: 3, name: "Refrigerator (average draw)", watts: "150", qty: "1", hours: "24" },
  { id: 4, name: "Air conditioner 1.5 ton", watts: "1500", qty: "1", hours: "5" },
  { id: 5, name: "Television", watts: "100", qty: "1", hours: "4" },
];
const SLAB_START: SlabRow[] = [
  { id: 1, upto: "100", rate: "3.5" },
  { id: 2, upto: "300", rate: "6" },
  { id: 3, upto: "", rate: "8" },
];

export function ElectricityBillCalculator() {
  const [rows, setRows] = useState<ARow[]>(E_START);
  const [slabs, setSlabs] = useState<SlabRow[]>(SLAB_START);
  const [nextId, setNextId] = useState(100);
  const [currency, setCurrency] = useState(defaultCurrency);
  const [mode, setMode] = useState<"flat" | "slab">("flat");
  const [flat, setFlat] = useState("7");
  const [days, setDays] = useState("30");
  const [fixed, setFixed] = useState("0");
  const [tax, setTax] = useState("0");

  const id = () => {
    setNextId((x) => x + 1);
    return nextId;
  };
  const upd = (rid: number, patch: Partial<ARow>) => setRows((rs) => rs.map((r) => (r.id === rid ? { ...r, ...patch } : r)));
  const updSlab = (sid: number, patch: Partial<SlabRow>) => setSlabs((ss) => ss.map((s) => (s.id === sid ? { ...s, ...patch } : s)));
  const result = useMemo(() => electricityBill(rows, slabs, mode, flat, days, fixed, tax), [rows, slabs, mode, flat, days, fixed, tax]);
  const flex = [2, 1, 0.7, 1];

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <T variant="label">Appliances</T>
        <Heads labels={["Appliance", "Watts", "Qty", "Hrs/day"]} flex={flex} />
        {rows.map((r, i) => (
          <Row key={r.id} gap={6}>
            <Cell flex={flex[0]} label={`Appliance ${i + 1} name`} value={r.name} onChange={(v) => upd(r.id, { name: v })} />
            <Cell flex={flex[1]} numeric label={`Appliance ${i + 1} watts`} value={r.watts} onChange={(v) => upd(r.id, { watts: v })} />
            <Cell flex={flex[2]} numeric label={`Appliance ${i + 1} quantity`} value={r.qty} onChange={(v) => upd(r.id, { qty: v })} />
            <Cell flex={flex[3]} numeric label={`Appliance ${i + 1} hours per day`} value={r.hours} onChange={(v) => upd(r.id, { hours: v })} />
            <IconButton icon={Trash2} label={`Remove appliance ${i + 1}`} onPress={() => setRows((rs) => rs.filter((x) => x.id !== r.id))} />
          </Row>
        ))}
        <Row wrap>
          <View style={{ flex: 1, minWidth: 170 }}>
            <Select
              title="Add a common appliance"
              value={"" as string}
              onChange={(name) => {
                const p = PRESETS.find((x) => x.name === name);
                if (p) setRows((rs) => [...rs, { id: id(), name: p.name, watts: String(p.watts), qty: "1", hours: String(p.hours) }]);
              }}
              options={[{ value: "", label: "+ Common appliance…" }, ...PRESETS.map((p) => ({ value: p.name, label: `${p.name} (${p.watts} W)` }))]}
            />
          </View>
          <Button small kind="secondary" icon={Plus} title="Row" accessibilityLabel="Add appliance row" onPress={() => setRows((rs) => [...rs, { id: id(), name: "", watts: "", qty: "1", hours: "" }])} />
        </Row>
        <T variant="small">Wattage is on the appliance label. Fridges and ACs cycle on and off, so use average draw or the compressor&apos;s running hours.</T>
      </Card>

      <Card>
        <T variant="label">Tariff</T>
        <Segmented
          label="Pricing"
          value={mode}
          onChange={setMode}
          options={[
            { value: "flat", label: "Flat rate" },
            { value: "slab", label: "Slabs" },
          ]}
        />
        <Field label="Currency">
          <Select title="Currency" value={currency} onChange={setCurrency} options={CURRENCIES.map((x) => ({ value: x, label: x }))} />
        </Field>
        {mode === "flat" ? (
          <Field label="Price per unit (kWh)">
            <Cell numeric label="Price per unit" value={flat} onChange={setFlat} />
          </Field>
        ) : (
          <View style={{ gap: 6 }}>
            <Heads labels={["Up to (units)", "Rate per unit"]} flex={[1, 1]} />
            {slabs.map((s, i) => (
              <Row key={s.id} gap={6}>
                <Cell numeric placeholder="and above" label={`Slab ${i + 1} upper limit`} value={s.upto} onChange={(v) => updSlab(s.id, { upto: v })} />
                <Cell numeric label={`Slab ${i + 1} rate`} value={s.rate} onChange={(v) => updSlab(s.id, { rate: v })} />
                <IconButton icon={Trash2} label={`Remove slab ${i + 1}`} onPress={() => setSlabs((ss) => ss.filter((x) => x.id !== s.id))} />
              </Row>
            ))}
            <Button small kind="secondary" icon={Plus} title="Slab" accessibilityLabel="Add slab" onPress={() => setSlabs((ss) => [...ss, { id: id(), upto: "", rate: "" }])} style={{ alignSelf: "flex-start" }} />
          </View>
        )}
        <Row gap={8}>
          <View style={{ flex: 1 }}>
            <Field label="Days">
              <Cell numeric label="Days in billing period" value={days} onChange={setDays} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Fixed charge">
              <Cell numeric label="Fixed charge" value={fixed} onChange={setFixed} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Tax %">
              <Cell numeric label="Tax or duty percent" value={tax} onChange={setTax} />
            </Field>
          </View>
        </Row>
      </Card>

      {"error" in result ? (
        <Notice tone="warning">{result.error}</Notice>
      ) : (
        <>
          <ResultHero label={`Estimated bill for ${result.d} days`} value={money(result.total, currency)} sub={`${num(result.units, 1)} units (kWh) · ${money(result.total / Math.max(result.units, 1e-9), currency)} per unit overall`} />
          <StatGrid
            items={[
              { label: "Energy charge", value: money(result.energy, currency) },
              { label: "Units per day", value: `${num(result.units / result.d, 2)} kWh` },
              { label: "Fixed charge", value: money(result.fixedCharge, currency) },
              { label: "Tax / duty", value: money(result.taxAmount, currency) },
            ]}
          />
          {result.units > 0 ? (
            <BreakdownBar
              parts={result.usage
                .filter((a) => a.kwh > 0)
                .map((a, i) => ({ label: `${i + 1}. ${a.name}`, value: a.kwh, display: `${num(a.kwh, 1)} kWh`, tone: ["violet", "butter", "mint", "coral", "sky", "pink", "teal", "peach"][i % 8] }))}
            />
          ) : null}
          {result.parts.length > 0 ? (
            <DataTable caption="Slab breakdown" columns={["Units", "Rate", "Amount"]} rows={result.parts.map((p) => [`${num(p.from, 0)}–${num(p.to, 1)} (${num(p.units, 1)})`, money(p.rate, currency), money(p.amount, currency)])} />
          ) : null}
          <Notice>Units (kWh) = watts × quantity × hours per day × days ÷ 1000. Real bills add meter rent, fuel adjustment and duties that vary by state and utility, so copy the slab rates from your own bill for the closest estimate.</Notice>
        </>
      )}
    </View>
  );
}

/* ---------------------------------------------------------------- Resistor */

type Count = 4 | 5 | 6;
const DEFAULT_BANDS: Record<Count, string[]> = {
  4: ["yellow", "violet", "red", "gold"],
  5: ["yellow", "violet", "black", "brown", "brown"],
  6: ["yellow", "violet", "black", "brown", "brown", "red"],
};
const ROLE_LABEL: Record<BandRole, string> = { digit: "Digit", multiplier: "Multiplier", tolerance: "Tolerance", tempco: "Temp. coefficient" };
const shortOhms = (v: number) => formatOhms(v).replace(" Ω", "").replace("Ω", "");

function optionLabel(role: BandRole, id: string): string {
  const c = colour(id);
  if (role === "digit") return `${c.name} (${c.digit})`;
  if (role === "multiplier") return `${c.name} (×${shortOhms(c.multiplier as number)})`;
  if (role === "tolerance") return `${c.name} (±${c.tolerance}%)`;
  return `${c.name} (${c.tempco} ppm/K)`;
}

function ResistorDrawing({ bands }: { bands: string[] }) {
  const n = bands.length;
  const xs = bands.map((_, i) => (i < n - (n === 6 ? 2 : 1) ? 70 + i * 26 : 70 + i * 26 + 28));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Resistor with bands: ${bands.map((b) => colour(b).name).join(", ")}`} style={{ alignItems: "center" }}>
      <Svg viewBox="0 0 340 90" width="100%" height={90} style={{ maxWidth: 420 }}>
        <Line x1="0" y1="45" x2="340" y2="45" stroke="#9a9a9a" strokeWidth="5" />
        <Rect x="40" y="14" width="260" height="62" rx="26" fill="#e9d3a6" stroke="#1a1a1a" strokeWidth="2.5" />
        {bands.map((b, i) => {
          const c = colour(b);
          return c.id === "none" ? null : <Rect key={i} x={xs[i]} y="14" width="15" height="62" fill={c.hex} stroke="#1a1a1a" strokeWidth="1" />;
        })}
      </Svg>
    </View>
  );
}

function Swatch({ hex }: { hex: string }) {
  const c = useTheme();
  return <View style={{ width: 28, height: 28, borderRadius: 6, borderWidth: 2, borderColor: c.border, backgroundColor: hex === "transparent" ? c.bgAlt : hex }} />;
}

export function ResistorColorCode() {
  const [mode, setMode] = useState<"decode" | "encode">("decode");
  const [count, setCount] = useState<Count>(4);
  const [bands, setBands] = useState<string[]>(DEFAULT_BANDS[4]);
  const [value, setValue] = useState("4.7k");
  const [tol, setTol] = useState("gold");
  const [tempco, setTempco] = useState("brown");
  const roles = BAND_ROLES[count];

  const decoded = useMemo(() => {
    try {
      return { r: decode(bands) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [bands]);
  const encoded = useMemo(() => {
    try {
      const ohms = parseOhms(value);
      return { ohms, bands: encode(ohms, count, tol, tempco) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [value, count, tol, tempco]);

  const shownBands = mode === "decode" ? bands : "bands" in encoded ? (encoded.bands as string[]) : null;
  const info = mode === "decode" ? ("r" in decoded ? decoded.r : null) : "bands" in encoded && encoded.bands ? decode(encoded.bands) : null;

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Segmented
          label="Direction"
          value={mode}
          onChange={setMode}
          options={[
            { value: "decode", label: "Colours → value" },
            { value: "encode", label: "Value → colours" },
          ]}
        />
        <Segmented
          label="Bands"
          value={count}
          onChange={(v) => {
            setCount(v);
            setBands(DEFAULT_BANDS[v]);
            if (v !== 4 && tol === "gold") setTol("brown");
            if (v === 4 && tol === "brown") setTol("gold");
          }}
          options={[
            { value: 4 as Count, label: "4" },
            { value: 5 as Count, label: "5" },
            { value: 6 as Count, label: "6" },
          ]}
        />
        {mode === "decode" ? (
          roles.map((role, i) => (
            <Field key={`${count}-${i}`} label={`Band ${i + 1}: ${ROLE_LABEL[role]}`}>
              <Row>
                <Swatch hex={colour(bands[i]).hex} />
                <View style={{ flex: 1 }}>
                  <Select
                    title={`Band ${i + 1}: ${ROLE_LABEL[role]}`}
                    value={bands[i]}
                    onChange={(v) => setBands((b) => b.map((x, j) => (j === i ? v : x)))}
                    options={optionsFor(role, i === 0).map((c) => ({ value: c.id, label: optionLabel(role, c.id) }))}
                  />
                </View>
              </Row>
            </Field>
          ))
        ) : (
          <>
            <Field label="Resistance" hint="e.g. 470, 4.7k, 4k7, 2.2M, 1R5">
              <TextField mono value={value} onChangeText={setValue} autoCapitalize="none" accessibilityLabel="Resistance" />
            </Field>
            <Field label="Tolerance">
              <Select title="Tolerance" value={tol} onChange={setTol} options={optionsFor("tolerance", false).map((c) => ({ value: c.id, label: optionLabel("tolerance", c.id) }))} />
            </Field>
            {count === 6 ? (
              <Field label="Temperature coefficient">
                <Select title="Temperature coefficient" value={tempco} onChange={setTempco} options={optionsFor("tempco", false).map((c) => ({ value: c.id, label: optionLabel("tempco", c.id) }))} />
              </Field>
            ) : null}
          </>
        )}
      </Card>

      {shownBands ? (
        <Card>
          <ResistorDrawing bands={shownBands} />
        </Card>
      ) : null}
      {mode === "decode" && "error" in decoded ? <Notice tone="warning">{decoded.error}</Notice> : null}
      {mode === "encode" && "error" in encoded ? <Notice tone="warning">{encoded.error}</Notice> : null}
      {info ? (
        <>
          {mode === "encode" && shownBands ? <ResultHero label="Colour bands" value={shownBands.map((b) => colour(b).name).join(" · ")} sub={`${formatOhms(info.ohms)} ±${info.tolerance}%`} /> : null}
          {mode === "decode" ? <ResultHero label="Resistance" value={`${formatOhms(info.ohms)} ±${info.tolerance}%`} sub={`${info.ohms.toLocaleString("en-US")} Ω`} /> : null}
          <StatGrid
            items={[
              { label: "Minimum", value: formatOhms(info.ohms * (1 - info.tolerance / 100)) },
              { label: "Maximum", value: formatOhms(info.ohms * (1 + info.tolerance / 100)) },
              { label: "Standard series", value: eSeries(info.ohms) ?? "Not E12/E24", hint: eSeries(info.ohms) ? "A common stock value" : "May be E48/E96 or non-standard" },
              ...(info.tempco !== undefined ? [{ label: "Temp. coefficient", value: `${info.tempco} ppm/K` }] : []),
            ]}
          />
        </>
      ) : null}
      <DataTable
        caption="Colour code chart"
        columns={["Colour", "Digit", "Multiplier", "Tolerance"]}
        rows={COLOURS.filter((c) => c.id !== "none").map((c) => [c.name, c.digit ?? "", c.multiplier !== undefined ? `×${shortOhms(c.multiplier)}` : "", c.tolerance !== undefined ? `±${c.tolerance}%` : ""])}
      />
      <Notice>Read from the end with the bands closest together; the tolerance band (often gold or silver) is usually set apart. Example: yellow-violet-red-gold = 47 × 100 = 4.7 kΩ ±5%.</Notice>
    </View>
  );
}
