import { useCallback, useEffect, useRef, useState } from "react";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { BellRing, Flag, Pause, Play, Plus, RotateCcw, SkipForward, Volume2 } from "lucide-react-native";
import { formatClock } from "@web/features/tools/everyday/time-core";
import { countdownLabel, hmsToMs, nextPhase, phaseMinutes, type Phase, type PomodoroSettings } from "@web/features/tools/everyday/timer-core";
import { CopyButton, ShareTextButton } from "@/kit/results";
import { useTheme } from "@/theme/theme";
import { PASTEL } from "@/theme/tokens";
import { cancelAlerts, scheduleAlerts } from "@/lib/timer-alerts";
import { LabeledStepper } from "@/tools/misc/LabeledStepper";
import { Button, Card, Chip, Field, Notice, NumberField, Row, T, TextField, Toggle } from "@/ui/primitives";
import { useAlarmSound, useAlertSwitch } from "./alerts-ui";
import { addLap, lapExtremes, lapsCsv, lapsText, upcomingPhaseEnds, type Lap } from "./time-utils";
import { alarm, BigTime, stopAlarm, tap, useForeground } from "./time-ui";

/*
 * Mobile versions of the website's Stopwatch, Countdown Timer and Pomodoro
 * Timer (kissthepdf-web/src/features/tools/everyday/*.tsx). All times are
 * computed from Date.now() timestamps, so they stay right while the phone is
 * locked or the app is in the background. When time is up with the app open,
 * the alarm sound (the website's beeps, played with expo-audio) plays and the
 * phone vibrates. With alerts switched on, a local notification is scheduled
 * for the end time (src/lib/timer-alerts.ts), so the alert also comes while
 * the app is in the background or closed. Pausing, resetting or leaving the
 * timer cancels it.
 */

const BACKGROUND_NOTE = "Times stay correct while the app is in the background. The alarm sound and vibration play while the app is open; switch on notifications to be alerted when it's in the background or closed. Leaving this screen stops the timer and cancels its notification.";

/** An end that passed more than this long ago happened while the app was away: show it, but don't start ringing late. */
const LATE_MS = 5000;

/* --------------------------------------------------------------- Stopwatch */

export function Stopwatch() {
  const c = useTheme();
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState<Lap[]>([]);
  const startRef = useRef(0); // Date.now() when last started
  const baseRef = useRef(0); // ms accumulated before last start
  const read = useCallback(() => baseRef.current + (startRef.current ? Date.now() - startRef.current : 0), []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed(read()), 47);
    return () => clearInterval(id);
  }, [running, read]);
  useForeground(() => setElapsed(read()));

  const toggle = () => {
    tap();
    if (running) {
      baseRef.current = read();
      startRef.current = 0;
      setElapsed(baseRef.current);
      setRunning(false);
    } else {
      startRef.current = Date.now();
      setRunning(true);
    }
  };
  const lap = () => {
    if (!running) return;
    tap();
    setLaps((l) => addLap(l, read()));
  };
  const reset = () => {
    baseRef.current = 0;
    startRef.current = running ? Date.now() : 0;
    setElapsed(0);
    setLaps([]);
  };

  const { best, worst } = lapExtremes(laps);
  const currentLap = elapsed - (laps.length ? laps[laps.length - 1].split : 0);
  return (
    <View style={{ gap: 16 }}>
      <Card style={{ alignItems: "center", paddingVertical: 28 }}>
        <BigTime text={formatClock(elapsed, 2)} size={64} label="Elapsed" />
        {laps.length > 0 ? <T variant="mono" style={{ fontSize: 17 }}>Lap {laps.length + 1}: {formatClock(currentLap, 2)}</T> : null}
        <Row wrap gap={10} style={{ justifyContent: "center" }}>
          <Button title={running ? "Stop" : elapsed ? "Resume" : "Start"} icon={running ? Pause : Play} kind={running ? "danger" : "primary"} onPress={toggle} style={{ minWidth: 130 }} />
          <Button title="Lap" icon={Flag} kind="secondary" disabled={!running} onPress={lap} />
          <Button title="Reset" icon={RotateCcw} kind="secondary" disabled={!elapsed && !laps.length} onPress={reset} />
        </Row>
      </Card>
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="label">Laps · {laps.length}</T>
          {laps.length ? (
            <Row>
              <CopyButton text={lapsText(laps)} />
              <ShareTextButton text={lapsCsv(laps)} fileName="stopwatch-laps.csv" mime="text/csv" label="CSV" />
            </Row>
          ) : null}
        </Row>
        {laps.length ? (
          laps
            .map((l, i) => ({ ...l, i }))
            .reverse()
            .map((l) => {
              const tag = l.lap === best ? "fastest" : l.lap === worst ? "slowest" : "";
              return (
                <View
                  key={l.i}
                  accessible
                  accessibilityLabel={`Lap ${l.i + 1}, ${formatClock(l.lap, 2)}${tag ? `, ${tag}` : ""}, split ${formatClock(l.split, 2)}`}
                  style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, backgroundColor: tag === "fastest" ? PASTEL.mint : tag === "slowest" ? PASTEL.coral : "transparent" }}
                >
                  <T variant="mono" color={tag ? c.onPastel : c.inkMuted} style={{ width: 34 }}>
                    {l.i + 1}
                  </T>
                  <T variant="mono" color={tag ? c.onPastel : c.ink} style={{ flex: 1, fontWeight: "700" }}>
                    {formatClock(l.lap, 2)}
                    {tag ? `  ${tag}` : ""}
                  </T>
                  <T variant="mono" color={tag ? c.onPastel : c.inkSoft}>
                    {formatClock(l.split, 2)}
                  </T>
                </View>
              );
            })
        ) : (
          <T variant="small">Press Lap while running to record lap and split times. The fastest lap is green, the slowest red.</T>
        )}
      </Card>
    </View>
  );
}

