import * as Haptics from "expo-haptics";
import { getLocales } from "expo-localization";
import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { Coins, Dices, RefreshCw, RotateCcw, Shuffle, Trash2, Trophy } from "lucide-react-native";
import { cryptoRng, diceStats, makeTeams, parseDice, parseList, rollDice, shuffle, type RolledTerm } from "@web/features/tools/everyday/random-core";
import { lorem, textStats, type LoremOptions } from "@web/features/tools/everyday/text-core";
import { num } from "@/kit/format";
import { CopyButton, ShareTextButton } from "@/kit/results";
import { useTheme } from "@/theme/theme";
import { FONT, PASTEL } from "@/theme/tokens";
import { LabeledStepper } from "@/tools/misc/LabeledStepper";
import { Button, Card, chunky, Chip, Field, Notice, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { defaultRegion, generateNames, REGIONS as NAME_REGIONS, type NameFormat, type Sex } from "./names";

/*
 * Mobile screens for the website's random tools (kissthepdf-web/src/features/tools/everyday/*.tsx).
 * All randomness is cryptoRng from the copied random-core (crypto.getRandomValues, wired to
 * expo-crypto in src/lib/polyfills.ts), without modulo bias.
 */

const RANDOM_NOTE = "Uses your phone's secure random generator, so every outcome is exactly equally likely. Nothing is sent anywhere.";
const TONES = [PASTEL.lilac, PASTEL.butter, PASTEL.mint, PASTEL.coral, PASTEL.sky, PASTEL.pink, PASTEL.teal, PASTEL.peach];

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduced)
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    return () => sub.remove();
  }, []);
  return reduced;
}

const tap = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

/* -------------------------------------------------------------- Dice roller */

const QUICK = ["d4", "d6", "d8", "d10", "d12", "d20", "d100", "2d6", "3d6", "4d6dl1", "2d20kh1", "2d20kl1"];
const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]],
};

function Die({ value, sides, kept }: { value: number; sides: number; kept: boolean }) {
  const c = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`d${sides}: ${value}${kept ? "" : ", dropped"}`}
      style={[chunky(c, "sm"), { width: 52, height: 52, alignItems: "center", justifyContent: "center", backgroundColor: kept ? "#ffffff" : PASTEL.stone, opacity: kept ? 1 : 0.5 }]}
    >
      {sides === 6 && PIPS[value] ? (
        <Svg viewBox="0 0 100 100" width={40} height={40}>
          {PIPS[value].map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r="9" fill="#15112E" />
          ))}
        </Svg>
      ) : (
        <Text style={{ fontFamily: FONT.display, fontSize: 20, color: "#15112E", textDecorationLine: kept ? "none" : "line-through" }}>{value}</Text>
      )}
    </View>
  );
}

