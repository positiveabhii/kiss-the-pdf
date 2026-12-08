import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { PartyPopper } from "lucide-react-native";
import { countWorkingDays, parseDateList, parseYMD, toUTCDate, WEEKENDS, ymdToString } from "@web/features/tools/everyday/date-core";
import { bestRelativeUnit, formatHMS, inUnit, splitSeconds, sumDurations, type RelUnit } from "@web/features/tools/everyday/time-core";
import { isoDate, num } from "@/kit/format";
import { CopyButton, DataTable, ResultHero, ShareTextButton, StatGrid } from "@/kit/results";
import { useTheme } from "@/theme/theme";
import { FONT, PASTEL } from "@/theme/tokens";
import { Button, Card, Chip, Field, Notice, NumberField, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { formatRelativeEn } from "@/tools/dev/intl-shims";
import { dateText, deviceZone, wallTime } from "./safe-tz";
import { clockPlusDuration, countdownPresets, localInput, parseLocalInput, shiftDate, stripNotes } from "./time-utils";
import { cancelAlerts, scheduleAlerts } from "@/lib/timer-alerts";
import { useAlarmSound, useAlertSwitch } from "./alerts-ui";
import { alarm, usePersisted, useNow } from "./time-ui";

/*
 * Mobile versions of the website's Relative Time Calculator, Countdown to
 * Date, Working Days Calculator and Time Calculator
 * (kissthepdf-web/src/features/tools/everyday/*.tsx).
 */

const LOCAL_HINT = "YYYY-MM-DD HH:MM, your phone's time";

/* ------------------------------------------------------------ Relative time */

const LANGS: [string, string][] = [
  ["en", "English"],
  ["hi", "Hindi"],
  ["es", "Spanish"],
  ["fr", "French"],
  ["de", "German"],
  ["pt", "Portuguese"],
  ["it", "Italian"],
  ["nl", "Dutch"],
  ["ru", "Russian"],
  ["ar", "Arabic"],
  ["bn", "Bengali"],
  ["ta", "Tamil"],
  ["te", "Telugu"],
  ["mr", "Marathi"],
  ["ur", "Urdu"],
  ["ja", "Japanese"],
  ["zh", "Chinese"],
  ["ko", "Korean"],
  ["tr", "Turkish"],
  ["id", "Indonesian"],
  ["pl", "Polish"],
  ["sv", "Swedish"],
];
const UNITS: RelUnit[] = ["year", "month", "week", "day", "hour", "minute", "second"];

/** True when the engine has a real Intl.RelativeTimeFormat (not the English-only stand-in from intl-shims). */
function nativeRelativeTime(): boolean {
  const R = (Intl as unknown as { RelativeTimeFormat?: { supportedLocalesOf?: unknown } }).RelativeTimeFormat;
  return !!R && typeof R.supportedLocalesOf === "function";
}

function relPhrase(locale: string, numeric: "auto" | "always", style: "long" | "short" | "narrow", value: number, unit: RelUnit): string {
  try {
    if (nativeRelativeTime()) return new Intl.RelativeTimeFormat(locale, { numeric, style }).format(value, unit);
  } catch {
    /* fall back */
  }
  return locale === "en" ? formatRelativeEn(value, unit, numeric === "auto") : "—";
}

export function RelativeTimeCalculator() {
  const now = useNow(1000);
  const [target, setTarget] = useState(() => localInput(Date.now() - 3 * 86_400_000));
  const [useNowRef, setUseNowRef] = useState(true);
  const [ref, setRef] = useState(() => localInput(Date.now()));
  const [numeric, setNumeric] = useState<"auto" | "always">("auto");
  const [style, setStyle] = useState<"long" | "short" | "narrow">("long");
  const [unitMode, setUnitMode] = useState<"best" | RelUnit>("best");
  const [amount, setAmount] = useState(90);
  const [amountUnit, setAmountUnit] = useState<RelUnit>("day");
  const [dir, setDir] = useState<"ago" | "ahead">("ago");
  const native = useMemo(() => nativeRelativeTime(), []);

  const t = parseLocalInput(target);
  const r = useNowRef ? now : parseLocalInput(ref);
  const valid = Number.isFinite(t) && Number.isFinite(r) && r > 0;
  const diff = valid ? t - r : 0;
  const chosen = unitMode === "best" ? bestRelativeUnit(diff) : { value: Math.round(inUnit(diff, unitMode)), unit: unitMode };
  const phrases = useMemo(() => (native ? LANGS.map(([code, name]) => [name, relPhrase(code, numeric, style, chosen.value, chosen.unit)]) : []), [native, numeric, style, chosen.value, chosen.unit]);
  const reverse = r > 0 && Number.isFinite(amount) ? shiftDate(r, amount, amountUnit, dir) : null;
  const reverseW = reverse ? wallTime(reverse.getTime(), deviceZone()) : null;

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Date and time" hint={LOCAL_HINT}>
          <TextField mono value={target} onChangeText={setTarget} keyboardType="numbers-and-punctuation" accessibilityLabel="Date and time" />
        </Field>
        <Toggle label="Compare with now (live)" checked={useNowRef} onChange={setUseNowRef} />
        {!useNowRef ? (
          <Field label="Compared with" hint={LOCAL_HINT}>
            <TextField mono value={ref} onChangeText={setRef} keyboardType="numbers-and-punctuation" accessibilityLabel="Compared with" />
          </Field>
        ) : null}
        <Field label="Unit">
          <Select title="Unit" value={unitMode} onChange={(v) => setUnitMode(v)} options={[{ value: "best" as const, label: "Best fit (like social apps)" }, ...UNITS.map((u) => ({ value: u, label: `Always in ${u}s` }))]} />
        </Field>
        <Segmented
          label="Wording"
          value={numeric}
          onChange={setNumeric}
          options={[
            { value: "auto", label: "Natural (yesterday)" },
            { value: "always", label: "Numeric (1 day ago)" },
          ]}
        />
        {native ? (
          <Segmented
            label="Length"
            value={style}
            onChange={setStyle}
            options={[
              { value: "long", label: "Long" },
              { value: "short", label: "Short" },
              { value: "narrow", label: "Narrow" },
            ]}
          />
        ) : null}
      </Card>

      {valid ? (
        <>
          <ResultHero label="Relative time" value={relPhrase("en", numeric, style, chosen.value, chosen.unit)} sub={`Exactly: ${UNITS.slice(3).map((u) => `${num(inUnit(diff, u), 2)} ${u}s`).join(" · ")}`} />
          {native ? (
            <Card>
              <T variant="label">In other languages</T>
              {phrases.map(([name, text]) => (
                <Row key={name}>
                  <T variant="label" style={{ width: 96 }}>
                    {name}
                  </T>
                  <T selectable style={{ flex: 1 }}>
                    {text}
                  </T>
                  <CopyButton text={text === "—" ? "" : text} label="Copy" />
                </Row>
              ))}
            </Card>
          ) : (
            <Notice>{"This phone's JavaScript engine doesn't include translated relative-time phrases, so only English is shown. The website shows 20+ languages."}</Notice>
          )}
        </>
      ) : (
        <Notice tone="warning">Type dates like 2026-12-08 14:30.</Notice>
      )}

      <Card>
        <T variant="label">Reverse: what date is…</T>
        <Row gap={8}>
          <View style={{ width: 96 }}>
            <NumberField integer value={amount} onChange={setAmount} />
          </View>
          <View style={{ flex: 1 }}>
            <Select title="Unit" value={amountUnit} onChange={(v) => setAmountUnit(v)} options={UNITS.map((u) => ({ value: u, label: `${u}s` }))} />
          </View>
        </Row>
        <Segmented
          value={dir}
          onChange={setDir}
          options={[
            { value: "ago", label: "ago" },
            { value: "ahead", label: useNowRef ? "from now" : "after" },
          ]}
        />
        {reverse && reverseW ? (
          <>
            <T variant="heading">
              {dateText(reverseW, true)}, {String(reverseW.hour).padStart(2, "0")}:{String(reverseW.minute).padStart(2, "0")}
            </T>
            <CopyButton text={reverse.toISOString()} label="Copy as ISO 8601" />
          </>
        ) : null}
      </Card>
    </View>
  );
}

