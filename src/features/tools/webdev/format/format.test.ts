import { describe, expect, it } from "vitest";
import { formatSql, minifySql } from "./sql";
import { formatYaml, jsonErrorMessage, jsonToYaml, parseYamlDocs, yamlToJson } from "./yaml-core";
import { checkXml, formatXml, minifyXml, tokenizeXml, XmlError } from "./xml-core";
import { minifyCss, minifyHtml, minifyJs } from "./web-min";
import { balanceWarning, beautify, DEFAULT_BEAUTIFY } from "./beautify";

describe("SQL", () => {
  it("formats with upper-case keywords and 2-space indent", async () => {
    const out = await formatSql("select id, name from users where active = 1 and age > 18", { dialect: "sql", keywordCase: "upper", indent: "2" });
    expect(out).toBe("SELECT\n  id,\n  name\nFROM\n  users\nWHERE\n  active = 1\n  AND age > 18");
  });

  it("uses tabs and lower case", async () => {
    const out = await formatSql("SELECT a FROM t", { dialect: "postgresql", keywordCase: "lower", indent: "tab" });
    expect(out).toBe("select\n\ta\nfrom\n\tt");
  });

  it("explains parse errors with the dialect name", async () => {
    await expect(formatSql("SELECT `a` FROM t", { dialect: "postgresql", keywordCase: "upper", indent: "2" })).rejects.toThrow(/PostgreSQL/);
  });

  it("minifies while keeping strings and identifiers intact", () => {
    const sql = `-- list users\nSELECT  id ,  'a  --  b' AS "x  y"\nFROM   users /* all */\nWHERE  name = 'O''Brien'  AND  n = - -1 ;`;
    expect(minifySql(sql)).toBe(`SELECT id,'a  --  b' AS "x  y" FROM users WHERE name='O''Brien' AND n=- -1;`);
  });

  it("keeps optimizer hints and dollar-quoted bodies", () => {
    expect(minifySql("SELECT /*+ INDEX(t i) */ *\nFROM t")).toBe("SELECT /*+ INDEX(t i) */ * FROM t");
    expect(minifySql("SELECT $$ a   b $$;")).toBe("SELECT $$ a   b $$;");
    expect(minifySql("SELECT [my  col] FROM [dbo].[t]")).toBe("SELECT [my  col] FROM [dbo].[t]");
  });

  it("never fuses / and * into a comment", () => {
    expect(minifySql("SELECT a / *b")).toBe("SELECT a / *b");
  });
});

describe("YAML", () => {
  it("re-indents and keeps comments", () => {
    const r = formatYaml("a:\n    b: 1 # note\nlist:\n- x\n- y\n", { indent: 2 });
    expect(r.output).toBe("a:\n  b: 1 # note\nlist:\n  - x\n  - y\n");
    expect(r.docs).toBe(1);
  });

  it("sorts keys deeply and reports dropped comments", () => {
    const r = formatYaml("b: 1 # c\na:\n  z: 1\n  y: 2\n", { indent: 2, sortKeys: true });
    expect(r.output).toBe("a:\n  y: 2\n  z: 1\nb: 1\n");
    expect(r.droppedComments).toBe(true);
  });

  it("handles multi-document streams", () => {
    expect(formatYaml("a: 1\n---\nb: 2\n", { indent: 2 }).output).toBe("a: 1\n---\nb: 2\n");
    expect(formatYaml("a: 1\n---\nb: 2\n", { indent: 2, sortKeys: true }).output).toBe("a: 1\n---\nb: 2\n");
    expect(yamlToJson("a: 1\n---\nb: 2\n").output).toBe('[\n  {\n    "a": 1\n  },\n  {\n    "b": 2\n  }\n]');
  });

  it("gives line and column for errors", () => {
    expect(() => parseYamlDocs("a: 1\n  b: 2\n")).toThrow(/^Line 1, column 4: Nested mappings are not allowed/);
    expect(() => parseYamlDocs("a: 1\na: 2\n")).toThrow(/Line 2, column 1: Map keys must be unique/);
  });

  it("converts YAML to JSON with types and anchors", () => {
    const y = "base: &b\n  port: 80\n  on: yes\nweb:\n  <<: *b\n  host: example.com\nnum: 1.5e3\nnil: ~\n";
    const json = JSON.parse(yamlToJson(y).output);
    expect(json.base).toEqual({ port: 80, on: "yes" });
    expect(json.num).toBe(1500);
    expect(json.nil).toBeNull();
    expect(json.web.host).toBe("example.com");
  });

  it("converts JSON to YAML and quotes ambiguous strings", () => {
    expect(jsonToYaml('{"a":[1,"yes","007"],"b":{"c":null}}')).toBe('a:\n  - 1\n  - "yes"\n  - "007"\nb:\n  c: null\n');
    expect(jsonToYaml('{"a":1}', 4)).toBe("a: 1\n");
  });

  it("locates JSON syntax errors", () => {
    const bad = '{\n  "a": 1,\n}';
    try {
      JSON.parse(bad);
    } catch (e) {
      expect(jsonErrorMessage(bad, e)).toMatch(/^Invalid JSON at line 3, column 1/);
    }
    expect(() => jsonToYaml(bad)).toThrow(/line 3/);
  });

  it("treats empty input as no documents", () => {
    expect(parseYamlDocs("")).toEqual([]);
    expect(formatYaml("", { indent: 2 }).output).toBe("");
  });
});

