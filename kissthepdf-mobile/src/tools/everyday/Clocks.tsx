import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Svg, { Circle, Line } from "react-native-svg";
import { ArrowUp, Clock, Moon, Sun, X } from "lucide-react-native";
import { parseYMD, ymdToString } from "@web/features/tools/everyday/date-core";
import { formatTokens, iso8601, rfc2822, strftime } from "@web/features/tools/everyday/time-core";
import { zoneCity, zoneLabel } from "@web/features/tools/everyday/tz-core";
import { CopyButton } from "@/kit/results";
import { useTheme } from "@/theme/theme";
import { FONT, PASTEL } from "@/theme/tokens";
import { Button, Card, Chip, Field, IconButton, Notice, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";
import { clockText, dateText, deviceZone, hmOf, nextTransition, wallTime, ymdOf, zonedParts, zonedToEpoch, zoneOffset, zoneTag, MONTHS } from "./safe-tz";
import { parseInstant } from "./time-utils";
import { isZoneList, usePersisted, useNow, ZonePicker } from "./time-ui";

/*
 * Mobile versions of the website's World Clock, Time Zone Converter and Date
 * Formatter (kissthepdf-web/src/features/tools/everyday/*.tsx). Time-zone maths
 * goes through ./safe-tz (Hermes-safe); zones come from the static list in ./zones.
 */

type City = { zone: string; label: string };

const diffText = (mins: number) => {
  if (mins === 0) return "Same time as you";
  const h = Math.abs(mins) / 60;
  return `${mins > 0 ? "+" : "−"}${Number.isInteger(h) ? h : h.toFixed(2).replace(/0$/, "")} h from you`;
};

/* -------------------------------------------------------------- World clock */

const WC_DEFAULT: City[] = [
  { zone: "America/Los_Angeles", label: "Los Angeles" },
  { zone: "America/New_York", label: "New York" },
  { zone: "Europe/London", label: "London" },
  { zone: "Europe/Berlin", label: "Berlin" },
  { zone: "Asia/Dubai", label: "Dubai" },
  { zone: "Asia/Kolkata", label: "New Delhi" },
  { zone: "Asia/Singapore", label: "Singapore" },
  { zone: "Asia/Tokyo", label: "Tokyo" },
  { zone: "Australia/Sydney", label: "Sydney" },
];

function Face({ h, m, s, night }: { h: number; m: number; s: number; night: boolean }) {
  const c = useTheme();
  const ink = night ? "#FFFFFF" : "#15112E";
  const hand = (deg: number, len: number, w: number, color: string) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return <Line x1={50} y1={50} x2={50 + len * Math.cos(a)} y2={50 + len * Math.sin(a)} stroke={color} strokeWidth={w} strokeLinecap="round" />;
  };
  return (
    <Svg width={56} height={56} viewBox="0 0 100 100" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Circle cx={50} cy={50} r={46} fill={night ? "#2A2160" : "#FFFFFF"} stroke={c.border} strokeWidth={4} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <Line key={i} x1={50 + 36 * Math.sin(a)} y1={50 - 36 * Math.cos(a)} x2={50 + 41 * Math.sin(a)} y2={50 - 41 * Math.cos(a)} stroke={ink} strokeWidth={i % 3 ? 2 : 4} />;
      })}
      {hand(((h % 12) + m / 60) * 30, 22, 6, ink)}
      {hand((m + s / 60) * 6, 32, 4, ink)}
      {hand(s * 6, 36, 2, PASTEL.coral)}
      <Circle cx={50} cy={50} r={4} fill={PASTEL.coral} />
    </Svg>
  );
}

