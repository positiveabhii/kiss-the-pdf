/**
 * A small syntax highlighter for code screenshots (pure, no DOM). Not a full
 * parser: an ordered list of sticky regex rules per language, plus a little
 * state (CSS braces, HTML tags), which is enough for good-looking images.
 */

export type TokenType =
  | "plain"
  | "keyword"
  | "string"
  | "comment"
  | "number"
  | "function"
  | "operator"
  | "punctuation"
  | "property"
  | "tag"
  | "attribute"
  | "type"
  | "variable"
  | "constant";

export type Token = { type: TokenType; text: string };

export type Lang = "javascript" | "typescript" | "python" | "json" | "css" | "html" | "sql" | "bash" | "plain";

export const LANGS: { value: Lang; label: string }[] = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "json", label: "JSON" },
  { value: "css", label: "CSS" },
  { value: "html", label: "HTML" },
  { value: "sql", label: "SQL" },
  { value: "bash", label: "Bash" },
  { value: "plain", label: "Plain text" },
];

type State = { depth: number; inTag: boolean };
type Rule = { type: TokenType | ((m: string, s: State) => TokenType); re: RegExp; when?: (s: State) => boolean; after?: (m: string, s: State) => void };

const words = (list: string, flags = "") => new RegExp(`\\b(?:${list.trim().split(/\s+/).join("|")})\\b`, `y${flags}`);

const JS_KEYWORDS =
  "await break case catch class const continue debugger default delete do else export extends finally for from function if import in instanceof let new of return static super switch this throw try typeof var void while with yield async get set as";
const TS_EXTRA = "interface type enum implements namespace declare readonly private protected public abstract keyof infer is satisfies";
const TS_TYPES = "string number boolean any unknown void never object symbol bigint";

const STR_DQ = /"(?:\\.|[^"\\\n])*"?/y;
const STR_SQ = /'(?:\\.|[^'\\\n])*'?/y;
const NUMBER = /(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?n?|\.\d+(?:[eE][+-]?\d+)?)/y;