describe("XML", () => {
  const sample = `<?xml version="1.0"?><catalog><!-- c --><book id="1"   lang='en'><title>XML &amp; you</title><tags/><empty></empty></book></catalog>`;

  it("pretty-prints with inline text elements", () => {
    expect(formatXml(sample, { indent: "  " })).toBe(
      `<?xml version="1.0"?>\n<catalog>\n  <!-- c -->\n  <book id="1" lang="en">\n    <title>XML &amp; you</title>\n    <tags/>\n    <empty></empty>\n  </book>\n</catalog>`
    );
  });

  it("wraps attributes when asked", () => {
    expect(formatXml(`<a x="1" y="2"/>`, { indent: "  ", wrapAttributes: 1 })).toBe(`<a\n  x="1"\n  y="2"\n/>`);
  });

  it("minifies and drops comments", () => {
    expect(minifyXml(`<a>\n  <b>  hi  there </b>\n  <!-- x -->\n</a>`)).toBe("<a><b>hi there</b></a>");
    expect(minifyXml(`<a><!-- x --></a>`, true)).toBe("<a><!-- x --></a>");
  });

  it("keeps CDATA untouched", () => {
    expect(formatXml("<a><![CDATA[ <x> & ]]></a>", { indent: "  " })).toBe("<a><![CDATA[ <x> & ]]></a>");
  });

  it("reports mismatched tags with positions", () => {
    try {
      checkXml("<a>\n  <b></c>\n</a>");
      throw new Error("expected failure");
    } catch (e) {
      expect(e).toBeInstanceOf(XmlError);
      expect((e as XmlError).line).toBe(2);
      expect((e as XmlError).column).toBe(6);
      expect((e as Error).message).toMatch(/Expected <\/b> \(opened at line 2, column 3\)/);
    }
  });

  it("catches common well-formedness errors", () => {
    expect(() => checkXml("<a></a><b></b>")).toThrow(/Second root element/);
    expect(() => checkXml("<a>AT&T</a>")).toThrow(/&amp;/);
    expect(() => checkXml("<a>&nbsp;</a>")).toThrow(/Unknown entity/);
    expect(() => checkXml('<a x="1" x="2"/>')).toThrow(/Duplicate attribute/);
    expect(() => checkXml("<a x=1/>")).toThrow(/Malformed attribute/);
    expect(() => checkXml("<a>")).toThrow(/never closed/);
    expect(() => checkXml(" <?xml version='1.0'?><a/>")).toThrow(/first thing/);
    expect(() => checkXml("<a><!-- a -- b --></a>")).toThrow(/--/);
    expect(() => checkXml("")).toThrow(/No root element/);
  });

  it("returns stats for valid XML", () => {
    expect(checkXml(sample)).toEqual({ elements: 5, attributes: 2, maxDepth: 3, root: "catalog", comments: 1 });
  });

  it("allows DTD entities when a DOCTYPE is present", () => {
    expect(checkXml('<!DOCTYPE a [<!ENTITY nbsp "&#160;">]><a>&nbsp;</a>').root).toBe("a");
  });

  it("tokenizes unicode names", () => {
    expect(tokenizeXml("<ü>é</ü>").map((t) => t.type)).toEqual(["open", "text", "close"]);
  });
});

describe("CSS minify", () => {
  it("removes comments and whitespace but keeps calc spacing and strings", () => {
    const css = `/* hi */\n.a > .b ,  .c:hover {\n  width : calc(100% - 2px) ;\n  content: "a  b";\n  background: url( img/a b.png );\n}\n\n@media (min-width: 600px) and (max-width: 900px) { .x { color: red !important; } }`;
    expect(minifyCss(css)).toBe(
      `.a>.b,.c:hover{width:calc(100% - 2px);content:"a  b";background:url(img/a b.png)}@media (min-width:600px) and (max-width:900px){.x{color:red!important}}`
    );
  });

  it("keeps the descendant space before a pseudo-class and licence comments", () => {
    expect(minifyCss(".a :hover { x: 1 }")).toBe(".a :hover{x:1}");
    expect(minifyCss("/*! MIT */ a { b: c }")).toBe("/*! MIT */ a{b:c}");
  });
});

