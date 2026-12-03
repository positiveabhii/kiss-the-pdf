import { describe, expect, it } from "vitest";
import { markdownToHtml, slugify, safeUrl, inlineText } from "./md-core";
import { buildToc, insertToc, DEFAULT_TOC, linkReport, formatMarkdown, DEFAULT_FORMAT } from "./md-tools";
import { htmlToMarkdown, DEFAULT_HTML_TO_MD } from "./html-to-md";

const html = (md: string) => markdownToHtml(md).html.trim();

describe("markdown to html", () => {
  it("renders headings with GitHub anchors", () => {
    expect(html("# Hello, World!")).toBe('<h1 id="hello-world">Hello, World!</h1>');
    expect(html("Title\n=====\n\nSub\n---")).toBe('<h1 id="title">Title</h1>\n<h2 id="sub">Sub</h2>');
    const r = markdownToHtml("## A\n## A");
    expect(r.headings.map((h) => h.id)).toEqual(["a", "a-1"]);
    expect(slugify("What's new in v2.0?")).toBe("whats-new-in-v20");
  });

  it("renders emphasis, code, strikethrough and escapes", () => {
    expect(html("**bold** *it* ***both*** ~~gone~~ `a<b>` \\*lit\\*")).toBe("<p><strong>bold</strong> <em>it</em> <strong><em>both</em></strong> <del>gone</del> <code>a&lt;b&gt;</code> *lit*</p>");
    expect(html("snake_case_name and __strong__")).toBe("<p>snake_case_name and <strong>strong</strong></p>");
  });

  it("escapes raw HTML and blocks unsafe URLs", () => {
    expect(html("<script>alert(1)</script>")).toBe("<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>");
    expect(html("[x](javascript:alert(1))")).toBe('<p><a href="">x</a></p>');
    expect(html('![a "q"](https://x.dev/i.png "T")')).toBe('<p><img src="https://x.dev/i.png" alt="a &quot;q&quot;" title="T"></p>');
    expect(safeUrl("data:text/html,hi")).toBe("");
    expect(safeUrl("data:image/png;base64,AAA", true)).toBe("data:image/png;base64,AAA");
  });

  it("renders links: inline, reference, autolink and bare URLs", () => {
    expect(html("[KissThePDF](https://kissthepdf.com/a_(b))")).toBe('<p><a href="https://kissthepdf.com/a_(b)">KissThePDF</a></p>');
    expect(html("[home][h]\n\n[h]: /home \"Home\"")).toBe('<p><a href="/home" title="Home">home</a></p>');
    expect(html("see https://example.com/x_y. ok")).toBe('<p>see <a href="https://example.com/x_y">https://example.com/x_y</a>. ok</p>');
    expect(html("<me@x.dev>")).toBe('<p><a href="mailto:me@x.dev">me@x.dev</a></p>');
  });

  it("renders lists: nested, ordered start, task lists, loose", () => {
    expect(html("- a\n- b\n  - c\n- d")).toBe("<ul>\n<li>a</li>\n<li>b\n<ul>\n<li>c</li>\n</ul></li>\n<li>d</li>\n</ul>");
    expect(html("3. x\n4. y")).toBe('<ol start="3">\n<li>x</li>\n<li>y</li>\n</ol>');
    expect(html("- [x] done\n- [ ] todo")).toContain('<li class="task-list-item"><input type="checkbox" disabled checked> done</li>');
    expect(html("- a\n\n- b")).toBe("<ul>\n<li>\n<p>a</p>\n</li>\n<li>\n<p>b</p>\n</li>\n</ul>");
    expect(html("- a\nlazy")).toBe("<ul>\n<li>a\nlazy</li>\n</ul>");
  });

  it("renders code blocks, quotes, tables, rules and breaks", () => {
    expect(html("```js\nconst a = '<b>';\n```")).toBe('<pre><code class="language-js">const a = \'&lt;b&gt;\';\n</code></pre>');
    expect(html("    indented")).toBe("<pre><code>indented\n</code></pre>");
    expect(html("> quote\n> **b**")).toBe("<blockquote>\n<p>quote\n<strong>b</strong></p>\n</blockquote>");
    expect(html("| a | b |\n|:-|--:|\n| 1 | 2 \\| 3 |")).toBe(
      '<table>\n<thead>\n<tr><th style="text-align:left">a</th><th style="text-align:right">b</th></tr>\n</thead>\n<tbody>\n<tr><td style="text-align:left">1</td><td style="text-align:right">2 | 3</td></tr>\n</tbody>\n</table>'
    );
    expect(html("a\n\n---\n\nb")).toBe("<p>a</p>\n<hr>\n<p>b</p>");
    expect(html("line  \nnext")).toBe("<p>line<br>\nnext</p>");
    expect(markdownToHtml("a\nb", { breaks: true }).html.trim()).toBe("<p>a<br>\nb</p>");
  });

  it("strips inline markup for plain text", () => {
    expect(inlineText("**Hello** [world](x) `code`")).toBe("Hello world code");
  });
});

