/**
 * Key pair generation (Web Crypto) and export to PEM, JWK and OpenSSH.
 *
 * OpenSSH encodings are built here from the JWK components:
 *  - public key line: "<type> <base64(blob)> <comment>" (RFC 4253 §6.6,
 *    RFC 5656 §3.1, RFC 8709 §4)
 *  - private key: the "openssh-key-v1" container from OpenSSH's PROTOCOL.key,
 *    unencrypted (cipher "none", kdf "none").
 */

import { concatBytes, fromBase64, toBase64, utf8 } from "./bytes";
import { msg } from "@/i18n/msg";

export type KeyAlgorithm = "ed25519" | "p256" | "p384" | "rsa2048" | "rsa3072" | "rsa4096";

export const KEY_ALGORITHMS: { value: KeyAlgorithm; label: string; hint: string }[] = [
  { value: "ed25519", label: "Ed25519", hint: msg("Modern, small and fast. The default for new SSH keys.") },
  { value: "p256", label: "ECDSA P-256", hint: msg("NIST curve, widely supported (TLS, JWT ES256, SSH).") },
  { value: "p384", label: "ECDSA P-384", hint: msg("Larger NIST curve (JWT ES384, CNSA guidance).") },
  { value: "rsa2048", label: "RSA 2048", hint: msg("Minimum acceptable RSA size today.") },
  { value: "rsa3072", label: "RSA 3072", hint: msg("About 128-bit security; good RSA default.") },
  { value: "rsa4096", label: "RSA 4096", hint: msg("Largest common size. Slow to generate.") },
];

/** The minimal JWK fields we read. */
export interface KeyJwk {
  kty: string;
  crv?: string;
  x?: string;
  y?: string;
  d?: string;
  n?: string;
  e?: string;
  p?: string;
  q?: string;
  dp?: string;
  dq?: string;
  qi?: string;
  [k: string]: unknown;
}

function generateParams(alg: KeyAlgorithm): { params: AlgorithmIdentifier | RsaHashedKeyGenParams | EcKeyGenParams; usages: KeyUsage[] } {
  switch (alg) {
    case "ed25519":
      return { params: { name: "Ed25519" }, usages: ["sign", "verify"] };
    case "p256":
      return { params: { name: "ECDSA", namedCurve: "P-256" }, usages: ["sign", "verify"] };
    case "p384":
      return { params: { name: "ECDSA", namedCurve: "P-384" }, usages: ["sign", "verify"] };
    default: {
      const modulusLength = Number(alg.slice(3));
      return {
        params: { name: "RSASSA-PKCS1-v1_5", modulusLength, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
        usages: ["sign", "verify"],
      };
    }
  }
}

/** True when this browser's Web Crypto can generate Ed25519 keys. */
export async function supportsEd25519(): Promise<boolean> {
  try {
    await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
    return true;
  } catch {
    return false;
  }
}

export interface GeneratedKeyPair {
  algorithm: KeyAlgorithm;
  publicJwk: KeyJwk;
  privateJwk: KeyJwk;
  spki: Uint8Array;
  pkcs8: Uint8Array;
}

export async function generateKeyPair(alg: KeyAlgorithm): Promise<GeneratedKeyPair> {
  const { params, usages } = generateParams(alg);
  let pair: CryptoKeyPair;
  try {
    pair = (await crypto.subtle.generateKey(params, true, usages)) as CryptoKeyPair;
  } catch (e) {
    if (alg === "ed25519") {
      throw new Error(msg("This browser can't create Ed25519 keys with Web Crypto yet. Update it (Chrome 137+, Firefox 129+, Safari 17+) or choose ECDSA P-256."));
    }
    throw e instanceof Error ? e : new Error(String(e));
  }
  const [publicJwk, privateJwk, spki, pkcs8] = await Promise.all([
    crypto.subtle.exportKey("jwk", pair.publicKey),
    crypto.subtle.exportKey("jwk", pair.privateKey),
    crypto.subtle.exportKey("spki", pair.publicKey),
    crypto.subtle.exportKey("pkcs8", pair.privateKey),
  ]);
  return {
    algorithm: alg,
    publicJwk: cleanJwk(publicJwk as KeyJwk),
    privateJwk: cleanJwk(privateJwk as KeyJwk),
    spki: new Uint8Array(spki),
    pkcs8: new Uint8Array(pkcs8),
  };
}

/** Drop browser-specific fields (ext, key_ops) so the JWK is portable. */
function cleanJwk(j: KeyJwk): KeyJwk {
  const { ext: _ext, key_ops: _ops, ...rest } = j;
  void _ext;
  void _ops;
  return rest as KeyJwk;
}

/** PEM armour, 64 characters per line (RFC 7468). */
export function toPem(der: Uint8Array, label: "PUBLIC KEY" | "PRIVATE KEY"): string {
  const b64 = toBase64(der).replace(/.{64}/g, "$&\n").replace(/\n$/, "");
  return `-----BEGIN ${label}-----\n${b64}\n-----END ${label}-----\n`;
}

// ---- SSH wire encoding (RFC 4251 §5) ----

const b64u = (s: string | undefined, what: string): Uint8Array => {
  if (!s) throw new Error(`The key is missing its "${what}" component.`);
  return fromBase64(s);
};

export function sshUint32(n: number): Uint8Array {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, n >>> 0);
  return b;
}

