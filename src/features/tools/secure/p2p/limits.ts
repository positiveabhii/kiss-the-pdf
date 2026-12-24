/**
 * How big a file this browser can receive, and where it puts the bytes.
 *
 * The limit is the RECEIVER's: the sender can pick any file, and the receiver
 * checks the announced size against its own capability before it accepts.
 *
 * - Desktop Chrome/Edge (File System Access, `showSaveFilePicker`): chunks are
 *   written straight to the file the person picks, so memory stays flat.
 *   Limit 10 GB.
 * - Other desktop browsers (Firefox, Safari): chunks go to the browser's
 *   private file storage for this site (OPFS) when it can be written to, then
 *   the finished, disk-backed file is downloaded; otherwise they are kept in
 *   memory. Limit 2 GB.
 * - Phones and tablets: 500 MB, with a warning above 200 MB because mobile
 *   browsers suspend background tabs and the transfer stops when they do.
 *
 * Pure, no DOM: the component passes in what it detected.
 */
import { bytes } from "@/features/tools/kit/format";
import { makeTranslate, type Translate } from "@/i18n/format";

const MB = 1024 ** 2;
const GB = 1024 ** 3;

export const LIMIT_FILE_SYSTEM = 10 * GB;
export const LIMIT_DESKTOP = 2 * GB;
export const LIMIT_MOBILE = 500 * MB;
export const MOBILE_WARN_ABOVE = 200 * MB;

/** What the page could find out about the browser. */
export type Environment = {
  userAgent: string;
  /** navigator.maxTouchPoints; iPadOS reports a desktop Safari user agent but has touch. */
  maxTouchPoints: number;
  /** typeof window.showSaveFilePicker === "function" */
  hasSaveFilePicker: boolean;
  /** navigator.storage.getDirectory exists */
  hasOpfs: boolean;
};

export type Storage = "file-system" | "opfs" | "memory";

export type Capability = {
  mobile: boolean;
  /** Preferred place for the incoming bytes. */
  storage: Storage;
  limit: number;
  /** Above this size, warn but allow (phones). */
  warnAbove: number | null;
};

export function isMobile(env: Pick<Environment, "userAgent" | "maxTouchPoints">): boolean {
  const ua = env.userAgent;
  if (/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|Opera Mini|IEMobile/i.test(ua)) return true;
  // iPadOS 13+ asks for desktop sites and says "Macintosh"; real Macs have no touch points.
  return /Macintosh/.test(ua) && env.maxTouchPoints > 1;
}

export function detectCapability(env: Environment): Capability {
  const mobile = isMobile(env);
  if (mobile) return { mobile, storage: env.hasOpfs ? "opfs" : "memory", limit: LIMIT_MOBILE, warnAbove: MOBILE_WARN_ABOVE };
  if (env.hasSaveFilePicker) return { mobile, storage: "file-system", limit: LIMIT_FILE_SYSTEM, warnAbove: null };
  return { mobile, storage: env.hasOpfs ? "opfs" : "memory", limit: LIMIT_DESKTOP, warnAbove: null };
}

export type Verdict = { ok: true; warning: string | null } | { ok: false; message: string };

/** Can this browser take a file of `size` bytes? The message says what to do instead. */
export function checkSize(size: number, cap: Capability, t: Translate = makeTranslate(undefined)): Verdict {
  if (!Number.isSafeInteger(size) || size < 0) return { ok: false, message: t("The sender announced an invalid file size, so the transfer was refused.") };
  if (size > cap.limit) {
    const limits = { size: bytes(size), limit: bytes(cap.limit, 0) };
    const what = cap.mobile
      ? t("This file is {size}. A phone or tablet browser can save up to {limit} here.", limits)
      : t("This file is {size}. This browser can save up to {limit} here.", limits);
    const instead =
      cap.storage === "file-system"
        ? t("Split the file first, or send it another way.")
        : t("Open the link in Chrome or Edge on a computer, which can save up to {size}.", { size: bytes(LIMIT_FILE_SYSTEM, 0) });
    return { ok: false, message: `${what} ${instead}` };
  }
  if (cap.warnAbove !== null && size > cap.warnAbove) {
    return {
      ok: true,
      warning: t("This file is {size}. Keep this page open and in front until it finishes: phones pause background tabs, and the transfer stops if the screen locks or you switch apps.", { size: bytes(size) }),
    };
  }
  return { ok: true, warning: null };
}

/**
 * Where to put a file of `size` bytes, given how much the browser says its
 * site storage can still take (`navigator.storage.estimate()`, null if
 * unknown). OPFS without enough room falls back to memory (Blob parts).
 */
export function chooseStorage(size: number, cap: Capability, opfsFree: number | null): Storage {
  if (cap.storage !== "opfs") return cap.storage;
  return opfsFree === null || opfsFree >= size + 16 * MB ? "opfs" : "memory";
}
