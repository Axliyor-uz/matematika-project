import { create, all, type MathNode } from "mathjs";
import { KNOWN_CONSTANTS, KNOWN_FUNCTIONS, normalizeExpression } from "./normalize";

/**
 * Safe expression handling. We never call eval: the text is parsed by mathjs
 * into a tree, the tree is checked against a small allow-list of node types and
 * function names (no assignments, no `import`, no indexing), and only then compiled.
 */
const math = create(all);

export type Relation = "=" | "<" | ">" | "<=" | ">=";

export type ParsedFunction = {
  /** Original text, kept for display / editing. */
  source: string;
  /** Normalised mathjs text of the right-hand side. */
  expression: string;
  relation: Relation;
  /** Free symbols other than x, y: A, B, a, k … */
  params: string[];
  /** Evaluates y(x) for the given parameter values (missing ones count as 1). */
  evaluate: (x: number, params: Record<string, number>) => number;
};

export class ParseError extends Error {
  constructor(public code: "empty" | "syntax" | "unsupported" | "implicit", message: string) {
    super(message);
  }
}

const ALLOWED_NODES = new Set(["ConstantNode", "SymbolNode", "OperatorNode", "ParenthesisNode", "FunctionNode", "ConditionalNode"]);
const RELATION = /<=|>=|≤|≥|[<>=]/;
const REL_MAP: Record<string, Relation> = { "≤": "<=", "≥": ">=" };

/** Throws unless the tree only uses plain arithmetic, whitelisted functions and variables. */
function assertSafe(node: MathNode) {
  node.traverse((n: MathNode, _path: string, parent: MathNode | null) => {
    if (!ALLOWED_NODES.has(n.type)) throw new ParseError("unsupported", `Unsupported: ${n.type}`);
    // Only numbers are allowed as literals: no strings, so nothing can be smuggled to a function.
    if (n.type === "ConstantNode" && typeof (n as unknown as { value: unknown }).value !== "number") throw new ParseError("unsupported", "Only numbers are allowed");
    if (n.type === "FunctionNode") {
      const name = (n as unknown as { fn: { name?: string } }).fn.name;
      if (!name || !KNOWN_FUNCTIONS.has(name)) throw new ParseError("unsupported", `Unknown function ${name}`);
    }
    if (n.type === "SymbolNode" && parent?.type !== "FunctionNode") {
      const name = (n as unknown as { name: string }).name;
      if (name.length > 1 && !KNOWN_CONSTANTS.has(name)) throw new ParseError("unsupported", `Unknown symbol ${name}`);
    }
  });
}

/** cases environment → nested conditionals:  a, x<0 \\ b, x>=0  →  (x<0) ? (a) : ((x>=0) ? (b) : NaN) */
function casesToConditional(src: string): string {
  const m = /\\begin\{cases\}([\s\S]*?)\\end\{cases\}/.exec(src);
  if (!m) return src;
  const rows = m[1].split(/\\\\/).map((r) => r.trim()).filter(Boolean).map((r) => r.split(/&|,(?![^(]*\))/).map((p) => p.trim()).filter(Boolean));
  let out = "NaN";
  for (let i = rows.length - 1; i >= 0; i--) {
    const [value, cond] = rows[i];
    const c = (cond ?? "").replace(/^(if|для|при)\s+/i, "");
    out = c ? `((${normalizeExpression(c)}) ? (${normalizeExpression(value)}) : ${out})` : `(${normalizeExpression(value)})`;
  }
  return src.replace(m[0], `\u0000${out}\u0000`);
}

/** Splits "y = x^2", "f(x) <= x+1" or just "x^2" into [lhs, relation, rhs]. */
function split(text: string): { lhs: string | null; relation: Relation; rhs: string } {
  const m = RELATION.exec(text.replace(/\u0000[\s\S]*?\u0000/g, (g) => " ".repeat(g.length)));
  if (!m) return { lhs: null, relation: "=", rhs: text };
  return { lhs: text.slice(0, m.index), relation: REL_MAP[m[0]] ?? (m[0] as Relation), rhs: text.slice(m.index + m[0].length) };
}

const flip: Record<Relation, Relation> = { "=": "=", "<": ">", ">": "<", "<=": ">=", ">=": "<=" };

/**
 * Parses one handwritten / typed equation into a plottable function.
 * Accepts: "y = …", "f(x) = …", a bare expression, and y-inequalities
 * ("y > x^2 - 1", "x^2 >= y"), plus LaTeX \begin{cases}.
 */
export function parseEquation(source: string): ParsedFunction {
  const raw = source.trim();
  if (!raw) throw new ParseError("empty", "Empty");
  const withCases = casesToConditional(raw);
  const { lhs, relation, rhs } = split(withCases);

  const clean = (s: string) =>
    s.split("\u0000").map((chunk, i) => (i % 2 ? chunk : normalizeExpression(chunk))).join("");
  const left = lhs === null ? null : clean(lhs).replace(/\s+/g, "");
  const right = clean(rhs).replace(/\s+/g, "");

  let body = right;
  let rel: Relation = relation;
  if (left !== null) {
    if (/^(y|[a-z]\*?\(x\))$/i.test(left)) body = right;
    else if (/^(y|[a-z]\*?\(x\))$/i.test(right)) { body = left; rel = flip[relation]; }
    else throw new ParseError("implicit", "Only y = f(x) forms can be plotted");
  }
  if (!body) throw new ParseError("empty", "Empty");

  let node: MathNode;
  try {
    node = math.parse(body);
  } catch (e) {
    throw new ParseError("syntax", e instanceof Error ? e.message : "Syntax error");
  }
  assertSafe(node);

  const params = new Set<string>();
  node.traverse((n: MathNode, _p: string, parent: MathNode | null) => {
    if (n.type !== "SymbolNode" || parent?.type === "FunctionNode") return;
    const name = (n as unknown as { name: string }).name;
    if (name === "x" || name === "y" || KNOWN_CONSTANTS.has(name) || name === "NaN" || name === "Infinity") return;
    params.add(name);
  });
  if (params.has("y")) throw new ParseError("implicit", "y on the right-hand side");

  const code = node.compile();
  const scope: Record<string, number> = { x: 0 };
  const names = [...params];
  const evaluate = (x: number, values: Record<string, number>) => {
    scope.x = x;
    for (const p of names) scope[p] = values[p] ?? 1;
    try {
      const v = code.evaluate(scope);
      return typeof v === "number" ? v : typeof v === "boolean" ? (v ? 1 : NaN) : NaN;
    } catch {
      return NaN;
    }
  };
  return { source: raw, expression: body, relation: rel, params: names.sort(), evaluate };
}

/** Splits a recognised block of text (lines separated by \\ or newlines) into equations. */
export const splitEquations = (text: string) =>
  text.split(/\\\\|\n|;/).map((s) => s.trim()).filter(Boolean);