export function WorldClock() {
  const c = useTheme();
  const [cities, setCities] = usePersisted<City[]>("kp-world-clock", WC_DEFAULT, isZoneList);
  const [h12, setH12] = useState(false);
  const [seconds, setSeconds] = useState(true);
  const now = useNow(1000);
  const home = useMemo(() => deviceZone(), []);
  if (!now) return null;
  const homeOff = zoneOffset(now, home);
  const all: (City & { home?: boolean })[] = [{ zone: home, label: `${zoneLabel(home)} (you)`, home: true }, ...cities.filter((x) => x.zone !== home || x.label !== zoneLabel(home))];
  const summary = all
    .map((x) => {
      const w = wallTime(now, x.zone);
      return `${x.label}: ${clockText(w, h12, seconds)}, ${dateText(w)} (${zoneTag(now, x.zone)})`;
    })
    .join("\n");

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Add a city">
          <ZonePicker onPick={(zone, label) => setCities((l) => (l.some((x) => x.zone === zone && x.label === label) ? l : [...l, { zone, label }]))} />
        </Field>
        <Row wrap gap={16}>
          <Toggle label="12-hour" checked={h12} onChange={setH12} />
          <Toggle label="Seconds" checked={seconds} onChange={setSeconds} />
        </Row>
        <Row wrap>
          <CopyButton text={summary} label="Copy times" />
          <Button small kind="ghost" title="Reset list" onPress={() => setCities(WC_DEFAULT)} />
        </Row>
      </Card>
      {all.map((x, i) => {
        const w = wallTime(now, x.zone);
        const diff = zoneOffset(now, x.zone) - homeOff;
        const night = w.hour < 6 || w.hour >= 18;
        const time = clockText(w, h12, seconds);
        return (
          <Card key={`${x.zone}-${x.label}-${i}`} tint={x.home ? PASTEL.butter : undefined} style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 12 }}>
            <Face h={w.hour} m={w.minute} s={w.second} night={night} />
            <View style={{ flex: 1 }} accessible accessibilityLabel={`${x.label}: ${time}, ${dateText(w)}, ${night ? "night" : "day"}. ${x.home ? "" : diffText(diff)}`}>
              <Row gap={6}>
                {night ? <Moon size={13} color={x.home ? c.onPastel : c.inkSoft} /> : <Sun size={13} color={x.home ? c.onPastel : c.inkSoft} />}
                <Text numberOfLines={1} style={{ fontFamily: FONT.bodyBold, fontSize: 15, color: x.home ? c.onPastel : c.ink, flex: 1 }}>
                  {x.label}
                </Text>
              </Row>
              <Text style={{ fontFamily: FONT.display, fontSize: 26, color: x.home ? c.onPastel : c.ink, fontVariant: ["tabular-nums"] }}>{time}</Text>
              <T variant="small" color={x.home ? c.onPastel : undefined} numberOfLines={1}>
                {dateText(w)} · {zoneTag(now, x.zone)}
                {w.ok ? "" : " · zone unknown on this phone, showing UTC"}
              </T>
              {!x.home ? (
                <T variant="small" color={c.inkMuted}>
                  {diffText(diff)}
                </T>
              ) : null}
            </View>
            {!x.home ? <IconButton icon={X} label={`Remove ${x.label}`} size={18} color={c.inkMuted} onPress={() => setCities((l) => l.filter((y) => !(y.zone === x.zone && y.label === x.label)))} /> : null}
          </Card>
        );
      })}
    </View>
  );
}

/* ------------------------------------------------------- Time zone converter */

const TZ_DEFAULTS = ["UTC", "America/New_York", "Europe/London", "Asia/Kolkata", "Asia/Tokyo"];

function hourTone(h: number): string {
  if (h >= 9 && h < 17) return PASTEL.mint;
  if ((h >= 7 && h < 9) || (h >= 17 && h < 22)) return PASTEL.butter;
  return PASTEL.stone;
}