export function sshString(data: Uint8Array | string): Uint8Array {
  const bytes = typeof data === "string" ? utf8(data) : data;
  return concatBytes(sshUint32(bytes.length), bytes);
}

/** A positive big-endian integer as an SSH mpint: no leading zeros, a 0x00 prefix if the top bit is set. */
export function sshMpint(unsigned: Uint8Array): Uint8Array {
  let i = 0;
  while (i < unsigned.length && unsigned[i] === 0) i++;
  let v: Uint8Array = unsigned.slice(i);
  if (v.length && v[0] & 0x80) v = concatBytes(new Uint8Array([0]), v);
  return sshString(v);
}

function curveName(crv: string | undefined): "nistp256" | "nistp384" | "nistp521" {
  if (crv === "P-256") return "nistp256";
  if (crv === "P-384") return "nistp384";
  if (crv === "P-521") return "nistp521";
  throw new Error(`Unsupported curve ${crv ?? "(none)"}.`);
}

/** The OpenSSH key type name, e.g. "ssh-ed25519". */
export function sshKeyType(jwk: KeyJwk): string {
  if (jwk.kty === "OKP" && jwk.crv === "Ed25519") return "ssh-ed25519";
  if (jwk.kty === "EC") return `ecdsa-sha2-${curveName(jwk.crv)}`;
  if (jwk.kty === "RSA") return "ssh-rsa";
  throw new Error(`OpenSSH format isn't available for ${jwk.kty}${jwk.crv ? ` ${jwk.crv}` : ""} keys.`);
}

/** The public key blob that follows the type in an authorized_keys line. */
export function sshPublicBlob(jwk: KeyJwk): Uint8Array {
  const type = sshKeyType(jwk);
  if (type === "ssh-ed25519") return concatBytes(sshString(type), sshString(b64u(jwk.x, "x")));
  if (jwk.kty === "EC") {
    const q = concatBytes(new Uint8Array([4]), b64u(jwk.x, "x"), b64u(jwk.y, "y"));
    return concatBytes(sshString(type), sshString(curveName(jwk.crv)), sshString(q));
  }
  return concatBytes(sshString(type), sshMpint(b64u(jwk.e, "e")), sshMpint(b64u(jwk.n, "n")));
}

/** One authorized_keys line: "ssh-ed25519 AAAA… comment". */
export function sshPublicKeyLine(jwk: KeyJwk, comment = ""): string {
  const line = `${sshKeyType(jwk)} ${toBase64(sshPublicBlob(jwk))}`;
  const c = comment.replace(/[\r\n]+/g, " ").trim();
  return c ? `${line} ${c}` : line;
}

/** "SHA256:…" fingerprint, as `ssh-keygen -lf` prints it. */
export async function sshFingerprint(jwk: KeyJwk): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", sshPublicBlob(jwk) as BufferSource));
  return `SHA256:${toBase64(digest).replace(/=+$/, "")}`;
}

/** The private fields of one key inside the openssh-key-v1 private section. */
function sshPrivateFields(jwk: KeyJwk): Uint8Array {
  const type = sshKeyType(jwk);
  if (type === "ssh-ed25519") {
    const pub = b64u(jwk.x, "x");
    const seed = b64u(jwk.d, "d");
    // OpenSSH stores the 64-byte "secret key": 32-byte seed followed by the public key.
    return concatBytes(sshString(type), sshString(pub), sshString(concatBytes(seed, pub)));
  }
  if (jwk.kty === "EC") {
    const q = concatBytes(new Uint8Array([4]), b64u(jwk.x, "x"), b64u(jwk.y, "y"));
    return concatBytes(sshString(type), sshString(curveName(jwk.crv)), sshString(q), sshMpint(b64u(jwk.d, "d")));
  }
  return concatBytes(
    sshString(type),
    sshMpint(b64u(jwk.n, "n")),
    sshMpint(b64u(jwk.e, "e")),
    sshMpint(b64u(jwk.d, "d")),
    sshMpint(b64u(jwk.qi, "qi")),
    sshMpint(b64u(jwk.p, "p")),
    sshMpint(b64u(jwk.q, "q"))
  );
}

