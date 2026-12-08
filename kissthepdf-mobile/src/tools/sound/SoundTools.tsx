import { useEffect, useRef, useState } from "react";
import { AppState, Pressable, Text, View } from "react-native";
import { Minus, Pause, Play, Plus, Square } from "lucide-react-native";
import { defaultAccents, nearestNote, noteFrequency, tapTempo, tempoName, type BeatAccent, type NoiseColor } from "@web/features/tools/everyday/audio-core";
import { countdownLabel } from "@web/features/tools/everyday/timer-core";
import { useTheme } from "@/theme/theme";
import { FONT, PASTEL } from "@/theme/tokens";
import { LabeledStepper } from "@/tools/misc/LabeledStepper";
import { Button, Card, chunky, Chip, Field, Notice, Row, Segmented, Select, T, TextField } from "@/ui/primitives";
import { SoundPlayer, soundMode } from "./player";
import { beatAt, renderMetronomeLoop, renderNoiseLoop, renderSweep, renderToneLoop, sweepFrequency, type Channel, type ClickSound, type Wave } from "./synth";

/*
 * Mobile versions of the website's Metronome, Tone Generator and White Noise
 * Generator (kissthepdf-web/src/features/tools/everyday/{Metronome,ToneGenerator,NoiseGenerator}.tsx).
 * The website drives Web Audio oscillators. Phones have no Web Audio, so the
 * app renders the same sounds into a WAV file (synth.ts) and loops it with
 * expo-audio (player.ts).
 */

/** Runs heavy rendering after the busy state has painted. */
const later = (fn: () => void) => setTimeout(fn, 30);

/** Disposes the screen's player when it closes, and keeps one instance per screen. */
function usePlayer(tag: string): SoundPlayer {
  const [p] = useState(() => new SoundPlayer(tag));
  useEffect(() => () => p.dispose(), [p]);
  return p;
}

/* -------------------------------------------------------------- Metronome */

const SIGS = ["2/4", "3/4", "4/4", "5/4", "6/8", "7/8", "9/8", "12/8"];
type Sub = 1 | 2 | 3 | 4;