/* ----------------------------------------------------------- Countdown timer */

const PRESETS = [1, 2, 3, 5, 10, 15, 20, 25, 30, 45, 60];

function Ring({ fraction, children }: { fraction: number; children: React.ReactNode }) {
  const c = useTheme();
  const r = 46;
  const circ = 2 * Math.PI * r;
  return (
    <View style={{ width: 260, height: 260, alignSelf: "center", alignItems: "center", justifyContent: "center" }}>
      <Svg width={260} height={260} viewBox="0 0 100 100" style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Circle cx={50} cy={50} r={r} fill={c.bgAlt} stroke={c.border} strokeWidth={2} />
        <Circle cx={50} cy={50} r={r - 3} fill="none" stroke={c.accent} strokeWidth={5} strokeDasharray={`${circ}`} strokeDashoffset={circ * (1 - Math.max(0, Math.min(1, fraction)))} strokeLinecap="round" />
      </Svg>
      <View style={{ alignItems: "center", paddingHorizontal: 30 }}>{children}</View>
    </View>
  );
}

function HmsField({ label, value, onChange, max, disabled }: { label: string; value: number; onChange: (n: number) => void; max: number; disabled?: boolean }) {
  return (
    <View style={{ alignItems: "center", gap: 4, width: 84 }}>
      <TextField
        mono
        editable={!disabled}
        accessibilityLabel={label}
        keyboardType="number-pad"
        value={String(value)}
        selectTextOnFocus
        maxLength={2}
        onChangeText={(t) => onChange(Math.max(0, Math.min(max, Math.trunc(Number(t.replace(/\D/g, "")) || 0))))}
        style={{ textAlign: "center", fontSize: 24, width: 84, opacity: disabled ? 0.5 : 1 }}
      />
      <T variant="label">{label}</T>
    </View>
  );
}

