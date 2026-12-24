/**
 * Cryptography of the P2P file transfer, on top of WebRTC's own DTLS.
 *
 * 1. Key exchange with a commitment (like ZRTP): the receiver first sends
 *    SHA-256 of its ephemeral ECDH P-256 public key, the sender then sends its
 *    public key, and only then does the receiver reveal its key, which the
 *    sender checks against the commitment. Each side's key is therefore fixed
 *    before it sees the other's, so a man in the middle can't search for keys
 *    that make the two codes match.
 * 2. HKDF-SHA-256 over the ECDH secret, salted with the 256-bit link key and
 *    bound to both public keys, gives the AES-256-GCM session key and the
 *    6-digit verification code. Someone in the middle has to run a separate
 *    exchange with each side, so the two screens show different codes (a
 *    1 in 1,000,000 chance of a match), and without the link key nobody can
 *    derive the session key at all.
 * 3. Every frame after the handshake is AES-GCM encrypted. The 96-bit IV is
 *    the direction (1 byte), three zero bytes and a 64-bit frame counter, so it
 *    never repeats under one key; the frame type is authenticated as AAD. The
 *    counter is implicit (both sides count), so a dropped, repeated, reordered
 *    or reflected frame fails authentication.
 *
 * Pure Web Crypto, no DOM: runs in Node 20+ for the tests.
 */
import { concatBytes, constantTimeEqual, utf8 } from "../bytes";
import { msg } from "@/i18n/msg";

export const PROTOCOL_LABEL = "KissThePDF P2P v1";
export const PUBLIC_KEY_BYTES = 65; // uncompressed P-256 point
export const COMMIT_BYTES = 32;
export const TAG_BYTES = 16;

export type Role = "sender" | "receiver";
export const DIRECTION: Record<Role, number> = { sender: 1, receiver: 2 };

const subtle = () => globalThis.crypto.subtle;
const buf = (b: Uint8Array) => b as Uint8Array<ArrayBuffer>;

export type Ephemeral = { privateKey: CryptoKey; publicKey: Uint8Array };

export async function newEphemeral(): Promise<Ephemeral> {
  const pair = (await subtle().generateKey({ name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"])) as CryptoKeyPair;
  const raw = new Uint8Array(await subtle().exportKey("raw", pair.publicKey));
  return { privateKey: pair.privateKey, publicKey: raw };
}

export async function sha256(data: Uint8Array): Promise<Uint8Array> {
  return new Uint8Array(await subtle().digest("SHA-256", buf(data)));
}

/** The receiver's commitment to its public key. */
export function commitment(publicKey: Uint8Array): Promise<Uint8Array> {
  return sha256(concatBytes(utf8(`${PROTOCOL_LABEL} commit`), publicKey));
}

export async function checkCommitment(publicKey: Uint8Array, commit: Uint8Array): Promise<boolean> {
  return constantTimeEqual(await commitment(publicKey), commit);
}

export type Session = {
  /** AES-256-GCM key for every frame after the handshake (both directions; the IV keeps them apart). */
  key: CryptoKey;
  /** Six digits, e.g. "482913". Both people compare it before the transfer starts. */
  code: string;
};

/**
 * Both sides call this with their own private key and both public keys in
 * (sender, receiver) order. Throws if the peer's key isn't a valid P-256 point.
 */
export async function deriveSession(own: Ephemeral, senderPublic: Uint8Array, receiverPublic: Uint8Array, linkKey: Uint8Array): Promise<Session> {
  const peerPublic = constantTimeEqual(own.publicKey, senderPublic) ? receiverPublic : senderPublic;
  if (peerPublic.length !== PUBLIC_KEY_BYTES) throw new Error(msg("The other device sent a malformed key."));
  const peerKey = await subtle().importKey("raw", buf(peerPublic), { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await subtle().deriveBits({ name: "ECDH", public: peerKey }, own.privateKey, 256));
  const ikm = await subtle().importKey("raw", buf(shared), "HKDF", false, ["deriveBits", "deriveKey"]);
  const transcript = concatBytes(utf8(PROTOCOL_LABEL), senderPublic, receiverPublic);
  const info = (what: string) => buf(concatBytes(transcript, utf8(` ${what}`)));
  const key = await subtle().deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: buf(linkKey), info: info("frame key") },
    ikm,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
  const codeBits = new Uint8Array(await subtle().deriveBits({ name: "HKDF", hash: "SHA-256", salt: buf(linkKey), info: info("verification code") }, ikm, 64));
  return { key, code: codeFromBytes(codeBits) };
}

/** 8 bytes → 6 decimal digits. 2^64 mod 10^6 bias is below 10^-13. */
export function codeFromBytes(b: Uint8Array): string {
  let n = BigInt(0);
  for (const x of b) n = (n << BigInt(8)) | BigInt(x);
  return (n % BigInt(1_000_000)).toString().padStart(6, "0");
}

/** "482913" → "482 913" for reading aloud. */
export const formatCode = (code: string) => `${code.slice(0, 3)} ${code.slice(3)}`;

export function frameIv(direction: number, counter: number): Uint8Array {
  if (!Number.isSafeInteger(counter) || counter < 0) throw new Error(msg("Frame counter out of range."));
  const iv = new Uint8Array(12);
  iv[0] = direction;
  const view = new DataView(iv.buffer);
  view.setUint32(4, Math.floor(counter / 2 ** 32));
  view.setUint32(8, counter >>> 0);
  return iv;
}

const aad = (type: number) => buf(concatBytes(utf8(PROTOCOL_LABEL), Uint8Array.of(type)));

/** Encrypts one frame body. Output: ciphertext with the 16-byte tag appended. */
export async function seal(key: CryptoKey, direction: number, counter: number, type: number, plain: Uint8Array): Promise<Uint8Array> {
  const out = await subtle().encrypt({ name: "AES-GCM", iv: buf(frameIv(direction, counter)), additionalData: aad(type) }, key, buf(plain));
  return new Uint8Array(out);
}

/** Decrypts one frame body; throws if anything about it is wrong (key, counter, direction, type, bytes). */
export async function open(key: CryptoKey, direction: number, counter: number, type: number, sealed: Uint8Array): Promise<Uint8Array> {
  const out = await subtle().decrypt({ name: "AES-GCM", iv: buf(frameIv(direction, counter)), additionalData: aad(type) }, key, buf(sealed));
  return new Uint8Array(out);
}

/** Password for trystero's signaling encryption, derived from (not equal to) the link key. */
export async function signalingPassword(linkKey: Uint8Array): Promise<string> {
  const h = await sha256(concatBytes(utf8(`${PROTOCOL_LABEL} signaling`), linkKey));
  return Array.from(h, (x) => x.toString(16).padStart(2, "0")).join("");
}
