import { describe, expect, it } from "vitest";
import { encodeFragment, newShareSecret, parseFragment, shareLink } from "./link";

describe("share link", () => {
  it("round-trips a fresh secret through the fragment", () => {
    const s = newShareSecret();
    expect(s.roomId).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(s.key.length).toBe(32);
    const link = shareLink("https://www.kissthepdf.space/", "/p2p-file-transfer", s);
    expect(link.startsWith("https://www.kissthepdf.space/p2p-file-transfer#")).toBe(true);
    const parsed = parseFragment(new URL(link).hash);
    expect(parsed.kind).toBe("ok");
    if (parsed.kind !== "ok") return;
    expect(parsed.secret.roomId).toBe(s.roomId);
    expect([...parsed.secret.key]).toEqual([...s.key]);
  });

  it("makes a different room and key every time", () => {
    const a = newShareSecret();
    const b = newShareSecret();
    expect(a.roomId).not.toBe(b.roomId);
    expect(encodeFragment(a)).not.toBe(encodeFragment(b));
  });

  it("treats an empty fragment as send mode", () => {
    expect(parseFragment("")).toEqual({ kind: "none" });
    expect(parseFragment("#")).toEqual({ kind: "none" });
  });

  it("rejects links that were cut short or edited", () => {
    const f = encodeFragment(newShareSecret());
    expect(parseFragment(f.slice(0, -3)).kind).toBe("invalid");
    expect(parseFragment(f.split(".")[0]).kind).toBe("invalid");
    expect(parseFragment(`${f}.extra`).kind).toBe("invalid");
    expect(parseFragment(f.replace(/^./, "!")).kind).toBe("invalid");
    expect(parseFragment("#o=short").kind).toBe("invalid");
  });

  it("recognises a no-relay offer fragment", () => {
    const code = "A".repeat(60);
    expect(parseFragment(`#o=${code}`)).toEqual({ kind: "offer", code: `ktp-${code}` });
  });
});
