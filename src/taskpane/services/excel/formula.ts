/**
 * formula.ts — read and write formulas for the currently selected cell.
 */

/** Read the formula (or value) of the currently active cell. */
export async function getActiveFormula(): Promise<string> {
  return Excel.run(async (ctx) => {
    const cell = ctx.workbook.getActiveCell();
    cell.load(["formulas", "address"]);
    await ctx.sync();
    const formula = cell.formulas[0][0] as string;
    return typeof formula === "string" && formula.startsWith("=") ? formula : String(formula);
  });
}

/** Write a formula (or value) back to the active cell. */
export async function setActiveFormula(formula: string): Promise<void> {
  return Excel.run(async (ctx) => {
    const cell = ctx.workbook.getActiveCell();
    cell.formulas = [[formula]];
    await ctx.sync();
  });
}

/**
 * Register a handler that fires whenever the active cell changes.
 * Returns a cleanup function to deregister.
 */
export function onSelectionChanged(handler: () => void): () => void {
  const binding = Office.context.document.addHandlerAsync(
    Office.EventType.DocumentSelectionChanged,
    handler
  );
  return () => {
    Office.context.document.removeHandlerAsync(
      Office.EventType.DocumentSelectionChanged,
      { handler }
    );
  };
}
