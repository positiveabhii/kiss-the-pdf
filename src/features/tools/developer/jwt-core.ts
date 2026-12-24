import { msg } from "@/i18n/msg";
import { interpolate } from "@/i18n/format";
import { UiError } from "./ui-error";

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

export function base64UrlDecode(s: string, what: string = msg("Segment")): Uint8Array {
  const clean = s.replace(/\s+/g, "");
  if (/[^A-Za-z0-9\-_+/=]/.test(clean)) throw new UiError(msg("{what} contains characters that are not Base64URL."), { what });
  let b64 = clean.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  if (b64.length % 4 === 1) throw new UiError(msg("{what} has an impossible Base64URL length ({length}). It was probably cut off when copied."), { what, length: String(clean.length) });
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
    throw new UiError(msg("{what} is not valid UTF-8 after Base64URL decoding."), { what });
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
  if (!t) throw new Error(msg("Paste a token to decode."));
  const parts = t.split(".");
  if (parts.length === 5) throw new Error(msg("This looks like an encrypted JWT (JWE, 5 parts). Its payload can only be read with the recipient's private key, so it cannot be decoded here."));
  if (parts.length !== 3) throw new UiError(msg("A JWT has 3 parts separated by dots (header.payload.signature). This one has {count}."), { count: String(parts.length) });
  const h = parseSegment(parts[0], "The header");
  if (!h.value || typeof h.value !== "object" || Array.isArray(h.value)) throw new Error(msg("The header is not a JSON object, so this is not a JWT."));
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
  iss: msg("Issuer"),
  sub: msg("Subject"),
  aud: msg("Audience"),
  exp: msg("Expires at"),
  nbf: msg("Not valid before"),
  iat: msg("Issued at"),
  jti: msg("JWT ID"),
  azp: msg("Authorized party"),
  scope: msg("Scope"),
  nonce: msg("Nonce"),
  auth_time: msg("Authenticated at"),
  sid: msg("Session ID"),
  name: msg("Name"),
  email: msg("Email"),
  email_verified: msg("Email verified"),
  roles: msg("Roles"),
  alg: msg("Algorithm"),
  typ: msg("Type"),
  kid: msg("Key ID"),
  cty: msg("Content type"),
  jku: msg("JWK Set URL"),
  x5u: msg("X.509 URL"),
  x5t: msg("X.509 thumbprint"),
};

export const TIME_CLAIMS = ["exp", "nbf", "iat", "auth_time"];

/** `message` is the English text; `source` and `vars` are for showing it translated. */
type Said = { message: string; source: string; vars?: Record<string, string> };
const said = (source: string, vars?: Record<string, string>): Said => ({ message: interpolate(source, vars), source, vars });

export type TimeStatus = { state: "valid" | "expired" | "not-yet" | "no-exp" } & Said;

/** Validity of the time claims at `now` (ms), with `leeway` seconds of clock skew. */
export function timeStatus(payload: unknown, now: number, leeway = 0, locale = "en"): TimeStatus {
  if (!payload || typeof payload !== "object") return { state: "no-exp", ...said(msg("The payload is not a JSON object, so it has no time claims.")) };
  const p = payload as Record<string, unknown>;
  const sec = now / 1000;
  if (typeof p.nbf === "number" && sec + leeway < p.nbf) return { state: "not-yet", ...said(msg("Not valid yet: becomes valid {when}."), { when: relative(p.nbf * 1000, now, locale) }) };
  if (typeof p.exp === "number") {
    if (sec - leeway >= p.exp) return { state: "expired", ...said(msg("Expired {when}."), { when: relative(p.exp * 1000, now, locale) }) };
    return { state: "valid", ...said(msg("Valid now. Expires {when}."), { when: relative(p.exp * 1000, now, locale) }) };
  }
  return { state: "no-exp", ...said(msg("No exp claim: this token never expires on its own.")) };
}

/** "in 3 hours" / "5 minutes ago". */
export function relative(target: number, now: number, locale = "en"): string {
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
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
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
    if (!/^[0-9a-f]*$/i.test(h) || h.length % 2) throw new Error(msg("The secret is not valid hex (use pairs of 0-9 and a-f)."));
    return Uint8Array.from(h.match(/../g) ?? [], (b) => parseInt(b, 16));
  }
  return base64UrlDecode(secret, msg("The secret"));
}

