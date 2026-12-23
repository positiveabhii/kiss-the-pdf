/**
 * Expression evaluator for the scientific calculator. A small recursive-descent
 * parser (no eval / Function): + − × ÷ ^ mod, implicit multiplication (2π,
 * 3(4+1), 2sin 30), postfix ! and %, |x|, functions, constants and Ans.
 *
 * Precedence, loosest first: + −  →  × ÷ mod (and implicit ×)  →  unary −  →
 * ^ (right-associative)  →  postfix ! %. So −2^2 = −4 and 2^3^2 = 512.
 */
import { msg } from "@/i18n/msg";
import { UserError } from "./user-error";

export type AngleMode = "deg" | "rad" | "grad";

type Tok =
  | { t: "num"; v: number }
  | { t: "id"; v: string }
  | { t: "op"; v: string }
  | { t: "(" }
  | { t: ")" }
  | { t: "," }
  | { t: "|" };

const OPS = new Set(["+", "-", "*", "/", "^", "!", "%"]);

export function tokenize(src: string): Tok[] {
  const s = src
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/\*\*/g, "^")
    .replace(/π/g, " pi ")
    .replace(/τ/g, " tau ")
    .replace(/φ/g, " phi ")
    .replace(/√/g, " sqrt ")
    .replace(/∛/g, " cbrt ")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3");
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(c)) {
      const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?/);
      if (!m) throw new UserError(msg('Unexpected "{symbol}".'), { symbol: c });
      if (/^\d*\.\d*\./.test(s.slice(i))) throw new Error(msg("A number has two decimal points."));
      out.push({ t: "num", v: Number(m[0]) });
      i += m[0].length;
      continue;
    }
    if (/[a-zA-Z_]/.test(c)) {
      // Letters only, so "sin30" reads as sin 30; "log2" is the one name with a digit.
      let word = (s.slice(i).match(/^[a-zA-Z_]+/) as RegExpMatchArray)[0];
      if (word.toLowerCase() === "log" && s[i + 3] === "2" && !/[0-9.]/.test(s[i + 4] ?? "")) word = "log2";
      out.push({ t: "id", v: word.toLowerCase() });
      i += word.length;
      continue;
    }
    if (c === "(" || c === "[") out.push({ t: "(" });
    else if (c === ")" || c === "]") out.push({ t: ")" });
    else if (c === ",") out.push({ t: "," });
    else if (c === "|") out.push({ t: "|" });
    else if (OPS.has(c)) out.push({ t: "op", v: c });
    else throw new UserError(msg('"{symbol}" is not something the calculator understands.'), { symbol: c });
    i++;
  }
  return out;
}

/** Γ(z) by the Lanczos approximation (g = 7, n = 9); used for non-integer factorials. */
export function gamma(z: number): number {
  if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
  const g = 7;
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  z -= 1;
  let x = c[0];
  for (let i = 1; i < g + 2; i++) x += c[i] / (z + i);
  const t = z + g + 0.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
}

export function factorialNum(n: number): number {
  if (n < 0 && Number.isInteger(n)) throw new Error(msg("Factorial of a negative whole number is undefined."));
  if (Number.isInteger(n)) {
    if (n > 170) return Infinity;
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }
  return gamma(n + 1);
}

function combinations(n: number, k: number): number {
  if (![n, k].every(Number.isInteger) || n < 0 || k < 0) throw new Error(msg("nCr needs whole numbers n ≥ 0 and r ≥ 0."));
  if (k > n) return 0;
  k = Math.min(k, n - k);
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

function permutations(n: number, k: number): number {
  if (![n, k].every(Number.isInteger) || n < 0 || k < 0) throw new Error(msg("nPr needs whole numbers n ≥ 0 and r ≥ 0."));
  if (k > n) return 0;
  let r = 1;
  for (let i = 0; i < k; i++) r *= n - i;
  return r;
}

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
  tau: 2 * Math.PI,
  phi: (1 + Math.sqrt(5)) / 2,
};

export type EvalOptions = { angle?: AngleMode; ans?: number; memory?: number };

