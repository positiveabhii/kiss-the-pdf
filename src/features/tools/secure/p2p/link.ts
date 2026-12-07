/**
 * The share link of the P2P file transfer: `<origin>/<slug>#<roomId>.<key>`.
 *
 * Everything after `#` is the URL fragment, which browsers never send to any
 * server (not ours, not the relays). The room id names the meeting point on the
 * public signaling relays; the key is a random 256-bit secret that encrypts the
 * signaling messages and every file chunk. Both are Base64url without padding.
 * Pure, no DOM, testable in Node.
 */
import { fromBase64, toBase64Url } from "../bytes";

export const ROOM_ID_BYTES = 16;
export const LINK_KEY_BYTES = 32;

/** What both devices need to find each other and to encrypt the transfer. */
export type ShareSecret = { roomId: string; key: Uint8Array };

const ROOM_RE = /^[A-Za-z0-9_-]{22}$/; // 16 bytes
const KEY_RE = /^[A-Za-z0-9_-]{43}$/; // 32 bytes

/** A fresh random room id and key from the browser's secure random generator. */
export function newShareSecret(): ShareSecret {
  const room = crypto.getRandomValues(new Uint8Array(ROOM_ID_BYTES));
  const key = crypto.getRandomValues(new Uint8Array(LINK_KEY_BYTES));
  return { roomId: toBase64Url(room), key };
}

/** The fragment (without `#`) that carries a secret. */
export function encodeFragment(secret: ShareSecret): string {
  return `${secret.roomId}.${toBase64Url(secret.key)}`;
}

/** The full link the sender shares. `path` is the tool's page, e.g. "/p2p-file-transfer". */
export function shareLink(origin: string, path: string, secret: ShareSecret): string {
  return `${origin.replace(/\/+$/, "")}${path}#${encodeFragment(secret)}`;
}

export type FragmentResult = { kind: "none" } | { kind: "invalid" } | { kind: "ok"; secret: ShareSecret } | { kind: "offer"; code: string };

/**
 * Reads `location.hash` (with or without the leading `#`). An empty fragment
 * means "no link" (send mode); `o=<code>` is a no-relay offer (manual.ts);
 * anything else that isn't a complete room id and key is reported as invalid
 * so the page can say the link was cut short.
 */
export function parseFragment(hash: string): FragmentResult {
  const text = hash.replace(/^#/, "").trim();
  if (!text) return { kind: "none" };
  if (text.startsWith("o=")) return /^o=[A-Za-z0-9_-]{40,}$/.test(text) ? { kind: "offer", code: `ktp-${text.slice(2)}` } : { kind: "invalid" };
  const [room, key, ...rest] = text.split(".");
  if (rest.length || !room || !key || !ROOM_RE.test(room) || !KEY_RE.test(key)) return { kind: "invalid" };
  const bytes = fromBase64(key);
  if (bytes.length !== LINK_KEY_BYTES) return { kind: "invalid" };
  return { kind: "ok", secret: { roomId: room, key: bytes } };
}
