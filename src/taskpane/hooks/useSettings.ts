import { useState, useCallback } from "react";
import { loadSettings, saveSettings, type AfeSettings } from "../services/excel/settings";

export function useSettings() {
  const [settings, setSettingsState] = useState<AfeSettings>(loadSettings);

  const update = useCallback(async (patch: Partial<AfeSettings>) => {
    const next = { ...settings, ...patch };
    setSettingsState(next);
    await saveSettings(next);
  }, [settings]);

  return { settings, update };
}
