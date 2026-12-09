import { describe, expect, it } from "vitest";
import { explainPattern, mergeGitignore } from "./gitignore-core";
import { GITIGNORE_TEMPLATES } from "./gitignore-templates";

describe("mergeGitignore", () => {
  it("adds headers and drops duplicates across templates", () => {
    const r = mergeGitignore([
      { name: "A", body: "# Logs\n*.log\nlogs/\n\n# Env\n.env" },
      { name: "B", body: "# Logs\n*.log\n\n# Build\ndist/\n.env\n" },
    ]);
    expect(r.text).toBe("### A ###\n# Logs\n*.log\nlogs/\n\n# Env\n.env\n\n### B ###\n# Build\ndist/\n");
    expect(r.duplicates).toBe(2);
    expect(r.patterns).toBe(4);
  });
  it("omits a section whose patterns all exist already", () => {
    const r = mergeGitignore([
      { name: "A", body: "x\ny" },
      { name: "B", body: "# dup\ny\nx" },
    ]);
    expect(r.text).toBe("### A ###\nx\ny\n");
  });
  it("can drop headers and comments", () => {
    const r = mergeGitignore([{ name: "A", body: "# c\nx\n\n# d\ny" }], { headers: false, comments: false });
    expect(r.text).toBe("x\n\ny\n");
  });
  it("keeps negations after the pattern they refine", () => {
    const r = mergeGitignore([{ name: "Env", body: ".env.*\n!.env.example" }, { name: "Node", body: ".env.*\n!.env.example\n.cache/" }]);
    expect(r.text).toBe("### Env ###\n.env.*\n!.env.example\n\n### Node ###\n.cache/\n");
  });
  it("trims trailing whitespace but keeps escaped spaces", () => {
    const r = mergeGitignore([{ name: "A", body: "a   \nb\\ \na" }]);
    expect(r.text).toBe("### A ###\na\nb\\ \n");
  });
  it("is empty for no sections", () => {
    expect(mergeGitignore([]).text).toBe("");
  });
});

describe("templates", () => {
  it("have unique ids and no duplicate patterns inside a template", () => {
    const ids = GITIGNORE_TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of GITIGNORE_TEMPLATES) {
      expect(mergeGitignore([{ name: t.name, body: t.body }]).duplicates, t.id).toBe(0);
    }
  });
  it("combine Node + macOS + VS Code cleanly", () => {
    const pick = ["node", "macos", "vscode"].map((id) => GITIGNORE_TEMPLATES.find((t) => t.id === id)!);
    const r = mergeGitignore(pick.map((t) => ({ name: t.name, body: t.body })));
    expect(r.text).toContain("### macOS ###\n# macOS system files\n.DS_Store");
    expect(r.text.match(/^node_modules\/$/gm)).toHaveLength(1);
  });
});

describe("explainPattern", () => {
  it("describes how git reads a line", () => {
    expect(explainPattern("build/")).toBe("Ignores, directories only, at any depth.");
    expect(explainPattern("/dist")).toBe("Ignores, files and directories, relative to this .gitignore's folder.");
    expect(explainPattern("!keep.txt")).toMatch(/^Re-includes/);
  });
});
