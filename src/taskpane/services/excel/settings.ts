/**
 * settings.ts — persist user preferences in Office.context.document.settings.
 * Settings travel with the user's Office session (not the workbook).
 */

export interface AfeSettings {
  /** Collapse formula to single line when committing back to cell (default: true) */
  collapseOnCommit: boolean;
  /** GitHub personal access token for Gist export */
  githubToken: string;
  /** Fix all formulas to English regardless of workbook locale (default: false) */
  forceEnglish: boolean;
}

const DEFAULTS: AfeSettings = {
  collapseOnCommit: true,
  githubToken: "",
  forceEnglish: false,
};

const KEY = "afe-open:settings";

export function loadSettings(): AfeSettings {
  try {
    const raw = Office.context.document.settings.get(KEY);
    return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<AfeSettings>) } : { ...DEFAULTS };
  } catch {
    return { ...DEFAULTS };
  }
}

export async function saveSettings(settings: AfeSettings): Promise<void> {
  Office.context.document.settings.set(KEY, JSON.stringify(settings));
  await new Promise<void>((resolve, reject) =>
    Office.context.document.settings.saveAsync((result) =>
      result.status === Office.AsyncResultStatus.Succeeded ? resolve() : reject(result.error)
    )
  );
}