/* ---------------------------------------------------------- Countdown to date */

type Saved = { title: string; at: string };
const isSaved = (v: unknown): v is Saved => !!v && typeof (v as Saved).title === "string" && typeof (v as Saved).at === "string";

export function CountdownToDate() {
  const c = useTheme();
  const [presets] = useState(() => countdownPresets(Date.now()));
  const first = presets[0]; // New Year is always in the future, so there is always one.
  const [saved, setSaved] = usePersisted<Saved>("kp-countdown-to-date", { title: first.title, at: localInput(first.at) }, isSaved);
  const now = useNow(1000);
  const target = parseLocalInput(saved.at);
  const valid = Number.isFinite(target);
  const left = valid && now ? Math.round((target - now) / 1000) : 0;
  const done = valid && now > 0 && left <= 0;
  const s = splitSeconds(Math.max(0, left));
  const units = [
    { k: "Days", v: num(s.days, 0) },
    { k: "Hours", v: String(s.hours).padStart(2, "0") },
    { k: "Minutes", v: String(s.minutes).padStart(2, "0") },
    { k: "Seconds", v: String(s.seconds).padStart(2, "0") },
  ];
  const sound = useAlarmSound();
  const alerts = useAlertSwitch("countdown-to-date", "Notify me when it's here, even if the app is closed");

  // The notification follows the target: rescheduled when the date or title changes, cancelled when switched off.
  // It is kept when you leave this screen, because the countdown is remembered.
  useEffect(() => {
    if (!alerts.on || !valid || target <= Date.now()) {
      if (!alerts.on) void cancelAlerts("countdown-to-date");
      return;
    }
    const id = setTimeout(() => {
      void scheduleAlerts("countdown-to-date", "date", [{ at: target, title: `${saved.title || "Your countdown"} is here!`, body: "The countdown you set in KissThePDF has reached zero." }]);
    }, 600);
    return () => clearTimeout(id);
  }, [alerts.on, valid, target, saved.title]);

  // Ring once if it reaches zero while this screen is open.
  const wasDone = useRef<boolean | null>(null);
  useEffect(() => {
    if (!now || !valid) return;
    if (wasDone.current === false && done && now - target < 5000) {
      alarm(`${saved.title || "It"} is here!`, false);
      sound.play(0.6, 2);
    }
    wasDone.current = done;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, now]);

  const summary = valid ? (done ? `${saved.title || "It"} is here!` : `${saved.title || "Countdown"}: ${s.days} days, ${s.hours} hours, ${s.minutes} minutes to go (${saved.at})`) : "";
  const targetW = valid ? wallTime(target, deviceZone()) : null;

  return (
    <View style={{ gap: 16 }}>
      <Card tint={PASTEL.lilac} style={{ alignItems: "center", paddingVertical: 24 }}>
        <Text numberOfLines={2} style={{ fontFamily: FONT.display, fontSize: 24, color: c.onPastel, textAlign: "center" }}>
          {saved.title || "Countdown"}
        </Text>
        {!valid ? (
          <T color={c.onPastel}>Type a date and time below.</T>
        ) : done ? (
          <View accessible accessibilityLabel="It's here!" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <PartyPopper size={32} color={c.onPastel} />
            <Text style={{ fontFamily: FONT.display, fontSize: 32, color: c.onPastel }}>{"It's here!"}</Text>
          </View>
        ) : (
          <View accessible accessibilityRole="timer" accessibilityLabel={`${s.days} days, ${s.hours} hours, ${s.minutes} minutes, ${s.seconds} seconds to go`} style={{ flexDirection: "row", gap: 8, alignSelf: "stretch" }}>
            {units.map((u) => (
              <View key={u.k} style={{ flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 10, borderWidth: 2, borderColor: c.onPastel, backgroundColor: "#FFFFFF" }}>
                <Text adjustsFontSizeToFit numberOfLines={1} style={{ fontFamily: "Menlo", fontWeight: "700", fontSize: 28, color: c.onPastel, fontVariant: ["tabular-nums"] }}>
                  {u.v}
                </Text>
                <Text style={{ fontFamily: FONT.bodyExtra, fontSize: 9, letterSpacing: 1, color: c.onPastel }}>{u.k.toUpperCase()}</Text>
              </View>
            ))}
          </View>
        )}
        {targetW ? <T variant="small" color={c.onPastel}>{`${dateText(targetW, true)} · ${String(targetW.hour).padStart(2, "0")}:${String(targetW.minute).padStart(2, "0")}`}</T> : null}
      </Card>
      <Card>
        <Field label="What are you counting down to?">
          <TextField value={saved.title} maxLength={80} onChangeText={(title) => setSaved((p) => ({ ...p, title }))} placeholder="My birthday" />
        </Field>
        <Field label="Date and time" hint={LOCAL_HINT}>
          <TextField mono value={saved.at} onChangeText={(at) => setSaved((p) => ({ ...p, at }))} keyboardType="numbers-and-punctuation" accessibilityLabel="Target date and time" />
        </Field>
        {valid ? null : <Notice tone="warning">Type a date like 2027-01-01 or 2027-01-01 09:30.</Notice>}
        <Row wrap gap={6}>
          {presets.map((p) => (
            <Chip key={p.label} label={p.label} active={saved.at === localInput(p.at)} onPress={() => setSaved({ title: p.title, at: localInput(p.at) })} />
          ))}
        </Row>
        <CopyButton text={summary} label="Copy countdown" />
        <T variant="small">The countdown is remembered on this phone. It counts in your phone&apos;s time zone.</T>
      </Card>
      <Card>{alerts.view}</Card>
    </View>
  );
}