export function TimeZoneConverter() {
  const c = useTheme();
  const home = useMemo(() => deviceZone(), []);
  const [source, setSource] = useState<City>(() => ({ zone: home, label: zoneLabel(home) }));
  const [date, setDate] = useState(() => ymdOf(wallTime(Date.now(), home)));
  const [time, setTime] = useState(() => hmOf(wallTime(Date.now(), home)));
  const [rows, setRows] = usePersisted<City[]>(
    "kp-tz-converter-zones",
    TZ_DEFAULTS.filter((z) => z !== home).map((z) => ({ zone: z, label: zoneLabel(z) })),
    isZoneList
  );
  const [h12, setH12] = useState(false);

  const ymd = parseYMD(date.trim());
  const tm = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  const hh = tm ? Number(tm[1]) : NaN;
  const mm = tm ? Number(tm[2]) : NaN;
  const timeOk = tm !== null && hh < 24 && mm < 60;
  const resolved = useMemo(() => (ymd && timeOk ? zonedToEpoch(ymd.y, ymd.m, ymd.d, hh, mm, source.zone) : null), [ymd, timeOk, hh, mm, source.zone]);
  const epoch = resolved?.epochMs ?? null;

  const setFrom = (ms: number, zone: string) => {
    const w = wallTime(ms, zone);
    setDate(ymdOf(w));
    setTime(hmOf(w));
  };
  const makeSource = (r: City) => {
    if (epoch === null) return;
    setRows((list) => [source, ...list.filter((x) => x.zone !== r.zone || x.label !== r.label)]);
    setSource(r);
    setFrom(epoch, r.zone);
  };
  const sourceOffset = epoch !== null ? zoneOffset(epoch, source.zone) : 0;
  const all = [source, ...rows];
  const summary =
    epoch === null
      ? ""
      : all
          .map((r) => {
            const w = wallTime(epoch, r.zone);
            return `${r.label}: ${dateText(w)}, ${clockText(w, h12)} (${zoneTag(epoch, r.zone)})`;
          })
          .join("\n");

  const slots = useMemo(() => {
    if (!ymd) return [];
    const base = zonedToEpoch(ymd.y, ymd.m, ymd.d, 0, 0, source.zone).epochMs;
    return Array.from({ length: 24 }, (_, i) => base + i * 3_600_000);
  }, [ymd, source.zone]);
  const selectedSlot = epoch === null ? -1 : slots.findIndex((s) => epoch >= s && epoch < s + 3_600_000);

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <T variant="label">Convert from</T>
        <View style={{ padding: 10, borderRadius: 10, borderWidth: 2, borderColor: c.border, backgroundColor: PASTEL.butter }}>
          <Text style={{ fontFamily: FONT.display, fontSize: 18, color: c.onPastel }}>{source.label}</Text>
          <T variant="small" color={c.onPastel}>
            {source.zone}
            {epoch !== null ? ` · ${zoneTag(epoch, source.zone)}` : ""}
          </T>
        </View>
        <Row gap={10}>
          <View style={{ flex: 1.3 }}>
            <Field label="Date" hint="YYYY-MM-DD">
              <TextField mono value={date} onChangeText={setDate} keyboardType="numbers-and-punctuation" accessibilityLabel="Date, year month day" placeholder="2026-12-31" />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Time" hint="HH:MM, 24-hour">
              <TextField mono value={time} onChangeText={setTime} keyboardType="numbers-and-punctuation" accessibilityLabel="Time, 24-hour" placeholder="14:30" />
            </Field>
          </View>
        </Row>
        <Row wrap>
          <Button small kind="secondary" icon={Clock} title="Now" onPress={() => setFrom(Date.now(), source.zone)} />
          <Button small kind="secondary" title={h12 ? "12-hour clock" : "24-hour clock"} onPress={() => setH12((v) => !v)} />
        </Row>
        <Field label="Change source zone">
          <ZonePicker title="Convert from" onPick={(zone, label) => setSource({ zone, label })} />
        </Field>
        {!ymd || !timeOk ? <Notice tone="warning">Type a date like 2026-12-31 and a time like 14:30.</Notice> : null}
        {resolved?.gap ? <Notice tone="warning">{`That time doesn't exist in ${source.label}: clocks jump forward for daylight saving. Showing the moment just after the change.`}</Notice> : null}
        {resolved?.ambiguous ? <Notice tone="warning">{`That time happens twice in ${source.label} because clocks go back. Showing the first occurrence.`}</Notice> : null}
      </Card>

      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="label">Converted · {rows.length} zones</T>
          <CopyButton text={summary} label="Copy all" />
        </Row>
        {epoch !== null
          ? rows.map((r) => {
              const wt = wallTime(epoch, r.zone);
              const ws = wallTime(epoch, source.zone);
              const diff = (zoneOffset(epoch, r.zone) - sourceOffset) / 60;
              const tr = nextTransition(epoch, r.zone);
              const dayShift = Math.round((Date.UTC(wt.year, wt.month - 1, wt.day) - Date.UTC(ws.year, ws.month - 1, ws.day)) / 86_400_000);
              const trW = tr ? wallTime(tr.at, r.zone) : null;
              return (
                <View key={`${r.zone}-${r.label}`} style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8, borderTopWidth: 1, borderColor: c.borderSubtle }}>
                  <View style={{ flex: 1 }}>
                    <T variant="bodyBold" numberOfLines={1}>
                      {r.label}
                    </T>
                    <T variant="small" numberOfLines={2}>
                      {zoneTag(epoch, r.zone)}
                      {tr && trW ? ` · clocks ${tr.to > tr.from ? "forward" : "back"} ${trW.day} ${MONTHS[trW.month - 1]}` : ""}
                    </T>
                  </View>
                  <View style={{ alignItems: "flex-end" }} accessible accessibilityLabel={`${clockText(wt, h12)}, ${dateText(wt)}${dayShift ? `, ${dayShift > 0 ? "next" : "previous"} day` : ""}`}>
                    <Text style={{ fontFamily: FONT.display, fontSize: 20, color: c.ink }}>
                      {clockText(wt, h12)}
                      {dayShift !== 0 ? <Text style={{ fontSize: 12, color: c.danger }}>{` ${dayShift > 0 ? `+${dayShift}` : dayShift}d`}</Text> : null}
                    </Text>
                    <T variant="small">
                      {dateText(wt)} · {diff === 0 ? "same" : `${diff > 0 ? "+" : "−"}${Math.abs(diff)}h`}
                    </T>
                  </View>
                  <View>
                    <IconButton icon={ArrowUp} size={16} label={`Convert from ${r.label}`} onPress={() => makeSource(r)} />
                    <IconButton icon={X} size={16} label={`Remove ${r.label}`} onPress={() => setRows((l) => l.filter((x) => x !== r))} />
                  </View>
                </View>
              );
            })
          : null}
        <ZonePicker title="Add a zone" onPick={(zone, label) => setRows((l) => (l.some((x) => x.zone === zone && x.label === label) ? l : [...l, { zone, label }]))} />
      </Card>

      {slots.length > 0 ? (
        <Card>
          <T variant="label">Meeting planner · {ymd ? ymdToString(ymd) : ""}</T>
          <ScrollView horizontal showsHorizontalScrollIndicator>
            <View style={{ gap: 3 }}>
              {all.map((r, ri) => (
                <View key={`${r.zone}-${r.label}-${ri}`} style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
                  <Text numberOfLines={1} style={{ width: 92, fontFamily: FONT.bodyBold, fontSize: 12, color: c.ink }}>
                    {r.label}
                  </Text>
                  {slots.map((s, i) => {
                    const w = wallTime(s, r.zone);
                    const label = w.minute ? `${w.hour}:${String(w.minute).padStart(2, "0")}` : String(w.hour);
                    const newDay = w.hour === 0;
                    return (
                      <Pressable
                        key={s}
                        accessibilityRole="button"
                        accessibilityLabel={`${r.label} ${clockText(w, h12)}, ${dateText(w)}. Convert this hour.`}
                        onPress={() => setFrom(s, source.zone)}
                        style={{ width: newDay ? 44 : 30, height: 30, alignItems: "center", justifyContent: "center", borderRadius: 4, borderWidth: i === selectedSlot ? 2 : 1, borderColor: i === selectedSlot ? c.accent : "#15112E33", backgroundColor: hourTone(w.hour) }}
                      >
                        <Text style={{ fontSize: 10.5, fontFamily: newDay ? FONT.bodyExtra : FONT.body, color: c.onPastel }}>{newDay ? `${w.day} ${MONTHS[w.month - 1]}` : label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
          </ScrollView>
          <T variant="small">Green: 9:00–17:00 working hours · yellow: early or evening · grey: night. Tap any hour to convert it.</T>
        </Card>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------ Date formatter */

const LOCALES: [string, string][] = [
  ["en-US", "English (US)"],
  ["en-GB", "English (UK)"],
  ["en-IN", "English (India)"],
  ["hi-IN", "Hindi"],
  ["de-DE", "German"],
  ["fr-FR", "French"],
  ["es-ES", "Spanish"],
  ["pt-BR", "Portuguese (Brazil)"],
  ["it-IT", "Italian"],
  ["nl-NL", "Dutch"],
  ["ja-JP", "Japanese"],
  ["zh-CN", "Chinese (Simplified)"],
  ["ko-KR", "Korean"],
  ["ar-EG", "Arabic"],
  ["ru-RU", "Russian"],
  ["tr-TR", "Turkish"],
];
const STRF_PRESETS = ["%Y-%m-%d %H:%M:%S", "%d/%m/%Y", "%m/%d/%Y", "%A, %B %-d, %Y", "%d %b %Y, %I:%M %p", "%Y%m%dT%H%M%S", "%G-W%V-%u", "%a, %d %b %Y %H:%M:%S %z"];
const TOKEN_PRESETS = ["YYYY-MM-DD HH:mm:ss", "DD/MM/YYYY", "MM/DD/YYYY", "dddd, MMMM Do YYYY", "D MMM YYYY, h:mm A", "YYYY-MM-DD[T]HH:mm:ssZ", "[Q]Q YYYY", "x"];
const p2 = (n: number) => String(n).padStart(2, "0");

function safe(fn: () => string): string {
  try {
    return fn();
  } catch {
    return "—";
  }
}

export function DateFormatter() {
  const c = useTheme();
  const [input, setInput] = useState("now");
  const [zone, setZone] = useState(() => ({ zone: deviceZone(), label: zoneCity(deviceZone()) }));
  const [locale, setLocale] = useState("en-US");
  const [style, setStyle] = useState<"tokens" | "strftime">("tokens");
  const [pattern, setPattern] = useState("dddd, MMMM Do YYYY [at] h:mm A");
  const live = /^\s*(now)?\s*$/i.test(input);
  const now = useNow(1000, live);
  const epoch = useMemo(() => (live ? (now ? now : null) : parseInstant(input, zone.zone, 0)), [live, input, zone.zone, now]);

  const rows = useMemo(() => {
    if (epoch === null || !Number.isFinite(epoch) || Math.abs(epoch) > 8.64e15) return null;
    const p = zonedParts(epoch, zone.zone, locale);
    const d = new Date(epoch);
    const intl = (o: Intl.DateTimeFormatOptions) => safe(() => new Intl.DateTimeFormat(locale, { ...o, timeZone: zone.zone }).format(d));
    return [
      ["ISO 8601", iso8601(p)],
      ["ISO 8601 (UTC)", d.toISOString()],
      ["RFC 3339", iso8601(p, true).replace("T", " ")],
      ["RFC 2822 (email)", safe(() => rfc2822(p))],
      ["HTTP date (RFC 7231)", d.toUTCString()],
      ["Unix seconds", String(Math.floor(epoch / 1000))],
      ["Unix milliseconds", String(epoch)],
      ["Locale: full", intl({ dateStyle: "full", timeStyle: "long" })],
      ["Locale: long", intl({ dateStyle: "long", timeStyle: "short" })],
      ["Locale: medium", intl({ dateStyle: "medium", timeStyle: "medium" })],
      ["Locale: short", intl({ dateStyle: "short", timeStyle: "short" })],
      ["SQL datetime", `${p.year}-${p2(p.month)}-${p2(p.day)} ${p2(p.hour)}:${p2(p.minute)}:${p2(p.second)}`],
      ["Excel serial (local)", String(Math.round(((epoch + p.offset * 60000) / 86400000 + 25569) * 1e6) / 1e6)],
    ] as [string, string][];
  }, [epoch, zone.zone, locale]);

  const custom = useMemo(() => {
    if (epoch === null || !rows) return "";
    const p = zonedParts(epoch, zone.zone, locale);
    return safe(() => (style === "strftime" ? strftime(p, pattern) : formatTokens(p, pattern)));
  }, [epoch, rows, zone.zone, locale, style, pattern]);

  const freeze = () => {
    const p = zonedParts(Date.now(), zone.zone);
    setInput(`${p.year}-${p2(p.month)}-${p2(p.day)}T${p2(p.hour)}:${p2(p.minute)}:${p2(p.second)}`);
  };

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Date and time" hint="“now”, a Unix timestamp, ISO 8601 (2026-12-02T09:30:00Z), RFC 2822, or a local date-time like 2026-12-02 14:30.">
          <TextField mono value={input} onChangeText={setInput} autoCapitalize="none" accessibilityLabel="Date and time to format" />
        </Field>
        <Row wrap>
          <Button small kind="secondary" icon={Clock} title="Live (now)" onPress={() => setInput("now")} />
          <Button small kind="secondary" title="Freeze now" onPress={freeze} />
        </Row>
        <Field label={`Time zone · ${zone.label}`} hint="Inputs without an offset are read in this zone; outputs are shown in it.">
          <ZonePicker title="Time zone" current={`${zone.label} (${zone.zone})`} onPick={(z, label) => setZone({ zone: z, label })} />
        </Field>
        <Field label="Language for names">
          <Select title="Language" value={locale} onChange={setLocale} options={LOCALES.map(([value, label]) => ({ value, label }))} />
        </Field>
        <Segmented
          label="Custom pattern"
          value={style}
          onChange={(v) => {
            setStyle(v);
            setPattern(v === "strftime" ? "%A, %B %-d, %Y %I:%M %p" : "dddd, MMMM Do YYYY [at] h:mm A");
          }}
          options={[
            { value: "tokens", label: "Day.js tokens" },
            { value: "strftime", label: "strftime (%Y)" },
          ]}
        />
        <TextField mono value={pattern} onChangeText={setPattern} autoCapitalize="none" accessibilityLabel="Pattern" />
        <Row wrap gap={6}>
          {(style === "strftime" ? STRF_PRESETS : TOKEN_PRESETS).map((p) => (
            <Chip key={p} label={p} active={pattern === p} onPress={() => setPattern(p)} />
          ))}
        </Row>
      </Card>
      {rows ? (
        <>
          <Card tint={PASTEL.butter}>
            <T variant="label" color={c.onPastel}>
              Custom {live ? "· live" : ""}
            </T>
            <Text selectable style={{ fontFamily: FONT.display, fontSize: 20, color: c.onPastel }}>
              {custom || "—"}
            </Text>
            <CopyButton text={custom} />
          </Card>
          <Card>
            <T variant="label">Standard formats</T>
            {rows.map(([k, v]) => (
              <View key={k} style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4, borderTopWidth: 1, borderColor: c.borderSubtle }}>
                <View style={{ flex: 1 }}>
                  <T variant="label">{k}</T>
                  <T variant="mono" selectable>
                    {v}
                  </T>
                </View>
                <CopyButton text={v} label="Copy" />
              </View>
            ))}
          </Card>
        </>
      ) : (
        <Notice tone="warning">{"Couldn't read that date. Try 2026-12-02 14:30, 1796202307 or Wed, 02 Dec 2026 09:05:07 GMT."}</Notice>
      )}
    </View>
  );
}
