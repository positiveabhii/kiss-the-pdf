import { describe, expect, it } from "vitest";
import { bulkRows, parseUa, SAMPLE_UAS, summarizeUa } from "./ua-core";

const ua = (label: string) => SAMPLE_UAS.find((s) => s.label === label)!.ua;

describe("parseUa", () => {
  it("parses desktop Chrome on Windows and flags the reduced UA", () => {
    const p = parseUa(ua("Chrome, Windows"));
    expect(p.browser).toBe("Chrome");
    expect(p.browserVersion).toBe("131.0.0.0");
    expect(p.engine).toBe("Blink");
    expect(p.os).toBe("Windows");
    expect(p.platform).toBe("desktop");
    expect(p.reduced).toBe(true);
    expect(p.bot).toBe(false);
    expect(summarizeUa(p)).toBe("Chrome 131 on Windows 10 or 11 (desktop)");
  });

  it("parses Safari on iPhone with vendor and model", () => {
    const p = parseUa(ua("Safari, iPhone"));
    expect(p).toMatchObject({ browser: "Safari", browserVersion: "17.5", os: "iOS", osVersion: "17.5", platform: "mobile", vendor: "Apple", model: "iPhone", engine: "WebKit", reduced: false });
  });

  it("distinguishes Edge and Samsung Internet from Chrome", () => {
    expect(parseUa(ua("Edge, Windows")).browser).toBe("Microsoft Edge");
    expect(parseUa(ua("Samsung Internet")).browser).toBe("Samsung Internet for Android");
    expect(parseUa(ua("Firefox, Linux"))).toMatchObject({ browser: "Firefox", engine: "Gecko", os: "Linux" });
  });

  it("marks crawlers and command-line clients as bots", () => {
    expect(parseUa(ua("Googlebot"))).toMatchObject({ browser: "Googlebot", bot: true, platform: "bot" });
    expect(parseUa("curl/8.7.1")).toMatchObject({ browser: "curl", browserVersion: "8.7.1", bot: true });
  });

  it("does not name a macOS release from the frozen 10_15_7 token", () => {
    const p = parseUa(ua("Safari, Mac"));
    expect(p.os).toBe("macOS");
    expect(p.osVersion).toBe("10.15 or later");
    expect(p.osVersionName).toBe("");
  });

  it("handles empty and junk input without throwing", () => {
    expect(summarizeUa(parseUa(""))).toBe("Unknown client");
    expect(parseUa("💥 not a UA").browser).toBe("");
  });
});

describe("bulkRows", () => {
  it("parses one UA per non-empty line", () => {
    const rows = bulkRows(`${ua("Firefox, Linux")}\n\n  curl/8.7.1  \n`);
    expect(rows).toHaveLength(2);
    expect(rows[0][1]).toBe("Firefox");
    expect(rows[1][0]).toBe("curl/8.7.1");
    expect(rows[1][9]).toBe("yes");
  });
});
