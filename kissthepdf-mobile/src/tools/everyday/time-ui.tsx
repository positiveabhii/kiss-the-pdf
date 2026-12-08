import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, AppState, Modal, Pressable, ScrollView, Text, Vibration, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Globe, Search, X } from "lucide-react-native";
import { searchZones } from "@web/features/tools/everyday/tz-core";
import { useTheme } from "@/theme/theme";
import { FONT, RADIUS, SPACE } from "@/theme/tokens";
import { IconButton, inputStyle, T, TextField } from "@/ui/primitives";
import { availableZones } from "./zones";

/** Shared pieces for the clock and timer screens (mobile version of the website's everyday/shared.tsx). */

/**
 * Current time in ms, refreshed every `interval` ms (aligned to the tick) and
 * immediately when the app comes back to the foreground. 0 until mounted.
 */
export function useNow(interval = 1000, enabled = true): number {
  const [now, setNow] = useState(() => (enabled ? Date.now() : 0));
  useEffect(() => {
    if (!enabled) return;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const n = Date.now();
      setNow(n);
      t = setTimeout(tick, interval - (n % interval) + 2);
    };
    tick();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") {
        clearTimeout(t);
        tick();
      }
    });
    return () => {
      clearTimeout(t);
      sub.remove();
    };
  }, [interval, enabled]);
  return now;
}

/** Re-render when the app returns to the foreground (timers recompute from their end timestamps). */
export function useForeground(onActive: () => void) {
  const cb = useRef(onActive);
  useEffect(() => {
    cb.current = onActive;
  });
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => s === "active" && cb.current());
    return () => sub.remove();
  }, []);
}

/** State remembered on this device (AsyncStorage). `valid` guards against old or damaged values. */
export function usePersisted<T>(key: string, initial: T, valid: (v: unknown) => v is T): [T, (v: T | ((p: T) => T)) => void] {
  const [value, setValue] = useState<T>(initial);
  const loaded = useRef(false);
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (!live || !raw) return;
        const v = JSON.parse(raw) as unknown;
        if (valid(v)) setValue(v);
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
      });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
  }, [key, value]);
  return [value, setValue];
}

/** Time's up: a strong vibration pattern, a haptic, and a screen-reader announcement. */
export function alarm(message: string, long = true) {
  try {
    Vibration.vibrate(long ? [0, 400, 200, 400, 200, 400, 600, 400, 200, 400, 200, 400] : [0, 300, 150, 300]);
  } catch {
    /* no vibrator */
  }
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  AccessibilityInfo.announceForAccessibility(message);
}

export function stopAlarm() {
  try {
    Vibration.cancel();
  } catch {
    /* nothing to stop */
  }
}

export const tap = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

/** A big monospaced time readout. */
export function BigTime({ text, size = 56, label, color }: { text: string; size?: number; label?: string; color?: string }) {
  const c = useTheme();
  return (
    <Text
      accessibilityRole="timer"
      accessibilityLabel={label ? `${label}: ${text}` : text}
      adjustsFontSizeToFit
      numberOfLines={1}
      style={{ fontFamily: "Menlo", fontWeight: "700", fontSize: size, color: color ?? c.ink, textAlign: "center", fontVariant: ["tabular-nums"] }}
    >
      {text}
    </Text>
  );
}

/** Search any city, country, abbreviation (IST, PST) or IANA zone, and pick it. */
export function ZonePicker({ title = "Add a city", onPick, current }: { title?: string; onPick: (zone: string, label: string) => void; current?: string }) {
  const c = useTheme();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const zones = useMemo(() => (open ? availableZones() : []), [open]);
  const results = useMemo(() => (open ? searchZones(q, zones, 60).filter((o) => zones.includes(o.zone)) : []), [open, q, zones]);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={current ? `${title}: ${current}` : title}
        onPress={() => {
          setQ("");
          setOpen(true);
        }}
        style={[inputStyle(c), { flexDirection: "row", alignItems: "center", gap: 8 }]}
      >
        <Search size={16} color={c.inkSoft} />
        <T style={{ flex: 1 }} numberOfLines={1} color={current ? c.ink : c.inkMuted}>
          {current ?? "City, country, IST, PST, Europe/Paris…"}
        </T>
      </Pressable>
      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: SPACE.lg }}>
            <T variant="title">{title}</T>
            <IconButton icon={X} label="Close" onPress={() => setOpen(false)} />
          </View>
          <View style={{ paddingHorizontal: SPACE.lg, paddingBottom: SPACE.sm }}>
            <TextField autoFocus value={q} onChangeText={setQ} placeholder="Search: Mumbai, Germany, PST, Asia/Tokyo…" autoCapitalize="none" accessibilityLabel="Search time zones" returnKeyType="search" />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: SPACE.lg, paddingBottom: 40, gap: 8 }}>
            {results.map((o) => (
              <Pressable
                key={`${o.zone}|${o.label}`}
                accessibilityRole="button"
                accessibilityLabel={`${o.label}, ${o.detail}`}
                onPress={() => {
                  onPick(o.zone, o.label);
                  setOpen(false);
                }}
                style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: RADIUS.md, borderWidth: 2, borderColor: c.borderSubtle, backgroundColor: pressed ? c.accentSoft : c.surface })}
              >
                <Globe size={18} color={c.inkSoft} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: FONT.bodyBold, fontSize: 15, color: c.ink }}>{o.label}</Text>
                  <T variant="small" numberOfLines={1}>
                    {o.detail}
                  </T>
                </View>
              </Pressable>
            ))}
            {results.length === 0 ? <T variant="small">No match. Try a big city nearby, a country, or an IANA name such as America/Chicago.</T> : null}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </>
  );
}

/** Simple validators for persisted lists. */
export const isZoneList = (v: unknown): v is { zone: string; label: string }[] =>
  Array.isArray(v) && v.every((x) => x && typeof (x as { zone?: unknown }).zone === "string" && typeof (x as { label?: unknown }).label === "string");