function jsRules(ts: boolean): Rule[] {
  return [
    { type: "comment", re: /\/\/[^\n]*/y },
    { type: "comment", re: /\/\*[\s\S]*?(?:\*\/|$)/y },
    { type: "string", re: /`(?:\\[\s\S]|[^\\`])*`?/y },
    { type: "string", re: STR_DQ },
    { type: "string", re: STR_SQ },
    { type: "number", re: NUMBER },
    { type: "constant", re: words("true false null undefined NaN Infinity") },
    ...(ts ? [{ type: "type" as const, re: words(TS_TYPES) }, { type: "keyword" as const, re: words(TS_EXTRA) }] : []),
    { type: "keyword", re: words(JS_KEYWORDS) },
    { type: "function", re: /@[A-Za-z_$][\w$.]*/y },
    { type: "type", re: /[A-Z][\w$]*/y },
    { type: "plain", re: /[A-Za-z_$][\w$]*/y },
    { type: "operator", re: /=>|[+\-*/%=!<>&|^~?:]+/y },
    { type: "punctuation", re: /[{}()[\];,.]/y },
  ];
}

const PY_RULES: Rule[] = [
  { type: "comment", re: /#[^\n]*/y },
  { type: "string", re: /[rRbBfFuU]{0,2}("""|''')[\s\S]*?(?:\1|$)/y },
  { type: "string", re: /[rRbBfFuU]{0,2}"(?:\\.|[^"\\\n])*"?/y },
  { type: "string", re: /[rRbBfFuU]{0,2}'(?:\\.|[^'\\\n])*'?/y },
  { type: "function", re: /@[A-Za-z_][\w.]*/y },
  { type: "number", re: NUMBER },
  { type: "constant", re: words("True False None") },
  {
    type: "keyword",
    re: words("and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case"),
  },
  { type: "variable", re: words("self cls") },
  { type: "type", re: words("int float str bool list dict set tuple bytes object type Exception") },
  { type: "plain", re: /[A-Za-z_]\w*/y },
  { type: "operator", re: /[+\-*/%=!<>&|^~@:]+/y },
  { type: "punctuation", re: /[{}()[\];,.]/y },
];

const JSON_RULES: Rule[] = [
  { type: "property", re: /"(?:\\.|[^"\\\n])*"(?=\s*:)/y },
  { type: "string", re: STR_DQ },
  { type: "number", re: /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y },
  { type: "constant", re: words("true false null") },
  { type: "punctuation", re: /[{}[\],:]/y },
];

const CSS_RULES: Rule[] = [
  { type: "comment", re: /\/\*[\s\S]*?(?:\*\/|$)/y },
  { type: "string", re: STR_DQ },
  { type: "string", re: STR_SQ },
  { type: "keyword", re: /@[\w-]+/y },
  { type: "punctuation", re: /\{/y, after: (_m, s) => void s.depth++ },
  { type: "punctuation", re: /\}/y, after: (_m, s) => void (s.depth = Math.max(0, s.depth - 1)) },
  // Inside a rule block
  { type: "variable", re: /--[\w-]+/y, when: (s) => s.depth > 0 },
  { type: "property", re: /[\w-]+(?=\s*:)/y, when: (s) => s.depth > 0 },
  { type: "number", re: /#[\da-fA-F]{3,8}\b/y, when: (s) => s.depth > 0 },
  { type: "number", re: /-?(?:\d*\.\d+|\d+)(?:%|[a-zA-Z]+)?/y, when: (s) => s.depth > 0 },
  { type: "keyword", re: /!important/y },
  { type: "function", re: /[\w-]+(?=\()/y },
  // Selectors
  { type: "attribute", re: /[.#][\w-]+/y, when: (s) => s.depth === 0 },
  { type: "keyword", re: /::?[\w-]+/y, when: (s) => s.depth === 0 },
  { type: "tag", re: /[\w-]+/y, when: (s) => s.depth === 0 },
  { type: "plain", re: /[\w-]+/y },
  { type: "operator", re: /[>+~*=|^$]/y },
  { type: "punctuation", re: /[();:,[\]]/y },
];

const HTML_RULES: Rule[] = [
  { type: "comment", re: /<!--[\s\S]*?(?:-->|$)/y },
  { type: "keyword", re: /<!doctype[^>]*>/iy },
  { type: "tag", re: /<\/?[A-Za-z][\w:-]*/y, after: (_m, s) => void (s.inTag = true) },
  { type: "tag", re: /\/?>/y, when: (s) => s.inTag, after: (_m, s) => void (s.inTag = false) },
  { type: "string", re: STR_DQ, when: (s) => s.inTag },
  { type: "string", re: STR_SQ, when: (s) => s.inTag },
  { type: "attribute", re: /[^\s"'>/=]+/y, when: (s) => s.inTag },
  { type: "operator", re: /=/y, when: (s) => s.inTag },
  { type: "constant", re: /&#?\w+;/y },
  { type: "plain", re: /[^<&]+/y, when: (s) => !s.inTag },
];

const SQL_RULES: Rule[] = [
  { type: "comment", re: /--[^\n]*/y },
  { type: "comment", re: /\/\*[\s\S]*?(?:\*\/|$)/y },
  { type: "string", re: /'(?:''|[^'])*'?/y },
  { type: "property", re: /"(?:""|[^"])*"?|`[^`]*`?|\[[^\]\n]*\]/y },
  { type: "number", re: NUMBER },
  { type: "constant", re: words("NULL TRUE FALSE", "i") },
  {
    type: "keyword",
    re: words(
      "SELECT FROM WHERE AND OR NOT IN IS LIKE ILIKE BETWEEN JOIN INNER LEFT RIGHT FULL OUTER CROSS ON AS GROUP BY ORDER HAVING LIMIT OFFSET INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE VIEW INDEX DROP ALTER ADD COLUMN PRIMARY KEY FOREIGN REFERENCES UNIQUE DEFAULT CHECK CONSTRAINT DISTINCT UNION ALL EXISTS CASE WHEN THEN ELSE END ASC DESC WITH RETURNING IF REPLACE TRUNCATE BEGIN COMMIT ROLLBACK TRANSACTION GRANT REVOKE OVER PARTITION",
      "i"
    ),
  },
  { type: "type", re: words("INT INTEGER BIGINT SMALLINT SERIAL DECIMAL NUMERIC REAL FLOAT DOUBLE VARCHAR CHAR TEXT BOOLEAN BOOL DATE TIME TIMESTAMP TIMESTAMPTZ JSON JSONB UUID BLOB", "i") },
  { type: "plain", re: /[A-Za-z_][\w$]*/y },
  { type: "variable", re: /[@:$]\w+|\?/y },
  { type: "operator", re: /[<>=!]=?|<>|\|\||[+\-*/%]/y },
  { type: "punctuation", re: /[(),;.]/y },
];