export function DiceRoller() {
  const c = useTheme();
  const [mode, setMode] = useState<"dice" | "coin">("dice");
  const [expr, setExpr] = useState("2d6");
  const [result, setResult] = useState<{ total: number; terms: RolledTerm[] } | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [coins, setCoins] = useState(1);
  const [flips, setFlips] = useState<("Heads" | "Tails")[]>([]);
  const [tally, setTally] = useState({ Heads: 0, Tails: 0 });

  const parsed = useMemo(() => {
    try {
      return { terms: parseDice(expr), error: null };
    } catch (e) {
      return { terms: null, error: e instanceof Error ? e.message : String(e) };
    }
  }, [expr]);
  const stats = useMemo(() => (parsed.terms ? diceStats(parsed.terms) : null), [parsed]);

  const roll = (e?: string) => {
    const x = e ?? expr;
    if (e) setExpr(e);
    let terms;
    try {
      terms = parseDice(x);
    } catch {
      return;
    }
    const r = rollDice(terms);
    tap();
    setResult(r);
    setHistory((h) => [`${x} → ${r.total}`, ...h].slice(0, 30));
  };

  const flip = () => {
    const f = Array.from({ length: coins }, () => (cryptoRng(2) ? "Heads" : "Tails") as "Heads" | "Tails");
    tap();
    setFlips(f);
    setTally((t) => ({ Heads: t.Heads + f.filter((s) => s === "Heads").length, Tails: t.Tails + f.filter((s) => s === "Tails").length }));
  };

  return (
    <View style={{ gap: 16 }}>
      <Segmented
        label="Roll"
        value={mode}
        onChange={setMode}
        options={[
          { value: "dice", label: "Dice" },
          { value: "coin", label: "Coin flip" },
        ]}
      />
      {mode === "dice" ? (
        <>
          <Card>
            <Field label="Dice notation" hint="NdS + modifier. kh/kl keep highest/lowest, dl/dh drop lowest/highest. d% = d100.">
              <TextField mono value={expr} onChangeText={setExpr} autoCapitalize="none" onSubmitEditing={() => roll()} returnKeyType="go" accessibilityLabel="Dice notation" />
            </Field>
            {parsed.error ? (
              <Notice tone="warning">{parsed.error}</Notice>
            ) : stats ? (
              <T variant="small">
                Range {stats.min}–{stats.max} · average {num(stats.mean, 2)}
              </T>
            ) : null}
            <Row wrap gap={6}>
              {QUICK.map((q) => (
                <Chip key={q} label={q} active={expr === q} onPress={() => roll(q)} />
              ))}
            </Row>
            <T variant="small">4d6dl1 rolls D&amp;D ability scores; 2d20kh1 is advantage, 2d20kl1 disadvantage.</T>
          </Card>
          <Card tint={c.bgAlt} style={{ alignItems: "center", minHeight: 220, justifyContent: "center" }}>
            {result ? (
              <>
                <Text accessibilityLiveRegion="polite" accessibilityLabel={`Total ${result.total}`} style={{ fontFamily: FONT.display, fontSize: 64, lineHeight: 70, color: c.ink }}>
                  {result.total}
                </Text>
                <Row wrap gap={8} style={{ justifyContent: "center" }}>
                  {result.terms.map((t, ti) =>
                    t.label.includes("d") ? (
                      t.rolls.slice(0, 60).map((v, i) => <Die key={`${ti}-${i}`} value={v} sides={Number(/d(\d+)/.exec(t.label)?.[1] ?? 6)} kept={t.kept[i]} />)
                    ) : (
                      <T key={ti} variant="heading">
                        {t.sign < 0 ? "−" : "+"} {t.subtotal}
                      </T>
                    )
                  )}
                </Row>
                <T variant="small" style={{ fontFamily: "Menlo", textAlign: "center" }}>
                  {result.terms
                    .map((t, i) => `${i ? (t.sign < 0 ? " − " : " + ") : t.sign < 0 ? "−" : ""}${t.label}${t.label.includes("d") ? ` [${t.rolls.map((r, j) => (t.kept[j] ? r : `~${r}~`)).join(", ")}]` : ""}`)
                    .join("")}
                </T>
              </>
            ) : (
              <Dices size={56} color={c.inkMuted} />
            )}
            <Button icon={Dices} title={`Roll ${expr}`} disabled={!!parsed.error} onPress={() => roll()} />
          </Card>
          {history.length ? (
            <Card>
              <Row style={{ justifyContent: "space-between" }}>
                <T variant="label">History</T>
                <CopyButton text={history.join("\n")} />
              </Row>
              <T variant="small" style={{ fontFamily: "Menlo" }}>
                {history.join("  ·  ")}
              </T>
            </Card>
          ) : null}
        </>
      ) : (
        <>
          <Card>
            <T variant="label">Number of coins</T>
            <Row wrap gap={6}>
              {[1, 2, 3, 5, 10].map((n) => (
                <Chip key={n} label={String(n)} active={coins === n} onPress={() => setCoins(n)} />
              ))}
            </Row>
          </Card>
          <Card tint={c.bgAlt} style={{ alignItems: "center", minHeight: 220, justifyContent: "center" }}>
            <Row wrap gap={10} style={{ justifyContent: "center" }}>
              {flips.length ? (
                flips.map((s, i) => (
                  <View key={i} accessible accessibilityLabel={s} style={{ width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: "#15112E", backgroundColor: s === "Heads" ? PASTEL.butter : PASTEL.sand, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontFamily: FONT.display, fontSize: 14, color: "#15112E" }}>{s}</Text>
                  </View>
                ))
              ) : (
                <Coins size={56} color={c.inkMuted} />
              )}
            </Row>
            {flips.length === 1 ? (
              <Text accessibilityLiveRegion="polite" style={{ fontFamily: FONT.display, fontSize: 30, color: c.ink }}>
                {flips[0]}!
              </Text>
            ) : null}
            <Button icon={Coins} title={coins > 1 ? `Flip ${coins} coins` : "Flip a coin"} onPress={flip} />
            <Row>
              <T variant="small" style={{ fontFamily: "Menlo" }} accessibilityLiveRegion="polite">
                Tally: {tally.Heads} heads · {tally.Tails} tails
                {tally.Heads + tally.Tails > 0 ? ` (${num((tally.Heads / (tally.Heads + tally.Tails)) * 100, 1)}% heads)` : ""}
              </T>
              <Button small kind="ghost" icon={RotateCcw} title="Reset" accessibilityLabel="Reset tally" onPress={() => setTally({ Heads: 0, Tails: 0 })} />
            </Row>
          </Card>
        </>
      )}
      <Notice>{RANDOM_NOTE}</Notice>
    </View>
  );
}

