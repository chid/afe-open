/**
 * builder.ts — convert friendly function syntax to LAMBDA formula.
 *
 * Friendly syntax:  ADD(x, y) = x + y
 * Outputs:          =LAMBDA(x, y, x + y)
 *
 * Also handles multi-line LET bodies and recursive LAMBDA via _xlpm.NAME trick.
 */

export interface LambdaResult {
  name: string;
  formula: string;
}

/**
 * Parse a single line of friendly function syntax and return a LAMBDA formula.
 * Returns null if the line doesn't match the expected pattern.
 *
 * Examples:
 *   ADD(x, y) = x + y          → { name: "ADD", formula: "=LAMBDA(x,y,x + y)" }
 *   DOUBLE(n) = n * 2           → { name: "DOUBLE", formula: "=LAMBDA(n,n * 2)" }
 */
export function buildLambda(line: string): LambdaResult | null {
  // Match:  NAME(params) = body
  const match = line.match(/^([A-Za-z_][A-Za-z0-9_.]*)\s*\(([^)]*)\)\s*=\s*(.+)$/s);
  if (!match) return null;

  const [, name, rawParams, body] = match;
  const params = rawParams
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  const lambdaArgs = [...params, body.trim()].join(", ");
  return {
    name: name.trim(),
    formula: `=LAMBDA(${lambdaArgs})`,
  };
}

/**
 * Convert a LAMBDA formula back to friendly syntax.
 * Inverse of buildLambda (best-effort, for display).
 */
export function parseLambda(name: string, formula: string): string | null {
  // Strip leading =
  const f = formula.startsWith("=") ? formula.slice(1) : formula;
  const match = f.match(/^LAMBDA\((.+)\)$/is);
  if (!match) return null;

  // Split args — last arg is body, rest are params
  const parts = splitLambdaArgs(match[1]);
  if (parts.length < 2) return null;

  const params = parts.slice(0, -1).join(", ");
  const body = parts[parts.length - 1];
  return `${name}(${params}) = ${body}`;
}

/** Split comma-separated LAMBDA args respecting nested parentheses. */
function splitLambdaArgs(s: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of s) {
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth--;
    else if (ch === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}