export function Metronome() {
  const c = useTheme();
  const player = usePlayer("metronome");
  const [bpm, setBpm] = useState(100);
  const [sig, setSig] = useState("4/4");
  const [accents, setAccents] = useState<BeatAccent[]>(defaultAccents(4, 4));
  const [sub, setSub] = useState<Sub>(1);
  const [sound, setSound] = useState<ClickSound>("click");
  const [volume, setVolume] = useState(80);
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(-1);
  const [drift, setDrift] = useState<{ loops: number; perLoopMs: number; loopSeconds: number } | null>(null);
  const taps = useRef<number[]>([]);
  const loopInfo = useRef({ seconds: 0, ideal: 0, bpm: 0, beats: 0, key: "" });
  const [beats, noteValue] = sig.split("/").map(Number);
  const clampBpm = (v: number) => Math.max(20, Math.min(300, Math.round(v)));

  const chooseSig = (s: string) => {
    const [b, n] = s.split("/").map(Number);
    setSig(s);
    setAccents(defaultAccents(b, n));
  };

  // (Re)build the loop whenever a setting changes while running. Same tempo and metre → keep the position, so the beat doesn't jump.
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      const loop = renderMetronomeLoop({ bpm, beats, sub, accents, sound });
      const key = `${bpm}|${beats}`;
      const keep = loopInfo.current.key === key && player.playing;
      const at = keep ? player.time % loop.seconds : 0;
      loopInfo.current = { seconds: loop.seconds, ideal: loop.idealSeconds, bpm, beats, key };
      player.play([loop.samples], { loop: true, volume: volume / 100, startAt: at || undefined });
      if (!keep) setDrift(null);
    }, 120);
    return () => clearTimeout(id);
    // volume is applied live below, not by re-rendering
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, bpm, beats, sub, accents, sound, player]);

  useEffect(() => player.setVolume(volume / 100), [volume, player]);

  // Beat lights follow the player's own clock. Each time the loop wraps, the wall-clock time of the wrap is
  // recorded, so the app can show how far the phone's loop seam actually slips (measured drift).
  useEffect(() => {
    if (!running) return;
    let last = 0;
    const wraps: number[] = [];
    const id = setInterval(() => {
      const info = loopInfo.current;
      if (!info.seconds || !player.playing) return;
      const t = player.time;
      setBeat(beatAt(t, info, info.seconds));
      if (t + info.seconds / 2 < last) {
        wraps.push(Date.now() - t * 1000);
        if (wraps.length >= 2) {
          const n = wraps.length - 1;
          const perLoop = (wraps[n] - wraps[0]) / n - info.ideal * 1000;
          setDrift({ loops: n, perLoopMs: perLoop, loopSeconds: info.seconds });
        }
      }
      last = t;
    }, 25);
    return () => clearInterval(id);
  }, [running, player, bpm, beats, sub, sound, accents]);

  // Stop when the app leaves the screen (the metronome doesn't play in the background).
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s !== "active") {
        player.stop(0);
        setRunning(false);
        setBeat(-1);
      }
    });
    return () => sub.remove();
  }, [player]);

  const toggle = async () => {
    if (running) {
      player.stop(60);
      setRunning(false);
      setBeat(-1);
      return;
    }
    await soundMode(false);
    loopInfo.current.key = "";
    setDrift(null);
    setRunning(true);
  };

  const tap = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 8000), now];
    const t = tapTempo(taps.current);
    if (t) setBpm(clampBpm(t));
  };

  const cycleAccent = (i: number) => setAccents((a) => a.map((v, j) => (j === i ? (((v + 2) % 3) as BeatAccent) : v)));
  const bars = Math.max(1, Math.ceil(16 / ((60 / bpm) * beats)));

  return (
    <View style={{ gap: 16 }}>
      <Card style={{ alignItems: "center", paddingVertical: 22 }}>
        <Row gap={16}>
          <RoundButton icon={Minus} label="Slower" onPress={() => setBpm((b) => clampBpm(b - 1))} />
          <View style={{ alignItems: "center", minWidth: 130 }}>
            <Text accessibilityLiveRegion="polite" style={{ fontFamily: FONT.display, fontSize: 72, color: c.ink, fontVariant: ["tabular-nums"] }}>
              {bpm}
            </Text>
            <T variant="label">BPM · {tempoName(bpm)}</T>
          </View>
          <RoundButton icon={Plus} label="Faster" onPress={() => setBpm((b) => clampBpm(b + 1))} />
        </Row>
        <Row wrap gap={6} style={{ justifyContent: "center" }}>
          {[-10, -5, 5, 10].map((d) => (
            <Chip key={d} label={d > 0 ? `+${d}` : `${d}`} onPress={() => setBpm((b) => clampBpm(b + d))} />
          ))}
        </Row>
        <Row wrap gap={8} style={{ justifyContent: "center" }}>
          {accents.map((a, i) => {
            const lit = running && beat === i;
            return (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={`Beat ${i + 1}: ${a === 2 ? "accent" : a === 1 ? "normal" : "muted"}`}
                onPress={() => cycleAccent(i)}
                style={[
                  chunky(c, "sm"),
                  {
                    width: 46,
                    height: 52,
                    alignItems: "center",
                    justifyContent: "flex-end",
                    paddingBottom: 4,
                    gap: 3,
                    backgroundColor: a === 0 ? c.surface : a === 2 ? c.accent : PASTEL.lilac,
                    transform: lit ? [{ scale: 1.12 }] : [],
                    borderColor: lit ? PASTEL.butter : c.border,
                    borderWidth: lit ? 4 : 2,
                  },
                ]}
              >
                <View style={{ width: 8, height: a === 2 ? 18 : a === 1 ? 10 : 2, borderRadius: 2, backgroundColor: a === 2 ? c.onAccent : c.onPastel, opacity: 0.8 }} />
                <Text style={{ fontFamily: FONT.bodyExtra, fontSize: 12, color: a === 2 ? c.onAccent : a === 0 ? c.inkMuted : c.onPastel }}>{i + 1}</Text>
              </Pressable>
            );
          })}
        </Row>
        <T variant="small">Tap a beat to cycle accent, normal and muted.</T>
        <Row wrap gap={10} style={{ justifyContent: "center" }}>
          <Button title={running ? "Stop" : "Start"} icon={running ? Pause : Play} kind={running ? "danger" : "primary"} onPress={toggle} style={{ minWidth: 140 }} />
          <Button title="Tap tempo" kind="secondary" onPress={tap} style={{ minWidth: 120 }} />
        </Row>
      </Card>
      <Card>
        <Field label="Time signature">
          <Select value={sig} onChange={chooseSig} options={SIGS.map((s) => ({ value: s, label: s }))} title="Time signature" />
        </Field>
        <Segmented<Sub>
          label="Subdivision"
          value={sub}
          onChange={setSub}
          options={[
            { value: 1, label: "None" },
            { value: 2, label: "2 per beat" },
            { value: 3, label: "Triplets" },
            { value: 4, label: "4 per beat" },
          ]}
        />
        <Segmented<ClickSound>
          label="Sound"
          value={sound}
          onChange={setSound}
          options={[
            { value: "click", label: "Click" },
            { value: "wood", label: "Wood" },
            { value: "beep", label: "Beep" },
          ]}
        />
        <LabeledStepper label="Volume (%)" value={volume} onChange={setVolume} min={0} max={100} step={5} />
        <LabeledStepper label="Tempo (BPM)" value={bpm} onChange={(v) => setBpm(clampBpm(v))} min={20} max={300} />
        <T variant="small">
          Tempo is in beats of the bottom number ({beats} × {noteValue === 8 ? "eighth" : "quarter"} notes per bar).
        </T>
      </Card>
      <Notice title="How accurate is it?">
        {`The clicks are written into a looping sound file of ${bars} bar${bars === 1 ? "" : "s"} (at least 16 seconds), each one at its exact sample, so within the loop the beat is steady to a hundredth of a millisecond, whatever else the phone is doing. The only place time can slip is the seam where the phone's audio player jumps back to the start of the loop, once every 16 seconds or more. On most phones that is under a few milliseconds per loop: a drift of well under 0.1% that you can't hear. Changing a setting rebuilds the loop, which can make one beat land early or late.`}
        {drift
          ? `\n\nMeasured on this phone: ${drift.perLoopMs >= 0 ? "+" : ""}${drift.perLoopMs.toFixed(1)} ms per ${drift.loopSeconds.toFixed(1)} s loop over ${drift.loops} loop${drift.loops === 1 ? "" : "s"} (${((drift.perLoopMs / (drift.loopSeconds * 1000)) * 100).toFixed(3)}%). Readings of a few ms either way are mostly the measurement itself.`
          : running
            ? "\n\nThe measured drift on this phone appears after the loop has played twice."
            : ""}
      </Notice>
    </View>
  );
}

