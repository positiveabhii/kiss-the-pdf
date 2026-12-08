import { buildOtpauth, parseOtpauth, type OtpConfig } from "@web/features/tools/secure/totp";

/**
 * Saved TOTP accounts (opt-in). Each account is stored as its otpauth:// URI
 * under its own expo-secure-store key (Keychain on iOS, Keystore-encrypted on
 * Android), plus an index of ids. Pure helpers here; storage calls live in
 * the screen so this file stays testable in Node.
 */

export const INDEX_KEY = "ktp.totp.index";
/** SecureStore keys may contain only letters, digits, ".", "-" and "_". */
export const accountKey = (id: string) => `ktp.totp.${id.replace(/[^A-Za-z0-9._-]/g, "_")}`;

export type SavedAccount = { id: string; uri: string; config: OtpConfig };

export function parseIndex(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && /^[A-Za-z0-9._-]{1,64}$/.test(x)) : [];
  } catch {
    return [];
  }
}

export function serializeIndex(ids: string[]): string {
  return JSON.stringify([...new Set(ids)]);
}

/** Restores a saved account; null if what was stored is no longer a valid TOTP link. */
export function restoreAccount(id: string, uri: string | null): SavedAccount | null {
  if (!uri) return null;
  try {
    return { id, uri, config: parseOtpauth(uri) };
  } catch {
    return null;
  }
}

/** The URI to store for a config (normalised, so issuer/account/settings round-trip). */
export const storedUri = (c: OtpConfig) => buildOtpauth(c);

export function accountTitle(c: OtpConfig): string {
  if (c.issuer && c.account) return `${c.issuer} · ${c.account}`;
  return c.issuer || c.account || "Unnamed account";
}

/** Group a code for reading: 123 456 / 1234 5678. */
export function spaced(code: string): string {
  if (code.length === 6) return `${code.slice(0, 3)} ${code.slice(3)}`;
  if (code.length === 8) return `${code.slice(0, 4)} ${code.slice(4)}`;
  return code;
}
