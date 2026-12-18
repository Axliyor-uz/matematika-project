/**
 * Turns handwriting-style input (LaTeX, unicode, plain ASCII) into a plain
 * mathjs expression string.  Examples:
 *   "y = A \sin x + B"      → "y=A*sin(x)+B"
 *   "\frac{1}{x}"           → "(1)/(x)"
 *   "x(x+1)"                → "x*(x+1)"
 *   "x² − 3"                → "x^2-3"
 * Nothing here evaluates anything; the result is parsed (never eval'ed) later.
 */

export const FUNCTIONS: Record<string, string> = {
  sin: "sin", cos: "cos", tan: "tan", cot: "cot", sec: "sec", csc: "csc",
  asin: "asin", acos: "acos", atan: "atan", arcsin: "asin", arccos: "acos", arctan: "atan",
  sinh: "sinh", cosh: "cosh", tanh: "tanh",
  ln: "log", lg: "log10", log: "log10", exp: "exp", sqrt: "sqrt", abs: "abs",
  floor: "floor", ceil: "ceil", sign: "sign", min: "min", max: "max", nthRoot: "nthRoot",
};
const CONSTANTS = new Set(["pi", "e", "tau"]);
const SUPERSCRIPTS: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
const FUNCTION_NAMES = Object.keys(FUNCTIONS).sort((a, b) => b.length - a.length);

/** Reads the balanced {…} group starting at s[i] === "{". Returns [inner, indexAfter]. */
function group(s: string, i: number): [string, number] | null {
  if (s[i] !== "{") return null;
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "{") depth++;
    else if (s[j] === "}" && --depth === 0) return [s.slice(i + 1, j), j + 1];
  }
  return null;
}

/** \frac{a}{b}, \sqrt[n]{a}, \sqrt{a}, \log_{b} … → plain function-call text. */
function latexCommands(input: string): string {
  let s = input;
  for (let guard = 0; guard < 200; guard++) {
    const m = /\\(frac|dfrac|tfrac|sqrt|log)/.exec(s);
    if (!m) break;
    const at = m.index;
    let i = at + m[0].length;
    if (m[1] === "sqrt") {
      let root: string | null = null;
      if (s[i] === "[") {
        const close = s.indexOf("]", i);
        root = s.slice(i + 1, close);
        i = close + 1;
      }
      const g = group(s, i);
      if (!g) { s = s.slice(0, at) + "sqrt " + s.slice(i); continue; }
      s = s.slice(0, at) + (root ? `nthRoot((${g[0]}),(${root}))` : `sqrt((${g[0]}))`) + s.slice(g[1]);
    } else if (m[1] === "log") {
      // \log_{b} x or \log_b x → log(x, b) ; plain \log stays "log" for the tokenizer
      if (s[i] !== "_") { s = s.slice(0, at) + "log" + s.slice(i); continue; }
      i++;
      let base: string;
      const g = group(s, i);
      if (g) { base = g[0]; i = g[1]; } else { base = s[i]; i++; }
      s = s.slice(0, at) + `logbase_${encodeURIComponent(base)}` + s.slice(i);
    } else {
      const a = group(s, i);
      const b = a && group(s, a[1]);
      if (!a || !b) { s = s.slice(0, at) + s.slice(i); continue; }
      s = s.slice(0, at) + `((${a[0]})/(${b[0]}))` + s.slice(b[1]);
    }
  }
  return s;
}

export function normalizeExpression(input: string): string {
  // Superscript digits first: NFKC would flatten "x²" into "x2".
  let s = input.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => "^(" + [...m].map((c) => SUPERSCRIPTS[c]).join("") + ")");
  s = s.normalize("NFKC");
  s = s
    .replace(/[−–—]/g, "-").replace(/[×·⋅]/g, "*").replace(/÷/g, "/").replace(/√/g, "\\sqrt")
    .replace(/π/g, " pi ").replace(/≤/g, "<=").replace(/≥/g, ">=").replace(/≠/g, "!=");
  // LaTeX layout commands that carry no meaning
  s = s.replace(/\\(?:left|right|displaystyle|textstyle|quad|qquad|mathrm|operatorname|text)(?![a-zA-Z])/g, "").replace(/\\[,;!:]/g, "");
  s = s.replace(/\\(cdot|times)\b/g, "*").replace(/\\div\b/g, "/").replace(/\\pi\b/g, " pi ");
  s = s.replace(/\\(leq|le)\b/g, "<=").replace(/\\(geq|ge)\b/g, ">=").replace(/\\(neq|ne)\b/g, "!=");
  s = latexCommands(s);
  // Other \name commands (\sin, \ln, \exp …) → the bare name
  s = s.replace(/\\([a-zA-Z]+)/g, " $1 ");
  s = s.replace(/\{/g, "(").replace(/\}/g, ")");
  // |x - 1| → abs(x - 1)  (bars come in open/close pairs)
  let open = true;
  s = s.replace(/\|/g, () => ((open = !open) ? ")" : "abs("));
  return tokenize(s);
}

type Tok = { t: "num" | "var" | "const" | "fn" | "op" | "lp" | "rp"; v: string };