/**
 * Unencrypted OpenSSH private key ("-----BEGIN OPENSSH PRIVATE KEY-----").
 * `checkInt` is normally random; pass one only for reproducible tests.
 */
export function sshPrivateKey(privateJwk: KeyJwk, comment = "", checkInt?: number): string {
  if (!privateJwk.d) throw new Error("This is a public key; the private key is needed.");
  const check = checkInt ?? crypto.getRandomValues(new Uint32Array(1))[0];
  let priv = concatBytes(sshUint32(check), sshUint32(check), sshPrivateFields(privateJwk), sshString(comment.replace(/[\r\n]+/g, " ").trim()));
  // Pad with 1, 2, 3… to the cipher block size (8 for "none").
  const pad = (8 - (priv.length % 8)) % 8;
  priv = concatBytes(priv, Uint8Array.from({ length: pad }, (_, i) => i + 1));
  const body = concatBytes(
    utf8("openssh-key-v1\0"),
    sshString("none"),
    sshString("none"),
    sshString(new Uint8Array(0)),
    sshUint32(1),
    sshString(sshPublicBlob(privateJwk)),
    sshString(priv)
  );
  const b64 = toBase64(body).replace(/.{70}/g, "$&\n").replace(/\n$/, "");
  return `-----BEGIN OPENSSH PRIVATE KEY-----\n${b64}\n-----END OPENSSH PRIVATE KEY-----\n`;
}

// ---- Reading SSH structures back (used by tests and to self-check output) ----

export class SshReader {
  private o = 0;
  constructor(private readonly b: Uint8Array) {}
  get done() {
    return this.o >= this.b.length;
  }
  get remaining() {
    return this.b.slice(this.o);
  }
  uint32(): number {
    if (this.o + 4 > this.b.length) throw new Error("Truncated SSH data.");
    const v = new DataView(this.b.buffer, this.b.byteOffset + this.o, 4).getUint32(0);
    this.o += 4;
    return v;
  }
  bytes(): Uint8Array {
    const n = this.uint32();
    if (this.o + n > this.b.length) throw new Error("Truncated SSH data.");
    const v = this.b.slice(this.o, this.o + n);
    this.o += n;
    return v;
  }
  string(): string {
    return new TextDecoder().decode(this.bytes());
  }
  raw(n: number): Uint8Array {
    const v = this.b.slice(this.o, this.o + n);
    this.o += n;
    return v;
  }
}

/** Decode an unencrypted openssh-key-v1 file into its parts (for verification). */
export function parseSshPrivateKey(pem: string) {
  const m = /-----BEGIN OPENSSH PRIVATE KEY-----([\s\S]+?)-----END OPENSSH PRIVATE KEY-----/.exec(pem);
  if (!m) throw new Error("Not an OpenSSH private key.");
  const data = fromBase64(m[1]);
  const magic = new TextDecoder().decode(data.slice(0, 15));
  if (magic !== "openssh-key-v1\0") throw new Error("Bad magic.");
  const r = new SshReader(data.slice(15));
  const cipher = r.string();
  const kdf = r.string();
  const kdfOptions = r.bytes();
  const count = r.uint32();
  const publicBlob = r.bytes();
  const priv = new SshReader(r.bytes());
  const check1 = priv.uint32();
  const check2 = priv.uint32();
  const type = priv.string();
  return { cipher, kdf, kdfOptions, count, publicBlob, check1, check2, type, rest: priv.remaining, trailing: r.remaining };
}

/** Human description used in the UI. */
export function describeKey(alg: KeyAlgorithm): string {
  switch (alg) {
    case "ed25519":
      return "Ed25519 (EdDSA, 256-bit)";
    case "p256":
      return "ECDSA P-256 (secp256r1)";
    case "p384":
      return "ECDSA P-384 (secp384r1)";
    default:
      return `RSA ${alg.slice(3)}-bit, e = 65537`;
  }
}
