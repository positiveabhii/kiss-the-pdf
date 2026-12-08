import { useDeferredValue, useMemo, useState } from "react";
import { View } from "react-native";
import { Eye, EyeOff, RefreshCw } from "lucide-react-native";
import { entropyBits, strengthLabel } from "@web/features/tools/secure/random";
import { CHARSETS, makePassphrase, makePin, passphraseEntropy, pinSpace, randomString, resolveAlphabet, type Capitalisation, type CharsetId, type PassphraseOptions } from "@web/features/tools/secure/generators";
import { EFF_LARGE_WORDLIST } from "@web/features/tools/secure/eff-wordlist";
import { estimate, humanTime, MAX_ANALYSED, type PatternKind } from "@web/features/tools/secure/strength";
import { CopyButton, ShareTextButton } from "@/kit/results";
import { useTheme } from "@/theme/theme";
import { PASTEL } from "@/theme/tokens";
import { LabeledStepper } from "./LabeledStepper";
import { Button, Card, Field, IconButton, Notice, NumberField, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { alphabetSize, makePassword, type PasswordOptions } from "./password";

/*
 * Mobile screens for the website's privacy generators (kissthepdf-web/src/features/tools/secure/*.tsx).
 * Randomness: crypto.getRandomValues (expo-crypto polyfill, see src/lib/polyfills.ts) through the copied secure/random.ts.
 */

const num = (n: number, d = 0) => n.toLocaleString("en", { maximumFractionDigits: d, minimumFractionDigits: d });
const RANDOM_NOTE = "Generated with your phone's secure random generator. Nothing is sent or saved.";

/** The website's GeneratorTool: a list of generated values with Copy / Share / Generate again. */
function GeneratedList({ make, title, fileName, deps }: { make: () => string[]; title: string; fileName: string; deps: unknown[] }) {
  // Regenerate when the settings change (compared by value) or when asked.
  const depsKey = JSON.stringify(deps);
  const [seed, setSeed] = useState(0);
  const result = useMemo(() => {
    try {
      return { items: make(), error: null as string | null };
    } catch (e) {
      return { items: [] as string[], error: e instanceof Error ? e.message : String(e) };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, depsKey]);
  const all = result.items.join("\n");
  return (
    <Card>
      <Row style={{ justifyContent: "space-between" }}>
        <T variant="label">{title}</T>
        <Button small icon={RefreshCw} title="Generate new" onPress={() => setSeed((s) => s + 1)} />
      </Row>
      {result.error ? <Notice tone="error">{result.error}</Notice> : null}
      {result.items.map((v, i) => (
        <Row key={`${i}-${v}`}>
          <T selectable style={{ flex: 1, fontFamily: "Menlo", fontSize: 14 }}>
            {v}
          </T>
          <CopyButton text={v} label="Copy" />
        </Row>
      ))}
      {result.items.length > 1 ? (
        <Row wrap>
          <CopyButton text={all} label="Copy all" />
          <ShareTextButton text={all} fileName={fileName} />
        </Row>
      ) : null}
    </Card>
  );
}

function StrengthNote({ bits, detail }: { bits: number; detail?: string }) {
  const s = strengthLabel(bits);
  return (
    <Card>
      <T variant="bodyBold">
        {s.label} · {num(bits, 1)} bits
      </T>
      <T variant="small">
        {num(bits, 1)} bits of entropy each. A fast offline attack would need {s.crack} to guess one.
        {detail ? ` ${detail}` : ""}
      </T>
      <T variant="small">{RANDOM_NOTE}</T>
    </Card>
  );
}

/* ---------------------------------------------------------------- Password */

export function PasswordGenerator() {
  const [o, setO] = useState<PasswordOptions>({ length: 20, upper: true, lower: true, digits: true, symbols: true, noAmbiguous: false });
  const [count, setCount] = useState(5);
  const set = <K extends keyof PasswordOptions>(k: K, v: PasswordOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const bits = entropyBits(alphabetSize(o), o.length);
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <LabeledStepper label="Length" value={o.length} onChange={(v) => set("length", v)} min={6} max={128} />
        <Toggle label="A–Z" checked={o.upper} onChange={(v) => set("upper", v)} />
        <Toggle label="a–z" checked={o.lower} onChange={(v) => set("lower", v)} />
        <Toggle label="0–9" checked={o.digits} onChange={(v) => set("digits", v)} />
        <Toggle label="!@#$" checked={o.symbols} onChange={(v) => set("symbols", v)} />
        <Toggle label="Avoid look-alikes (O 0 l 1 I |)" checked={o.noAmbiguous} onChange={(v) => set("noAmbiguous", v)} />
        <LabeledStepper label="How many" value={count} onChange={setCount} min={1} max={50} />
      </Card>
      <GeneratedList title="Passwords" fileName="passwords.txt" make={() => Array.from({ length: count }, () => makePassword(o))} deps={[o, count]} />
      <StrengthNote bits={bits} />
    </View>
  );
}

/* -------------------------------------------------------------- Passphrase */

const LIST_SIZE = 7776;
const PP_SEPARATORS = [
  { value: "-", label: "Hyphen ( - )" },
  { value: " ", label: "Space" },
  { value: ".", label: "Full stop ( . )" },
  { value: "_", label: "Underscore ( _ )" },
  { value: ",", label: "Comma ( , )" },
  { value: "", label: "None" },
  { value: "custom", label: "Custom…" },
];
const CAPS: { value: Capitalisation; label: string }[] = [
  { value: "lower", label: "lower" },
  { value: "title", label: "Title" },
  { value: "upper", label: "UPPER" },
  { value: "random", label: "Random" },
];

export function PassphraseGenerator() {
  const [o, setO] = useState<PassphraseOptions>({ words: 6, separator: "-", capitalisation: "lower", addNumber: false, addSymbol: false });
  const [sepChoice, setSepChoice] = useState("-");
  const [customSep, setCustomSep] = useState("+");
  const [count, setCount] = useState(5);
  const set = <K extends keyof PassphraseOptions>(k: K, v: PassphraseOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const separator = sepChoice === "custom" ? customSep : sepChoice;
  const bits = passphraseEntropy(LIST_SIZE, o);
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <LabeledStepper label="Words" value={o.words} onChange={(v) => set("words", v)} min={3} max={12} />
        <T variant="small">6 words ≈ 77 bits. 5 is the minimum we&apos;d use for an important account.</T>
        <Field label="Separator">
          <Select title="Separator" value={sepChoice} onChange={setSepChoice} options={PP_SEPARATORS} />
        </Field>
        {sepChoice === "custom" ? (
          <Field label="Custom separator">
            <TextField value={customSep} maxLength={5} onChangeText={setCustomSep} autoCapitalize="none" />
          </Field>
        ) : null}
        <Segmented label="Capitalisation" options={CAPS} value={o.capitalisation} onChange={(v) => set("capitalisation", v)} />
        <Toggle label="Add a number to one word" checked={o.addNumber} onChange={(v) => set("addNumber", v)} />
        <Toggle label="Add a symbol to one word" checked={o.addSymbol} onChange={(v) => set("addSymbol", v)} />
        <LabeledStepper label="How many" value={count} onChange={setCount} min={1} max={30} />
      </Card>
      <GeneratedList title="Passphrases" fileName="passphrases.txt" make={() => Array.from({ length: count }, () => makePassphrase(EFF_LARGE_WORDLIST, { ...o, separator }))} deps={[o, count, separator]} />
      <StrengthNote bits={bits} detail={`Each word is one of ${LIST_SIZE.toLocaleString("en")} (${Math.log2(LIST_SIZE).toFixed(1)} bits), and the figure assumes an attacker knows the list and your settings.`} />
      <T variant="small">Words from the EFF Large Wordlist by the Electronic Frontier Foundation, used under CC BY 3.0 US. The list is built into the app; nothing is downloaded.</T>
    </View>
  );
}

/* --------------------------------------------------------------------- PIN */

export function PinGenerator() {
  const [length, setLength] = useState(4);
  const [avoidWeak, setAvoidWeak] = useState(true);
  const [count, setCount] = useState(10);
  const space = pinSpace(length, avoidWeak);
  const exact = !avoidWeak || length <= 5;
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <LabeledStepper label="Digits" value={length} onChange={setLength} min={3} max={12} />
        <Toggle
          label="Avoid easy-to-guess PINs"
          hint="Skips repeated digits (1111), sequences (1234, 9876), keyboard and keypad lines (2580), repeating pairs (1212), years (1990), dates (0412), mirrored PINs (1221) and the most common PINs."
          checked={avoidWeak}
          onChange={setAvoidWeak}
        />
        <LabeledStepper label="How many" value={count} onChange={setCount} min={1} max={100} />
      </Card>
      <GeneratedList title="PINs" fileName="pins.txt" make={() => Array.from({ length: count }, () => makePin(length, avoidWeak))} deps={[length, avoidWeak, count]} />
      <Card>
        <T variant="small">
          {exact ? "" : "Up to "}
          {num(space)} possible {length}-digit PINs with these settings ({num(Math.log2(space), 1)} bits). With 3 tries before a lock-out, a stranger guessing at random has about a 1 in {num(Math.round(space / 3))} chance.
        </T>
        <T variant="small">
          A PIN is only safe because the card, phone or lock limits the number of tries. Never use a PIN where unlimited guesses are possible, and don&apos;t reuse it across cards. {RANDOM_NOTE}
        </T>
      </Card>
    </View>
  );
}

/* ----------------------------------------------------------- Random string */

const CHARSET_OPTIONS = (Object.keys(CHARSETS) as CharsetId[]).map((k) => ({ value: k, label: CHARSETS[k].label }));

export function RandomStringGenerator() {
  const [charset, setCharset] = useState<CharsetId>("alphanumeric");
  const [custom, setCustom] = useState("ABCDEF0123456789");
  const [length, setLength] = useState(32);
  const [prefix, setPrefix] = useState("");
  const [count, setCount] = useState(10);
  const alphabet = useMemo(() => {
    try {
      return { chars: resolveAlphabet(charset, custom), error: null as string | null };
    } catch (e) {
      return { chars: [] as string[], error: (e as Error).message };
    }
  }, [charset, custom]);
  const n = Number.isFinite(length) ? Math.max(1, Math.min(4096, Math.round(length))) : 1;
  const bits = entropyBits(alphabet.chars.length, n);
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Characters">
          <Select title="Characters" value={charset} onChange={setCharset} options={CHARSET_OPTIONS} />
        </Field>
        {charset === "custom" ? (
          <Field label="Custom characters" hint={`${alphabet.chars.length} different characters. Duplicates are ignored so none is more likely.`}>
            <TextField mono value={custom} onChangeText={setCustom} autoCapitalize="none" />
          </Field>
        ) : (
          <T variant="small" style={{ fontFamily: "Menlo" }}>
            {CHARSETS[charset].chars}
          </T>
        )}
        <Field label="Length" hint="1 to 4096">
          <NumberField integer value={length} onChange={setLength} />
        </Field>
        <Field label="Prefix (optional)" hint="Added before each string, e.g. sk_ or inv-. Not counted in the entropy.">
          <TextField mono value={prefix} onChangeText={setPrefix} autoCapitalize="none" />
        </Field>
        <LabeledStepper label="How many" value={count} onChange={setCount} min={1} max={100} />
      </Card>
      {alphabet.error ? (
        <Notice tone="error">{alphabet.error}</Notice>
      ) : (
        <>
          <GeneratedList title="Random strings" fileName="random-strings.txt" make={() => Array.from({ length: count }, () => randomString(alphabet.chars, n, prefix))} deps={[alphabet, n, prefix, count]} />
          <StrengthNote bits={bits} detail={`${alphabet.chars.length} possible characters × ${n} positions.`} />
        </>
      )}
    </View>
  );
}

