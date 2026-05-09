/**
 * formula-formatter.ts — pretty-print Excel formulas with indentation.
 *
 * Inspired by the AFE formula formatter. Handles nested function calls,
 * IF chains, and LAMBDA expressions.
 */

const INDENT = "  ";

export function formatFormula(formula: string): string {
  if (!formula.startsWith("=")) return formula;
  const body = formula.slice(1);
  return "=" + formatNode(body, 0);
}

export function collapseFormula(formula: string): string {
  // Remove all whitespace outside of strings
  return formula.replace(/\s+/g, " ").trim();
}

function formatNode(expr: string, depth: number): string {
  expr = expr.trim();

  // Find the outermost function call, if any
  const fnMatch = expr.match(/^([A-Za-z_][A-Za-z0-9_.]*)\s*\(/);
  if (!fnMatch) return expr;

  const fnName = fnMatch[1];
  const argsStart = fnMatch[0].length - 1; // position of opening '('
  const argsEnd = findMatchingParen(expr, argsStart);
  if (argsEnd === -1) return expr;

  const argsRaw = expr.slice(argsStart + 1, argsEnd);
  const suffix = expr.slice(argsEnd + 1);
  const args = splitArgs(argsRaw);

  if (args.length <= 1 || depth > 5) {
    // Keep single-arg or deeply nested functions inline
    return expr;
  }

  const pad = INDENT.repeat(depth + 1);
  const closePad = INDENT.repeat(depth);
  const formattedArgs = args.map((a) => pad + formatNode(a.trim(), depth + 1));
  return `${fnName}(\n${formattedArgs.join(",\n")}\n${closePad})${suffix ? formatNode(suffix, depth) : ""}`;
}

/** Find the matching closing paren for the opening paren at `openIdx`. */
function findMatchingParen(s: string, openIdx: number): number {
  let depth = 0;
  let inString = false;
  for (let i = openIdx; i < s.length; i++) {
    const ch = s[i];
    if (ch === '"') inString = !inString;
    if (inString) continue;
    if (ch === "(") depth++;
    else if (ch === ")") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** Split comma-separated args respecting nested parens and strings. */
function splitArgs(s: string): string[] {
  const args: string[] = [];
  let depth = 0;
  let inString = false;
  let current = "";
  for (const ch of s) {
    if (ch === '"') inString = !inString;
    if (!inString) {
      if (ch === "(" || ch === "[") depth++;
      else if (ch === ")" || ch === "]") depth--;
      else if (ch === "," && depth === 0) {
        args.push(current);
        current = "";
        continue;
      }
    }
    current += ch;
  }
  if (current) args.push(current);
  return args;
}