export function CountdownTimer() {
  const c = useTheme();
  const [h, setH] = useState(0);
  const [m, setM] = useState(5);
  const [s, setS] = useState(0);
  const [total, setTotal] = useState(5 * 60_000);
  const [left, setLeft] = useState(5 * 60_000);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [ringing, setRinging] = useState(false);
  const [late, setLate] = useState(false);
  const [volume, setVolume] = useState(70);
  const sound = useAlarmSound();
  const alerts = useAlertSwitch("countdown-timer");
  const running = endAt !== null;

  useEffect(() => {
    if (endAt === null) return;
    const tick = () => {
      const l = endAt - Date.now();
      if (l <= 0) {
        setLeft(0);
        setEndAt(null);
        setLate(-l > LATE_MS);
        setRinging(true);
      } else setLeft(l);
    };
    tick();
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [endAt]);

  // The notification follows the end time: scheduled while running, cancelled on pause, reset or close.
  useEffect(() => {
    if (endAt !== null && alerts.on) void scheduleAlerts("countdown-timer", "timer", [{ at: endAt, title: "Time's up", body: "Your KissThePDF timer has finished." }]);
    else void cancelAlerts("countdown-timer");
  }, [endAt, alerts.on]);
  useEffect(() => () => void cancelAlerts("countdown-timer"), []);

  const volumeRef = useRef(volume);
  useEffect(() => {
    volumeRef.current = volume;
  });
  useEffect(() => {
    if (!ringing) return;
    // If it ended while the app was away, the notification already alerted: show "Time's up" without ringing now.
    if (late) return;
    alarm("Time's up");
    sound.play(volumeRef.current / 100, 4, true);
    const again = setInterval(() => alarm("Time's up"), 5000);
    const auto = setTimeout(() => setRinging(false), 60_000);
    return () => {
      clearInterval(again);
      clearTimeout(auto);
      stopAlarm();
      sound.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ringing, late]);

  const setDuration = (ms: number) => {
    setTotal(ms);
    setLeft(ms);
    setEndAt(null);
    setRinging(false);
    const sec = Math.round(ms / 1000);
    setH(Math.floor(sec / 3600));
    setM(Math.floor((sec % 3600) / 60));
    setS(sec % 60);
  };
  const paused = left > 0 && left < total;
  const start = () => {
    tap();
    setRinging(false);
    const ms = paused ? left : hmsToMs(h, m, s);
    if (ms <= 0) return;
    if (!paused) {
      setTotal(ms);
      setLeft(ms);
    }
    setEndAt(Date.now() + ms);
  };
  const pause = () => {
    tap();
    if (endAt) setLeft(Math.max(0, endAt - Date.now()));
    setEndAt(null);
  };
  const reset = () => {
    setEndAt(null);
    setRinging(false);
    setLeft(total);
  };
  const addMinute = () => {
    if (running) {
      setEndAt((e) => (e ? e + 60_000 : e));
      setTotal((t) => t + 60_000);
    } else setDuration(Math.max(left, 0) + 60_000);
  };
  const edit = (which: "h" | "m" | "s", v: number) => {
    const nh = which === "h" ? v : h;
    const nm = which === "m" ? v : m;
    const ns = which === "s" ? v : s;
    if (which === "h") setH(v);
    else if (which === "m") setM(v);
    else setS(v);
    const ms = hmsToMs(nh, nm, ns);
    setTotal(ms);
    setLeft(ms);
  };
  const status = ringing ? "Time's up" : running ? "Running" : paused ? "Paused" : "Ready";

  return (
    <View style={{ gap: 16 }}>
      <Card tint={ringing ? PASTEL.coral : undefined} style={{ paddingVertical: 24 }}>
        <Ring fraction={total ? left / total : 0}>
          <BigTime text={countdownLabel(left)} size={48} label="Time left" color={ringing ? c.onPastel : undefined} />
          <T variant="label" color={ringing ? c.onPastel : undefined} accessibilityLiveRegion="assertive">
            {status}
          </T>
        </Ring>
        <Row wrap gap={10} style={{ justifyContent: "center" }}>
          {ringing ? (
            <Button title="Stop alarm" icon={BellRing} kind="danger" onPress={() => setRinging(false)} style={{ minWidth: 150 }} />
          ) : (
            <Button
              title={running ? "Pause" : paused ? "Resume" : "Start"}
              icon={running ? Pause : Play}
              onPress={running ? pause : start}
              disabled={!running && hmsToMs(h, m, s) === 0 && !(left > 0)}
              style={{ minWidth: 130 }}
            />
          )}
          <Button title="1 min" icon={Plus} kind="secondary" onPress={addMinute} accessibilityLabel="Add one minute" />
          <Button title="Reset" icon={RotateCcw} kind="secondary" onPress={reset} />
        </Row>
      </Card>
      <Card>
        <T variant="label">Set the time</T>
        <Row gap={10} style={{ justifyContent: "center" }}>
          <HmsField label="Hours" value={h} max={99} disabled={running} onChange={(v) => edit("h", v)} />
          <HmsField label="Minutes" value={m} max={59} disabled={running} onChange={(v) => edit("m", v)} />
          <HmsField label="Seconds" value={s} max={59} disabled={running} onChange={(v) => edit("s", v)} />
        </Row>
        <Row wrap gap={6}>
          {PRESETS.map((p) => (
            <Chip key={p} label={p < 60 ? `${p} min` : "1 hour"} active={!running && total === p * 60_000} onPress={() => setDuration(p * 60_000)} />
          ))}
        </Row>
      </Card>
      <Card>
        <LabeledStepper label="Alarm volume (%)" value={volume} onChange={setVolume} min={0} max={100} step={10} />
        <Button small kind="secondary" icon={Volume2} title="Test the alarm sound" onPress={() => sound.play(volume / 100, 1)} style={{ alignSelf: "flex-start" }} />
        {alerts.view}
      </Card>
      <Notice>{BACKGROUND_NOTE}</Notice>
    </View>
  );
}

/* ---------------------------------------------------------------- Pomodoro */

const PHASE_UI: Record<Phase, { label: string; tone: string }> = {
  focus: { label: "Focus", tone: PASTEL.coral },
  short: { label: "Short break", tone: PASTEL.mint },
  long: { label: "Long break", tone: PASTEL.sky },
};

const clockNow = () => {
  const d = new Date();
  return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${d.getHours() < 12 ? "AM" : "PM"}`;
};

export function PomodoroTimer() {
  const c = useTheme();
  const [settings, setSettings] = useState<PomodoroSettings>({ focus: 25, short: 5, long: 15, longEvery: 4 });
  const [phase, setPhase] = useState<Phase>("focus");
  const [left, setLeft] = useState(25 * 60_000);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [done, setDone] = useState(0);
  const [autoStart, setAutoStart] = useState(true);
  const [vibrate, setVibrate] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [task, setTask] = useState("");
  const [log, setLog] = useState<{ task: string; at: string }[]>([]);
  const [banner, setBanner] = useState<string | null>(null);
  const sound = useAlarmSound();
  const alerts = useAlertSwitch("pomodoro-timer", "Notify me when a phase ends, even if the app is closed");
  const state = useRef({ phase, done, settings, autoStart, vibrate, soundOn, task, endAt });
  useEffect(() => {
    state.current = { phase, done, settings, autoStart, vibrate, soundOn, task, endAt };
  });
  const running = endAt !== null;
  const total = phaseMinutes(phase, settings) * 60_000;

  const advance = (manual: boolean) => {
    const st = state.current;
    let completed = st.done;
    if (st.phase === "focus" && !manual) {
      completed += 1;
      setDone(completed);
      setLog((l) => [{ task: st.task.trim() || "Focus session", at: clockNow() }, ...l]);
    }
    const next = nextPhase(st.phase, st.phase === "focus" ? Math.max(completed, manual ? st.done + 1 : completed) : completed, st.settings);
    const ms = phaseMinutes(next, st.settings) * 60_000;
    setPhase(next);
    setLeft(ms);
    if (!manual) {
      const msg = next === "focus" ? "Break's over. Start your next focus session." : `Time for a break: ${PHASE_UI[next].label.toLowerCase()}, ${phaseMinutes(next, st.settings)} minutes.`;
      setBanner(msg);
      // Phases that ended while the app was away were already announced by notification.
      const late = st.endAt !== null && Date.now() - st.endAt > LATE_MS;
      if (st.vibrate && !late) alarm(msg, false);
      if (st.soundOn && !late) sound.play(0.5, 2);
    }
    // If the app was in the background through the end, start the next phase from when it actually ended.
    const endedAt = !manual && st.endAt ? Math.min(st.endAt, Date.now()) : Date.now();
    setEndAt(!manual && st.autoStart ? endedAt + ms : null);
  };
  const advanceRef = useRef(advance);
  useEffect(() => {
    advanceRef.current = advance;
  });

  useEffect(() => {
    if (endAt === null) return;
    const tick = () => {
      const l = endAt - Date.now();
      if (l <= 0) advanceRef.current(false);
      else setLeft(l);
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [endAt]);

  // Notifications for the coming phase ends (the whole cycle ahead with auto-start), replaced whenever the plan changes.
  useEffect(() => {
    if (endAt === null || !alerts.on) {
      void cancelAlerts("pomodoro-timer");
      return;
    }
    const ends = upcomingPhaseEnds(phase, done, settings, endAt, autoStart);
    void scheduleAlerts(
      "pomodoro-timer",
      "timer",
      ends.map((e) => ({
        at: e.at,
        title: e.next === "focus" ? "Break's over" : "Time for a break",
        body: e.next === "focus" ? "Start your next focus session." : `${PHASE_UI[e.next].label}: ${e.minutes} minutes.`,
      }))
    );
  }, [endAt, alerts.on, phase, done, settings, autoStart]);
  useEffect(() => () => void cancelAlerts("pomodoro-timer"), []);

  const updateSetting = (k: keyof PomodoroSettings, v: number) => {
    if (!Number.isFinite(v)) return;
    const next = { ...settings, [k]: Math.max(1, Math.min(k === "longEvery" ? 12 : 180, Math.round(v))) };
    setSettings(next);
    if (!running) setLeft(phaseMinutes(phase, next) * 60_000);
  };
  const ui = PHASE_UI[phase];
  const cycle = done % settings.longEvery;

  return (
    <View style={{ gap: 16 }}>
      <Card tint={ui.tone} style={{ alignItems: "center", paddingVertical: 22 }}>
        <Row wrap gap={6} style={{ justifyContent: "center" }}>
          {(Object.keys(PHASE_UI) as Phase[]).map((p) => (
            <Chip
              key={p}
              label={PHASE_UI[p].label}
              active={phase === p}
              color={c.surface}
              onPress={() => {
                setPhase(p);
                setEndAt(null);
                setBanner(null);
                setLeft(phaseMinutes(p, settings) * 60_000);
              }}
            />
          ))}
        </Row>
        <BigTime text={countdownLabel(left)} size={68} label={`${ui.label} time left`} color={c.onPastel} />
        <View
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: Math.round((1 - left / total) * 100) }}
          style={{ height: 12, alignSelf: "stretch", borderRadius: 6, borderWidth: 2, borderColor: c.onPastel, backgroundColor: "#FFFFFF", overflow: "hidden" }}
        >
          <View style={{ height: "100%", width: `${Math.max(0, Math.min(100, (1 - left / total) * 100))}%`, backgroundColor: c.onPastel }} />
        </View>
        <Row wrap gap={10} style={{ justifyContent: "center" }}>
          <Button
            title={running ? "Pause" : left < total ? "Resume" : "Start"}
            icon={running ? Pause : Play}
            onPress={() => {
              tap();
              setBanner(null);
              if (running) {
                setLeft(Math.max(0, (endAt ?? 0) - Date.now()));
                setEndAt(null);
              } else setEndAt(Date.now() + left);
            }}
            style={{ minWidth: 130 }}
          />
          <Button title="Skip" icon={SkipForward} kind="secondary" onPress={() => advance(true)} accessibilityLabel="Skip to the next phase" />
          <Button
            title="Restart"
            icon={RotateCcw}
            kind="secondary"
            onPress={() => {
              setEndAt(null);
              setLeft(total);
            }}
            accessibilityLabel="Restart this phase"
          />
        </Row>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }} accessible accessibilityLabel={`${cycle} of ${settings.longEvery} sessions before a long break. ${done} done.`}>
          {Array.from({ length: settings.longEvery }, (_, i) => (
            <View key={i} style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: c.onPastel, backgroundColor: i < cycle ? c.onPastel : "#FFFFFF" }} />
          ))}
          <T variant="bodyBold" color={c.onPastel}>
            {" "}
            {done} done
          </T>
        </View>
        <View style={{ alignSelf: "stretch" }}>
          <TextField value={task} onChangeText={setTask} placeholder="What are you working on?" accessibilityLabel="What are you working on?" style={{ textAlign: "center" }} />
        </View>
      </Card>
      {banner ? (
        <View accessibilityLiveRegion="polite">
          <Notice tone="success">{banner}</Notice>
        </View>
      ) : null}
      <Card>
        <T variant="label">Settings</T>
        <Row gap={10}>
          <View style={{ flex: 1 }}>
            <Field label="Focus (min)">
              <NumberField integer value={settings.focus} onChange={(v) => updateSetting("focus", v)} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Short break">
              <NumberField integer value={settings.short} onChange={(v) => updateSetting("short", v)} />
            </Field>
          </View>
        </Row>
        <Row gap={10}>
          <View style={{ flex: 1 }}>
            <Field label="Long break">
              <NumberField integer value={settings.long} onChange={(v) => updateSetting("long", v)} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Long break every">
              <NumberField integer value={settings.longEvery} suffix="sessions" onChange={(v) => updateSetting("longEvery", v)} />
            </Field>
          </View>
        </Row>
        <Toggle label="Start the next phase automatically" checked={autoStart} onChange={setAutoStart} />
        <Toggle label="Sound when a phase ends" checked={soundOn} onChange={setSoundOn} />
        <Toggle label="Vibrate when a phase ends" checked={vibrate} onChange={setVibrate} />
        {alerts.view}
      </Card>
      <Card>
        <T variant="label">Completed sessions</T>
        {log.length ? (
          log.map((l, i) => (
            <Row key={i} style={{ justifyContent: "space-between" }}>
              <T style={{ flex: 1 }} numberOfLines={1}>
                {l.task}
              </T>
              <T variant="mono" color={c.inkMuted}>
                {l.at}
              </T>
            </Row>
          ))
        ) : (
          <T variant="small">Finished focus sessions appear here. The list clears when you leave this screen.</T>
        )}
      </Card>
      <Notice>{BACKGROUND_NOTE}</Notice>
    </View>
  );
}