type Pem = { label: string; der: Uint8Array };

export function parsePem(text: string): Pem | null {
  const m = /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/.exec(text);
  if (!m) return null;
  const body = m[2].replace(/^[A-Za-z-]+:.*$/gm, "").replace(/\s+/g, "");
  return { label: m[1], der: base64UrlDecode(body, msg("The PEM key")) };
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
    if (n < 1 || n > 4) throw new Error(msg("Unsupported DER length."));
    len = 0;
    for (let i = 0; i < n; i++) len = len * 256 + der[start + i];
    start += n;
  }
  if (start + len > der.length) throw new Error(msg("The certificate is truncated."));
  return [tag, start, start + len, start + len];
}

/** Pulls the SubjectPublicKeyInfo out of an X.509 certificate (DER). */
export function spkiFromCertificate(der: Uint8Array): Uint8Array {
  const [t0, c0s] = derNode(der, 0); // Certificate
  if (t0 !== 0x30) throw new Error(msg("Not an X.509 certificate."));
  const [t1, c1s, c1e] = derNode(der, c0s); // tbsCertificate
  if (t1 !== 0x30) throw new Error(msg("Not an X.509 certificate."));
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
  if (!f || f[0] !== 0x30) throw new Error(msg("Could not find the public key inside the certificate."));
  return der.slice(f[1], f[2]);
}

function parseJwk(text: string): JsonWebKey | null {
  const t = text.trim();
  if (!t.startsWith("{")) return null;
  let obj: unknown;
  try {
    obj = JSON.parse(t);
  } catch {
    throw new Error(msg("The key looks like JSON but does not parse. Paste a JWK object or a PEM key."));
  }
  const o = obj as { keys?: JsonWebKey[] } & JsonWebKey;
  if (Array.isArray(o.keys)) {
    if (o.keys.length !== 1) throw new UiError(msg("This is a JWK Set with {count} keys. Paste just the one whose kid matches the token header."), { count: String(o.keys.length) });
    return o.keys[0];
  }
  return o;
}

/** Imports the key needed to verify (`usage = "verify"`) or sign. */
export async function importKey(alg: JwtAlg, keyText: string, usage: "sign" | "verify", secretEnc: SecretEncoding = "utf8"): Promise<CryptoKey> {
  const params = importParams(alg);
  const fam = algFamily(alg);
  if (fam === "HS") {
    if (!keyText) throw new Error(msg("Enter the secret."));
    const raw = secretBytes(keyText, secretEnc);
    return crypto.subtle.importKey("raw", raw as BufferSource, params, false, [usage]);
  }
  if (!keyText.trim()) throw new Error(usage === "sign" ? msg("Paste a private key (PEM or JWK), or generate a test key pair.") : msg("Paste the public key (PEM, certificate or JWK)."));
  try {
    const jwk = parseJwk(keyText);
    if (jwk) {
      // Let Web Crypto decide usages: mismatched alg/use/key_ops metadata is a common copy-paste issue.
      const rest: Record<string, unknown> = { ...jwk };
      for (const f of ["alg", "key_ops", "use"]) delete rest[f];
      if (usage === "verify") for (const f of ["d", "p", "q", "dp", "dq", "qi"]) delete rest[f];
      if (usage === "sign" && !("d" in rest)) throw new Error(msg("This JWK is a public key. Signing needs the private key (with the \"d\" member)."));
      return await crypto.subtle.importKey("jwk", rest as JsonWebKey, params, false, [usage]);
    }
    const pem = parsePem(keyText);
    if (!pem) throw new Error(msg("Paste a PEM key (-----BEGIN ...-----) or a JWK JSON object."));
    if (pem.label === "RSA PUBLIC KEY" || pem.label === "RSA PRIVATE KEY" || pem.label === "EC PRIVATE KEY")
      throw new UiError(
        usage === "sign"
          ? msg("This is a \"{label}\" PEM (PKCS#1/SEC1). Browsers only accept PKCS#8 (BEGIN PRIVATE KEY). Convert it with: openssl pkcs8 -topk8 -nocrypt -in key.pem")
          : msg("This is a \"{label}\" PEM (PKCS#1/SEC1). Browsers only accept SPKI (BEGIN PUBLIC KEY). Convert it with: openssl rsa -RSAPublicKey_in -pubout -in key.pem"),
        { label: pem.label }
      );
    if (pem.label === "ENCRYPTED PRIVATE KEY") throw new Error(msg("This private key is password-protected. Decrypt it first: openssl pkcs8 -in key.pem -nocrypt -out plain.pem"));
    if (usage === "sign") {
      if (pem.label !== "PRIVATE KEY") throw new UiError(msg("Signing needs a private key (BEGIN PRIVATE KEY), not \"{label}\"."), { label: pem.label });
      return await crypto.subtle.importKey("pkcs8", pem.der as BufferSource, params, false, ["sign"]);
    }
    if (pem.label === "CERTIFICATE") return await crypto.subtle.importKey("spki", spkiFromCertificate(pem.der) as BufferSource, params, false, ["verify"]);
    if (pem.label === "PRIVATE KEY") throw new Error(msg("Verification needs the public key. Never share the private key; paste the BEGIN PUBLIC KEY block instead."));
    if (pem.label !== "PUBLIC KEY") throw new UiError(msg("Unsupported PEM type \"{label}\". Use BEGIN PUBLIC KEY or BEGIN CERTIFICATE."), { label: pem.label });
    return await crypto.subtle.importKey("spki", pem.der as BufferSource, params, false, ["verify"]);
  } catch (e) {
    if (e instanceof Error && !(e.name === "DataError" || e.name === "NotSupportedError" || e.name === "SyntaxError")) throw e;
    if (e instanceof Error && e.name === "NotSupportedError" && alg === "EdDSA") throw new Error(msg("This browser does not support Ed25519 in Web Crypto yet. Try a current Chrome, Edge, Firefox or Safari."));
    throw keyMismatch(alg);
  }
}

