/**
 * YouTube links in the Video Player.
 *
 * The video plays in YouTube's own embedded player from the privacy-enhanced
 * domain (youtube-nocookie.com), loaded only after the person pastes a link.
 * We never load YouTube's script into our page: the player is driven with the
 * same postMessage protocol YouTube's IFrame API uses ("listening" handshake,
 * "command" messages in, "infoDelivery" / "onStateChange" messages out), so the
 * only CSP change is a frame-src entry. Per YouTube's terms the player is never
 * covered, its audio is never processed and ads are never blocked.
 */
import { makeTranslate, type Translate } from "@/i18n/format";


export const YT_EMBED_ORIGIN = "https://www.youtube-nocookie.com";

const ID = /^[A-Za-z0-9_-]{11}$/;

export interface YouTubeRef {
  id: string;
  /** Start time in seconds (from t= / start=), 0 if none. */
  start: number;
}

/** "1h2m3s", "90s", "90" → seconds. */
export function parseYtTime(t: string | null | undefined): number {
  if (!t) return 0;
  const s = t.trim();
  if (/^\d+(\.\d+)?$/.test(s)) return Math.floor(Number(s));
  const m = s.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
  if (!m || !s) return 0;
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

/**
 * The video in a YouTube link, or null. Accepts watch?v=, youtu.be/, shorts/,
 * embed/, live/ and v/ links (with or without https:// and www./m./music.),
 * and a bare 11-character video id.
 */
export function parseYouTube(input: string): YouTubeRef | null {
  const raw = input.trim();
  if (!raw) return null;
  if (ID.test(raw)) return { id: raw, start: 0 };
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, "");
  const start = parseYtTime(url.searchParams.get("t") ?? url.searchParams.get("start") ?? url.hash.match(/t=([^&]+)/)?.[1]);
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.split("/")[1] ?? null;
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "watch") id = url.searchParams.get("v");
    else if (["shorts", "embed", "live", "v"].includes(parts[0] ?? "")) id = parts[1] ?? null;
  }
  return id && ID.test(id) ? { id, start } : null;
}

/** The embed URL: privacy-enhanced domain, JS control on, related videos limited to the same channel, inline on iPhone. */
export function embedUrl(ref: YouTubeRef, origin: string): string {
  const q = new URLSearchParams({
    enablejsapi: "1",
    origin,
    rel: "0",
    playsinline: "1",
    iv_load_policy: "3",
    autoplay: "1",
  });
  if (ref.start > 0) q.set("start", String(ref.start));
  return `${YT_EMBED_ORIGIN}/embed/${ref.id}?${q.toString()}`;
}

/** YouTube player states. */
export const YT_STATE = { unstarted: -1, ended: 0, playing: 1, paused: 2, buffering: 3, cued: 5 } as const;

export interface YtInfo {
  currentTime?: number;
  duration?: number;
  playerState?: number;
  playbackRate?: number;
  availablePlaybackRates?: number[];
  volume?: number;
  muted?: boolean;
  videoData?: { title?: string; author?: string; video_id?: string };
}

export type YtEvent =
  | { kind: "ready" }
  | { kind: "info"; info: YtInfo }
  | { kind: "state"; state: number }
  | { kind: "error"; code: number };

/** Parse one message from the player iframe (a JSON string). Anything else → null. */
export function readYtMessage(data: unknown): YtEvent | null {
  let msg: unknown = data;
  if (typeof data === "string") {
    try {
      msg = JSON.parse(data);
    } catch {
      return null;
    }
  }
  if (!msg || typeof msg !== "object") return null;
  const m = msg as { event?: unknown; info?: unknown };
  switch (m.event) {
    case "onReady":
      return { kind: "ready" };
    case "initialDelivery":
    case "infoDelivery":
      return m.info && typeof m.info === "object" ? { kind: "info", info: m.info as YtInfo } : null;
    case "onStateChange":
      return typeof m.info === "number" ? { kind: "state", state: m.info } : null;
    case "onError":
      return typeof m.info === "number" ? { kind: "error", code: m.info } : null;
    default:
      return null;
  }
}

/** What a YouTube error code means, in words a person can act on. */
export function ytErrorText(code: number, t: Translate = makeTranslate(undefined)): string {
  if (code === 2) return t("That link doesn't point to a valid video.");
  if (code === 5) return t("This video can't play in an embedded player in this browser.");
  if (code === 100) return t("This video was removed or made private.");
  if (code === 101 || code === 150) return t("The owner of this video doesn't allow it to play on other websites. Open it on YouTube instead.");
  if (code === 153) return t("YouTube refused to load the player because the page address wasn't sent. Check that your browser or an extension isn't blocking referrers.");
  return t("YouTube couldn't play this video (error {code}).", { code: String(code) });
}

export const ytCommand = (func: string, args: unknown[] = []) => JSON.stringify({ event: "command", func, args, id: 1, channel: "widget" });
export const ytListening = () => JSON.stringify({ event: "listening", id: 1, channel: "widget" });

/** Nearest speed YouTube offers for this video (it allows 0.25×–2× on most videos). */
export function nearestRate(want: number, rates: number[] | undefined): number {
  const list = rates?.length ? rates : [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
  return list.reduce((best, r) => (Math.abs(r - want) < Math.abs(best - want) ? r : best), list[0]);
}

/** A timestamped note, kept on this device per video. */
export interface YtNote {
  t: number;
  text: string;
}

const NOTES_KEY = (id: string) => `kp-yt-notes:${id}`;
const POS_KEY = (id: string) => `kp-yt-pos:${id}`;

export function loadNotes(id: string, store: Pick<Storage, "getItem"> = localStorage): YtNote[] {
  try {
    const v = JSON.parse(store.getItem(NOTES_KEY(id)) ?? "[]");
    return Array.isArray(v) ? v.filter((n) => typeof n?.t === "number" && typeof n?.text === "string") : [];
  } catch {
    return [];
  }
}

export function saveNotes(id: string, notes: YtNote[], store: Pick<Storage, "setItem" | "removeItem"> = localStorage) {
  try {
    if (notes.length) store.setItem(NOTES_KEY(id), JSON.stringify(notes));
    else store.removeItem(NOTES_KEY(id));
  } catch {
    /* storage full or blocked */
  }
}

/** Resume point worth offering: not in the first 15 s or the last 20 s. */
export function loadResume(id: string, duration: number, store: Pick<Storage, "getItem"> = localStorage): number | null {
  const t = Number(store.getItem(POS_KEY(id)));
  if (!Number.isFinite(t) || t < 15) return null;
  if (duration > 0 && t > duration - 20) return null;
  return t;
}

export function saveResume(id: string, t: number, store: Pick<Storage, "setItem"> = localStorage) {
  try {
    store.setItem(POS_KEY(id), String(Math.floor(t)));
  } catch {
    /* ignore */
  }
}

/** Notes as Markdown with links that open YouTube at each moment. */
export function notesMarkdown(title: string, id: string, notes: YtNote[]): string {
  const stamp = (t: number) => {
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = Math.floor(t % 60);
    return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
  };
  const lines = [...notes].sort((a, b) => a.t - b.t).map((n) => `- [${stamp(n.t)}](https://www.youtube.com/watch?v=${id}&t=${Math.floor(n.t)}s) ${n.text}`);
  return `# ${title || "YouTube video"}\n\nhttps://www.youtube.com/watch?v=${id}\n\n${lines.join("\n")}\n`;
}