const BASH_RULES: Rule[] = [
  { type: "comment", re: /#![^\n]*/y },
  { type: "comment", re: /(?:^|(?<=\s))#[^\n]*/y },
  { type: "string", re: /"(?:\\[\s\S]|[^"\\])*"?/y },
  { type: "string", re: /'[^']*'?/y },
  { type: "variable", re: /\$\{[^}\n]*\}?|\$\(|\$[\w@#?$!*-]/y },
  { type: "keyword", re: words("if then else elif fi for while until do done case esac in function return export local readonly select break continue exit source alias unset declare") },
  { type: "function", re: words("echo printf cd ls cp mv rm mkdir rmdir touch cat grep sed awk find xargs curl wget chmod chown sudo git npm npx node yarn pnpm docker kubectl python pip make tar ssh scp head tail sort uniq wc tee test read eval set") },
  { type: "attribute", re: /(?<=\s)--?[\w][\w-]*/y },
  { type: "number", re: /\b\d+\b/y },
  { type: "plain", re: /[\w./~:-]+/y },
  { type: "operator", re: /&&|\|\||[|&;<>]=?|=/y },
  { type: "punctuation", re: /[(){}[\]]/y },
];

const RULES: Record<Lang, Rule[]> = {
  javascript: jsRules(false),
  typescript: jsRules(true),
  python: PY_RULES,
  json: JSON_RULES,
  css: CSS_RULES,
  html: HTML_RULES,
  sql: SQL_RULES,
  bash: BASH_RULES,
  plain: [],
};

/** Splits code into coloured tokens. Concatenating every token's text gives back the input exactly. */
export function tokenize(code: string, lang: Lang): Token[] {
  const rules = RULES[lang] ?? [];
  const state: State = { depth: 0, inTag: false };
  const out: Token[] = [];
  const push = (type: TokenType, text: string) => {
    const last = out[out.length - 1];
    if (last && last.type === type && (type === "plain" || type === "punctuation")) last.text += text;
    else out.push({ type, text });
  };
  let i = 0;
  outer: while (i < code.length) {
    const ws = /\s+/y;
    ws.lastIndex = i;
    const w = ws.exec(code);
    if (w) {
      push("plain", w[0]);
      i += w[0].length;
      continue;
    }
    for (const r of rules) {
      if (r.when && !r.when(state)) continue;
      r.re.lastIndex = i;
      const m = r.re.exec(code);
      if (!m || !m[0]) continue;
      const type = typeof r.type === "function" ? r.type(m[0], state) : r.type;
      r.after?.(m[0], state);
      // An identifier followed by "(" is a call; after "." it is a property.
      if (type === "plain" && /^[A-Za-z_$]/.test(m[0]) && lang !== "html" && lang !== "bash") {
        const next = code.slice(i + m[0].length).match(/^\s*\(/);
        const prev = out[out.length - 1];
        if (next) out.push({ type: "function", text: m[0] });
        else if (prev && prev.type === "punctuation" && prev.text.endsWith(".")) out.push({ type: "property", text: m[0] });
        else push("plain", m[0]);
      } else push(type, m[0]);
      i += m[0].length;
      continue outer;
    }
    push("plain", code[i]);
    i++;
  }
  return out;
}

/** Tokens grouped by line (tokens spanning lines, like block comments, are split). */
export function tokenizeLines(code: string, lang: Lang): Token[][] {
  const lines: Token[][] = [[]];
  for (const t of tokenize(code, lang)) {
    const parts = t.text.split("\n");
    parts.forEach((p, k) => {
      if (k > 0) lines.push([]);
      if (p) lines[lines.length - 1].push({ type: t.type, text: p });
    });
  }
  return lines;
}

/** Guesses the language of a snippet (used when "Auto" is picked). */
export function detectLang(code: string): Lang {
  const s = code.trim();
  if (!s) return "plain";
  if (/^[[{]/.test(s)) {
    try {
      JSON.parse(s);
      return "json";
    } catch {
      /* not JSON */
    }
  }
  if (/^<(!doctype|html|div|[a-z]+[\s>])/i.test(s)) return "html";
  if (/^#!.*\b(ba|z)?sh\b/.test(s) || /^\s*\$ /m.test(s) || /^(sudo |npm |npx |git |cd |echo |curl )/m.test(s)) return "bash";
  if (/\b(SELECT|INSERT INTO|CREATE TABLE|UPDATE)\b[\s\S]*\b(FROM|VALUES|SET|\()/i.test(s)) return "sql";
  if (/^\s*(def |class \w+(\(.*\))?:|import \w+$|from \w+ import|print\()/m.test(s)) return "python";
  if (/[.#]?[\w-]+\s*\{[^}]*:[^}]*;?[^}]*\}/.test(s) && !/\b(function|const|let|=>)\b/.test(s)) return "css";
  if (/:\s*(string|number|boolean)\b|\binterface \w+|\btype \w+ =|<\w+>\(/.test(s)) return "typescript";
  return "javascript";
}

/** Replaces tabs with spaces (canvas has no tab stops). */
export function expandTabs(code: string, size = 2): string {
  return code
    .split("\n")
    .map((line) => {
      let out = "";
      for (const ch of line) out += ch === "\t" ? " ".repeat(size - (out.length % size)) : ch;
      return out;
    })
    .join("\n");
}

export type CodeTheme = { name: string; bg: string; fg: string; lineNo: string; chrome: string; colors: Partial<Record<TokenType, string>> };

export const CODE_THEMES: CodeTheme[] = [
  {
    name: "Midnight",
    bg: "#1b1830",
    fg: "#e6e1ff",
    lineNo: "#5d5880",
    chrome: "#26223f",
    colors: { keyword: "#c792ea", string: "#c3e88d", comment: "#6f6a96", number: "#f78c6c", function: "#82aaff", operator: "#89ddff", punctuation: "#a9a3cc", property: "#ffcb6b", tag: "#ff7a93", attribute: "#ffcb6b", type: "#7fdbca", variable: "#ff9cac", constant: "#f78c6c" },
  },
  {
    name: "Graphite",
    bg: "#1e1f22",
    fg: "#d4d4d4",
    lineNo: "#5c5f66",
    chrome: "#2a2b2f",
    colors: { keyword: "#569cd6", string: "#ce9178", comment: "#6a9955", number: "#b5cea8", function: "#dcdcaa", operator: "#d4d4d4", punctuation: "#a0a0a0", property: "#9cdcfe", tag: "#569cd6", attribute: "#9cdcfe", type: "#4ec9b0", variable: "#9cdcfe", constant: "#569cd6" },
  },
  {
    name: "Paper",
    bg: "#fffdf7",
    fg: "#24292f",
    lineNo: "#b5ae9c",
    chrome: "#f1ecdf",
    colors: { keyword: "#cf222e", string: "#0a3069", comment: "#8c8578", number: "#0550ae", function: "#8250df", operator: "#cf222e", punctuation: "#57606a", property: "#0550ae", tag: "#116329", attribute: "#953800", type: "#953800", variable: "#953800", constant: "#0550ae" },
  },
  {
    name: "Ocean",
    bg: "#0b2533",
    fg: "#d6e9f2",
    lineNo: "#4a6b7c",
    chrome: "#123345",
    colors: { keyword: "#5fd7ff", string: "#a5e075", comment: "#5d8193", number: "#ffb86c", function: "#ffd866", operator: "#7fdbe0", punctuation: "#8fb2c2", property: "#ff9e8a", tag: "#5fd7ff", attribute: "#ffd866", type: "#b39dff", variable: "#ff9e8a", constant: "#ffb86c" },
  },
  {
    name: "Candy",
    bg: "#fff0f7",
    fg: "#3b2340",
    lineNo: "#c99bb8",
    chrome: "#fbd9ea",
    colors: { keyword: "#b0127a", string: "#1d7a46", comment: "#a07c95", number: "#c2410c", function: "#5b3df5", operator: "#b0127a", punctuation: "#7a5a73", property: "#0e6e8c", tag: "#b0127a", attribute: "#c2410c", type: "#0e6e8c", variable: "#c2410c", constant: "#c2410c" },
  },
  {
    name: "Ember",
    bg: "#1f1512",
    fg: "#f3e3d3",
    lineNo: "#6e5446",
    chrome: "#2a1d18",
    colors: { keyword: "#ff8a5b", string: "#e9c46a", comment: "#8a6e5e", number: "#f4a261", function: "#ffd29d", operator: "#ff8a5b", punctuation: "#bfa190", property: "#f6bd60", tag: "#ff8a5b", attribute: "#e9c46a", type: "#90be6d", variable: "#f8961e", constant: "#f4a261" },
  },
  {
    name: "Forest",
    bg: "#0f1f17",
    fg: "#dcebdc",
    lineNo: "#4f6b5a",
    chrome: "#162a20",
    colors: { keyword: "#8fd694", string: "#e3d26f", comment: "#5e7f6b", number: "#f4a259", function: "#7ad3c4", operator: "#a7d7a8", punctuation: "#9fb8a7", property: "#f2c57c", tag: "#8fd694", attribute: "#e3d26f", type: "#b8a1ff", variable: "#f28482", constant: "#f4a259" },
  },
  {
    name: "Slate Light",
    bg: "#f8fafc",
    fg: "#1e293b",
    lineNo: "#94a3b8",
    chrome: "#e2e8f0",
    colors: { keyword: "#7c3aed", string: "#047857", comment: "#64748b", number: "#c2410c", function: "#1d4ed8", operator: "#be185d", punctuation: "#475569", property: "#0e7490", tag: "#7c3aed", attribute: "#b45309", type: "#0f766e", variable: "#b45309", constant: "#c2410c" },
  },
  {
    name: "Mono Ink",
    bg: "#ffffff",
    fg: "#111111",
    lineNo: "#a3a3a3",
    chrome: "#f0f0f0",
    colors: { keyword: "#111111", string: "#525252", comment: "#8a8a8a", number: "#111111", function: "#111111", operator: "#404040", punctuation: "#737373", property: "#262626", tag: "#111111", attribute: "#404040", type: "#262626", variable: "#262626", constant: "#111111" },
  },
  {
    name: "Neon Night",
    bg: "#0b0a1a",
    fg: "#ecebff",
    lineNo: "#4b4870",
    chrome: "#141230",
    colors: { keyword: "#ff4fd8", string: "#5effc3", comment: "#6c68a3", number: "#ffd166", function: "#4fd1ff", operator: "#ff4fd8", punctuation: "#a9a6d9", property: "#ffb86b", tag: "#ff4fd8", attribute: "#ffd166", type: "#9d8cff", variable: "#ff8fa3", constant: "#ffd166" },
  },
];
