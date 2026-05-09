/**
 * names.ts — CRUD operations for workbook named items (functions, ranges, formulas).
 */

export type NameKind = "Function" | "Range" | "Formula";

export interface NamedItem {
  name: string;
  formula: string;
  kind: NameKind;
  comment?: string;
}

/** Classify a named item by its formula content. */
function classify(formula: string): NameKind {
  const upper = formula.toUpperCase();
  if (upper.includes("LAMBDA(")) return "Function";
  // A range reference: starts with = and contains only cell/range refs
  if (/^=[\w$:,'!]+$/.test(formula)) return "Range";
  return "Formula";
}

/** List all named items in the workbook. */
export async function listNames(): Promise<NamedItem[]> {
  return Excel.run(async (ctx) => {
    const names = ctx.workbook.names;
    names.load(["items"]);
    await ctx.sync();

    names.items.forEach((n) => n.load(["name", "formula", "comment"]));
    await ctx.sync();

    return names.items.map((n) => ({
      name: n.name,
      formula: n.formula,
      kind: classify(n.formula),
      comment: n.comment ?? "",
    }));
  });
}

/** Upsert a named item. Creates it if it doesn't exist, updates otherwise. */
export async function upsertName(item: NamedItem): Promise<void> {
  return Excel.run(async (ctx) => {
    const names = ctx.workbook.names;
    try {
      const existing = names.getItem(item.name);
      existing.formula = item.formula;
      if (item.comment !== undefined) existing.comment = item.comment;
    } catch {
      names.add(item.name, item.formula, item.comment ?? "");
    }
    await ctx.sync();
  });
}

/** Delete a named item by name. */
export async function deleteName(name: string): Promise<void> {
  return Excel.run(async (ctx) => {
    ctx.workbook.names.getItem(name).delete();
    await ctx.sync();
  });
}