function RoundButton({ icon: Icon, label, onPress }: { icon: typeof Plus; label: string; onPress: () => void }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[chunky(c, "sm"), { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: c.surface }]}>
      <Icon size={22} color={c.ink} />
    </Pressable>
  );
}

/* --------------------------------------------------------- Tone generator */

const PRESETS = [50, 100, 250, 440, 1000, 4000, 10000, 15000];
/** Longest sweep the phone renders (about 11 MB of sound per minute in stereo). */
const MAX_SWEEP = 120;

export function ToneGenerator() {
  const player = usePlayer("tone");
  const [wave, setWave] = useState<Wave>("sine");
  const [freq, setFreq] = useState(440);
  const [freqText, setFreqText] = useState("440");
  const [volume, setVolume] = useState(25);
  const [channel, setChannel] = useState<Channel>("both");
  const [mode, setMode] = useState<"steady" | "sweep">("steady");
  const [sweepFrom, setSweepFrom] = useState("20");
  const [sweepTo, setSweepTo] = useState("20000");
  const [sweepSecs, setSweepSecs] = useState(20);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actual, setActual] = useState<number | null>(null);
  const [sweepNow, setSweepNow] = useState<number | null>(null);
  const sweep = useRef<{ a: number; b: number; secs: number } | null>(null);

  const stop = () => {
    player.stop(60);
    sweep.current = null;
    setPlaying(false);
    setSweepNow(null);
  };

  // Steady tone: rebuild the loop when the sound changes while playing.
  useEffect(() => {
    if (!playing || mode !== "steady") return;
    const id = setTimeout(() => {
      const t = renderToneLoop(wave, freq, channel);
      setActual(t.frequency);
      player.play(t.channels, { loop: true, volume: volume / 100, fadeInMs: player.playing ? 0 : 60 });
    }, 150);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, mode, wave, freq, channel, player]);

  useEffect(() => player.setVolume(volume / 100), [volume, player]);

  // Sweep progress from the player's clock.
  useEffect(() => {
    if (!playing || mode !== "sweep") return;
    let started = false;
    const id = setInterval(() => {
      const s = sweep.current;
      if (!s) return;
      if (player.playing) started = true;
      const t = player.time;
      setSweepNow(sweepFrequency(s.a, s.b, s.secs, t));
      if (started && (!player.playing || t >= s.secs - 0.02)) stop();
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, mode, player]);

  // Tones don't keep playing in the background.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => s !== "active" && stop());
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = async () => {
    await soundMode(false);
    if (mode === "steady") {
      setPlaying(true);
      return;
    }
    const a = Math.max(1, Math.min(23999, Number(sweepFrom) || 1));
    const b = Math.max(1, Math.min(23999, Number(sweepTo) || 1));
    setBusy(true);
    later(() => {
      try {
        const chans = renderSweep(wave, a, b, sweepSecs, channel);
        sweep.current = { a, b, secs: sweepSecs };
        player.play(chans, { loop: false, volume: volume / 100 });
        setPlaying(true);
      } finally {
        setBusy(false);
      }
    });
  };

  const setF = (f: number) => {
    const v = Math.max(1, Math.min(24000, f));
    setFreq(v);
    setFreqText(String(v));
  };
  const shown = sweepNow ?? (playing && actual ? actual : freq);
  const note = nearestNote(shown);

  return (
    <View style={{ gap: 16 }}>
      <Card style={{ alignItems: "center", paddingVertical: 22 }}>
        <T accessibilityLiveRegion="polite" style={{ fontFamily: FONT.display, fontSize: 52 }}>
          {Math.round(shown).toLocaleString("en-US")} <T variant="title">Hz</T>
        </T>
        <T variant="label">
          Nearest note {note.name} {note.cents ? `(${note.cents > 0 ? "+" : ""}${note.cents} cents)` : ""}
        </T>
        {mode === "steady" ? (
          <>
            <Row wrap gap={6} style={{ justifyContent: "center" }}>
              {PRESETS.map((p) => (
                <Chip key={p} label={p >= 1000 ? `${p / 1000} kHz` : `${p} Hz`} active={freq === p} onPress={() => setF(p)} />
              ))}
            </Row>
            <Row wrap gap={6} style={{ justifyContent: "center" }}>
              {[-100, -10, -1, 1, 10, 100].map((d) => (
                <Chip key={d} label={d > 0 ? `+${d}` : `${d}`} onPress={() => setF(Math.round((freq + d) * 100) / 100)} />
              ))}
              <Chip label="−1 octave" onPress={() => setF(Math.round((freq / 2) * 100) / 100)} />
              <Chip label="+1 octave" onPress={() => setF(Math.round(freq * 200) / 100)} />
            </Row>
          </>
        ) : null}
        <Button
          title={playing ? "Stop" : mode === "sweep" ? "Start sweep" : "Play"}
          icon={playing ? Square : Play}
          kind={playing ? "danger" : "primary"}
          busy={busy}
          onPress={playing ? stop : start}
          style={{ minWidth: 160 }}
        />
        <Notice tone="warning">Start with low volume, especially on headphones. High frequencies can be hard to hear but still loud, and some speakers can be damaged by long loud tones.</Notice>
      </Card>
      <Card>
        <Segmented
          label="Mode"
          value={mode}
          onChange={(v) => {
            stop();
            setMode(v);
          }}
          options={[
            { value: "steady", label: "Steady tone" },
            { value: "sweep", label: "Frequency sweep" },
          ]}
        />
        <Segmented<Wave>
          label="Waveform"
          value={wave}
          onChange={(v) => {
            setWave(v);
            if (mode === "sweep" && playing) stop();
          }}
          options={[
            { value: "sine", label: "Sine" },
            { value: "square", label: "Square" },
            { value: "sawtooth", label: "Sawtooth" },
            { value: "triangle", label: "Triangle" },
          ]}
        />
        {mode === "steady" ? (
          <Field label="Frequency (Hz) or note" hint="Type a number (1–24000) or a note such as A4, C#5, Eb3.">
            <TextField
              mono
              autoCapitalize="characters"
              autoCorrect={false}
              value={freqText}
              onChangeText={(v) => {
                setFreqText(v);
                const n = Number(v);
                const fromNote = noteFrequency(v);
                if (v.trim() && Number.isFinite(n) && n > 0) setFreq(Math.min(24000, n));
                else if (fromNote) setFreq(Math.round(fromNote * 100) / 100);
              }}
            />
          </Field>
        ) : (
          <>
            <Row gap={8}>
              <View style={{ flex: 1 }}>
                <Field label="From Hz">
                  <TextField mono keyboardType="decimal-pad" value={sweepFrom} onChangeText={setSweepFrom} />
                </Field>
              </View>
              <View style={{ flex: 1 }}>
                <Field label="To Hz">
                  <TextField mono keyboardType="decimal-pad" value={sweepTo} onChangeText={setSweepTo} />
                </Field>
              </View>
            </Row>
            <LabeledStepper label="Seconds" value={sweepSecs} onChange={(v) => setSweepSecs(Math.max(1, Math.min(MAX_SWEEP, v)))} min={1} max={MAX_SWEEP} step={5} hint={`Up to ${MAX_SWEEP} seconds in the app (the website goes to 600).`} />
          </>
        )}
        <Segmented<Channel>
          label="Speaker / channel"
          value={channel}
          onChange={(v) => {
            setChannel(v);
            if (mode === "sweep" && playing) stop();
          }}
          options={[
            { value: "both", label: "Both" },
            { value: "left", label: "Left only" },
            { value: "right", label: "Right only" },
            { value: "alternate", label: "Alternate L/R" },
          ]}
        />
        <LabeledStepper label="Volume (%)" value={volume} onChange={setVolume} min={0} max={100} step={5} />
        {playing && actual && mode === "steady" && Math.abs(actual - freq) >= 0.01 ? <T variant="small">{`Playing ${actual.toFixed(2)} Hz: the loop holds whole waves, so the frequency is rounded slightly.`}</T> : null}
        <T variant="small">
          The phone renders the tone into a sound file and loops it, so a steady tone has no gaps. A sweep runs exponentially, spending equal time per octave, which is how speakers and hearing tests are usually checked. Phone speakers can&apos;t play very low tones, and what you can hear at the extremes depends on your speakers and your ears.
        </T>
      </Card>
    </View>
  );
}

/* ---------------------------------------------------------- Noise generator */

const INFO: Record<NoiseColor, { label: string; tone: string; text: string }> = {
  white: { label: "White", tone: "#FFFFFF", text: "Equal energy at every frequency: a bright hiss, like a detuned radio. Best at masking speech and sudden sounds." },
  pink: { label: "Pink", tone: PASTEL.pink, text: "Energy falls 3 dB per octave: softer and more balanced, like steady rain. A popular choice for sleep and focus." },
  brown: { label: "Brown", tone: PASTEL.peach, text: "Energy falls 6 dB per octave: a deep rumble, like a waterfall or a plane cabin. Easy on the ears for long sessions." },
};
const TIMERS = [0, 15, 30, 45, 60, 90, 120];

export function NoiseGenerator() {
  const c = useTheme();
  const player = usePlayer("noise");
  const [color, setColor] = useState<NoiseColor>("white");
  const [volume, setVolume] = useState(40);
  const [timer, setTimer] = useState(0);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [left, setLeft] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const fading = useRef(false);

  const stop = (fadeMs = 400) => {
    player.stop(fadeMs);
    try {
      player.current?.setActiveForLockScreen(false);
    } catch {
      /* not active */
    }
    setPlaying(false);
    setEndAt(null);
    fading.current = false;
  };
  const stopRef = useRef(stop);
  useEffect(() => {
    stopRef.current = stop;
  });

  const start = (col: NoiseColor = color) => {
    setBusy(true);
    later(async () => {
      try {
        await soundMode(true);
        const chans = renderNoiseLoop(col);
        fading.current = false;
        player.play(chans, { loop: true, volume: volume / 100, fadeInMs: 1500 });
        try {
          // Lock-screen controls keep it playing in the background (Android stops background audio after about 3 minutes without them).
          player.current?.setActiveForLockScreen(true, { title: `${INFO[col].label} noise`, artist: "KissThePDF" }, { showSeekForward: false, showSeekBackward: false });
        } catch {
          /* not supported here */
        }
        setPlaying(true);
        if (timer) {
          setEndAt(Date.now() + timer * 60_000);
          setLeft(timer * 60_000);
        }
      } finally {
        setBusy(false);
      }
    });
  };

  useEffect(() => {
    if (!fading.current) player.setVolume(volume / 100);
  }, [volume, player]);

  // Sleep timer: fade out over the last 30 seconds.
  useEffect(() => {
    if (endAt === null) return;
    const id = setInterval(() => {
      const l = endAt - Date.now();
      setLeft(Math.max(0, l));
      if (l <= 30_000 && !fading.current) {
        fading.current = true;
        player.rampTo(0, Math.max(500, l), () => stopRef.current(0));
      }
    }, 500);
    return () => clearInterval(id);
  }, [endAt, player]);

  const chooseColor = (col: NoiseColor) => {
    setColor(col);
    if (playing) start(col);
  };

  return (
    <View style={{ gap: 16 }}>
      <Card tint={INFO[color].tone} style={{ alignItems: "center", paddingVertical: 24 }}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: 80, flexDirection: "row", alignItems: "flex-end", gap: 5 }}>
          {Array.from({ length: 16 }, (_, i) => {
            const slope = color === "white" ? 1 : color === "pink" ? 1 - i / 22 : 1 - i / 17;
            return <View key={i} style={{ width: 11, height: `${Math.max(8, slope * 100)}%`, borderTopLeftRadius: 3, borderTopRightRadius: 3, borderWidth: 2, borderColor: c.onPastel, backgroundColor: c.onPastel, opacity: playing ? 0.85 : 0.5 }} />;
          })}
        </View>
        <Text style={{ fontFamily: FONT.display, fontSize: 30, color: c.onPastel }}>{INFO[color].label} noise</Text>
        <Button title={playing ? "Pause" : "Play"} icon={playing ? Pause : Play} kind={playing ? "secondary" : "primary"} busy={busy} onPress={() => (playing ? stop() : start())} style={{ minWidth: 160 }} />
        {endAt ? <T variant="bodyBold" color={c.onPastel}>{`Stops in ${countdownLabel(left)}`}</T> : null}
      </Card>
      <Card>
        <T variant="label">Colour</T>
        <Row gap={6}>
          {(Object.keys(INFO) as NoiseColor[]).map((col) => (
            <Chip key={col} label={INFO[col].label} active={color === col} onPress={() => chooseColor(col)} />
          ))}
        </Row>
        <T variant="small">{INFO[color].text}</T>
        <LabeledStepper label="Volume (%)" value={volume} onChange={setVolume} min={0} max={100} step={5} />
        <T variant="label">Sleep timer</T>
        <Row wrap gap={6}>
          {TIMERS.map((m) => (
            <Chip
              key={m}
              label={m ? `${m} min` : "Off"}
              active={timer === m}
              onPress={() => {
                setTimer(m);
                if (playing) {
                  fading.current = false;
                  player.setVolume(volume / 100);
                  setEndAt(m ? Date.now() + m * 60_000 : null);
                  setLeft(m * 60_000);
                }
              }}
            />
          ))}
        </Row>
        <T variant="small">The sound fades out gently over the last 30 seconds. It keeps playing with the screen locked, with controls on the lock screen.</T>
      </Card>
      <Notice>
        Generated on your phone: pink noise uses Paul Kellet&apos;s filter (accurate to within 0.05 dB), brown noise a leaky integrator. Each stereo channel is independent for a wider sound, and the 12-second loop is cross-faded so there is no seam. Keep the volume moderate, especially for babies (below about 50 dB, well away from the cot).
      </Notice>
    </View>
  );
}
