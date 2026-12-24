/**
 * Codes for connecting without any signaling relay: the sender shows an offer
 * code (its WebRTC offer plus the 256-bit link key), the receiver enters it
 * and shows an answer code back. ICE gathering is finished before a code is
 * shown (no trickle), so one code each way is all it takes.
 *
 * Code = "ktp-" + Base64url([kind][version][compression][key if offer][SDP]),
 * where the SDP is compressed with raw DEFLATE when the browser has
 * CompressionStream. The offer can also travel as a link with the code in the
 * fragment (`#o=<code>`), so a phone's camera app can open it directly.
 * Pure, no DOM (CompressionStream, Blob and Response exist in Node 18+).
 */
import { concatBytes, fromBase64, fromUtf8, toBase64Url, utf8 } from "../bytes";
import { LINK_KEY_BYTES } from "./link";
import { msg } from "@/i18n/msg";

const PREFIX = "ktp-";
const OFFER = 0x4f; // "O"
const ANSWER = 0x41; // "A"
const VERSION = 1;
const RAW = 0;
const DEFLATE = 1;
const MAX_SDP = 64 * 1024;

export class CodeError extends Error {}

const canCompress = () => typeof CompressionStream === "function" && typeof DecompressionStream === "function";

async function pipe(data: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([data as Uint8Array<ArrayBuffer>]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

async function pack(kind: number, key: Uint8Array | null, sdp: string): Promise<string> {
  const plain = utf8(sdp);
  const compress = canCompress();
  const body = compress ? await pipe(plain, new CompressionStream("deflate-raw")) : plain;
  return PREFIX + toBase64Url(concatBytes(Uint8Array.of(kind, VERSION, compress ? DEFLATE : RAW), key ?? new Uint8Array(0), body));
}

/** Pulls the code out of pasted text: the bare code (even wrapped over lines), or a link that carries it as `#o=…`. */
export function extractCode(text: string): string {
  // Codes are often pasted wrapped over several lines: whitespace inside a code is ignored.
  const t = text.trim();
  const link = /#o=([A-Za-z0-9_\s-]+)/.exec(t);
  if (link) return PREFIX + link[1].replace(/\s+/g, "");
  const at = t.indexOf(PREFIX);
  if (at < 0) return t.replace(/\s+/g, "");
  return (/^ktp-[A-Za-z0-9_\s-]+/.exec(t.slice(at))?.[0] ?? PREFIX).replace(/\s+/g, "");
}

async function unpack(text: string, expected: number): Promise<{ key: Uint8Array | null; sdp: string }> {
  const code = extractCode(text);
  if (!code.startsWith(PREFIX)) throw new CodeError(msg("That isn't a code from this tool. Copy the whole code, starting with ktp-."));
  let bytes: Uint8Array;
  try {
    bytes = fromBase64(code.slice(PREFIX.length));
  } catch {
    throw new CodeError(msg("The code is damaged. Copy it again, all of it."));
  }
  if (bytes.length < 4) throw new CodeError(msg("The code is too short. Copy it again, all of it."));
  const [kind, version, compression] = bytes;
  if (kind !== OFFER && kind !== ANSWER) throw new CodeError(msg("That isn't a code from this tool."));
  if (kind !== expected) {
    throw new CodeError(
      expected === ANSWER
        ? msg("That is your own offer code. Paste the answer code that the receiving device shows.")
        : msg("That is an answer code. On this device, paste the offer code from the sending device.")
    );
  }
  if (version !== VERSION) throw new CodeError(msg("The code comes from a different version of this tool. Reload both pages and start again."));
  let at = 3;
  let key: Uint8Array | null = null;
  if (kind === OFFER) {
    if (bytes.length < at + LINK_KEY_BYTES + 1) throw new CodeError(msg("The code is cut short. Copy it again, all of it."));
    key = bytes.slice(at, at + LINK_KEY_BYTES);
    at += LINK_KEY_BYTES;
  }
  let sdpBytes = bytes.subarray(at);
  if (compression === DEFLATE) {
    if (!canCompress()) throw new CodeError(msg("This browser can't read compressed codes. Update it, or use the link instead."));
    try {
      sdpBytes = await pipe(sdpBytes, new DecompressionStream("deflate-raw"));
    } catch {
      throw new CodeError(msg("The code is damaged or cut short. Copy it again, all of it."));
    }
  } else if (compression !== RAW) throw new CodeError(msg("That isn't a code from this tool."));
  if (sdpBytes.length > MAX_SDP) throw new CodeError(msg("The code is too large to be a connection code."));
  let sdp: string;
  try {
    sdp = fromUtf8(sdpBytes);
  } catch {
    throw new CodeError(msg("The code is damaged. Copy it again, all of it."));
  }
  if (!sdp.startsWith("v=0")) throw new CodeError(msg("The code is damaged. Copy it again, all of it."));
  return { key, sdp };
}

export const encodeOffer = (key: Uint8Array, sdp: string) => pack(OFFER, key, sdp);
export const encodeAnswer = (sdp: string) => pack(ANSWER, null, sdp);

export async function decodeOffer(text: string): Promise<{ key: Uint8Array; sdp: string }> {
  const { key, sdp } = await unpack(text, OFFER);
  return { key: key!, sdp };
}

export async function decodeAnswer(text: string): Promise<string> {
  return (await unpack(text, ANSWER)).sdp;
}

/** The offer as a link: opening it on the other device starts the receiving side with the code filled in. */
export function offerLink(origin: string, path: string, code: string): string {
  return `${origin.replace(/\/+$/, "")}${path}#o=${code.slice(PREFIX.length)}`;
}