function lex(s: string): Tok[] {
  const out: Tok[] = [];
  for (let i = 0; i < s.length; ) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) {
      const m = /^[0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+(?![A-Za-z]))?|^[0-9]+\.?/.exec(s.slice(i))!;
      out.push({ t: "num", v: m[0] }); i += m[0].length; continue;
    }
    if (/[A-Za-z_%]/.test(c)) {
      const run = /^[A-Za-z_%0-9]+/.exec(s.slice(i))![0];
      // "logbase_3" produced by \log_3
      if (run.startsWith("logbase_")) { out.push({ t: "fn", v: run }); i += run.length; continue; }
      let j = 0;
      const letters = /^[A-Za-z]+/.exec(run)![0];
      while (j < letters.length) {
        const rest = letters.slice(j);
        if (rest.startsWith("pi")) { out.push({ t: "const", v: "pi" }); j += 2; continue; }
        if (rest.startsWith("tau")) { out.push({ t: "const", v: "tau" }); j += 3; continue; }
        const f = FUNCTION_NAMES.find((n) => rest.startsWith(n));
        if (f) { out.push({ t: "fn", v: f }); j += f.length; continue; }
        out.push({ t: rest[0] === "e" ? "const" : "var", v: rest[0] }); j++;
      }
      i += letters.length; continue;
    }
    if (c === "(") out.push({ t: "lp", v: c });
    else if (c === ")") out.push({ t: "rp", v: c });
    else if (/[<>=!]/.test(c)) {
      const two = s.slice(i, i + 2);
      if (["<=", ">=", "!=", "=="].includes(two)) { out.push({ t: "op", v: two }); i += 2; continue; }
      out.push({ t: "op", v: c });
    } else out.push({ t: "op", v: c });
    i++;
  }
  return out;
}

/**
 * Tokens → mathjs text. Functions get their brackets ("sin x" → "sin(x)",
 * "sin 2x cos x" → "sin(2*x)*cos(x)", "sin^2 x" → "(sin(x))^(2)") and the
 * implicit "×" between neighbouring values is written out ("2x" → "2*x").
 */
function tokenize(s: string): string {
  const toks = lex(s);
  let at = 0;
  const sign = (t?: Tok) => t?.t === "op" && (t.v === "-" || t.v === "+");

  /** A bracketed group starting at the "(" token `at` points to. */
  const bracket = (): string => {
    at++; // (
    const inner = sequence(true);
    if (toks[at]?.t === "rp") at++;
    return `(${inner})`;
  };

  /** One value with its powers: 2, x, (x+1), x^2, x^(1/2), x^-1. */
  const atom = (): string => {
    let out = "";
    if (sign(toks[at])) out += toks[at++].v;
    const t = toks[at];
    if (t?.t === "lp") out += bracket();
    else if (t && (t.t === "num" || t.t === "var" || t.t === "const")) { out += t.v; at++; }
    while (toks[at]?.t === "op" && toks[at].v === "^") {
      at++;
      let exp = "";
      if (sign(toks[at])) exp += toks[at++].v;
      const e = toks[at];
      if (e?.t === "lp") exp += bracket();
      else if (e && (e.t === "num" || e.t === "var" || e.t === "const")) { exp += e.v; at++; }
      out += `^(${exp})`;
    }
    return out;
  };

  const startsValue = (t?: Tok) => !!t && (t.t === "num" || t.t === "var" || t.t === "const" || t.t === "lp");

  /** A function's argument when it has no brackets: the run of values multiplied together. */
  const bareArgument = (): string => {
    const factors = [atom()];
    while (startsValue(toks[at])) factors.push(atom());
    return factors.join("*");
  };

  function sequence(inside: boolean): string {
    const out: string[] = [];
    let value = false; // does the text so far end in a value?
    while (at < toks.length) {
      const t = toks[at];
      if (t.t === "rp") { if (inside) break; at++; continue; }
      if (t.t === "fn") {
        at++;
        let power = "";
        if (toks[at]?.t === "op" && toks[at].v === "^") {
          at++;
          power = sign(toks[at]) ? toks[at++].v : "";
          if (toks[at]?.t === "lp") power += bracket();
          else if (toks[at]) power += toks[at++].v;
        }
        const arg = toks[at]?.t === "lp" ? (at++, ((r) => (toks[at]?.t === "rp" && at++, r))(sequence(true))) : bareArgument();
        const call = `${fnName(t.v)}(${arg}${extra(t.v)})`;
        if (value) out.push("*");
        out.push(power ? `(${call})^(${power})` : call);
        value = true;
        // sin(x)^2 written with the power after the brackets
        while (toks[at]?.t === "op" && toks[at].v === "^") {
          at++;
          let exp = sign(toks[at]) ? toks[at++].v : "";
          if (toks[at]?.t === "lp") exp += bracket();
          else if (toks[at]) exp += toks[at++].v;
          out.push(`^(${exp})`);
        }
        continue;
      }
      if (t.t === "lp") {
        if (value) out.push("*");
        out.push(bracket());
        value = true;
        continue;
      }
      if (t.t === "num" || t.t === "var" || t.t === "const") {
        if (value) out.push("*");
        out.push(t.v);
        at++;
        value = true;
        continue;
      }
      // an operator: "^" stays glued to the value before it, others start a new term
      out.push(t.v);
      at++;
      value = false;
      if (t.v === "^") value = false;
    }
    return out.join("");
  }

  return sequence(false);
}

const fnName = (v: string) => (v.startsWith("logbase_") ? "log" : (FUNCTIONS[v] ?? v));
const extra = (v: string) => (v.startsWith("logbase_") ? `,${decodeURIComponent(v.slice(8))}` : "");

export const KNOWN_FUNCTIONS = new Set(Object.values(FUNCTIONS));
export const KNOWN_CONSTANTS = CONSTANTS;
