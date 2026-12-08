/* eslint-disable import/namespace -- expo-notifications re-exports its enums with `export *`, which this rule can't follow (TypeScript checks them). */
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Linking, Platform } from "react-native";

/*
 * Local scheduled notifications for the timers (Countdown Timer, Pomodoro,
 * Countdown to Date), so they alert while the app is in the background or
 * closed. Nothing leaves the phone: these are local notifications, scheduled
 * with the operating system; there is no push service.
 *
 * Permission is asked only when the person turns alerts on. The ids of
 * scheduled notifications are kept in AsyncStorage by key, so resetting a
 * timer (or turning its alert off) cancels the right ones even after the app
 * was restarted.
 */

const CHANNEL = "timers";
const STORE = "kp-timer-alerts";

/** What kind of alert this is. Running timers ring inside the app while it is open, so their notification is hidden then. */
type Kind = "timer" | "date";

Notifications.setNotificationHandler({
  handleNotification: async (n) => {
    const kind = (n.request.content.data as { kind?: Kind } | undefined)?.kind;
    // In the app, an open timer screen already rings and shows "Time's up", so don't show it twice.
    const show = kind !== "timer";
    return { shouldShowBanner: show, shouldShowList: show, shouldPlaySound: show, shouldSetBadge: false };
  },
});

let channelReady: Promise<void> | null = null;
/** Android 8+: the channel must exist before scheduling, and (Android 13+) before the permission prompt can appear. */
function ensureChannel(): Promise<void> {
  if (Platform.OS !== "android") return Promise.resolve();
  channelReady ??= Notifications.setNotificationChannelAsync(CHANNEL, {
    name: "Timers and countdowns",
    description: "Countdown timer, Pomodoro and countdown-to-date alerts",
    importance: Notifications.AndroidImportance.HIGH,
    sound: "default",
    vibrationPattern: [0, 400, 200, 400, 200, 400],
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  }).then(() => undefined);
  return channelReady;
}

export type AlertPermission = "granted" | "denied" | "blocked";

function granted(p: Notifications.NotificationPermissionsStatus): boolean {
  if (p.granted) return true;
  const s = p.ios?.status;
  return s === Notifications.IosAuthorizationStatus.AUTHORIZED || s === Notifications.IosAuthorizationStatus.PROVISIONAL || s === Notifications.IosAuthorizationStatus.EPHEMERAL;
}

/** Current permission, without asking. */
export async function alertPermission(): Promise<AlertPermission> {
  try {
    const p = await Notifications.getPermissionsAsync();
    return granted(p) ? "granted" : p.canAskAgain ? "denied" : "blocked";
  } catch {
    return "blocked";
  }
}

/** Asks for permission to show notifications (call only when the person turns alerts on). */
export async function requestAlerts(): Promise<AlertPermission> {
  try {
    await ensureChannel();
    const now = await Notifications.getPermissionsAsync();
    if (granted(now)) return "granted";
    if (!now.canAskAgain) return "blocked";
    const p = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
    return granted(p) ? "granted" : p.canAskAgain ? "denied" : "blocked";
  } catch {
    return "blocked";
  }
}

export const openNotificationSettings = () => Linking.openSettings().catch(() => {});

async function readIds(): Promise<Record<string, string[]>> {
  try {
    const raw = await AsyncStorage.getItem(STORE);
    const v = raw ? (JSON.parse(raw) as unknown) : {};
    return v && typeof v === "object" ? (v as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}
async function writeIds(ids: Record<string, string[]>) {
  await AsyncStorage.setItem(STORE, JSON.stringify(ids)).catch(() => {});
}

/** Serialises schedule/cancel calls so a quick reset after a start can't leave a stray notification. */
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const next = queue.then(fn, fn);
  queue = next.catch(() => {});
  return next;
}

async function cancelIds(key: string, ids: Record<string, string[]>) {
  for (const id of ids[key] ?? []) await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
  delete ids[key];
}

/** Cancels every notification scheduled under `key` (a timer was paused, reset or closed). */
export function cancelAlerts(key: string): Promise<void> {
  return serial(async () => {
    const ids = await readIds();
    if (!ids[key]?.length) return;
    await cancelIds(key, ids);
    await writeIds(ids);
  });
}

export type Alert = { at: number; title: string; body: string };

/**
 * Replaces the notifications under `key` with `alerts` (each at its own time).
 * Times in the past are skipped. Does nothing without permission; returns how many were scheduled.
 */
export function scheduleAlerts(key: string, kind: Kind, alerts: Alert[]): Promise<number> {
  return serial(async () => {
    const ids = await readIds();
    await cancelIds(key, ids);
    let n = 0;
    if ((await alertPermission()) === "granted") {
      await ensureChannel();
      const out: string[] = [];
      for (const a of alerts) {
        if (a.at <= Date.now() + 500) continue;
        try {
          out.push(
            await Notifications.scheduleNotificationAsync({
              content: { title: a.title, body: a.body, sound: "default", data: { kind, key }, priority: Notifications.AndroidNotificationPriority.MAX },
              trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: a.at, channelId: CHANNEL },
            })
          );
        } catch {
          /* the system refused this one (for example too many scheduled) */
        }
      }
      if (out.length) ids[key] = out;
      n = out.length;
    }
    await writeIds(ids);
    return n;
  });
}

/** One-line note shown under the alert switch. */
export function alertNote(p: AlertPermission | null): string {
  if (p === "blocked") return "Notifications are turned off for KissThePDF in your phone's settings, so the alert can't be shown. Open Settings to allow them.";
  if (p === "denied") return "Without permission the alert only rings while the app is open.";
  return Platform.OS === "android"
    ? "A notification alerts you even when the app is in the background or closed. When the phone has been idle for a while, Android may deliver it a few minutes late."
    : "A notification alerts you even when the app is in the background or closed (with the sound of your phone's notification setting).";
}
