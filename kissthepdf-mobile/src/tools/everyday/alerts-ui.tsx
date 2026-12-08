import { useEffect, useState } from "react";
import { View } from "react-native";
import { Settings } from "lucide-react-native";
import { alertNote, alertPermission, openNotificationSettings, requestAlerts, type AlertPermission } from "@/lib/timer-alerts";
import { SoundPlayer, soundMode } from "@/tools/sound/player";
import { renderAlarm } from "@/tools/sound/synth";
import { Button, T, Toggle } from "@/ui/primitives";
import { usePersisted } from "./time-ui";

/** The website's alarm (pairs of 880 Hz beeps), played with expo-audio. One player per screen, released on close. */
export function useAlarmSound() {
  const [player] = useState(() => new SoundPlayer("alarm"));
  useEffect(() => () => player.dispose(), [player]);
  return {
    /** `count` pairs of beeps; with `loop`, repeats (beeps, short pause) until stopped. */
    play: (volume: number, count = 4, loop = false) => {
      soundMode(false).then(() => {
        try {
          player.play([renderAlarm(count, loop ? 0.5 : 0.1)], { loop, volume });
        } catch {
          /* no audio output */
        }
      });
    },
    stop: () => player.stop(0),
  };
}

const isBool = (v: unknown): v is boolean => typeof v === "boolean";

/**
 * "Alert me with a notification" switch, remembered per tool. Permission is
 * asked only when it is switched on; if refused, the switch turns back off
 * and says why.
 */
export function useAlertSwitch(key: string, label = "Notify me when time is up, even if the app is closed"): { on: boolean; view: React.ReactNode } {
  const [on, setOn] = usePersisted<boolean>(`kp-alerts-${key}`, false, isBool);
  const [perm, setPerm] = useState<AlertPermission | null>(null);
  useEffect(() => {
    if (on) alertPermission().then((p) => {
      setPerm(p);
      if (p !== "granted") setOn(false);
    });
  }, [on, setOn]);
  const change = async (v: boolean) => {
    if (!v) return setOn(false);
    const p = await requestAlerts();
    setPerm(p);
    setOn(p === "granted");
  };
  const view = (
    <View style={{ gap: 6 }}>
      <Toggle label={label} checked={on} onChange={(v) => void change(v)} />
      <T variant="small">{on ? alertNote("granted") : perm && perm !== "granted" ? alertNote(perm) : "Turn this on to get a phone notification. KissThePDF asks for permission first."}</T>
      {perm === "blocked" ? <Button small kind="secondary" icon={Settings} title="Open Settings" onPress={openNotificationSettings} /> : null}
    </View>
  );
  return { on: on && perm !== "blocked" && perm !== "denied", view };
}
