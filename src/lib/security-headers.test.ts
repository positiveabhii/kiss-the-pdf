import { describe, expect, it } from "vitest";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { CONTENT_SECURITY_POLICY, SECURITY_HEADERS, USER_CODE_CONTENT_SECURITY_POLICY, USER_CODE_PATHS } from "./security-headers";

/** Tools whose preview loads code or remote assets the visitor writes. */
const USER_CODE_TOOLS = ["html-css-js-playground", "html-to-pdf"];

describe("security headers", () => {
  it("lists every page of the user-code tools, presets included", () => {
    const expected = [
      ...USER_CODE_TOOLS.map((id) => tools.find((t) => t.id === id)?.href),
      ...toolVariants.filter((v) => USER_CODE_TOOLS.includes(v.baseToolId)).map((v) => `/${v.slug}`),
    ].sort();
    expect(expected).not.toContain(undefined);
    expect([...USER_CODE_PATHS].sort()).toEqual(expected);
  });

  it("keeps eval blocked site-wide but allows WebAssembly", () => {
    const script = CONTENT_SECURITY_POLICY.split("; ").find((d) => d.startsWith("script-src"))!;
    expect(script).toContain("'wasm-unsafe-eval'");
    if (process.env.NODE_ENV !== "development") expect(script).not.toContain("'unsafe-eval'");
    expect(CONTENT_SECURITY_POLICY).toContain("object-src 'none'");
    expect(CONTENT_SECURITY_POLICY).toContain("frame-ancestors 'self'");
  });

  it("lets connections go to https and secure WebSocket origins only (no plain ws: in production)", () => {
    const connect = CONTENT_SECURITY_POLICY.split("; ").find((d) => d.startsWith("connect-src"))!.split(" ");
    expect(connect).toContain("https:");
    expect(connect).toContain("wss:"); // P2P File Transfer's signaling relays
    if (process.env.NODE_ENV !== "development") expect(connect).not.toContain("ws:");
    expect(connect).not.toContain("*");
  });

  it("only loosens script, style and font sources on user-code pages", () => {
    const parse = (p: string) => new Map(p.split("; ").map((d) => [d.split(" ")[0], d]));
    const base = parse(CONTENT_SECURITY_POLICY);
    const user = parse(USER_CODE_CONTENT_SECURITY_POLICY);
    const changed = [...base.keys()].filter((k) => base.get(k) !== user.get(k)).sort();
    expect(changed).toEqual(["font-src", "script-src", "style-src"]);
  });

  it("lets this site (only) use the microphone, and workers, blob media and WebAssembly that the audio tools need", () => {
    const policy = SECURITY_HEADERS.find((h) => h.key === "Permissions-Policy")!.value;
    expect(policy).toContain("microphone=(self)");
    const d = (name: string) => CONTENT_SECURITY_POLICY.split("; ").find((x) => x.startsWith(name))!.split(" ");
    expect(d("worker-src")).toEqual(expect.arrayContaining(["'self'", "blob:"]));
    expect(d("media-src")).toEqual(expect.arrayContaining(["'self'", "blob:"]));
    // The MP3 encoder is a same-origin classic worker that importScripts() /vendor/lame/lame.min.js: no blob: or eval needed.
    expect(d("script-src")).not.toContain("blob:");
  });
});