function keyMismatch(alg: JwtAlg): UiError {
  const fam = algFamily(alg);
  if (fam === "RS" || fam === "PS") return new UiError(msg("The key does not match {alg}. RS* and PS* need an RSA key."), { alg });
  if (fam === "ES") return new UiError(msg("The key does not match {alg}. {alg} needs an EC key on curve {curve}."), { alg, curve: CURVE[alg] });
  if (fam === "EdDSA") return new UiError(msg("The key does not match {alg}. EdDSA here means Ed25519 keys."), { alg });
  return new UiError(msg("The key does not match {alg}."), { alg });
}

// ---------------------------------------------------------------- verify & sign

export type VerifyResult = { valid: boolean } & Said;

export async function verifyJwt(token: string, keyText: string, secretEnc: SecretEncoding = "utf8"): Promise<VerifyResult> {
  const d = decodeJwt(token);
  const alg = d.header.alg;
  if (alg === "none") return { valid: false, ...said(msg('alg is "none": the token is unsigned and must never be trusted.')) };
  if (!isJwtAlg(alg)) return { valid: false, ...said(msg("Unsupported alg {alg}. Supported: {list}."), { alg: String(JSON.stringify(alg)), list: JWT_ALGS.join(", ") }) };
  const key = await importKey(alg, keyText, "verify", secretEnc);
  const ok = await crypto.subtle.verify(signParams(alg), key, d.signature as BufferSource, utf8.encode(d.signingInput) as BufferSource);
  return ok
    ? { valid: true, ...said(msg("Signature verified with {alg}."), { alg }) }
    : {
        valid: false,
        ...said(
          algFamily(alg) === "HS"
            ? msg("Invalid signature: the token was not signed with this secret, or it was changed after signing.")
            : msg("Invalid signature: the token was not signed with this key, or it was changed after signing.")
        ),
      };
}

export async function signJwt(header: Record<string, unknown>, payload: unknown, keyText: string, secretEnc: SecretEncoding = "utf8"): Promise<string> {
  const alg = header.alg;
  if (!isJwtAlg(alg)) throw new UiError(msg("Set \"alg\" to one of {list}."), { list: JWT_ALGS.join(", ") });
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
  if (fam === "HS") throw new Error(msg("HS algorithms use a shared secret, not a key pair."));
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