/* ------------------------------------------------------------ Random picker */

const SAMPLES: Record<string, string> = {
  names: "Aarav\nMaya\nNoah\nPriya\nLiam\nSofia\nArjun\nEmma",
  yesno: "Yes\nNo",
  food: "Pizza\nBiryani\nSushi\nTacos\nPasta\nDosa\nBurgers\nRamen",
};

export function RandomPicker() {
  const c = useTheme();
  const reduced = useReducedMotion();
  const [text, setText] = useState(SAMPLES.names);
  const [howMany, setHowMany] = useState(1);
  const [removeWinner, setRemoveWinner] = useState(false);
  const [animate, setAnimate] = useState(true);
  const [rolling, setRolling] = useState<string | null>(null);
  const [drawn, setDrawn] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const items = useMemo(() => parseList(text), [text]);
  const duplicates = items.length - new Set(items).size;
  const count = Math.min(howMany, Math.max(1, items.length));

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const commit = (picked: string[]) => {
    setRolling(null);
    setDrawn(picked);
    setHistory((h) => [...picked, ...h].slice(0, 50));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (removeWinner) {
      const list = items.slice();
      for (const p of picked) list.splice(list.indexOf(p), 1);
      setText(list.join("\n"));
    }
  };

  const draw = () => {
    if (!items.length || rolling !== null) return;
    // Winners are chosen first; the shuffle animation only shows names going past.
    const picked = shuffle(items).slice(0, count);
    if (!animate || reduced || items.length < 2) return commit(picked);
    let step = 0;
    const steps = 18;
    const next = () => {
      step++;
      if (step >= steps) return commit(picked);
      setRolling(step === steps - 1 ? picked[0] : items[cryptoRng(items.length)]);
      timer.current = setTimeout(next, 40 + step * step * 1.2);
    };
    next();
  };

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="label">Entries · {items.length}</T>
          <Row gap={4}>
            <Button small kind="ghost" icon={Shuffle} title="Shuffle" disabled={items.length < 2} onPress={() => setText(shuffle(items).join("\n"))} />
            <Button small kind="ghost" title="A–Z" accessibilityLabel="Sort A to Z" disabled={items.length < 2} onPress={() => setText([...items].sort((a, b) => a.localeCompare(b)).join("\n"))} />
          </Row>
        </Row>
        <TextField multiline value={text} onChangeText={setText} placeholder={"One name per line\n(or a comma-separated list)"} accessibilityLabel="Entries, one per line" />
        <Row wrap gap={6}>
          {Object.entries({ names: "Names", yesno: "Yes / No", food: "Food" }).map(([k, label]) => (
            <Chip key={k} label={label} onPress={() => setText(SAMPLES[k])} />
          ))}
          {duplicates > 0 ? <Chip active label={`Remove ${duplicates} duplicate${duplicates > 1 ? "s" : ""}`} onPress={() => setText([...new Set(items)].join("\n"))} /> : null}
          <Button small kind="ghost" icon={Trash2} title="Clear" onPress={() => setText("")} />
        </Row>
      </Card>
      <Card>
        <LabeledStepper label="How many winners" value={count} onChange={setHowMany} min={1} max={Math.max(1, Math.min(50, items.length))} />
        <Toggle label="Remove winners from the list" checked={removeWinner} onChange={setRemoveWinner} />
        <Toggle label="Shuffle animation" hint={reduced ? "Off while Reduce Motion is on" : undefined} checked={animate && !reduced} onChange={setAnimate} />
      </Card>
      <Card tint={c.bgAlt} style={{ alignItems: "center" }}>
        <View style={{ minHeight: 64, justifyContent: "center" }}>
          {rolling !== null ? (
            <Text style={{ fontFamily: FONT.display, fontSize: 30, color: c.inkMuted }} numberOfLines={1} importantForAccessibility="no-hide-descendants">
              {rolling}
            </Text>
          ) : drawn.length === 1 ? (
            <Row>
              <Trophy size={26} color={c.ink} />
              <Text accessibilityLiveRegion="assertive" style={{ fontFamily: FONT.display, fontSize: 32, color: c.ink }} numberOfLines={2} adjustsFontSizeToFit>
                {drawn[0]}
              </Text>
            </Row>
          ) : drawn.length === 0 ? (
            <T variant="small">{items.length ? "Press Draw to pick." : "Add some entries first."}</T>
          ) : null}
        </View>
        <Button icon={Shuffle} title={rolling !== null ? "Drawing…" : `Draw ${count}`} disabled={!items.length || rolling !== null} onPress={draw} style={{ alignSelf: "stretch" }} />
        {drawn.length > 1 && rolling === null ? (
          <View style={{ alignSelf: "stretch", gap: 6 }} accessibilityLiveRegion="polite">
            {drawn.map((d, i) => (
              <View key={`${d}-${i}`} style={{ flexDirection: "row", alignItems: "center", gap: 10, padding: 10, borderRadius: 10, borderWidth: 2, borderColor: c.border, backgroundColor: i === 0 ? PASTEL.butter : c.surface }}>
                <T variant="small" color={i === 0 ? c.onPastel : undefined} style={{ fontFamily: "Menlo" }}>
                  {i + 1}
                </T>
                <T variant="heading" color={i === 0 ? c.onPastel : undefined}>
                  {d}
                </T>
              </View>
            ))}
            <CopyButton text={drawn.map((d, i) => `${i + 1}. ${d}`).join("\n")} label="Copy winners" />
          </View>
        ) : null}
      </Card>
      {history.length ? (
        <Card>
          <Row style={{ justifyContent: "space-between" }}>
            <T variant="label">History</T>
            <Button small kind="ghost" icon={RotateCcw} title="Clear" accessibilityLabel="Clear history" onPress={() => setHistory([])} />
          </Row>
          <T variant="small">{history.map((h, i) => `${history.length - i}. ${h}`).join("  ·  ")}</T>
        </Card>
      ) : null}
      <Notice>Winners are chosen with your phone&apos;s secure random generator before the animation starts, so every entry has exactly the same chance. The spinning wheel with themes is on the website.</Notice>
    </View>
  );
}

