// Copied from kissthepdf-web/src/features/tools/developer/jwt-core.ts by scripts/sync-from-web.mjs (source sha256 e8be65685913).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * JSON Web Tokens (RFC 7519 / JWS RFC 7515 / JWA RFC 7518) with Web Crypto:
 * decode, verify and sign HS*, RS*, PS*, ES* and EdDSA (Ed25519).
 * Pure and environment-agnostic (browser or Node 20+).
 */

export const JWT_ALGS = ["HS256", "HS384", "HS512", "RS256", "RS384", "RS512", "PS256", "PS384", "PS512", "ES256", "ES384", "ES512", "EdDSA"] as const;
export type JwtAlg = (typeof JWT_ALGS)[number];

export function isJwtAlg(a: unknown): a is JwtAlg {
  return typeof a === "string" && (JWT_ALGS as readonly string[]).includes(a);
}

export const algFamily = (alg: JwtAlg): "HS" | "RS" | "PS" | "ES" | "EdDSA" => (alg === "EdDSA" ? "EdDSA" : (alg.slice(0, 2) as "HS" | "RS" | "PS" | "ES"));

// ---------------------------------------------------------------- base64url

export function base64UrlEncode(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function base64UrlDecode(s: string, what = "Segment"): Uint8Array {
  const clean = s.replace(/\s+/g, "");
  if (/[^A-Za-z0-9\-_+/=]/.test(clean)) throw new Error(`${what} contains characters that are not Base64URL.`);
  let b64 = clean.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  if (b64.length % 4 === 1) throw new Error(`${what} has an impossible Base64URL length (${clean.length}). It was probably cut off when copied.`);
  b64 += "=".repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

const utf8 = new TextEncoder();
const utf8Strict = new TextDecoder("utf-8", { fatal: true });

export const textToBase64Url = (s: string) => base64UrlEncode(utf8.encode(s));

// ---------------------------------------------------------------- decode

export type DecodedJwt = {
  header: Record<string, unknown>;
  payload: Record<string, unknown> | string;
  headerJson: string;
  payloadJson: string;
  signature: Uint8Array;
  signingInput: string;
  parts: [string, string, string];
};

function parseSegment(seg: string, what: string): { value: unknown; raw: string } {
  const bytes = base64UrlDecode(seg, what);
  let raw: string;
  try {
    raw = utf8Strict.decode(bytes);
  } catch {
    throw new Error(`${what} is not valid UTF-8 after Base64URL decoding.`);
  }
  try {
    return { value: JSON.parse(raw), raw };
  } catch {
    return { value: raw, raw };
  }
}

/** Splits and decodes a compact JWS. Does not verify anything. */
export function decodeJwt(token: string): DecodedJwt {
  const t = token.trim().replace(/^Bearer\s+/i, "").replace(/\s+/g, "");
  if (!t) throw new Error("Paste a token to decode.");
  const parts = t.split(".");
  if (parts.length === 5) throw new Error("This looks like an encrypted JWT (JWE, 5 parts). Its payload can only be read with the recipient's private key, so it cannot be decoded here.");
  if (parts.length !== 3) throw new Error(`A JWT has 3 parts separated by dots (header.payload.signature). This one has ${parts.length}.`);
  const h = parseSegment(parts[0], "The header");
  if (!h.value || typeof h.value !== "object" || Array.isArray(h.value)) throw new Error("The header is not a JSON object, so this is not a JWT.");
  const p = parseSegment(parts[1], "The payload");
  const payload = p.value && typeof p.value === "object" && !Array.isArray(p.value) ? (p.value as Record<string, unknown>) : p.raw;
  const signature = parts[2] ? base64UrlDecode(parts[2], "The signature") : new Uint8Array();
  return {
    header: h.value as Record<string, unknown>,
    payload,
    headerJson: JSON.stringify(h.value, null, 2),
    payloadJson: typeof payload === "string" ? payload : JSON.stringify(payload, null, 2),
    signature,
    signingInput: `${parts[0]}.${parts[1]}`,
    parts: parts as [string, string, string],
  };
}

// ---------------------------------------------------------------- claims

export const CLAIM_NAMES: Record<string, string> = {
  iss: "Issuer",
  sub: "Subject",
  aud: "Audience",
  exp: "Expires at",
  nbf: "Not valid before",
  iat: "Issued at",
  jti: "JWT ID",
  azp: "Authorized party",
  scope: "Scope",
  nonce: "Nonce",
  auth_time: "Authenticated at",
  sid: "Session ID",
  name: "Name",
  email: "Email",
  email_verified: "Email verified",
  roles: "Roles",
  alg: "Algorithm",
  typ: "Type",
  kid: "Key ID",
  cty: "Content type",
  jku: "JWK Set URL",
  x5u: "X.509 URL",
  x5t: "X.509 thumbprint",
};

export const TIME_CLAIMS = ["exp", "nbf", "iat", "auth_time"];

export type TimeStatus = { state: "valid" | "expired" | "not-yet" | "no-exp"; message: string };

/** Validity of the time claims at `now` (ms), with `leeway` seconds of clock skew. */
export function timeStatus(payload: unknown, now: number, leeway = 0): TimeStatus {
  if (!payload || typeof payload !== "object") return { state: "no-exp", message: "The payload is not a JSON object, so it has no time claims." };
  const p = payload as Record<string, unknown>;
  const sec = now / 1000;
  if (typeof p.nbf === "number" && sec + leeway < p.nbf) return { state: "not-yet", message: `Not valid yet: becomes valid ${relative(p.nbf * 1000, now)}.` };
  if (typeof p.exp === "number") {
    if (sec - leeway >= p.exp) return { state: "expired", message: `Expired ${relative(p.exp * 1000, now)}.` };
    return { state: "valid", message: `Valid now. Expires ${relative(p.exp * 1000, now)}.` };
  }
  return { state: "no-exp", message: "No exp claim: this token never expires on its own." };
}

/** "in 3 hours" / "5 minutes ago". */
export function relative(target: number, now: number): string {
  const diff = (target - now) / 1000;
  const abs = Math.abs(diff);
  const units: [number, Intl.RelativeTimeFormatUnit][] = [
    [31536000, "year"],
    [2592000, "month"],
    [86400, "day"],
    [3600, "hour"],
    [60, "minute"],
    [1, "second"],
  ];
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [s, u] of units) if (abs >= s || u === "second") return rtf.format(Math.round(diff / s), u);
  return "";
}

// ---------------------------------------------------------------- keys

const HASH: Record<string, string> = { "256": "SHA-256", "384": "SHA-384", "512": "SHA-512" };
const CURVE: Record<string, string> = { ES256: "P-256", ES384: "P-384", ES512: "P-521" };

export function importParams(alg: JwtAlg): RsaHashedImportParams | EcKeyImportParams | HmacImportParams | Algorithm {
  const fam = algFamily(alg);
  const hash = HASH[alg.slice(2)];
  if (fam === "HS") return { name: "HMAC", hash };
  if (fam === "RS") return { name: "RSASSA-PKCS1-v1_5", hash };
  if (fam === "PS") return { name: "RSA-PSS", hash };
  if (fam === "ES") return { name: "ECDSA", namedCurve: CURVE[alg] };
  return { name: "Ed25519" };
}

function signParams(alg: JwtAlg): AlgorithmIdentifier | RsaPssParams | EcdsaParams {
  const fam = algFamily(alg);
  const hash = HASH[alg.slice(2)];
  if (fam === "HS") return "HMAC";
  if (fam === "RS") return "RSASSA-PKCS1-v1_5";
  if (fam === "PS") return { name: "RSA-PSS", saltLength: parseInt(alg.slice(2), 10) / 8 };
  if (fam === "ES") return { name: "ECDSA", hash };
  return "Ed25519";
}

export type SecretEncoding = "utf8" | "base64" | "hex";

export function secretBytes(secret: string, enc: SecretEncoding): Uint8Array {
  if (enc === "utf8") return utf8.encode(secret);
  if (enc === "hex") {
    const h = secret.replace(/\s+/g, "").replace(/^0x/i, "");
    if (!/^[0-9a-f]*$/i.test(h) || h.length % 2) throw new Error("The secret is not valid hex (use pairs of 0-9 and a-f).");
    return Uint8Array.from(h.match(/../g) ?? [], (b) => parseInt(b, 16));
  }
  return base64UrlDecode(secret, "The secret");
}

type Pem = { label: string; der: Uint8Array };

export function parsePem(text: string): Pem | null {
  const m = /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/.exec(text);
  if (!m) return null;
  const body = m[2].replace(/^[A-Za-z-]+:.*$/gm, "").replace(/\s+/g, "");
  return { label: m[1], der: base64UrlDecode(body, "The PEM key") };
}

export function toPem(der: ArrayBuffer | Uint8Array, label: string): string {
  const b64 = base64UrlEncode(der instanceof Uint8Array ? der : new Uint8Array(der)).replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  return `-----BEGIN ${label}-----\n${padded.match(/.{1,64}/g)!.join("\n")}\n-----END ${label}-----`;
}

/** Minimal DER walker: returns [tag, contentStart, contentEnd, nextOffset]. */
function derNode(der: Uint8Array, off: number): [number, number, number, number] {
  const tag = der[off];
  let len = der[off + 1];
  let start = off + 2;
  if (len & 0x80) {
    const n = len & 0x7f;
    if (n < 1 || n > 4) throw new Error("Unsupported DER length.");
    len = 0;
    for (let i = 0; i < n; i++) len = len * 256 + der[start + i];
    start += n;
  }
  if (start + len > der.length) throw new Error("The certificate is truncated.");
  return [tag, start, start + len, start + len];
}

/** Pulls the SubjectPublicKeyInfo out of an X.509 certificate (DER). */
export function spkiFromCertificate(der: Uint8Array): Uint8Array {
  const [t0, c0s] = derNode(der, 0); // Certificate
  if (t0 !== 0x30) throw new Error("Not an X.509 certificate.");
  const [t1, c1s, c1e] = derNode(der, c0s); // tbsCertificate
  if (t1 !== 0x30) throw new Error("Not an X.509 certificate.");
  let off = c1s;
  const fields: [number, number, number][] = [];
  while (off < c1e) {
    const [tag, , , next] = derNode(der, off);
    fields.push([tag, off, next]);
    off = next;
  }
  // [0] version (optional), serial, signature, issuer, validity, subject, subjectPublicKeyInfo
  const idx = fields[0]?.[0] === 0xa0 ? 6 : 5;
  const f = fields[idx];
  if (!f || f[0] !== 0x30) throw new Error("Could not find the public key inside the certificate.");
  return der.slice(f[1], f[2]);
}

function parseJwk(text: string): JsonWebKey | null {
  const t = text.trim();
  if (!t.startsWith("{")) return null;
  let obj: unknown;
  try {
    obj = JSON.parse(t);
  } catch {
    throw new Error("The key looks like JSON but does not parse. Paste a JWK object or a PEM key.");
  }
  const o = obj as { keys?: JsonWebKey[] } & JsonWebKey;
  if (Array.isArray(o.keys)) {
    if (o.keys.length !== 1) throw new Error(`This is a JWK Set with ${o.keys.length} keys. Paste just the one whose kid matches the token header.`);
    return o.keys[0];
  }
  return o;
}

/** Imports the key needed to verify (`usage = "verify"`) or sign. */
export async function importKey(alg: JwtAlg, keyText: string, usage: "sign" | "verify", secretEnc: SecretEncoding = "utf8"): Promise<CryptoKey> {
  const params = importParams(alg);
  const fam = algFamily(alg);
  if (fam === "HS") {
    if (!keyText) throw new Error("Enter the secret.");
    const raw = secretBytes(keyText, secretEnc);
    return crypto.subtle.importKey("raw", raw as BufferSource, params, false, [usage]);
  }
  if (!keyText.trim()) throw new Error(usage === "sign" ? "Paste a private key (PEM or JWK), or generate a test key pair." : "Paste the public key (PEM, certificate or JWK).");
  try {
    const jwk = parseJwk(keyText);
    if (jwk) {
      // Let Web Crypto decide usages: mismatched alg/use/key_ops metadata is a common copy-paste issue.
      const rest: Record<string, unknown> = { ...jwk };
      for (const f of ["alg", "key_ops", "use"]) delete rest[f];
      if (usage === "verify") for (const f of ["d", "p", "q", "dp", "dq", "qi"]) delete rest[f];
      if (usage === "sign" && !("d" in rest)) throw new Error("This JWK is a public key. Signing needs the private key (with the \"d\" member).");
      return await crypto.subtle.importKey("jwk", rest as JsonWebKey, params, false, [usage]);
    }
    const pem = parsePem(keyText);
    if (!pem) throw new Error("Paste a PEM key (-----BEGIN ...-----) or a JWK JSON object.");
    if (pem.label === "RSA PUBLIC KEY" || pem.label === "RSA PRIVATE KEY" || pem.label === "EC PRIVATE KEY")
      throw new Error(
        `This is a "${pem.label}" PEM (PKCS#1/SEC1). Browsers only accept ${usage === "sign" ? "PKCS#8 (BEGIN PRIVATE KEY)" : "SPKI (BEGIN PUBLIC KEY)"}. Convert it with: openssl ${usage === "sign" ? "pkcs8 -topk8 -nocrypt -in key.pem" : "rsa -RSAPublicKey_in -pubout -in key.pem"}`
      );
    if (pem.label === "ENCRYPTED PRIVATE KEY") throw new Error("This private key is password-protected. Decrypt it first: openssl pkcs8 -in key.pem -nocrypt -out plain.pem");
    if (usage === "sign") {
      if (pem.label !== "PRIVATE KEY") throw new Error(`Signing needs a private key (BEGIN PRIVATE KEY), not "${pem.label}".`);
      return await crypto.subtle.importKey("pkcs8", pem.der as BufferSource, params, false, ["sign"]);
    }
    if (pem.label === "CERTIFICATE") return await crypto.subtle.importKey("spki", spkiFromCertificate(pem.der) as BufferSource, params, false, ["verify"]);
    if (pem.label === "PRIVATE KEY") throw new Error("Verification needs the public key. Never share the private key; paste the BEGIN PUBLIC KEY block instead.");
    if (pem.label !== "PUBLIC KEY") throw new Error(`Unsupported PEM type "${pem.label}". Use BEGIN PUBLIC KEY or BEGIN CERTIFICATE.`);
    return await crypto.subtle.importKey("spki", pem.der as BufferSource, params, false, ["verify"]);
  } catch (e) {
    if (e instanceof Error && !(e.name === "DataError" || e.name === "NotSupportedError" || e.name === "SyntaxError")) throw e;
    if (e instanceof Error && e.name === "NotSupportedError" && alg === "EdDSA") throw new Error("This browser does not support Ed25519 in Web Crypto yet. Try a current Chrome, Edge, Firefox or Safari.");
    throw new Error(`The key does not match ${alg}. ${hintFor(alg)}`);
  }
}

function hintFor(alg: JwtAlg): string {
  const fam = algFamily(alg);
  if (fam === "RS" || fam === "PS") return "RS* and PS* need an RSA key.";
  if (fam === "ES") return `${alg} needs an EC key on curve ${CURVE[alg]}.`;
  if (fam === "EdDSA") return "EdDSA here means Ed25519 keys.";
  return "";
}

// ---------------------------------------------------------------- verify & sign

export type VerifyResult = { valid: boolean; message: string };

export async function verifyJwt(token: string, keyText: string, secretEnc: SecretEncoding = "utf8"): Promise<VerifyResult> {
  const d = decodeJwt(token);
  const alg = d.header.alg;
  if (alg === "none") return { valid: false, message: 'alg is "none": the token is unsigned and must never be trusted.' };
  if (!isJwtAlg(alg)) return { valid: false, message: `Unsupported alg ${JSON.stringify(alg)}. Supported: ${JWT_ALGS.join(", ")}.` };
  const key = await importKey(alg, keyText, "verify", secretEnc);
  const ok = await crypto.subtle.verify(signParams(alg), key, d.signature as BufferSource, utf8.encode(d.signingInput) as BufferSource);
  return ok
    ? { valid: true, message: `Signature verified with ${alg}.` }
    : { valid: false, message: `Invalid signature: the token was not signed with this ${algFamily(alg) === "HS" ? "secret" : "key"}, or it was changed after signing.` };
}

export async function signJwt(header: Record<string, unknown>, payload: unknown, keyText: string, secretEnc: SecretEncoding = "utf8"): Promise<string> {
  const alg = header.alg;
  if (!isJwtAlg(alg)) throw new Error(`Set "alg" to one of ${JWT_ALGS.join(", ")}.`);
  const key = await importKey(alg, keyText, "sign", secretEnc);
  const input = `${textToBase64Url(JSON.stringify(header))}.${textToBase64Url(typeof payload === "string" ? payload : JSON.stringify(payload))}`;
  const sig = new Uint8Array(await crypto.subtle.sign(signParams(alg), key, utf8.encode(input) as BufferSource));
  return `${input}.${base64UrlEncode(sig)}`;
}

/** RFC 7518 §3.2 minimum HMAC key length in bytes (= hash output size). */
export const minHmacBytes = (alg: JwtAlg) => (algFamily(alg) === "HS" ? parseInt(alg.slice(2), 10) / 8 : 0);

/** Generates a fresh key pair for testing and returns PEM strings. */
export async function generateKeyPair(alg: JwtAlg): Promise<{ privatePem: string; publicPem: string }> {
  const fam = algFamily(alg);
  if (fam === "HS") throw new Error("HS algorithms use a shared secret, not a key pair.");
  const params =
    fam === "RS" || fam === "PS"
      ? { ...(importParams(alg) as RsaHashedImportParams), modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }
      : importParams(alg);
  const pair = (await crypto.subtle.generateKey(params as RsaHashedKeyGenParams, true, ["sign", "verify"])) as CryptoKeyPair;
  const [priv, pub] = await Promise.all([crypto.subtle.exportKey("pkcs8", pair.privateKey), crypto.subtle.exportKey("spki", pair.publicKey)]);
  return { privatePem: toPem(priv, "PRIVATE KEY"), publicPem: toPem(pub, "PUBLIC KEY") };
}

/** Random HMAC secret of the right length, Base64URL-free printable (hex). */
export function randomSecret(bytes = 32): string {
  const b = crypto.getRandomValues(new Uint8Array(bytes));
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}