export function evaluate(src: string, opts: EvalOptions = {}): number {
  const angle = opts.angle ?? "deg";
  const toRad = (x: number) => (angle === "deg" ? (x * Math.PI) / 180 : angle === "grad" ? (x * Math.PI) / 200 : x);
  const fromRad = (x: number) => (angle === "deg" ? (x * 180) / Math.PI : angle === "grad" ? (x * 200) / Math.PI : x);

  // Exact results at the angles people check (sin 180° = 0, not 1.2e-16).
  const trig = (fn: "sin" | "cos" | "tan", x: number): number => {
    const full = angle === "deg" ? 360 : angle === "grad" ? 400 : 2 * Math.PI;
    const quarter = full / 4;
    const k = x / quarter;
    if (Number.isFinite(k) && Math.abs(k - Math.round(k)) < 1e-12) {
      const q = ((Math.round(k) % 4) + 4) % 4;
      if (fn === "sin") return [0, 1, 0, -1][q];
      if (fn === "cos") return [1, 0, -1, 0][q];
      if (q % 2) throw new Error(msg("tan is undefined at this angle (90° + k·180°)."));
      return 0;
    }
    const r = toRad(x);
    return fn === "sin" ? Math.sin(r) : fn === "cos" ? Math.cos(r) : Math.tan(r);
  };

  const FUNCS: Record<string, (args: number[]) => number> = {
    sin: ([x]) => trig("sin", x),
    cos: ([x]) => trig("cos", x),
    tan: ([x]) => trig("tan", x),
    asin: ([x]) => {
      if (x < -1 || x > 1) throw new Error(msg("asin is only defined for values from −1 to 1."));
      return fromRad(Math.asin(x));
    },
    acos: ([x]) => {
      if (x < -1 || x > 1) throw new Error(msg("acos is only defined for values from −1 to 1."));
      return fromRad(Math.acos(x));
    },
    atan: ([x]) => fromRad(Math.atan(x)),
    sinh: ([x]) => Math.sinh(x),
    cosh: ([x]) => Math.cosh(x),
    tanh: ([x]) => Math.tanh(x),
    asinh: ([x]) => Math.asinh(x),
    acosh: ([x]) => Math.acosh(x),
    atanh: ([x]) => Math.atanh(x),
    ln: ([x]) => {
      if (x <= 0) throw new Error(msg("ln is only defined for numbers greater than 0."));
      return Math.log(x);
    },
    log: ([x, b]) => {
      if (x <= 0) throw new Error(msg("log is only defined for numbers greater than 0."));
      if (b === undefined) return Math.log10(x);
      if (b <= 0 || b === 1) throw new Error(msg("The log base must be greater than 0 and not 1."));
      return Math.log(x) / Math.log(b);
    },
    log2: ([x]) => {
      if (x <= 0) throw new Error(msg("log2 is only defined for numbers greater than 0."));
      return Math.log2(x);
    },
    exp: ([x]) => Math.exp(x),
    sqrt: ([x]) => {
      if (x < 0) throw new Error(msg("The square root of a negative number is not a real number."));
      return Math.sqrt(x);
    },
    cbrt: ([x]) => Math.cbrt(x),
    root: ([x, n]) => {
      if (n === undefined) throw new Error(msg("root needs two values: root(x, n)."));
      if (x < 0 && Number.isInteger(n) && n % 2 === 1) return -Math.pow(-x, 1 / n);
      if (x < 0) throw new Error(msg("An even root of a negative number is not a real number."));
      return Math.pow(x, 1 / n);
    },
    abs: ([x]) => Math.abs(x),
    floor: ([x]) => Math.floor(x),
    ceil: ([x]) => Math.ceil(x),
    round: ([x, d]) => (d === undefined ? Math.round(x) : Math.round(x * 10 ** d) / 10 ** d),
    sign: ([x]) => Math.sign(x),
    fact: ([x]) => factorialNum(x),
    ncr: ([n, r]) => combinations(n, r),
    npr: ([n, r]) => permutations(n, r),
    min: (a) => Math.min(...a),
    max: (a) => Math.max(...a),
    mod: ([a, n]) => a - n * Math.floor(a / n),
  };

  const toks = tokenize(src);
  if (!toks.length) throw new Error(msg("Type an expression, for example 2 + 3 × 4."));
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => {
    const k = toks[p];
    return k?.t === "op" && k.v === v;
  };

  const startsPrimary = (k: Tok | undefined) => !!k && (k.t === "num" || k.t === "(" || (k.t === "id" && k.v !== "mod"));

  function parseAdd(): number {
    let v = parseMul();
    while (isOp("+") || isOp("-")) {
      const op = (toks[p++] as { v: string }).v;
      const r = parseMul();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }

  function parseMul(): number {
    let v = parseUnary();
    for (;;) {
      if (isOp("*") || isOp("/")) {
        const op = (toks[p++] as { v: string }).v;
        const r = parseUnary();
        if (op === "/" && r === 0) throw new Error(msg("Division by zero."));
        v = op === "*" ? v * r : v / r;
      } else if (peek()?.t === "id" && (peek() as { v: string }).v === "mod") {
        p++;
        const r = parseUnary();
        if (r === 0) throw new Error(msg("Division by zero in mod."));
        v = v - r * Math.floor(v / r);
      } else if (startsPrimary(peek())) {
        v *= parseUnary();
      } else return v;
    }
  }

  function parseUnary(): number {
    if (isOp("-")) {
      p++;
      return -parseUnary();
    }
    if (isOp("+")) {
      p++;
      return parseUnary();
    }
    return parsePow();
  }

  function parsePow(): number {
    const base = parsePostfix();
    if (isOp("^")) {
      p++;
      const e = parseUnary();
      if (base < 0 && !Number.isInteger(e)) throw new Error(msg("A negative number to a fractional power is not a real number."));
      if (base === 0 && e < 0) throw new Error(msg("Division by zero (0 to a negative power)."));
      return Math.pow(base, e);
    }
    return base;
  }

  function parsePostfix(): number {
    let v = parsePrimary();
    while (isOp("!") || isOp("%")) {
      const op = (toks[p++] as { v: string }).v;
      v = op === "!" ? factorialNum(v) : v / 100;
    }
    return v;
  }

  function expect(t: Tok["t"], message: string) {
    if (peek()?.t !== t) throw new Error(message);
    p++;
  }

  function parsePrimary(): number {
    const k = peek();
    if (!k) throw new Error(msg("The expression ends too early."));
    if (k.t === "num") {
      p++;
      return k.v;
    }
    if (k.t === "(") {
      p++;
      const v = parseAdd();
      // Allow a missing final ")" — calculators usually close them for you.
      if (peek()?.t === ")") p++;
      else if (p < toks.length) throw new Error(msg("Missing a closing bracket."));
      return v;
    }
    if (k.t === "|") {
      p++;
      const v = parseAdd();
      expect("|", msg("Missing the closing | of an absolute value."));
      return Math.abs(v);
    }
    if (k.t === "id") {
      p++;
      if (k.v === "ans") return opts.ans ?? 0;
      if (k.v === "m" || k.v === "mem") return opts.memory ?? 0;
      if (k.v in CONSTANTS) return CONSTANTS[k.v];
      const fn = FUNCS[k.v];
      if (!fn) throw new UserError(msg('Unknown name "{name}".'), { name: k.v });
      if (peek()?.t === "(") {
        p++;
        const args: number[] = [];
        if (peek()?.t !== ")") {
          args.push(parseAdd());
          while (peek()?.t === ",") {
            p++;
            args.push(parseAdd());
          }
        }
        if (peek()?.t === ")") p++;
        else if (p < toks.length) throw new UserError(msg('Missing ")" after {name}(…).'), { name: k.v });
        if (!args.length) throw new UserError(msg("{name} needs a value inside the brackets."), { name: k.v });
        return fn(args);
      }
      // sin 30, √2, ln 5: function applied to the next power-level term.
      return fn([parsePow()]);
    }
    if (k.t === ")") throw new Error(msg("There is a closing bracket without an opening one."));
    if (k.t === ",") throw new Error(msg("A comma can only separate values inside a function, like log(8, 2)."));
    throw new UserError(msg('Unexpected "{symbol}".'), { symbol: String((k as { v?: string }).v ?? k.t) });
  }

  const v = parseAdd();
  if (p < toks.length) {
    const k = toks[p];
    throw new Error(k.t === ")" ? msg("There is a closing bracket without an opening one.") : msg("Check the expression near the end."));
  }
  if (Number.isNaN(v)) throw new Error(msg("The result is not a real number."));
  return v;
}

/** Display form: up to 12 significant digits (hides float noise like 0.30000000000000004). */
export function formatResult(v: number, sig = 12): string {
  if (!Number.isFinite(v)) return v > 0 ? "∞" : v < 0 ? "−∞" : "Error";
  if (v === 0) return "0";
  const abs = Math.abs(v);
  if (abs >= 1e15 || abs < 1e-9) {
    const [m, e] = v.toExponential(sig - 1).split("e");
    const mant = m.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
    return `${mant}e${e.replace("+", "")}`;
  }
  return String(Number(v.toPrecision(sig)));
}