/* ---------------------------------------------------------- Team generator */

const TEAM_SAMPLE = "Aarav\nMaya\nNoah\nPriya\nLiam\nSofia\nArjun\nEmma\nKabir\nZara\nLeo\nAnaya";

export function RandomTeamGenerator() {
  const [text, setText] = useState(TEAM_SAMPLE);
  const [by, setBy] = useState<"teams" | "size">("teams");
  const [n, setN] = useState(3);
  const [captains, setCaptains] = useState("");
  const [names, setNames] = useState("");
  const [teams, setTeams] = useState<string[][] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const people = parseList(text);
  const caps = parseList(captains);
  const teamNames = parseList(names);
  const label = (i: number) => teamNames[i] || `Team ${i + 1}`;

  const make = () => {
    try {
      const unique = [...new Set(people)];
      setTeams(makeTeams(unique, by, n, undefined, caps.filter((x) => x)));
      setError(unique.length < people.length ? `Removed ${people.length - unique.length} duplicate name(s).` : null);
      tap();
    } catch (e) {
      setTeams(null);
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  const asText = (teams ?? []).map((t, i) => `${label(i)} (${t.length}): ${t.join(", ")}`).join("\n");
  const asCsv = ["Team,Name", ...(teams ?? []).flatMap((t, i) => t.map((p) => `"${label(i).replace(/"/g, '""')}","${p.replace(/"/g, '""')}"`))].join("\n");

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label={`People · ${people.length}`} hint="One per line, or comma-separated.">
          <TextField multiline value={text} onChangeText={setText} accessibilityLabel="People" />
        </Field>
        <Segmented
          label="Split by"
          value={by}
          onChange={setBy}
          options={[
            { value: "teams", label: "Number of teams" },
            { value: "size", label: "People per team" },
          ]}
        />
        <LabeledStepper label={by === "teams" ? "Teams" : "People per team"} value={n} onChange={setN} min={1} max={100} />
        <Field label="Captains (optional)" hint="One per team, placed first. They can be in the list above or not.">
          <TextField value={captains} onChangeText={setCaptains} placeholder="e.g. Maya, Leo" accessibilityLabel="Captains" />
        </Field>
        <Field label="Team names (optional)">
          <TextField value={names} onChangeText={setNames} placeholder="e.g. Red, Blue, Green" accessibilityLabel="Team names" />
        </Field>
        <Button icon={Shuffle} title={teams ? "Reshuffle" : "Make teams"} onPress={make} />
      </Card>
      {error ? <Notice tone={teams ? "info" : "warning"}>{error}</Notice> : null}
      {teams ? (
        <>
          <Row wrap>
            <CopyButton text={asText} />
            <ShareTextButton text={asCsv} fileName="teams.csv" mime="text/csv" label="Share CSV" />
          </Row>
          <View style={{ gap: 10 }} accessibilityLiveRegion="polite">
            {teams.map((t, i) => (
              <Card key={i} tint={TONES[i % TONES.length]}>
                <Row style={{ justifyContent: "space-between" }}>
                  <T variant="heading" color="#15112E">
                    {label(i)}
                  </T>
                  <T variant="small" color="#15112E">
                    {t.length}
                  </T>
                </Row>
                {t.map((p, j) => (
                  <T key={`${p}-${j}`} color="#15112E" variant={j === 0 && caps.includes(p) ? "bodyBold" : "body"}>
                    {p}
                    {j === 0 && caps.includes(p) ? " (captain)" : ""}
                  </T>
                ))}
              </Card>
            ))}
          </View>
        </>
      ) : null}
      <Notice>Teams are shuffled with a secure random generator and filled evenly, so sizes never differ by more than one.</Notice>
    </View>
  );
}

/* ------------------------------------------------------------- Lorem ipsum */

const MAX: Record<LoremOptions["unit"], number> = { paragraphs: 50, sentences: 100, words: 2000, list: 50 };

export function LoremIpsumGenerator() {
  const [o, setO] = useState<LoremOptions>({ unit: "paragraphs", count: 3, classicStart: true, html: false });
  const [seed, setSeed] = useState(0);
  const set = <K extends keyof LoremOptions>(k: K, v: LoremOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  // eslint-disable-next-line react-hooks/exhaustive-deps -- seed forces a new draw
  const text = useMemo(() => lorem(o, cryptoRng), [o, seed]);
  const stats = textStats(text.replace(/<[^>]+>/g, ""));
  const fileName = o.html ? "lorem-ipsum.html" : "lorem-ipsum.txt";

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Segmented
          label="Generate"
          value={o.unit}
          onChange={(u) => setO((p) => ({ ...p, unit: u, count: Math.min(p.count, MAX[u]) || 1 }))}
          options={[
            { value: "paragraphs", label: "Paragraphs" },
            { value: "sentences", label: "Sentences" },
            { value: "words", label: "Words" },
            { value: "list", label: "List items" },
          ]}
        />
        <LabeledStepper label={`How many ${o.unit === "list" ? "items" : o.unit}`} value={Math.min(o.count, MAX[o.unit])} onChange={(v) => set("count", v)} min={1} max={MAX[o.unit]} step={o.unit === "words" ? 10 : 1} />
        <Toggle label="Start with “Lorem ipsum dolor sit amet…”" checked={o.classicStart} onChange={(v) => set("classicStart", v)} />
        <Toggle label={o.unit === "list" ? "HTML (<ul><li>)" : "HTML (<p> tags)"} checked={o.html} onChange={(v) => set("html", v)} />
        <Button icon={RefreshCw} title="Regenerate" onPress={() => setSeed((s) => s + 1)} />
        <T variant="label">
          {num(stats.words, 0)} words · {num(stats.characters, 0)} characters · {num(stats.paragraphs, 0)} paragraphs
        </T>
      </Card>
      <Card>
        <Row wrap>
          <CopyButton text={text} />
          <ShareTextButton text={text} fileName={fileName} mime={o.html ? "text/html" : "text/plain"} />
        </Row>
        <T selectable style={o.html ? { fontFamily: "Menlo", fontSize: 13 } : undefined}>
          {text}
        </T>
      </Card>
    </View>
  );
}

/* -------------------------------------------------------- Random names */

const NAME_FORMATS: { value: NameFormat; label: string }[] = [
  { value: "full", label: "First Last" },
  { value: "first", label: "First name only" },
  { value: "last", label: "Last name only" },
  { value: "lastFirst", label: "Last, First" },
  { value: "initials", label: "F. Last" },
];

export function RandomNameGenerator() {
  const [region, setRegion] = useState(() => defaultRegion(getLocales()[0]?.regionCode));
  const [sex, setSex] = useState<Sex>("any");
  const [format, setFormat] = useState<NameFormat>("full");
  const [count, setCount] = useState(10);
  const [unique, setUnique] = useState(true);
  const [names, setNames] = useState<string[]>([]);
  const generate = () => {
    tap();
    setNames(generateNames(region, sex, format, count, unique, cryptoRng));
  };
  const text = names.join("\n");
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Region">
          <Select value={region} onChange={setRegion} title="Region" options={Object.entries(NAME_REGIONS).map(([value, r]) => ({ value, label: r.label }))} />
        </Field>
        <Segmented<Sex>
          label="Gender"
          value={sex}
          onChange={setSex}
          options={[
            { value: "any", label: "Any" },
            { value: "female", label: "Female" },
            { value: "male", label: "Male" },
          ]}
        />
        <Field label="Format">
          <Select value={format} onChange={setFormat} title="Format" options={NAME_FORMATS} />
        </Field>
        <LabeledStepper label="How many" value={count} onChange={setCount} min={1} max={200} step={5} />
        <Toggle label="No duplicate names" checked={unique} onChange={setUnique} />
        <Button icon={Shuffle} title="Generate names" onPress={generate} />
      </Card>
      {names.length ? (
        <Card>
          <Row style={{ justifyContent: "space-between" }}>
            <T variant="label">Names · {names.length}</T>
            <Row>
              <CopyButton text={text} />
              <ShareTextButton text={text} fileName="random-names.txt" />
            </Row>
          </Row>
          {names.length < count ? <T variant="small">{`Only ${names.length} different names fit these settings.`}</T> : null}
          <T selectable style={{ lineHeight: 24 }}>
            {text}
          </T>
        </Card>
      ) : null}
      <Notice>Names are picked at random from name lists built into the app, so they are made-up combinations, not real people. Use them for test data, characters, games and placeholders.</Notice>
    </View>
  );
}