/* ------------------------------------------------------- Strength checker */

const SCORES = [
  { label: "Very weak", tone: PASTEL.coral, text: "Would be guessed almost immediately." },
  { label: "Weak", tone: PASTEL.peach, text: "Guessable by an online attack." },
  { label: "Fair", tone: PASTEL.butter, text: "Holds off online guessing, not an offline attack on a fast hash." },
  { label: "Strong", tone: PASTEL.mint, text: "Resists most attacks if the site stores it properly." },
  { label: "Very strong", tone: PASTEL.teal, text: "Resists even large offline attacks." },
];
const KIND: Record<PatternKind, string> = { dictionary: "Word", sequence: "Sequence", repeat: "Repeat", keyboard: "Keyboard", date: "Date", year: "Year", bruteforce: "Random" };

export function PasswordStrengthChecker() {
  const c = useTheme();
  const [pw, setPw] = useState("");
  const [visible, setVisible] = useState(false);
  const deferred = useDeferredValue(pw);
  const r = useMemo(() => estimate(deferred), [deferred]);
  const s = SCORES[r.score];
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Type or paste a password" hint="Checked as you type, on this phone only.">
          <Row>
            <View style={{ flex: 1 }}>
              <TextField value={pw} onChangeText={setPw} secureTextEntry={!visible} autoCapitalize="none" autoComplete="off" textContentType="none" placeholder="Password to test" />
            </View>
            <IconButton icon={visible ? EyeOff : Eye} label={visible ? "Hide password" : "Show password"} onPress={() => setVisible((v) => !v)} />
          </Row>
        </Field>
        {pw.length > MAX_ANALYSED ? <T variant="small">Only the first {MAX_ANALYSED} characters are analysed.</T> : null}
        <Row gap={4}>
          {SCORES.map((x, i) => (
            <View key={x.label} style={{ flex: 1, height: 10, borderRadius: 4, borderWidth: 1.5, borderColor: c.border, backgroundColor: pw && i <= r.score ? s.tone : "transparent" }} />
          ))}
        </Row>
        {pw ? (
          <>
            <T variant="bodyBold">{s.label}</T>
            <T variant="small">{s.text}</T>
          </>
        ) : null}
      </Card>
      {pw ? (
        <Card>
          <T variant="label">Patterns found</T>
          {r.sequence.map((m, i) => (
            <T key={i} variant="small">
              <T variant="bodyBold">{KIND[m.kind]}</T> {visible ? `“${m.token}” · ` : ""}
              {m.kind === "bruteforce" ? `${[...m.token].length} character${[...m.token].length === 1 ? "" : "s"} with no pattern` : m.label}
            </T>
          ))}
        </Card>
      ) : null}
      <Card>
        <T variant="label">Time to crack</T>
        {r.crack.map((x) => (
          <Row key={x.scenario} style={{ justifyContent: "space-between" }}>
            <View style={{ flex: 1 }}>
              <T>{x.scenario}</T>
              <T variant="small">{x.rate}</T>
            </View>
            <T variant="bodyBold">{pw ? humanTime(x.seconds) : "—"}</T>
          </Row>
        ))}
      </Card>
      {pw && (r.warnings.length > 0 || r.suggestions.length > 0) ? (
        <Card>
          <T variant="label">What to improve</T>
          {r.warnings.map((w) => (
            <Notice key={w} tone="warning">
              {w}
            </Notice>
          ))}
          {r.suggestions.map((x) => (
            <T key={x}>• {x}</T>
          ))}
        </Card>
      ) : null}
      <Notice>
        Your password is analysed on this phone and is never sent, logged or saved. The estimate cannot know whether a password has already leaked in a data breach: a leaked password is weak no matter how it scores here.
      </Notice>
    </View>
  );
}
