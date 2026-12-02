import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { buildDocument, formatValue, isConsoleMessage, MESSAGE_SOURCE } from "./playground-core";

describe("formatValue", () => {
  it("formats like a console", () => {
    expect(formatValue("hi")).toBe("hi");
    expect(formatValue(["a", 1, null, undefined])).toBe('["a", 1, null, undefined]');
    expect(formatValue({ a: 1, "b-c": { d: [true] } })).toBe('{a: 1, "b-c": {d: [true]}}');
    expect(formatValue(new Map([["k", 1]]))).toBe('Map(1) {"k" => 1}');
    expect(formatValue(new Set([1, 2]))).toBe("Set(2) {1, 2}");
    expect(formatValue(function named() {})).toBe("ƒ named()");
  });
  it("handles cycles and depth", () => {
    const a: Record<string, unknown> = { x: 1 };
    a.self = a;
    expect(formatValue(a)).toBe("{x: 1, self: [Circular]}");
    expect(formatValue({ a: { b: { c: { d: { e: { f: 1 } } } } } })).toBe("{a: {b: {c: {d: {e: {…}}}}}}");
  });
  it("shows errors", () => {
    expect(formatValue(new TypeError("bad"))).toContain("TypeError: bad");
  });
});

describe("buildDocument", () => {
  const code = { html: "<p>x</p>", css: "p{color:red}", js: "console.log('a', {n: 1}); console.clear(); console.error(new Error('boom'))" };

  it("assembles html, css and js, and escapes closing tags", () => {
    const doc = buildDocument({ html: "<b>hi</b>", css: "a::after{content:'</style>'}", js: "const s = '</script>';" }, { withBridge: false });
    expect(doc).toContain("<b>hi</b>");
    expect(doc).toContain("<\\/style>");
    expect(doc).toContain("'<\\/script>'");
    expect(doc).not.toContain("__kpFormat");
  });

  it("injects into a full document instead of nesting it", () => {
    const doc = buildDocument({ html: "<!doctype html><html><head><title>t</title></head><body><p>1</p></body></html>", css: "p{}", js: "1" }, { token: "t" });
    expect(doc.match(/<html/g)).toHaveLength(1);
    expect(doc).toMatch(/<head><script>/);
    expect(doc).toMatch(/<script>1\n<\/script><\/body>/);
  });

  it("produces a working console bridge", () => {
    const doc = buildDocument(code, { token: "tok123" });
    const scripts = [...doc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    const posted: unknown[] = [];
    const listeners: Record<string, (e: unknown) => void> = {};
    const noop = () => {};
    const sandbox: Record<string, unknown> = {
      console: { log: noop, info: noop, warn: noop, error: noop, debug: noop, table: noop, clear: noop },
      parent: { postMessage: (m: unknown) => posted.push(m) },
      addEventListener: (t: string, fn: (e: unknown) => void) => (listeners[t] = fn),
      WeakSet,
      Map,
      Set,
      Error,
      Date,
      RegExp,
      JSON,
      Object,
      Array,
    };
    sandbox.globalThis = sandbox;
    for (const s of scripts) runInNewContext(s, sandbox);
    listeners.error({ message: "x is not defined", lineno: 3, colno: 5 });
    expect(posted.every((m) => isConsoleMessage(m, "tok123"))).toBe(true);
    const levels = (posted as { level: string; args: string[] }[]).map((m) => [m.level, m.args.join(" ")]);
    expect(levels[0]).toEqual(["log", "a {n: 1}"]);
    expect(levels[1]).toEqual(["clear", ""]);
    expect(levels[2][0]).toBe("error");
    expect(levels[2][1]).toContain("boom");
    expect(levels[3]).toEqual(["error", "Uncaught x is not defined (line 3:5)"]);
  });
});

describe("isConsoleMessage", () => {
  it("rejects messages with the wrong token or shape", () => {
    expect(isConsoleMessage({ source: MESSAGE_SOURCE, token: "a", level: "log", args: [] }, "a")).toBe(true);
    expect(isConsoleMessage({ source: MESSAGE_SOURCE, token: "b", level: "log", args: [] }, "a")).toBe(false);
    expect(isConsoleMessage("hello", "a")).toBe(false);
    expect(isConsoleMessage(null, "a")).toBe(false);
  });
});
