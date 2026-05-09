import { useState, useEffect, useCallback } from "react";
import { getActiveFormula, setActiveFormula, onSelectionChanged } from "../services/excel/formula";

export interface UseFormulaReturn {
  formula: string;
  address: string;
  isDirty: boolean;
  isLoading: boolean;
  error: string | null;
  setFormula: (f: string) => void;
  commit: () => Promise<void>;
  discard: () => void;
}

export function useFormula(): UseFormulaReturn {
  const [formula, setFormulaState] = useState("");
  const [committed, setCommitted] = useState("");
  const [address, setAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await Excel.run(async (ctx) => {
        const cell = ctx.workbook.getActiveCell();
        cell.load(["formulas", "address"]);
        await ctx.sync();
        const f = String(cell.formulas[0][0]);
        setFormulaState(f);
        setCommitted(f);
        setAddress(cell.address);
      });
    } catch (e) {
      setError(String(e));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const cleanup = onSelectionChanged(load);
    return cleanup;
  }, [load]);

  const commit = useCallback(async () => {
    setError(null);
    try {
      await setActiveFormula(formula);
      setCommitted(formula);
    } catch (e) {
      setError(String(e));
    }
  }, [formula]);

  const discard = useCallback(() => {
    setFormulaState(committed);
  }, [committed]);

  return {
    formula,
    address,
    isDirty: formula !== committed,
    isLoading,
    error,
    setFormula: setFormulaState,
    commit,
    discard,
  };
}
