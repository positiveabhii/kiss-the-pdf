import { describe, expect, it } from "vitest";
import { detectLang, expandTabs, tokenize, tokenizeLines, type Lang, type Token } from "./code-tokenize";

const pick = (tokens: Token[], type: Token["type"]) => tokens.filter((t) => t.type === type).map((t) => t.text);

const SAMPLES: Record<Lang, string> = {
  javascript: "const add = (a, b) => a + b; // sum\nconsole.log(`x ${add(1, 2)}`);",
  typescript: "interface User { name: string; age?: number }\nexport function greet(u: User): void {}",
  python: '@dataclass\ndef hello(self, name: str = "x"):\n    """Doc."""\n    return f"hi {name}"  # done',
  json: '{"a": 1.5, "b": [true, null], "c": "s"}',
  css: ".btn:hover, h1 > a { color: #fff; --gap: 2rem; margin: calc(1px + 2%) !important; } /* c */",
  html: '<!DOCTYPE html>\n<a href="/x" data-id=\'1\'>Hi &amp; bye</a><!-- note -->',
  sql: "SELECT id, COUNT(*) FROM \"users\" WHERE name = 'O''Brien' -- c\nLIMIT 10;",
  bash: '#!/bin/bash\necho "hi $USER" | grep -i hi && export X=${HOME} # c',
  plain: "just text",
};

describe("tokenize", () => {
  it("is lossless for every language", () => {
    for (const [lang, code] of Object.entries(SAMPLES)) {
      expect(tokenize(code, lang as Lang).map((t) => t.text).join("")).toBe(code);
    }
  });
  it("JavaScript", () => {
    const t = tokenize(SAMPLES.javascript, "javascript");
    expect(pick(t, "keyword")).toEqual(["const"]);
    expect(pick(t, "comment")).toEqual(["// sum"]);
    expect(pick(t, "string")).toEqual(["`x ${add(1, 2)}`"]);
    expect(pick(t, "function")).toEqual(["log"]);
    expect(pick(t, "operator")).toContain("=>");
  });
  it("TypeScript types and keywords", () => {
    const t = tokenize(SAMPLES.typescript, "typescript");
    expect(pick(t, "keyword")).toEqual(["interface", "export", "function"]);
    expect(pick(t, "type")).toEqual(["User", "string", "number", "User", "void"]);
    expect(pick(t, "function")).toEqual(["greet"]);
  });
  it("Python", () => {
    const t = tokenize(SAMPLES.python, "python");
    expect(pick(t, "function")).toEqual(["@dataclass", "hello"]);
    expect(pick(t, "keyword")).toEqual(["def", "return"]);
    expect(pick(t, "string")).toEqual(['"x"', '"""Doc."""', 'f"hi {name}"']);
    expect(pick(t, "variable")).toEqual(["self"]);
    expect(pick(t, "comment")).toEqual(["# done"]);
  });
  it("JSON keys vs values", () => {
    const t = tokenize(SAMPLES.json, "json");
    expect(pick(t, "property")).toEqual(['"a"', '"b"', '"c"']);
    expect(pick(t, "string")).toEqual(['"s"']);
    expect(pick(t, "constant")).toEqual(["true", "null"]);
    expect(pick(t, "number")).toEqual(["1.5"]);
  });
  it("CSS selectors vs declarations", () => {
    const t = tokenize(SAMPLES.css, "css");
    expect(pick(t, "attribute")).toEqual([".btn"]);
    expect(pick(t, "keyword")).toEqual([":hover", "!important"]);
    expect(pick(t, "tag")).toEqual(["h1", "a"]);
    expect(pick(t, "property")).toEqual(["color", "margin"]);
    expect(pick(t, "variable")).toEqual(["--gap"]);
    expect(pick(t, "number")).toEqual(["#fff", "2rem", "1px", "2%"]);
    expect(pick(t, "function")).toEqual(["calc"]);
  });
  it("HTML tags, attributes and entities", () => {
    const t = tokenize(SAMPLES.html, "html");
    expect(pick(t, "keyword")).toEqual(["<!DOCTYPE html>"]);
    expect(pick(t, "tag")).toEqual(["<a", ">", "</a", ">"]);
    expect(pick(t, "attribute")).toEqual(["href", "data-id"]);
    expect(pick(t, "string")).toEqual(['"/x"', "'1'"]);
    expect(pick(t, "constant")).toEqual(["&amp;"]);
    expect(pick(t, "comment")).toEqual(["<!-- note -->"]);
  });
  it("SQL", () => {
    const t = tokenize(SAMPLES.sql, "sql");
    expect(pick(t, "keyword")).toEqual(["SELECT", "FROM", "WHERE", "LIMIT"]);
    expect(pick(t, "string")).toEqual(["'O''Brien'"]);
    expect(pick(t, "property")).toEqual(['"users"']);
    expect(pick(t, "function")).toEqual(["COUNT"]);
    expect(pick(t, "comment")).toEqual(["-- c"]);
  });
  it("Bash", () => {
    const t = tokenize(SAMPLES.bash, "bash");
    expect(pick(t, "comment")).toEqual(["#!/bin/bash", "# c"]);
    expect(pick(t, "function")).toEqual(["echo", "grep"]);
    expect(pick(t, "keyword")).toEqual(["export"]);
    expect(pick(t, "attribute")).toEqual(["-i"]);
    expect(pick(t, "variable")).toEqual(["${HOME}"]);
  });
});

describe("helpers", () => {
  it("splits multi-line tokens into lines", () => {
    const lines = tokenizeLines("/* a\nb */ x", "javascript");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toEqual([{ type: "comment", text: "/* a" }]);
    expect(lines[1][0]).toEqual({ type: "comment", text: "b */" });
  });
  it("detects languages", () => {
    expect(detectLang('{"a":1}')).toBe("json");
    expect(detectLang("SELECT * FROM t")).toBe("sql");
    expect(detectLang("def f():\n  pass")).toBe("python");
    expect(detectLang("<div>hi</div>")).toBe("html");
    expect(detectLang("body { margin: 0; }")).toBe("css");
    expect(detectLang("let x: number = 1")).toBe("typescript");
    expect(detectLang("npm install x")).toBe("bash");
    expect(detectLang("const a = 1")).toBe("javascript");
  });
  it("expands tabs to tab stops", () => {
    expect(expandTabs("a\tb\n\tc", 4)).toBe("a   b\n    c");
  });
});
