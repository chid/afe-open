import { useState, useEffect, useCallback } from "react";
import { listNames, upsertName, deleteName, type NamedItem } from "../services/excel/names";

export function useNames() {
  const [names, setNames] = useState<NamedItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setNames(await listNames());
    } catch (e) {
      setError(String(e));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const save = useCallback(async (item: NamedItem) => {
    await upsertName(item);
    await refresh();
  }, [refresh]);

  const remove = useCallback(async (name: string) => {
    await deleteName(name);
    await refresh();
  }, [refresh]);

  return { names, isLoading, error, refresh, save, remove };
}