/* --------------------------------------------------------- Working days */

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SAMPLE_HOLIDAYS = `# One date per line; anything after the date is a label
2026-01-26 Republic Day
2026-08-15 Independence Day
2026-10-02 Gandhi Jayanti
2026-12-25 Christmas`;

const ymdLabel = (s: string) => {
  const y = parseYMD(s);
  if (!y) return s;
  const d = toUTCDate(y);
  return `${DAY_NAMES[d.getUTCDay()]}, ${y.d} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][y.m - 1]} ${y.y}`;
};

export function WorkingDaysCalculator() {
  const c = useTheme();
  const [start, setStart] = useState(() => isoDate());
  const [end, setEnd] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return isoDate(d);
  });
  const [preset, setPreset] = useState("sat-sun");
  const [weekend, setWeekend] = useState<number[]>(WEEKENDS["sat-sun"].days);
  const [holidayText, setHolidayText] = useState("");
  const [order, setOrder] = useState<"dmy" | "mdy">("dmy");

  const toggleDay = (d: number) => {
    setPreset("custom");
    setWeekend((w) => (w.includes(d) ? w.filter((x) => x !== d) : [...w, d]));
  };
  const holidays = useMemo(() => parseDateList(holidayText, order === "dmy"), [holidayText, order]);
  const result = useMemo(() => {
    const a = parseYMD(start.trim());
    const b = parseYMD(end.trim());
    if (!a || !b) return { error: "Type a start and an end date like 2026-12-31." };
    if (weekend.length === 7) return { error: "Every day is marked as a weekend. Untick at least one day." };
    try {
      return { r: countWorkingDays(a, b, { weekend: new Set(weekend), holidays: new Set(holidays.dates.map((h) => ymdToString(h.date))), alternateSaturdays: preset === "2nd-4th-sat" }, 2000) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [start, end, weekend, holidays, preset]);
  const labelFor = new Map(holidays.dates.map((h) => [ymdToString(h.date), h.label]));
  const [lo, hi] = start.trim() <= end.trim() ? [start.trim(), end.trim()] : [end.trim(), start.trim()];

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Row gap={10}>
          <View style={{ flex: 1 }}>
            <Field label="Start date" hint="YYYY-MM-DD">
              <TextField mono value={start} onChangeText={setStart} keyboardType="numbers-and-punctuation" accessibilityLabel="Start date" />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="End date" hint="YYYY-MM-DD">
              <TextField mono value={end} onChangeText={setEnd} keyboardType="numbers-and-punctuation" accessibilityLabel="End date" />
            </Field>
          </View>
        </Row>
        <T variant="label">Weekend</T>
        <Row wrap gap={6}>
          {Object.entries(WEEKENDS).map(([k, w]) => (
            <Chip
              key={k}
              label={w.label}
              active={preset === k}
              onPress={() => {
                setPreset(k);
                setWeekend(WEEKENDS[k].days);
              }}
            />
          ))}
        </Row>
        <Row wrap gap={4}>
          {DAY_NAMES.map((n, i) => {
            const on = weekend.includes(i);
            return (
              <Pressable
                key={n}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${n} is a weekend day`}
                onPress={() => toggleDay(i)}
                style={{ width: 44, paddingVertical: 6, alignItems: "center", borderRadius: 8, borderWidth: 2, borderColor: c.border, backgroundColor: on ? PASTEL.coral : c.surface }}
              >
                <Text style={{ fontFamily: FONT.bodyBold, fontSize: 12, color: on ? c.onPastel : c.inkSoft }}>{n}</Text>
              </Pressable>
            );
          })}
        </Row>
        <T variant="small">Highlighted days are non-working. “Sun + 2nd/4th Sat” follows Indian bank holidays.</T>
      </Card>

      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="label">Holidays (optional)</T>
          <Button small kind="ghost" title="Example" onPress={() => setHolidayText(SAMPLE_HOLIDAYS)} />
        </Row>
        <TextField
          multiline
          mono
          value={holidayText}
          onChangeText={setHolidayText}
          accessibilityLabel="Holiday dates, one per line"
          placeholder={"Paste dates, one per line:\n2026-12-25 Christmas\n1 Jan 2027\n26/01/2027"}
        />
        <T variant="small">
          {holidays.dates.length} holiday{holidays.dates.length === 1 ? "" : "s"} read. ISO (2026-12-25) and month names (25 Dec 2026) always work.
        </T>
        <Segmented
          label="Numeric dates are"
          value={order}
          onChange={setOrder}
          options={[
            { value: "dmy", label: "DD/MM/YYYY" },
            { value: "mdy", label: "MM/DD/YYYY" },
          ]}
        />
        {holidays.invalid.length > 0 ? (
          <Notice tone="warning">{`Couldn't read: ${holidays.invalid.slice(0, 5).join("; ")}${holidays.invalid.length > 5 ? "…" : ""}`}</Notice>
        ) : null}
      </Card>

      {"error" in result ? (
        <Notice tone="warning">{result.error}</Notice>
      ) : result.r ? (
        <>
          <ResultHero label="Working days" value={num(result.r.workingDays, 0)} sub={`${ymdLabel(lo)} → ${ymdLabel(hi)}, both dates included`} />
          <StatGrid
            items={[
              { label: "Calendar days", value: num(result.r.totalDays, 0) },
              { label: "Weekend days", value: num(result.r.weekendDays, 0) },
              { label: "Holidays on working days", value: num(result.r.holidaysOnWorkdays.length, 0) },
              { label: "Working weeks", value: num(result.r.workingDays / Math.max(1, 7 - weekend.length), 1) },
            ]}
          />
          {result.r.list.length > 0 ? (
            <DataTable
              caption={`Working days${result.r.list.length < result.r.workingDays ? ` (first ${result.r.list.length})` : ""}`}
              columns={["#", "Date", "Day"]}
              rows={result.r.list.map((d, i) => [i + 1, ymdToString(d), DAY_NAMES[toUTCDate(d).getUTCDay()]])}
              csvName="working-days.csv"
            />
          ) : null}
          {result.r.holidaysOnWorkdays.length > 0 ? (
            <Notice>
              {`Holidays skipped: ${result.r.holidaysOnWorkdays.map((h) => `${ymdLabel(h)}${labelFor.get(h) ? ` (${labelFor.get(h)})` : ""}`).join(", ")}. Holidays that fall on a weekend are not counted twice.`}
            </Notice>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------ Time calculator */

const TC_SAMPLE = `1:45:00
2h 15m
0:50
-0:20 (break)
3.5h`;

export function TimeCalculator() {
  const [mode, setMode] = useState<"list" | "clock">("list");
  const [text, setText] = useState(TC_SAMPLE);
  const [bare, setBare] = useState<"m" | "h">("m");
  const [clock, setClock] = useState("09:00:00");
  const [op, setOp] = useState<"add" | "sub">("add");
  const [dur, setDur] = useState("7:45");

  const list = useMemo(() => sumDurations(stripNotes(text), bare), [text, bare]);
  const clockResult = useMemo(() => clockPlusDuration(clock, dur, op, bare), [clock, dur, op, bare]);
  const totalText = `${formatHMS(list.total)} (${num(list.total / 3600, 4)} h)`;

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Segmented
          label="Calculate"
          value={mode}
          onChange={setMode}
          options={[
            { value: "list", label: "Add durations" },
            { value: "clock", label: "Time ± duration" },
          ]}
        />
        {mode === "list" ? (
          <Field label="Durations, one per line (start a line with - to subtract)" hint="Formats: 1:30:15, 1:30, 1h 30m, 2d 4h, 1.5h, 45 (bare numbers use the unit below). Notes in (brackets) are ignored.">
            <TextField multiline mono value={text} onChangeText={setText} accessibilityLabel="Durations, one per line" style={{ minHeight: 180 }} />
          </Field>
        ) : (
          <>
            <Field label="Start time" hint="HH:MM or HH:MM:SS, 24-hour">
              <TextField mono value={clock} onChangeText={setClock} keyboardType="numbers-and-punctuation" accessibilityLabel="Start time" />
            </Field>
            <Segmented
              label="Operation"
              value={op}
              onChange={setOp}
              options={[
                { value: "add", label: "+ Add" },
                { value: "sub", label: "− Subtract" },
              ]}
            />
            <Field label="Duration" hint="e.g. 7:45, 8h 30m, 90 (minutes)">
              <TextField mono value={dur} onChangeText={setDur} accessibilityLabel="Duration" />
            </Field>
          </>
        )}
        <Segmented
          label="Bare numbers mean"
          value={bare}
          onChange={setBare}
          options={[
            { value: "m", label: "Minutes" },
            { value: "h", label: "Hours" },
          ]}
        />
      </Card>
      {mode === "list" ? (
        <>
          <ResultHero label={`Total of ${list.count} entr${list.count === 1 ? "y" : "ies"}`} value={formatHMS(list.total)} sub={`${formatHMS(list.total, { days: true })} · h:mm:ss`} />
          <StatGrid
            items={[
              { label: "Decimal hours", value: num(list.total / 3600, 4) },
              { label: "Total minutes", value: num(list.total / 60, 2) },
              { label: "Total seconds", value: num(list.total, 0) },
              { label: "Average", value: list.count ? formatHMS(list.total / list.count) : "—" },
            ]}
          />
          <Row wrap>
            <CopyButton text={totalText} label="Copy total" />
            <ShareTextButton text={`${text}\n\nTotal: ${totalText}`} fileName="time-total.txt" />
          </Row>
          {list.invalid.length > 0 ? <Notice tone="warning">{`Skipped lines that aren't durations: ${list.invalid.slice(0, 6).join("; ")}`}</Notice> : null}
          <Notice>Decimal hours are what most payroll and invoicing tools expect: 7:45 is 7.75 hours.</Notice>
        </>
      ) : "error" in clockResult ? (
        <Notice tone="warning">{clockResult.error}</Notice>
      ) : (
        <>
          <ResultHero
            label="Resulting time"
            value={clockResult.label}
            sub={`${clockResult.twelve}${clockResult.dayShift ? ` · ${clockResult.dayShift > 0 ? `+${clockResult.dayShift}` : clockResult.dayShift} day${Math.abs(clockResult.dayShift) === 1 ? "" : "s"}` : " · same day"}`}
          />
          <StatGrid
            items={[
              { label: "Duration", value: formatHMS(clockResult.d) },
              { label: "Duration in hours", value: num(clockResult.d / 3600, 4) },
            ]}
          />
        </>
      )}
    </View>
  );
}
