import "./text-decoder";
import "./intl-shims";
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { Clock, Share2 } from "lucide-react-native";
import {
  base64ToBytes,
  bytesToBase64,
  dataUrlBytes,
  decodeCodes,
  encodeTextTo,
  htmlDecode,
  htmlEncode,
  looksPercentEncoded,
  parseDataUrl,
  RADIX_PREFIX,
  sniffFileType,
  urlDecode,
  urlEncode,
  utf8Bytes,
  utf8Text,
  type CodeUnit,
  type EntityFormat,
  type EntityScope,
  type Radix,
  type UrlMode,
} from "@web/features/tools/developer/encoding-core";
import { CASES, convertCase, type CaseId } from "@web/features/tools/developer/case-core";
import { DEFAULT_SLUG_OPTIONS, parseReplacements, slugify, slugifyLines, type SlugOptions } from "@web/features/tools/developer/slug-core";
import { parseUuid, styleUuid, uuidV4, uuidV7Batch, type UuidStyle } from "@web/features/tools/developer/id-core";
import { parseJson, type Indent } from "@web/features/tools/developer/json-core";
import { algFamily, CLAIM_NAMES, decodeJwt, isJwtAlg, relative, TIME_CLAIMS, timeStatus } from "@web/features/tools/developer/jwt-core";
import { dayOfYear, formatOffset, humanInZone, isLeap, isoInZone, isoWeek, parseTime, rfc2822, timeZones, wallClock, zonedToUtc, type EpochUnit } from "@web/features/tools/developer/time-core";
import { bitLength, fitWidth, fromTwosComplement, group, parseInBase, toBase, twosComplement } from "@web/features/tools/developer/base-core";
import { encodeWav, looksLikeMorse, morseToText, renderPcm, schedule, textToMorse, type MorseSymbols, type WordGap } from "@web/features/tools/developer/morse-core";
import { bruteForce, rotate, type RotMode } from "@web/features/tools/developer/cipher-core";
import { collapseRows, inlineDiff, lineDiff, unifiedLines, unifiedPatch, type Part } from "@web/features/tools/developer/diff-core";
import { shareFile, writeResult } from "@/lib/files";
import { CopyButton, ShareTextButton, StatGrid } from "@/kit/results";
import { useTheme } from "@/theme/theme";
import { LabeledStepper } from "../misc/LabeledStepper";
import { Button, Card, Field, Notice, NumberField, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { useUndoableText, StatusLine } from "../text/shell";
import { formatLossless } from "./json-lossless";
import { TransformTool } from "./transform";

/*
 * Mobile screens for the website's developer tools (kissthepdf-web/src/features/tools/developer/*.tsx).
 * Logic comes from the copied *-core files. Differences from the website are noted per tool.
 */

type Direction = "encode" | "decode";
const num = (n: number) => n.toLocaleString("en");
const fmtBytes = (n: number) => (n < 1024 ? `${num(n)} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`);

function DirectionSwitch({ value, onChange, encode = "Encode", decode = "Decode" }: { value: Direction; onChange: (d: Direction) => void; encode?: string; decode?: string }) {
  return (
    <Segmented
      label="Direction"
      value={value}
      onChange={onChange}
      options={[
        { value: "encode", label: encode },
        { value: "decode", label: decode },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- Base64 */

const B64_SAMPLE = 'Hello, wörld! Base64 keeps bytes safe in text: { "id": 42 }';

/** Text ⇄ Base64. Binary results (images, PDFs) can be saved and shared as a file. */
export function Base64Encoder() {
  const input = useUndoableText();
  const [dir, setDir] = useState<Direction>("encode");
  const [urlSafe, setUrlSafe] = useState(false);
  const [padding, setPadding] = useState(true);
  const [wrap, setWrap] = useState<"0" | "76" | "64">("0");
  const [asDataUrl, setAsDataUrl] = useState(false);
  const [binary, setBinary] = useState<{ bytes: Uint8Array; mime: string; ext: string; label: string } | null>(null);

  const transform = useCallback(
    (text: string) => {
      if (dir === "encode") {
        const raw = utf8Bytes(text);
        const b64 = bytesToBase64(raw, { urlSafe, padding, wrap: asDataUrl ? 0 : Number(wrap) });
        const out = asDataUrl ? `data:text/plain;charset=utf-8;base64,${b64}` : b64;
        return { output: out, note: `${fmtBytes(raw.length)} of UTF-8 → ${num(b64.length)} Base64 characters (+${raw.length ? Math.round((b64.length / raw.length - 1) * 100) : 0}%).` };
      }
      const d = parseDataUrl(text);
      const bytes = d ? dataUrlBytes(d) : base64ToBytes(text);
      const { text: decoded, valid } = utf8Text(bytes);
      if (!valid) {
        const type = sniffFileType(bytes);
        return {
          output: "",
          warning: `This decodes to ${fmtBytes(bytes.length)} of binary data${type ? ` (looks like a ${type.label})` : ""}, not UTF-8 text. Use "Save as file" below to keep it.`,
        };
      }
      return { output: decoded, note: `Decoded ${fmtBytes(bytes.length)}.` };
    },
    [dir, urlSafe, padding, wrap, asDataUrl]
  );

  const deferred = useDeferredValue(input.text);
  useEffect(() => {
    if (dir !== "decode" || !deferred.trim()) return setBinary(null);
    try {
      const d = parseDataUrl(deferred);
      const bytes = d ? dataUrlBytes(d) : base64ToBytes(deferred);
      if (utf8Text(bytes).valid) return setBinary(null);
      const s = sniffFileType(bytes);
      setBinary({ bytes, mime: s?.mime ?? d?.mime ?? "application/octet-stream", ext: s?.ext ?? "bin", label: s?.label ?? "Unknown binary data" });
    } catch {
      setBinary(null);
    }
  }, [dir, deferred]);

  return (
    <View style={{ gap: 16 }}>
      <TransformTool
        input={input}
        transform={transform}
        mono
        sample={dir === "encode" ? B64_SAMPLE : bytesToBase64(utf8Bytes(B64_SAMPLE))}
        inputLabel={dir === "encode" ? "Text" : "Base64"}
        outputLabel={dir === "encode" ? "Base64" : "Text"}
        placeholder={dir === "encode" ? "Type or paste text…" : "Paste Base64 or a data: URL…"}
        fileName={dir === "encode" ? "base64.txt" : "decoded.txt"}
        onSwap={(out) => {
          setDir((d) => (d === "encode" ? "decode" : "encode"));
          input.replace(out);
        }}
        options={
          <Card>
            <DirectionSwitch value={dir} onChange={setDir} />
            {dir === "encode" ? (
              <>
                <Segmented
                  label="Line breaks"
                  value={wrap}
                  onChange={setWrap}
                  options={[
                    { value: "0", label: "One line" },
                    { value: "76", label: "76 (MIME)" },
                    { value: "64", label: "64 (PEM)" },
                  ]}
                />
                <Toggle label="URL-safe (- _)" checked={urlSafe} onChange={setUrlSafe} />
                <Toggle label="= padding" checked={padding} onChange={setPadding} />
                <Toggle label="Data URL" checked={asDataUrl} onChange={setAsDataUrl} />
              </>
            ) : (
              <T variant="small">Standard and URL-safe Base64, with or without padding or line breaks, and data: URLs are all accepted.</T>
            )}
          </Card>
        }
      />
      {binary ? (
        <Card>
          <StatGrid
            items={[
              { label: "Detected", value: binary.label },
              { label: "Size", value: fmtBytes(binary.bytes.length) },
            ]}
          />
          <Button small kind="secondary" icon={Share2} title={`Save as file (.${binary.ext})`} onPress={() => shareFile(writeResult(`decoded.${binary.ext}`, binary.bytes, binary.mime))} />
        </Card>
      ) : null}
    </View>
  );
}

/* -------------------------------------------------------------------- URL */

const URL_HELP: Record<UrlMode, string> = {
  component: "Encodes everything except A–Z a–z 0–9 - _ . ! ~ * ' ( ). Use for one query value or path segment.",
  uri: "Keeps : / ? # [ ] @ & = + $ , ; intact. Use for a whole URL that only needs spaces and Unicode escaped.",
  form: "HTML form encoding (application/x-www-form-urlencoded): spaces become +, like URLSearchParams.",
};

export function UrlEncoder() {
  const input = useUndoableText();
  const [dir, setDir] = useState<Direction>("encode");
  const [kind, setKind] = useState<UrlMode>("component");
  const [repeat, setRepeat] = useState(true);
  const transform = useCallback(
    (text: string) => {
      if (dir === "encode") {
        const out = urlEncode(text, kind);
        const wholeUrl = /^[a-z][a-z0-9+.-]*:\/\/\S+$/i.test(text.trim());
        return {
          output: out,
          note: URL_HELP[kind],
          warning:
            wholeUrl && kind !== "uri"
              ? "This looks like a whole URL. Component and Form modes also escape :// and /, so the result won't work as a link. Choose Full URL to keep it clickable, or encode only the query values."
              : undefined,
        };
      }
      let out = urlDecode(text, kind);
      let rounds = 1;
      while (repeat && rounds < 5 && looksPercentEncoded(out)) {
        try {
          const next = urlDecode(out, kind);
          if (next === out) break;
          out = next;
          rounds++;
        } catch {
          break;
        }
      }
      return {
        output: out,
        note: rounds > 1 ? `The input was encoded ${rounds} times; decoded all ${rounds} layers.` : undefined,
        warning: !repeat && looksPercentEncoded(out) ? "The result still contains %XX escapes, so the text was probably encoded twice. Turn on Decode repeatedly or tap Swap." : undefined,
      };
    },
    [dir, kind, repeat]
  );
  return (
    <TransformTool
      input={input}
      transform={transform}
      mono
      sample={dir === "decode" ? "https://example.com/search?q=caf%C3%A9%20%26%20cr%C3%A8me%20br%C3%BBl%C3%A9e&sort=price%3Aasc#results" : kind === "uri" ? "https://example.com/search?q=café crème&sort=price:asc#results" : "crème brûlée & tarte tatin / 50% off?"}
      fileName={dir === "encode" ? "encoded.txt" : "decoded.txt"}
      onSwap={(out) => {
        setDir((d) => (d === "encode" ? "decode" : "encode"));
        input.replace(out);
      }}
      options={
        <Card>
          <DirectionSwitch value={dir} onChange={setDir} />
          <Segmented
            label="Mode"
            value={kind}
            onChange={setKind}
            options={[
              { value: "component", label: "Component" },
              { value: "uri", label: "Full URL" },
              { value: "form", label: "Form (+)" },
            ]}
          />
          {dir === "decode" ? <Toggle label="Decode repeatedly" checked={repeat} onChange={setRepeat} /> : null}
        </Card>
      }
    />
  );
}

/* ----------------------------------------------------------- HTML entities */

export function HtmlEntityEncoder() {
  const input = useUndoableText();
  const [dir, setDir] = useState<Direction>("encode");
  const [scope, setScope] = useState<EntityScope>("special");
  const [format, setFormat] = useState<EntityFormat>("named");
  const transform = useCallback(
    (text: string) => {
      if (dir === "encode") {
        const out = htmlEncode(text, scope, format);
        const refs = out.match(/&[#A-Za-z0-9]+;/g)?.length ?? 0;
        return { output: out, note: `${num(refs)} character ${refs === 1 ? "reference" : "references"} written.` };
      }
      // The website also asks the browser's HTML parser about rare entity names; the app has no
      // HTML parser, so names outside the built-in table are left as they are and listed.
      const { text: out, unknown } = htmlDecode(text);
      return {
        output: out,
        warning: unknown.length ? `Left unchanged because they aren't entity names this app knows: ${unknown.slice(0, 8).join(" ")}${unknown.length > 8 ? " …" : ""}` : undefined,
      };
    },
    [dir, scope, format]
  );
  return (
    <TransformTool
      input={input}
      transform={transform}
      mono
      sample={dir === "encode" ? `<p class="note">Tom & Jerry's "café" costs €5 — © 2024</p>` : "&lt;p class=&quot;note&quot;&gt;Tom &amp; Jerry&#39;s &ldquo;caf&eacute;&rdquo; costs &euro;5 &mdash; &copy; 2024&lt;/p&gt; &#x2713;"}
      fileName={dir === "encode" ? "encoded.html" : "decoded.txt"}
      onSwap={(out) => {
        setDir((d) => (d === "encode" ? "decode" : "encode"));
        input.replace(out);
      }}
      options={
        <Card>
          <DirectionSwitch value={dir} onChange={setDir} />
          {dir === "encode" ? (
            <>
              <Field label="Escape">
                <Select
                  title="Escape"
                  value={scope}
                  onChange={setScope}
                  options={[
                    { value: "special", label: `& < > " ' only` },
                    { value: "nonascii", label: "+ non-ASCII" },
                    { value: "all", label: "Everything" },
                  ]}
                />
              </Field>
              <Field label="Format">
                <Select
                  title="Format"
                  value={format}
                  onChange={setFormat}
                  options={[
                    { value: "named", label: "Named (&eacute;)" },
                    { value: "decimal", label: "Decimal (&#233;)" },
                    { value: "hex", label: "Hex (&#xE9;)" },
                  ]}
                />
              </Field>
            </>
          ) : null}
        </Card>
      }
    />
  );
}

/* ------------------------------------------------- Text ⇄ binary / hex */

const CODEC_NAMES: Record<Radix, { short: string; plural: string; pad: string; file: string }> = {
  2: { short: "Binary", plural: "binary values", pad: "Pad to 8 bits", file: "binary" },
  8: { short: "Octal", plural: "octal values", pad: "Pad to 3 digits", file: "octal" },
  10: { short: "ASCII codes", plural: "decimal codes", pad: "Pad to 3 digits", file: "ascii-codes" },
  16: { short: "Hex", plural: "hex values", pad: "Pad to 2 digits", file: "hex" },
};
const SEPARATORS = [
  { value: "space", label: "Space", sep: " " },
  { value: "comma", label: "Comma", sep: ", " },
  { value: "newline", label: "New line", sep: "\n" },
  { value: "none", label: "None", sep: "" },
] as const;
type Sep = (typeof SEPARATORS)[number]["value"];
const CODEC_SAMPLE = "Hello, wörld! 42";

function TextCodec({ radix }: { radix: Radix }) {
  const name = CODEC_NAMES[radix];
  const input = useUndoableText();
  const [dir, setDir] = useState<Direction>("encode");
  const [unit, setUnit] = useState<CodeUnit>("utf8");
  const [sep, setSep] = useState<Sep>("space");
  const [prefix, setPrefix] = useState(false);
  const [pad, setPad] = useState(true);
  const [upper, setUpper] = useState(true);
  const transform = useCallback(
    (text: string) => {
      if (dir === "encode") {
        const noSep = sep === "none";
        const out = encodeTextTo(text, { radix, unit, separator: SEPARATORS.find((s) => s.value === sep)!.sep, prefix, pad: pad || noSep, upper });
        const count = unit === "utf8" ? utf8Bytes(text).length : Array.from(text).length;
        return {
          output: out,
          note: `${num(count)} ${unit === "utf8" ? "bytes" : "code points"} from ${num(Array.from(text).length)} characters.`,
          warning: noSep && !pad ? "With no separator every value is padded to a fixed width, otherwise it couldn't be decoded." : undefined,
        };
      }
      const { text: out, valid } = decodeCodes(text, radix, unit);
      return {
        output: out,
        note: `Decoded ${num(Array.from(out).length)} characters.`,
        warning: valid
          ? undefined
          : unit === "utf8"
            ? "Some bytes aren't valid UTF-8, so they show as the replacement character. If these are single-byte codes from another encoding, try Code points."
            : "Some values are lone surrogates (U+D800–U+DFFF) and can't stand alone, so they show as the replacement character.",
      };
    },
    [dir, radix, unit, sep, prefix, pad, upper]
  );
  const sampleCodes = encodeTextTo(CODEC_SAMPLE, { radix, unit, separator: " ", pad: true, upper: true });
  return (
    <TransformTool
      input={input}
      transform={transform}
      mono
      sample={dir === "encode" ? CODEC_SAMPLE : sampleCodes}
      inputLabel={dir === "encode" ? "Text" : name.short}
      outputLabel={dir === "encode" ? name.short : "Text"}
      placeholder={dir === "encode" ? "Type or paste text…" : `Paste ${name.plural}, e.g. ${encodeTextTo("Hi", { radix, unit, separator: " ", pad: true, upper: true })}`}
      fileName={dir === "encode" ? `${name.file}.txt` : "text.txt"}
      onSwap={(out) => {
        setDir((d) => (d === "encode" ? "decode" : "encode"));
        input.replace(out);
      }}
      options={
        <Card>
          <DirectionSwitch value={dir} onChange={setDir} encode={`Text → ${name.short}`} decode={`${name.short} → Text`} />
          <Segmented
            label="Values are"
            value={unit}
            onChange={setUnit}
            options={[
              { value: "utf8", label: "UTF-8 bytes" },
              { value: "codepoint", label: "Code points" },
            ]}
          />
          {dir === "encode" ? (
            <>
              <Segmented label="Separator" value={sep} onChange={setSep} options={SEPARATORS.map((s) => ({ value: s.value, label: s.label }))} />
              <Toggle label={unit === "codepoint" && radix === 16 ? "Pad to 4 digits" : name.pad} checked={pad || sep === "none"} onChange={setPad} />
              <Toggle label={`${RADIX_PREFIX[radix]} prefix`} checked={prefix} onChange={setPrefix} />
              {radix === 16 ? <Toggle label="Uppercase" checked={upper} onChange={setUpper} /> : null}
            </>
          ) : (
            <T variant="small">Spaces, commas, colons, line breaks and prefixes like {radix === 16 ? "0x, \\x, % or U+" : "0b"} are detected automatically.</T>
          )}
        </Card>
      }
    />
  );
}

export const TextToBinary = () => <TextCodec radix={2} />;
export const TextToHex = () => <TextCodec radix={16} />;

/* ---------------------------------------------------------- Case converter */

const CASE_SAMPLE = `getHTTPResponseCode
user_account_id
the lord of the rings: the return of the king
XMLHttpRequest`;

export function CaseConverter() {
  const input = useUndoableText();
  const [perLine, setPerLine] = useState(true);
  const deferred = useDeferredValue(input.text);
  const results = useMemo(() => (deferred ? CASES.map((c) => ({ ...c, out: convertCase(deferred, c.id as CaseId, perLine) })) : []), [deferred, perLine]);
  return (
    <View style={{ gap: 12 }}>
      <TextField
        value={input.text}
        onChangeText={input.set}
        multiline
        placeholder="Type or paste words, variable names or a headline…"
        autoCapitalize="none"
        style={{ maxHeight: 200 }}
      />
      <Row wrap>
        <Button small kind="secondary" title="Sample" onPress={() => input.replace(CASE_SAMPLE)} />
        {input.text ? <Button small kind="ghost" title="Clear" onPress={() => input.replace("")} /> : null}
      </Row>
      <Toggle label="Each line separately" hint="Applies to the identifier cases (camelCase to Train-Case)." checked={perLine} onChange={setPerLine} />
      {(results.length ? results : CASES.map((c) => ({ ...c, out: "" }))).map((c) => (
        <Card key={c.id} style={{ padding: 12 }}>
          <Row>
            <View style={{ flex: 1 }}>
              <T variant="label">{c.label}</T>
              <T selectable style={{ fontFamily: "Menlo", fontSize: 13 }} color={c.out ? undefined : "#999"}>
                {c.out || c.example}
              </T>
            </View>
            <CopyButton text={c.out} />
          </Row>
        </Card>
      ))}
    </View>
  );
}

/* ---------------------------------------------------------- Slug generator */

export function SlugGenerator() {
  const input = useUndoableText();
  const [o, setO] = useState<Omit<SlugOptions, "replacements">>(DEFAULT_SLUG_OPTIONS);
  const [bulk, setBulk] = useState(true);
  const [replacements, setReplacements] = useState("& = and");
  const set = <K extends keyof SlugOptions>(k: K, v: SlugOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const transform = useCallback(
    (text: string) => {
      const opts: SlugOptions = { ...o, maxLength: Number.isFinite(o.maxLength) ? Math.max(0, Math.round(o.maxLength)) : 0, replacements: parseReplacements(replacements) };
      const r = bulk ? slugifyLines(text, opts) : slugify(text, opts);
      if (!r.slug.trim()) throw new Error("Nothing left to make a slug from. Add letters or numbers, or turn on Keep non-Latin letters for text in other scripts.");
      return {
        output: r.slug,
        warning: r.dropped
          ? `${r.dropped} letter${r.dropped === 1 ? " was" : "s were"} dropped because ${r.dropped === 1 ? "it isn't" : "they aren't"} in the Latin alphabet. Turn on Keep non-Latin letters to keep them.`
          : undefined,
      };
    },
    [o, bulk, replacements]
  );
  return (
    <TransformTool
      input={input}
      transform={transform}
      stats={false}
      sample={`10 Tips for Writing Great URLs & Slugs\nCrème Brûlée: A Beginner's Guide\nMüller & Søn — Größe 42 Schuhe`}
      inputLabel={bulk ? "Titles (one per line)" : "Title"}
      outputLabel={bulk ? "Slugs" : "Slug"}
      placeholder="Paste a title or headline, e.g. 10 Tips for Writing Great URLs"
      fileName="slugs.txt"
      options={
        <Card>
          <Segmented
            label="Separator"
            value={o.separator}
            onChange={(v) => set("separator", v)}
            options={[
              { value: "-", label: "Hyphen -" },
              { value: "_", label: "Underscore _" },
              { value: ".", label: "Dot ." },
            ]}
          />
          <Field label="Max length" hint="0 = no limit">
            <NumberField integer value={o.maxLength} onChange={(v) => set("maxLength", v)} />
          </Field>
          <Field label="Replace">
            <TextField mono value={replacements} onChangeText={setReplacements} placeholder="& = and, @ = at" autoCapitalize="none" />
          </Field>
          <Toggle label="Lowercase" checked={o.lowercase} onChange={(v) => set("lowercase", v)} />
          <Toggle label="Remove stop words" checked={o.removeStopWords} onChange={(v) => set("removeStopWords", v)} />
          <Toggle label="One per line" checked={bulk} onChange={setBulk} />
          <Toggle label="German ä → ae" checked={o.germanUmlauts} onChange={(v) => set("germanUmlauts", v)} />
          <Toggle label="Keep non-Latin letters" checked={o.keepUnicode} onChange={(v) => set("keepUnicode", v)} />
        </Card>
      }
    />
  );
}

/* ---------------------------------------------------------- UUID generator */

export function UuidGenerator() {
  const [version, setVersion] = useState<"v4" | "v7">("v4");
  const [count, setCount] = useState(5);
  const [style, setStyle] = useState<UuidStyle>({ upper: false, braces: false, hyphens: true, urn: false });
  const [seed, setSeed] = useState(0);
  const [decode, setDecode] = useState("");
  const set = <K extends keyof UuidStyle>(k: K, v: UuidStyle[K]) => setStyle((p) => ({ ...p, [k]: v }));
  const ids = useMemo(() => {
    void seed;
    const raw = version === "v7" ? uuidV7Batch(count) : Array.from({ length: count }, () => uuidV4());
    return raw.map((u) => styleUuid(u, style));
  }, [version, count, style, seed]);
  const text = ids.join("\n");
  const parsed = useMemo(() => {
    if (!decode.trim()) return null;
    try {
      return { info: parseUuid(decode) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [decode]);
  const c = useTheme();
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Segmented
          label="Version"
          value={version}
          onChange={setVersion}
          options={[
            { value: "v4", label: "v4 random" },
            { value: "v7", label: "v7 time-ordered" },
          ]}
        />
        <LabeledStepper label="How many" value={count} onChange={setCount} min={1} max={500} />
        <Toggle label="UPPERCASE" checked={style.upper} onChange={(v) => set("upper", v)} />
        <Toggle label="Hyphens" checked={style.hyphens} onChange={(v) => set("hyphens", v)} />
        <Toggle label="{Braces}" checked={style.braces} onChange={(v) => set("braces", v)} />
        <Toggle label="urn:uuid: prefix" checked={style.urn} onChange={(v) => set("urn", v)} />
        <T variant="small">
          {version === "v7"
            ? "v7 starts with the current Unix time in milliseconds, so IDs sort by creation time. A batch stays in order even within one millisecond."
            : "v4 is 122 random bits from your phone's secure random generator. It reveals nothing about when or where it was made."}
        </T>
      </Card>
      <Card>
        <T selectable style={{ fontFamily: "Menlo", fontSize: 13, color: c.ink }}>
          {text}
        </T>
        <Row wrap>
          <Button small title="Generate new" onPress={() => setSeed((s) => s + 1)} />
          <CopyButton text={text} label="Copy all" />
          <ShareTextButton text={text} fileName={`uuids-${version}.txt`} />
        </Row>
      </Card>
      <Card>
        <Field label="Validate or decode a UUID" hint="Accepts hyphens or not, braces, upper case and urn:uuid: prefixes.">
          <TextField mono value={decode} onChangeText={setDecode} placeholder="Paste a UUID or GUID" autoCapitalize="none" />
        </Field>
        {parsed?.error ? <Notice tone="error">{parsed.error}</Notice> : null}
        {parsed?.info ? (
          <>
            <StatGrid
              items={[
                { label: "Valid", value: "Yes" },
                { label: "Version", value: parsed.info.versionName },
                { label: "Variant", value: parsed.info.variant },
                { label: "Canonical", value: parsed.info.canonical },
                ...(parsed.info.timestampMs !== undefined ? [{ label: "Created (UTC)", value: new Date(parsed.info.timestampMs).toISOString(), hint: `Unix ms ${parsed.info.timestampMs}` }] : []),
                ...(parsed.info.clockSeq !== undefined ? [{ label: "Clock sequence", value: String(parsed.info.clockSeq) }] : []),
                ...(parsed.info.node ? [{ label: "Node", value: parsed.info.node }] : []),
              ]}
            />
            {parsed.info.notes.map((n) => (
              <T key={n} variant="small">
                {n}
              </T>
            ))}
          </>
        ) : null}
      </Card>
    </View>
  );
}

/* ---------------------------------------------------------- JSON formatter */

export function JsonFormatter() {
  const input = useUndoableText();
  const [indent, setIndent] = useState<Indent>("2");
  const [sorted, setSorted] = useState(false);
  const transform = useCallback(
    (text: string) => {
      parseJson(text); // throws with line and column
      const { output, report } = formatLossless(text, indent, sorted);
      const inB = utf8Bytes(text).length;
      const outB = utf8Bytes(output).length;
      const diff = inB - outB;
      return {
        output,
        note: [
          `Valid JSON. ${diff > 0 ? `${fmtBytes(diff)} smaller` : diff < 0 ? `${fmtBytes(-diff)} larger` : "Same size"} than the input.`,
          report.bigNumbers.length ? `${report.bigNumbers.length === 1 ? "1 number is" : `${report.bigNumbers.length} numbers are`} too large for JavaScript and kept exactly as written.` : "",
          report.duplicateKeys.length ? `Repeated key${report.duplicateKeys.length === 1 ? "" : "s"} ${report.duplicateKeys.slice(0, 3).map((k) => `"${k}"`).join(", ")} kept as written.` : "",
        ]
          .filter(Boolean)
          .join(" "),
      };
    },
    [indent, sorted]
  );
  return (
    <TransformTool
      input={input}
      transform={transform}
      mono
      sample={`{"name":"KissThePDF","free":true,"tools":["merge","split","compress"],"limits":null,"stats":{"categories":14,"uploads":0}}`}
      inputLabel="JSON"
      outputLabel={indent === "min" ? "Minified" : "Formatted"}
      placeholder='Paste JSON, e.g. {"hello":"world"}'
      fileName="formatted.json"
      options={
        <Card>
          <Segmented
            label="Indentation"
            value={indent}
            onChange={setIndent}
            options={[
              { value: "2", label: "2 spaces" },
              { value: "4", label: "4" },
              { value: "tab", label: "Tabs" },
              { value: "min", label: "Minify" },
            ]}
          />
          <Toggle label="Sort keys A–Z" checked={sorted} onChange={setSorted} />
        </Card>
      }
    />
  );
}

/* ------------------------------------------------------------- JWT decoder */

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzhmM2EyYyIsIm5hbWUiOiJBc2hhIFZlcm1hIiwiZW1haWwiOiJhc2hhQGV4YW1wbGUuY29tIiwicm9sZXMiOlsiZWRpdG9yIiwiYmlsbGluZyJdLCJpYXQiOjE3MzU2ODk2MDB9.c2lnbmF0dXJlLW5vdC12ZXJpZmllZC1pbi10aGUtYXBw";

const fmtTime = (sec: number) => {
  const d = new Date(sec * 1000);
  return Number.isNaN(d.getTime()) ? "invalid date" : d.toISOString().replace(".000Z", "Z");
};

/**
 * Decodes a JWT and explains its claims. The website can also verify signatures with
 * Web Crypto (crypto.subtle); React Native has no Web Crypto, so the app says so plainly.
 */
export function JwtDecoder() {
  const [token, setToken] = useState("");
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const deferred = useDeferredValue(token);
  const decoded = useMemo(() => {
    if (!deferred.trim()) return null;
    try {
      return { d: decodeJwt(deferred) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [deferred]);
  const d = decoded && "d" in decoded ? decoded.d : null;
  const alg = d?.header.alg;
  const payload = d && typeof d.payload === "object" ? d.payload : null;
  const status = payload ? timeStatus(payload, now) : null;
  const claims = payload ? Object.entries(payload) : [];
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <T variant="label">Encoded token</T>
        <TextField mono multiline value={token} onChangeText={setToken} placeholder="Paste a JWT (eyJhbGciOi…). A Bearer prefix is fine." autoCapitalize="none" style={{ maxHeight: 200 }} />
        <Row wrap>
          <Button small kind="secondary" title="Sample" onPress={() => setToken(SAMPLE_JWT)} />
          {token ? <Button small kind="ghost" title="Clear" onPress={() => setToken("")} /> : null}
        </Row>
      </Card>
      {decoded && "error" in decoded ? <Notice tone="error">{decoded.error}</Notice> : null}
      {d ? (
        <>
          {alg === "none" ? <Notice tone="error">This token uses alg &quot;none&quot;: it has no signature, so anyone could have written it. Never accept it.</Notice> : null}
          {status ? <Notice tone={status.state === "valid" ? "success" : status.state === "no-exp" ? "info" : "warning"}>{status.message}</Notice> : null}
          <Card>
            <Row style={{ justifyContent: "space-between" }}>
              <T variant="label">Header</T>
              <CopyButton text={d.headerJson} />
            </Row>
            <T selectable style={{ fontFamily: "Menlo", fontSize: 12 }}>
              {d.headerJson}
            </T>
          </Card>
          <Card>
            <Row style={{ justifyContent: "space-between" }}>
              <T variant="label">Payload</T>
              <CopyButton text={d.payloadJson} />
            </Row>
            <T selectable style={{ fontFamily: "Menlo", fontSize: 12 }}>
              {d.payloadJson}
            </T>
          </Card>
          {claims.length ? (
            <Card>
              <T variant="label">Claims</T>
              {claims.map(([k, v]) => (
                <View key={k} style={{ gap: 2 }}>
                  <T variant="bodyBold">
                    {k}
                    {CLAIM_NAMES[k] ? <T variant="small"> · {CLAIM_NAMES[k]}</T> : null}
                  </T>
                  <T selectable variant="small" style={{ fontFamily: "Menlo" }}>
                    {TIME_CLAIMS.includes(k) && typeof v === "number" ? `${v} → ${fmtTime(v)} (${relative(v * 1000, now)})` : JSON.stringify(v)}
                  </T>
                </View>
              ))}
            </Card>
          ) : null}
          <Notice tone="info" title="Signature not checked">
            {isJwtAlg(alg)
              ? `Decoding a JWT doesn't prove it's genuine. Checking its ${alg} (${algFamily(alg)}) signature needs Web Crypto, which the app doesn't have; use the JWT Decoder on kissthepdf.space to verify it. Nothing here is uploaded.`
              : "Decoding a JWT doesn't prove it's genuine, and the app can't check signatures. Use the JWT Decoder on kissthepdf.space to verify it."}
          </Notice>
        </>
      ) : null}
    </View>
  );
}

/* -------------------------------------------------------- Timestamp converter */

const pad2 = (n: number) => String(n).padStart(2, "0");

function localZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function TimestampConverter() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const local = useMemo(localZone, []);
  const zones = useMemo(() => {
    const all = timeZones();
    return (all.includes(local) ? all : [local, ...all]).map((z) => ({ value: z, label: z.replace(/_/g, " ") }));
  }, [local]);
  const [zone, setZone] = useState(local);
  const [input, setInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [unit, setUnit] = useState<EpochUnit>("auto");
  const [date, setDate] = useState(() => {
    const w = wallClock(Date.now(), localZone());
    return `${w.y}-${pad2(w.mo)}-${pad2(w.d)}`;
  });
  const [time, setTime] = useState(() => {
    const w = wallClock(Date.now(), localZone());
    return `${pad2(w.h)}:${pad2(w.mi)}:${pad2(w.s)}`;
  });
  const [zone2, setZone2] = useState(local);

  const result = useMemo(() => {
    if (!input.trim()) return null;
    try {
      return { p: parseTime(input, unit) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [input, unit]);
  const reverse = useMemo(() => {
    const dm = /^(-?\d{1,6})-(\d{2})-(\d{2})$/.exec(date.trim());
    const tm = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(time.trim() || "00:00");
    if (!dm || !tm) return null;
    return zonedToUtc(+dm[1], +dm[2], +dm[3], +tm[1], +tm[2], +(tm[3] ?? 0), zone2);
  }, [date, time, zone2]);

  const ms = result && "p" in result && result.p ? result.p.ms : null;
  const items = (() => {
    if (ms === null) return [];
    const w = wallClock(ms, zone);
    const wk = isoWeek(w.y, w.mo, w.d);
    return [
      { label: "Unix seconds", value: String(Math.floor(ms / 1000)) },
      { label: "Unix milliseconds", value: String(Math.floor(ms)) },
      { label: "ISO 8601 (UTC)", value: isoInZone(ms, "UTC") },
      { label: `ISO 8601 (${zone.replace(/_/g, " ")})`, value: isoInZone(ms, zone) },
      { label: "RFC 2822", value: rfc2822(ms, zone) },
      { label: "Readable", value: humanInZone(ms, zone, "en-GB") },
      { label: "Relative", value: relative(ms, now) },
      { label: "Calendar", value: `Day ${dayOfYear(w.y, w.mo, w.d)} · Week ${wk.week}${wk.year !== w.y ? ` of ${wk.year}` : ""}`, hint: `UTC${formatOffset(w.off)}${isLeap(w.y) ? " · leap year" : ""}` },
    ];
  })();

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Row>
          <Clock size={16} color={useTheme().ink} />
          <T variant="label">Current Unix time</T>
        </Row>
        <T selectable variant="title" style={{ fontFamily: "Menlo" }}>
          {Math.floor(now / 1000)}
        </T>
        <Row wrap>
          <CopyButton text={String(Math.floor(now / 1000))} label="Copy seconds" />
          <CopyButton text={String(now)} label="Copy ms" />
        </Row>
      </Card>
      <Card>
        <T variant="label">Timestamp to date</T>
        <Field label="Unix timestamp or date" hint={result && "p" in result && result.p ? `Read as: ${result.p.detected}` : "Seconds, ms, µs or ns since 1970, ISO 8601 or RFC 2822."}>
          <Row>
            <View style={{ flex: 1 }}>
              <TextField mono value={input} onChangeText={setInput} placeholder="1700000000" autoCapitalize="none" />
            </View>
            <Button small kind="secondary" title="Now" onPress={() => setInput(String(Math.floor(Date.now() / 1000)))} />
          </Row>
        </Field>
        <Field label="Time zone">
          <Select title="Time zone" value={zone} onChange={setZone} options={zones} />
        </Field>
        <Field label="Unit">
          <Select
            title="Unit"
            value={unit}
            onChange={setUnit}
            options={[
              { value: "auto", label: "Auto" },
              { value: "s", label: "Seconds" },
              { value: "ms", label: "Milliseconds" },
              { value: "us", label: "Microseconds" },
              { value: "ns", label: "Nanoseconds" },
            ]}
          />
        </Field>
        {result && "error" in result && result.error ? <Notice tone="error">{result.error}</Notice> : null}
        {items.length ? <StatGrid items={items} /> : null}
      </Card>
      <Card>
        <T variant="label">Date to timestamp</T>
        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Date" hint="YYYY-MM-DD">
              <TextField mono value={date} onChangeText={setDate} keyboardType="numbers-and-punctuation" />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Time" hint="HH:MM:SS">
              <TextField mono value={time} onChangeText={setTime} keyboardType="numbers-and-punctuation" />
            </Field>
          </View>
        </Row>
        <Field label="In time zone">
          <Select title="Time zone" value={zone2} onChange={setZone2} options={zones} />
        </Field>
        {!reverse ? (
          <Notice tone="warning">Enter a date as YYYY-MM-DD and a time as HH:MM or HH:MM:SS.</Notice>
        ) : (
          <>
            <StatGrid
              items={[
                { label: "Unix seconds", value: String(Math.floor(reverse.ms / 1000)) },
                { label: "Unix milliseconds", value: String(reverse.ms) },
                { label: "ISO 8601 (UTC)", value: isoInZone(reverse.ms, "UTC") },
              ]}
            />
            {reverse.gap ? <Notice tone="warning">This time does not exist in {zone2}: clocks jump forward here for daylight saving. It was moved forward to {isoInZone(reverse.ms, zone2, false)}.</Notice> : null}
            {reverse.ambiguous ? <Notice tone="warning">This time happens twice in {zone2} because clocks go back. The earlier of the two moments is shown.</Notice> : null}
          </>
        )}
      </Card>
    </View>
  );
}

/* ----------------------------------------------------- Number base converter */

const BASES: { base: number; name: string; prefix: string; groupSize: number }[] = [
  { base: 2, name: "Binary", prefix: "0b", groupSize: 4 },
  { base: 8, name: "Octal", prefix: "0o", groupSize: 3 },
  { base: 10, name: "Decimal", prefix: "", groupSize: 3 },
  { base: 16, name: "Hexadecimal", prefix: "0x", groupSize: 2 },
  { base: 32, name: "Base 32", prefix: "", groupSize: 0 },
  { base: 36, name: "Base 36", prefix: "", groupSize: 0 },
];

export function NumberBaseConverter() {
  const [edit, setEdit] = useState<{ row: string; text: string }>({ row: "b10", text: "255" });
  const [custom, setCustom] = useState(7);
  const [upper, setUpper] = useState(true);
  const [grouped, setGrouped] = useState(false);
  const [width, setWidth] = useState("auto");
  const customBase = Math.min(36, Math.max(2, Math.round(custom) || 2));
  const rowBase = useCallback((row: string) => (row === "custom" ? customBase : Number(row.slice(1))), [customBase]);
  const parsed = useMemo(() => {
    if (!edit.text.trim()) return { value: null as bigint | null, error: null as string | null };
    try {
      return { value: parseInBase(edit.text, rowBase(edit.row)).value, error: null };
    } catch (e) {
      return { value: null, error: e instanceof Error ? e.message : String(e) };
    }
  }, [edit, rowBase]);
  const show = (base: number, groupSize: number) => {
    if (parsed.value === null) return "";
    const s = toBase(parsed.value, base, upper);
    return grouped && groupSize ? group(s, base === 2 ? 4 : groupSize, base === 10 ? "," : " ") : s;
  };
  const v = parsed.value;
  const tc = useMemo(() => {
    if (v === null) return null;
    try {
      const w = width === "auto" ? fitWidth(v) : Number(width);
      const pattern = twosComplement(v, w);
      return { w, pattern, signed: fromTwosComplement(pattern, w), unsigned: pattern };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [v, width]);
  const row = (key: string, label: string, base: number, groupSize: number, prefix: string) => {
    const active = edit.row === key;
    return (
      <Field key={key} label={`${label} · base ${base}${prefix ? ` · ${prefix}` : ""}`}>
        <Row>
          <View style={{ flex: 1 }}>
            <TextField
              mono
              value={active ? edit.text : show(base, groupSize)}
              onChangeText={(t) => setEdit({ row: key, text: t })}
              onFocus={() => !active && parsed.value !== null && setEdit({ row: key, text: show(base, 0) })}
              autoCapitalize="characters"
              keyboardType={base === 10 ? "numbers-and-punctuation" : "default"}
            />
          </View>
          <CopyButton text={show(base, 0)} label="Copy" />
        </Row>
      </Field>
    );
  };
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <T variant="label">Type in any base</T>
        {BASES.map((r) => row(`b${r.base}`, r.name, r.base, r.groupSize, r.prefix))}
        <Field label="Custom base (2–36)">
          <NumberField integer value={custom} onChange={setCustom} />
        </Field>
        {row("custom", `Base ${customBase}`, customBase, 0, "")}
      </Card>
      {parsed.error ? <Notice tone="error">{parsed.error}</Notice> : null}
      <Card>
        <Toggle label="Uppercase letters" checked={upper} onChange={setUpper} />
        <Toggle label="Group digits" checked={grouped} onChange={setGrouped} />
      </Card>
      <Card>
        <T variant="label">Two&apos;s complement</T>
        <Field label="Bit width">
          <Select title="Bit width" value={width} onChange={setWidth} options={[{ value: "auto", label: "Smallest that fits" }, ...["8", "16", "32", "64", "128"].map((w) => ({ value: w, label: `${w}-bit` }))]} />
        </Field>
        {!tc ? null : "error" in tc ? (
          <Notice tone="warning">{tc.error}</Notice>
        ) : (
          <>
            <StatGrid
              items={[
                { label: "Hex pattern", value: `0x${toBase(tc.pattern!, 16, upper).padStart(tc.w! / 4, "0")}` },
                { label: "As signed", value: tc.signed!.toString() },
                { label: "As unsigned", value: tc.unsigned!.toString() },
                { label: "Bits needed", value: v === null ? "" : `${bitLength(v)}${v < BigInt(0) ? " + sign" : ""}` },
              ]}
            />
            <T variant="small">Negative numbers are stored as 2^{tc.w} + value. A pattern whose top bit is 1 reads as negative when signed.</T>
          </>
        )}
      </Card>
    </View>
  );
}

/* ------------------------------------------------------------------- Morse */

export function MorseCodeTranslator() {
  const input = useUndoableText();
  const [direction, setDirection] = useState<"auto" | "encode" | "decode">("auto");
  const [symbols, setSymbols] = useState<MorseSymbols>("ascii");
  const [wordGap, setWordGap] = useState<WordGap>("slash");
  const [prosigns, setProsigns] = useState(false);
  const [wpm, setWpm] = useState(20);
  const [freq, setFreq] = useState(600);
  const deferred = useDeferredValue(input.text);
  const detected: Direction = direction === "auto" ? (looksLikeMorse(deferred) ? "decode" : "encode") : direction;
  const transform = useCallback(
    (text: string) => {
      const dec = direction === "auto" ? looksLikeMorse(text) : direction === "decode";
      if (dec) {
        const r = morseToText(text, prosigns);
        return { output: r.text, warning: r.unknown.length ? `Unknown code${r.unknown.length > 1 ? "s" : ""} ${r.unknown.join("  ")} shown as �.` : undefined };
      }
      const r = textToMorse(text, { symbols, wordGap });
      return { output: r.morse, warning: r.unknown.length ? `No Morse code for ${r.unknown.map((c) => `"${c}"`).join(", ")}; skipped.` : undefined };
    },
    [direction, symbols, wordGap, prosigns]
  );
  const morse = detected === "encode" ? textToMorse(deferred, { symbols: "ascii", wordGap: "slash" }).morse : deferred;
  const shareWav = async () => {
    const { tones, total } = schedule(morse, { wpm: Math.min(60, Math.max(5, wpm || 20)) });
    const sampleRate = 22050;
    const pcm = renderPcm(tones, total, { sampleRate, frequency: Math.min(1200, Math.max(200, freq || 600)) });
    await shareFile(writeResult("morse.wav", encodeWav(pcm, sampleRate), "audio/wav"));
  };
  return (
    <View style={{ gap: 16 }}>
      <TransformTool
        input={input}
        transform={transform}
        mono
        sample={detected === "decode" ? ".... . .-.. .-.. --- / .-- --- .-. .-.. -.." : "SOS Hello world"}
        inputLabel={detected === "decode" ? "Morse" : "Text"}
        outputLabel={detected === "decode" ? "Text" : "Morse"}
        placeholder="Type text, or paste Morse code (. - /)…"
        fileName="morse.txt"
        stats={false}
        options={
          <Card>
            <Segmented
              label="Direction"
              value={direction}
              onChange={setDirection}
              options={[
                { value: "auto", label: "Auto" },
                { value: "encode", label: "Text → Morse" },
                { value: "decode", label: "Morse → Text" },
              ]}
            />
            {detected === "encode" ? (
              <>
                <Segmented
                  label="Symbols"
                  value={symbols}
                  onChange={setSymbols}
                  options={[
                    { value: "ascii", label: ". -" },
                    { value: "unicode", label: "· −" },
                  ]}
                />
                <Segmented
                  label="Word gap"
                  value={wordGap}
                  onChange={setWordGap}
                  options={[
                    { value: "slash", label: "Slash /" },
                    { value: "pipe", label: "Bar |" },
                    { value: "newline", label: "New line" },
                  ]}
                />
              </>
            ) : (
              <Toggle label="Show prosigns (<AR>, <SK>)" checked={prosigns} onChange={setProsigns} />
            )}
          </Card>
        }
      />
      <Card>
        <T variant="label">Sound</T>
        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Speed (WPM)">
              <NumberField integer value={wpm} onChange={setWpm} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Tone (Hz)">
              <NumberField integer value={freq} onChange={setFreq} />
            </Field>
          </View>
        </Row>
        <Button small kind="secondary" icon={Share2} title="Share as WAV" disabled={!morse.trim()} onPress={shareWav} />
        <T variant="small">The app makes a WAV file on the phone; open it in any audio player.</T>
      </Card>
    </View>
  );
}

/* -------------------------------------------------------------- ROT13 etc. */

export function Rot13() {
  const input = useUndoableText();
  const [mode, setMode] = useState<RotMode>("rot13");
  const [shift, setShift] = useState(3);
  const [decode, setDecode] = useState(false);
  const [digits, setDigits] = useState(false);
  const [crack, setCrack] = useState(false);
  const deferred = useDeferredValue(input.text);
  const transform = useCallback(
    (text: string) => {
      const output = rotate(text, mode, shift, decode, digits);
      const note =
        mode === "rot13"
          ? "ROT13 shifts letters by 13 and is its own inverse: run it again to decode."
          : mode === "rot47"
            ? "ROT47 rotates every printable ASCII character and is its own inverse."
            : mode === "rot5"
              ? "ROT5 rotates digits only and is its own inverse."
              : mode === "rot18"
                ? "ROT18 is ROT13 for letters plus ROT5 for digits; it is its own inverse."
                : `Caesar shift of ${shift}.`;
      return { output, note };
    },
    [mode, shift, decode, digits]
  );
  const brute = useMemo(() => (crack && mode === "caesar" && deferred ? bruteForce(deferred) : []), [crack, mode, deferred]);
  return (
    <View style={{ gap: 16 }}>
      <TransformTool
        input={input}
        transform={transform}
        sample="Hello, World! The quick brown fox."
        fileName="rot.txt"
        stats={false}
        options={
          <Card>
            <Field label="Cipher">
              <Select
                title="Cipher"
                value={mode}
                onChange={setMode}
                options={[
                  { value: "rot13", label: "ROT13" },
                  { value: "caesar", label: "Caesar" },
                  { value: "rot18", label: "ROT18" },
                  { value: "rot47", label: "ROT47" },
                  { value: "rot5", label: "ROT5" },
                ]}
              />
            </Field>
            {mode === "caesar" ? (
              <>
                <LabeledStepper label="Shift" value={shift} onChange={setShift} min={1} max={25} />
                <Segmented
                  label="Direction"
                  value={decode ? "decode" : "encode"}
                  onChange={(v) => setDecode(v === "decode")}
                  options={[
                    { value: "encode", label: "Encode" },
                    { value: "decode", label: "Decode" },
                  ]}
                />
                <Toggle label="Shift digits too" checked={digits} onChange={setDigits} />
                <Toggle label="Try all 25 shifts" checked={crack} onChange={setCrack} />
              </>
            ) : null}
          </Card>
        }
      />
      {brute.length ? (
        <Card>
          <T variant="label">All shifts</T>
          <T variant="small">{brute.find((b) => b.best) ? `Shift ${brute.find((b) => b.best)!.shift} reads most like English (letter-frequency test). Check the others if the text is short or not English.` : "No letters to analyse."}</T>
          {brute.map((b) => (
            <Row key={b.shift}>
              <T variant={b.best ? "bodyBold" : "small"} style={{ width: 28 }}>
                {b.shift}
              </T>
              <T variant={b.best ? "bodyBold" : "body"} numberOfLines={2} style={{ flex: 1 }}>
                {b.text}
              </T>
              <CopyButton text={b.text} label="Copy" />
            </Row>
          ))}
        </Card>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------ Diff checker */

const MAX_ROWS = 2000;

function Parts({ parts, kind }: { parts?: Part[]; kind: "del" | "add" }) {
  const c = useTheme();
  if (!parts) return null;
  return (
    <>
      {parts
        .filter((p) => p.type === "same" || p.type === kind)
        .map((p, i) => (
          <T key={i} style={{ fontFamily: "Menlo", fontSize: 12, backgroundColor: p.type === "same" ? undefined : kind === "add" ? "#7BD88F" : "#FF9A8A", color: p.type === "same" ? undefined : c.scheme === "dark" ? "#15112E" : undefined }}>
            {p.text}
          </T>
        ))}
    </>
  );
}

export function DiffChecker() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [granularity, setGranularity] = useState<"line" | "word" | "char">("line");
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreBlankLines, setIgnoreBlankLines] = useState(false);
  const [collapse, setCollapse] = useState(true);
  const dA = useDeferredValue(a);
  const dB = useDeferredValue(b);
  const hasInput = !!(dA || dB);
  const lines = useMemo(() => (granularity === "line" && hasInput ? lineDiff(dA, dB, { ignoreWhitespace, ignoreCase, ignoreBlankLines }) : null), [granularity, hasInput, dA, dB, ignoreWhitespace, ignoreCase, ignoreBlankLines]);
  const inline = useMemo(() => (granularity !== "line" && hasInput ? inlineDiff(dA, dB, granularity, { ignoreCase, ignoreWhitespace }) : null), [granularity, hasInput, dA, dB, ignoreCase, ignoreWhitespace]);
  const timedOut = hasInput && ((granularity === "line" && !lines) || (granularity !== "line" && !inline));
  const unified = useMemo(() => {
    if (!lines) return [];
    const ul = unifiedLines(lines.rows);
    if (!collapse) return ul.map((l) => ({ kind: "line" as const, l }));
    // Keep 3 lines of context around changes, like the website's "Hide unchanged lines".
    const keep = new Set<number>();
    ul.forEach((l, i) => {
      if (l.kind !== "same") for (let k = Math.max(0, i - 3); k <= Math.min(ul.length - 1, i + 3); k++) keep.add(k);
    });
    const out: ({ kind: "line"; l: (typeof ul)[number] } | { kind: "gap"; count: number })[] = [];
    let gap = 0;
    ul.forEach((l, i) => {
      if (keep.has(i)) {
        if (gap) out.push({ kind: "gap", count: gap });
        gap = 0;
        out.push({ kind: "line", l });
      } else gap++;
    });
    if (gap) out.push({ kind: "gap", count: gap });
    return out;
  }, [lines, collapse]);
  void collapseRows;
  const c = useTheme();
  const stats = lines?.stats;
  return (
    <View style={{ gap: 16 }}>
      <Field label="Original text">
        <TextField mono multiline value={a} onChangeText={setA} placeholder="Paste the original…" autoCapitalize="none" style={{ maxHeight: 200 }} />
      </Field>
      <Field label="Changed text">
        <TextField mono multiline value={b} onChangeText={setB} placeholder="Paste the changed version…" autoCapitalize="none" style={{ maxHeight: 200 }} />
      </Field>
      <Row wrap>
        <Button
          small
          kind="secondary"
          title="Sample"
          onPress={() => {
            setA("The quick brown fox\njumps over the lazy dog.\nKissThePDF is free.\nNo uploads.");
            setB("The quick brown fox\nleaps over the lazy dog!\nKissThePDF is free.\nNo uploads, ever.\nWorks offline.");
          }}
        />
        <Button
          small
          kind="secondary"
          title="Swap sides"
          onPress={() => {
            setA(b);
            setB(a);
          }}
        />
      </Row>
      <Card>
        <Segmented
          label="Compare by"
          value={granularity}
          onChange={setGranularity}
          options={[
            { value: "line", label: "Lines" },
            { value: "word", label: "Words" },
            { value: "char", label: "Characters" },
          ]}
        />
        {granularity !== "char" ? <Toggle label="Ignore whitespace" checked={ignoreWhitespace} onChange={setIgnoreWhitespace} /> : null}
        <Toggle label="Ignore case" checked={ignoreCase} onChange={setIgnoreCase} />
        {granularity === "line" ? <Toggle label="Ignore blank lines" checked={ignoreBlankLines} onChange={setIgnoreBlankLines} /> : null}
        {granularity === "line" ? <Toggle label="Hide unchanged lines" checked={collapse} onChange={setCollapse} /> : null}
      </Card>
      {timedOut ? <Notice tone="error">The texts are too different to compare by {granularity === "line" ? "line" : granularity === "word" ? "word" : "character"} within a few seconds. Try Lines, or compare smaller pieces.</Notice> : null}
      {stats ? (
        <StatGrid
          items={[
            { label: "Added", value: `+${num(stats.additions)}` },
            { label: "Removed", value: `−${num(stats.deletions)}` },
            { label: "Changed", value: num(stats.changed) },
            { label: "Similarity", value: `${Math.round(stats.similarity * 100)}%` },
          ]}
        />
      ) : null}
      {lines && stats && !stats.additions && !stats.deletions && !stats.changed ? <Notice tone="success">No differences{ignoreWhitespace || ignoreCase || ignoreBlankLines ? " with these options" : ""}.</Notice> : null}
      {lines && unified.length ? (
        <Card style={{ padding: 8, gap: 0 }}>
          {unified.slice(0, MAX_ROWS).map((x, i) =>
            x.kind === "gap" ? (
              <T key={i} variant="small" style={{ paddingVertical: 4, textAlign: "center" }}>
                ⋯ {num(x.count)} unchanged line{x.count === 1 ? "" : "s"}
              </T>
            ) : (
              <View key={i} style={{ flexDirection: "row", backgroundColor: x.l.kind === "add" ? "rgba(15,122,74,0.15)" : x.l.kind === "del" ? "rgba(180,35,24,0.15)" : undefined, paddingVertical: 1 }}>
                <T variant="small" style={{ width: 22, fontFamily: "Menlo", textAlign: "center" }}>
                  {x.l.kind === "add" ? "+" : x.l.kind === "del" ? "−" : " "}
                </T>
                <T selectable style={{ flex: 1, fontFamily: "Menlo", fontSize: 12, color: c.ink }}>
                  {x.l.parts ? <Parts parts={x.l.parts} kind={x.l.kind === "add" ? "add" : "del"} /> : x.l.text || " "}
                </T>
              </View>
            )
          )}
          {unified.length > MAX_ROWS ? <T variant="small">Showing the first {num(MAX_ROWS)} rows. Share the patch to see everything.</T> : null}
        </Card>
      ) : null}
      {inline ? (
        <Card>
          <T variant="small">
            +{num(inline.added)} added · −{num(inline.removed)} removed
          </T>
          <T selectable style={{ fontFamily: "Menlo", fontSize: 13, color: c.ink }}>
            {inline.parts.map((p, i) => (
              <T
                key={i}
                style={{
                  fontFamily: "Menlo",
                  fontSize: 13,
                  backgroundColor: p.type === "add" ? "rgba(15,122,74,0.25)" : p.type === "del" ? "rgba(180,35,24,0.25)" : undefined,
                  textDecorationLine: p.type === "del" ? "line-through" : "none",
                }}
              >
                {p.text}
              </T>
            ))}
          </T>
        </Card>
      ) : null}
      {hasInput ? (
        <Row wrap>
          <CopyButton text={unifiedPatch(a, b)} label="Copy patch" />
          <ShareTextButton text={unifiedPatch(a, b)} fileName="changes.diff" label="Share .diff" />
        </Row>
      ) : null}
      <StatusLine>Both texts stay on this phone.</StatusLine>
    </View>
  );
}
