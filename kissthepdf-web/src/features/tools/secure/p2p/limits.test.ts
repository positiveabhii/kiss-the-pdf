import { describe, expect, it } from "vitest";
import { LIMIT_DESKTOP, LIMIT_FILE_SYSTEM, LIMIT_MOBILE, checkSize, chooseStorage, detectCapability, isMobile } from "./limits";

const MB = 1024 ** 2;
const GB = 1024 ** 3;
const UA = {
  chromeMac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  edgeWin: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
  firefox: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0",
  safariMac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
};

describe("receiver capability", () => {
  it("gives Chrome and Edge on a computer 10 GB, written straight to disk", () => {
    for (const ua of [UA.chromeMac, UA.edgeWin]) {
      const cap = detectCapability({ userAgent: ua, maxTouchPoints: 0, hasSaveFilePicker: true, hasOpfs: true });
      expect(cap).toEqual({ mobile: false, storage: "file-system", limit: LIMIT_FILE_SYSTEM, warnAbove: null });
    }
  });

  it("gives Firefox and Safari on a computer 2 GB via OPFS, or memory without it", () => {
    expect(detectCapability({ userAgent: UA.firefox, maxTouchPoints: 0, hasSaveFilePicker: false, hasOpfs: true })).toMatchObject({ storage: "opfs", limit: LIMIT_DESKTOP });
    expect(detectCapability({ userAgent: UA.safariMac, maxTouchPoints: 0, hasSaveFilePicker: false, hasOpfs: false })).toMatchObject({ storage: "memory", limit: LIMIT_DESKTOP });
  });

  it("gives phones 500 MB with a warning above 200 MB, even if they claim a save picker", () => {
    for (const ua of [UA.iphone, UA.android]) {
      const cap = detectCapability({ userAgent: ua, maxTouchPoints: 5, hasSaveFilePicker: true, hasOpfs: true });
      expect(cap).toEqual({ mobile: true, storage: "opfs", limit: LIMIT_MOBILE, warnAbove: 200 * MB });
    }
  });

  it("spots iPadOS, which reports a Mac user agent", () => {
    expect(isMobile({ userAgent: UA.safariMac, maxTouchPoints: 5 })).toBe(true);
    expect(isMobile({ userAgent: UA.safariMac, maxTouchPoints: 0 })).toBe(false);
  });
});

describe("size check", () => {
  const desktop = detectCapability({ userAgent: UA.firefox, maxTouchPoints: 0, hasSaveFilePicker: false, hasOpfs: true });
  const chrome = detectCapability({ userAgent: UA.chromeMac, maxTouchPoints: 0, hasSaveFilePicker: true, hasOpfs: true });
  const phone = detectCapability({ userAgent: UA.android, maxTouchPoints: 5, hasSaveFilePicker: false, hasOpfs: true });

  it("refuses a 4 GB file on Firefox and says where it would work", () => {
    const v = checkSize(4 * GB, desktop);
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.message).toBe("This file is 4 GB. This browser can save up to 2 GB here. Open the link in Chrome or Edge on a computer, which can save up to 10 GB.");
  });

  it("allows exactly the limit and refuses one byte more", () => {
    expect(checkSize(LIMIT_DESKTOP, desktop).ok).toBe(true);
    expect(checkSize(LIMIT_DESKTOP + 1, desktop).ok).toBe(false);
    expect(checkSize(LIMIT_FILE_SYSTEM, chrome).ok).toBe(true);
    expect(checkSize(LIMIT_FILE_SYSTEM + 1, chrome).ok).toBe(false);
  });

  it("warns on phones above 200 MB and refuses above 500 MB", () => {
    expect(checkSize(100 * MB, phone)).toEqual({ ok: true, warning: null });
    const warn = checkSize(300 * MB, phone);
    expect(warn.ok && warn.warning).toMatch(/Keep this page open and in front/);
    const no = checkSize(600 * MB, phone);
    expect(no.ok).toBe(false);
    if (!no.ok) expect(no.message).toMatch(/^This file is 600 MB\. A phone or tablet browser can save up to 500 MB here\./);
  });

  it("refuses nonsense sizes", () => {
    expect(checkSize(-1, chrome).ok).toBe(false);
    expect(checkSize(1.5, chrome).ok).toBe(false);
    expect(checkSize(Number.MAX_VALUE, chrome).ok).toBe(false);
  });

  it("falls back from OPFS to memory when site storage is short", () => {
    expect(chooseStorage(GB, desktop, null)).toBe("opfs");
    expect(chooseStorage(GB, desktop, 5 * GB)).toBe("opfs");
    expect(chooseStorage(GB, desktop, 100 * MB)).toBe("memory");
    expect(chooseStorage(GB, chrome, 0)).toBe("file-system");
  });
});
