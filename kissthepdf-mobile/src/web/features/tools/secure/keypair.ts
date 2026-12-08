// @mobile-adapted from kissthepdf-web/src/features/tools/secure/keypair.ts (source sha256 85777d8ab49f).
// Changes for React Native: Hermes has no Web Crypto, so Ed25519 and ECDSA P-256/P-384 keys come from
// @noble/curves and their SPKI / PKCS#8 DER is written here with the same bytes Web Crypto exports; the
// fingerprint uses @noble/hashes. RSA isn't generated on the phone (RSA_NOTE). All encoders are the website's.
/**
 * Key pair generation (@noble/curves on the phone) and export to PEM, JWK and OpenSSH.
 *
 * OpenSSH encodings are built here from the JWK components:
 *  - public key line: "<type> <base64(blob)> <comment>" (RFC 4253 §6.6,
 *    RFC 5656 §3.1, RFC 8709 §4)
 *  - private key: the "openssh-key-v1" container from OpenSSH's PROTOCOL.key,
 *    unencrypted (cipher "none", kdf "none").
 */

import { ed25519 } from "@noble/curves/ed25519.js";
import { p256, p384 } from "@noble/curves/nist.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { concatBytes, fromBase64, fromHex, toBase64, toBase64Url, utf8 } from "@web/features/tools/secure/bytes";

export type KeyAlgorithm = "ed25519" | "p256" | "p384" | "rsa2048" | "rsa3072" | "rsa4096";

export const KEY_ALGORITHMS: { value: KeyAlgorithm; label: string; hint: string }[] = [
  { value: "ed25519", label: "Ed25519", hint: "Modern, small and fast. The default for new SSH keys." },
  { value: "p256", label: "ECDSA P-256", hint: "NIST curve, widely supported (TLS, JWT ES256, SSH)." },
  { value: "p384", label: "ECDSA P-384", hint: "Larger NIST curve (JWT ES384, CNSA guidance)." },
  { value: "rsa2048", label: "RSA 2048", hint: "Minimum acceptable RSA size today." },
  { value: "rsa3072", label: "RSA 3072", hint: "About 128-bit security; good RSA default." },
  { value: "rsa4096", label: "RSA 4096", hint: "Largest common size. Slow to generate." },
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

/** True when RSA keys can be made in the app. They can't: see RSA_NOTE. */
export const isPhoneAlgorithm = (alg: KeyAlgorithm): boolean => !alg.startsWith("rsa");

/** Why RSA is on the website only. */
export const RSA_NOTE =
  "RSA keys are made on the website. Phones run this app's code without Web Crypto, and finding RSA primes in plain JavaScript takes from several seconds to minutes on a phone. Use Ed25519 (what GitHub and OpenSSH recommend) or ECDSA here.";

/** Kept for parity with the website: @noble/curves always has Ed25519. */
export async function supportsEd25519(): Promise<boolean> {
  return true;
}

export interface GeneratedKeyPair {
  algorithm: KeyAlgorithm;
  publicJwk: KeyJwk;
  privateJwk: KeyJwk;
  spki: Uint8Array;
  pkcs8: Uint8Array;
}

const der = (hex: string) => fromHex(hex);
// DER prefixes, identical to what Web Crypto's exportKey("spki" | "pkcs8") writes.
// Ed25519: RFC 8410. ECDSA: RFC 5480 SPKI, and PKCS#8 wrapping an RFC 5915 ECPrivateKey with the public key in [1].
const ED_SPKI = der("302a300506032b6570032100");
const ED_PKCS8 = der("302e020100300506032b657004220420");
const EC = {
  p256: {
    crv: "P-256",
    size: 32,
    curve: p256,
    spki: der("3059301306072a8648ce3d020106082a8648ce3d030107034200"),
    pkcs8: [der("308187020100301306072a8648ce3d020106082a8648ce3d030107046d306b0201010420"), der("a144034200")],
  },
  p384: {
    crv: "P-384",
    size: 48,
    curve: p384,
    spki: der("3076301006072a8648ce3d020106052b81040022036200"),
    pkcs8: [der("3081b6020100301006072a8648ce3d020106052b8104002204819e30819b0201010430"), der("a164036200")],
  },
} as const;

/** Generates a key pair with @noble/curves (audited, pure JS) and the OS random source. */
export async function generateKeyPair(alg: KeyAlgorithm): Promise<GeneratedKeyPair> {
  if (alg === "ed25519") {
    const { secretKey, publicKey } = ed25519.keygen();
    const x = toBase64Url(publicKey);
    return {
      algorithm: alg,
      publicJwk: { kty: "OKP", crv: "Ed25519", x },
      privateJwk: { kty: "OKP", crv: "Ed25519", x, d: toBase64Url(secretKey) },
      spki: concatBytes(ED_SPKI, publicKey),
      pkcs8: concatBytes(ED_PKCS8, secretKey),
    };
  }
  if (alg === "p256" || alg === "p384") {
    const c = EC[alg];
    const { secretKey } = c.curve.keygen();
    const point = c.curve.getPublicKey(secretKey, false); // 0x04 || x || y
    const x = toBase64Url(point.slice(1, 1 + c.size));
    const y = toBase64Url(point.slice(1 + c.size));
    return {
      algorithm: alg,
      publicJwk: { kty: "EC", crv: c.crv, x, y },
      privateJwk: { kty: "EC", crv: c.crv, x, y, d: toBase64Url(secretKey) },
      spki: concatBytes(c.spki, point),
      pkcs8: concatBytes(c.pkcs8[0], secretKey, c.pkcs8[1], point),
    };
  }
  throw new Error(RSA_NOTE);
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
  const digest = sha256(sshPublicBlob(jwk));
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