describe("JS minify", () => {
  it("removes comments and spaces, keeps line breaks for ASI", () => {
    const js = `// comment\nconst a = 1   +   +b; /* x */\nlet s = "a  // not a comment";\nreturn a\n(b)`;
    expect(minifyJs(js)).toBe(`const a=1 + +b;\nlet s="a  // not a comment";\nreturn a\n(b)`);
  });

  it("keeps regex literals and template literals intact", () => {
    const js = "const r = /a\\/\\/ b[/]/g;  const t = `x  ${ y + `z  ${w}` }  // y`;";
    expect(minifyJs(js)).toBe("const r=/a\\/\\/ b[/]/g;const t=`x  ${ y + `z  ${w}` }  // y`;");
  });

  it("does not treat division as a regex", () => {
    expect(minifyJs("x = a / b / c")).toBe("x=a / b / c");
    expect(minifyJs("if (ok) return /x/.test(s)")).toBe("if(ok)return /x/.test(s)");
  });

  it("treats a multi-line block comment as a line break", () => {
    expect(minifyJs("a /*\n*/ b")).toBe("a\nb");
  });

  it("keeps 1 .toString() valid", () => {
    expect(minifyJs("1 .toString()")).toBe("1 .toString()");
  });
});

describe("HTML minify", () => {
  const opts = { removeComments: true, removeInterTagSpace: false, minifyInlineCss: true, minifyInlineJs: true };

  it("collapses whitespace, removes comments and keeps <pre>", () => {
    const html = `<div   class="a  b"\n  id = "x">\n  <!-- note -->\n  <b>Hi</b>   <i>there</i>\n  <pre>  keep\n   this </pre>\n</div>`;
    expect(minifyHtml(html, opts)).toBe(`<div class="a  b" id="x"> <b>Hi</b> <i>there</i> <pre>  keep\n   this </pre> </div>`);
  });

  it("minifies inline style and script, leaves unknown script types alone", () => {
    const html = `<style>\n a { color : red ; }\n</style><script>\n// c\nlet x = 1 ;\n</script><script type="text/template">  {{ a }}  </script>`;
    expect(minifyHtml(html, opts)).toBe(`<style>a{color:red}</style><script>let x=1;</script><script type="text/template">  {{ a }}  </script>`);
  });

  it("can remove space between tags", () => {
    expect(minifyHtml("<ul>\n  <li>a</li>\n  <li>b</li>\n</ul>", { ...opts, removeInterTagSpace: true })).toBe("<ul><li>a</li><li>b</li></ul>");
  });

  it("never removes space between tags inside <pre> or template scripts", () => {
    const html = `<div>\n  <pre><b>a</b>\n<i>b</i></pre>\n  <script type="text/template"><p>x</p>\n<p>y</p></script>\n</div>`;
    expect(minifyHtml(html, { ...opts, removeInterTagSpace: true })).toBe(`<div><pre><b>a</b>\n<i>b</i></pre><script type="text/template"><p>x</p>\n<p>y</p></script></div>`);
  });

  it("keeps conditional comments", () => {
    expect(minifyHtml("<!--[if IE]><p>x</p><![endif]--><!-- y -->", opts)).toBe("<!--[if IE]><p>x</p><![endif]-->");
  });
});

describe("beautify", () => {
  it("formats CSS, JS and HTML", async () => {
    expect(await beautify("css", "a{color:red;margin:0}", DEFAULT_BEAUTIFY)).toBe("a {\n  color: red;\n  margin: 0\n}");
    expect(await beautify("js", "function f(a){if(a){return 1}else{return 2}}", { ...DEFAULT_BEAUTIFY, indent: "4" })).toBe(
      "function f(a) {\n    if (a) {\n        return 1\n    } else {\n        return 2\n    }\n}"
    );
    expect(await beautify("html", "<div><p>Hi</p><ul><li>a</li></ul></div>", DEFAULT_BEAUTIFY)).toBe("<div>\n  <p>Hi</p>\n  <ul>\n    <li>a</li>\n  </ul>\n</div>");
  });

  it("warns about unbalanced brackets, ignoring strings and comments", () => {
    expect(balanceWarning("js", "function f() { return '}' // }\n")).toMatch(/Unbalanced braces: 1/);
    expect(balanceWarning("js", "f('(')")).toBeUndefined();
    expect(balanceWarning("css", "a { b: url(http://x.y/z) }")).toBeUndefined();
  });
});