describe("markdown tools", () => {
  const doc = "# Title\n\nIntro.\n\n## Install\n\n### From npm\n\n## Usage\n\n```\n## not a heading\n```\n";
  it("builds a TOC from real headings only", () => {
    const { toc, count } = buildToc(doc, DEFAULT_TOC);
    expect(count).toBe(3);
    expect(toc).toBe("- [Install](#install)\n  - [From npm](#from-npm)\n- [Usage](#usage)");
    expect(buildToc(doc, { ...DEFAULT_TOC, ordered: true, links: false }).toc).toBe("1. Install\n   1. From npm\n2. Usage");
  });
  it("inserts and replaces the TOC between markers", () => {
    const once = insertToc(doc, "- x");
    expect(once).toContain("Intro.\n\n<!-- toc -->\n\n- x\n\n<!-- tocstop -->\n\n## Install");
    const twice = insertToc(once, "- y");
    expect(twice).toContain("<!-- toc -->\n\n- y\n\n<!-- tocstop -->");
    expect(twice).not.toContain("- x");
  });
  it("reports links and their problems", () => {
    const { rows } = linkReport("[a](#install) [b](#missing) [c](http://x.com) ![](i.png) [d][r]\n\n[r]: https://r.dev\n[u]: https://unused.dev\n\n## Install");
    const by = (t: string) => rows.find((r) => r.text === t)!;
    expect(by("a").issues).toEqual([]);
    expect(by("b").issues).toEqual(["broken-anchor"]);
    expect(by("c").issues).toEqual(["insecure"]);
    expect(rows.find((r) => r.kind === "image")!.issues).toEqual(["no-alt"]);
    expect(by("u").issues).toEqual(["unused-definition"]);
    expect(by("d").type).toBe("web");
  });
  it("formats markdown consistently", () => {
    const messy = "Title\n=====\n#   Big   #\n* one\n+ two\n\n\n\n3. a\n7. b\n|a|bb|\n|-|:-:|\n|ccc|d|\ntext   \n~~~py\nx  =  1\n~~~";
    expect(formatMarkdown(messy, DEFAULT_FORMAT)).toBe(
      "# Title\n\n# Big\n\n- one\n- two\n\n3. a\n4. b\n\n| a   | bb  |\n| --- | :-: |\n| ccc |  d  |\n\ntext\n\n```py\nx  =  1\n```\n"
    );
    expect(formatMarkdown("1. a\n2. b", { ...DEFAULT_FORMAT, numbering: "ones" })).toBe("1. a\n1. b\n");
    expect(formatMarkdown("__b__ and _i_ `__k__`", { ...DEFAULT_FORMAT, emphasis: "asterisk" })).toBe("**b** and *i* `__k__`\n");
  });
});

describe("html to markdown", () => {
  it("converts common markup", () => {
    const md = htmlToMarkdown(
      '<h1>Title</h1><p>Some <strong>bold</strong> and <em>it</em> with <a href="https://x.dev" title="X">a link</a>.</p><ul><li>One</li><li>Two<ul><li>Nested</li></ul></li></ul><ol start="3"><li>Three</li></ol><blockquote><p>Quote</p></blockquote><pre><code class="language-js">let a = 1;</code></pre><hr><img src="a.png" alt="Pic">'
    );
    expect(md).toBe(
      '# Title\n\nSome **bold** and *it* with [a link](https://x.dev "X").\n\n- One\n- Two\n  - Nested\n\n3. Three\n\n> Quote\n\n```js\nlet a = 1;\n```\n\n---\n\n![Pic](a.png)\n'
    );
  });
  it("converts tables, task lists and escapes markdown characters", () => {
    expect(htmlToMarkdown("<table><tr><th>A</th><th align='right'>B</th></tr><tr><td>1|2</td><td>3</td></tr></table>")).toBe("| A | B |\n| --- | ---: |\n| 1\\|2 | 3 |\n");
    expect(htmlToMarkdown('<ul><li><input type="checkbox" checked> done</li></ul>')).toBe("- [x] done\n");
    expect(htmlToMarkdown("<p>2 * 3 = 6 and file_name</p>")).toBe("2 \\* 3 = 6 and file\\_name\n");
  });
  it("drops scripts and unsafe links, round-trips through the renderer", () => {
    expect(htmlToMarkdown('<p>Hi<script>alert(1)</script> <a href="javascript:x()">bad</a></p>')).toBe("Hi bad\n");
    const md = htmlToMarkdown("<h2>Install</h2><p>Run <code>npm i</code>.</p>", DEFAULT_HTML_TO_MD);
    expect(markdownToHtml(md).html).toBe('<h2 id="install">Install</h2>\n<p>Run <code>npm i</code>.</p>\n');
  });
});
