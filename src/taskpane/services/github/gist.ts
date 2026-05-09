/**
 * gist.ts — import and export modules via GitHub Gists.
 *
 * Import: fetch a gist by ID or URL, extract .afe / .ts / .txt files as modules.
 * Export: create or update a gist with the module source.
 */

import type { Module } from "../excel/modules";

const GITHUB_API = "https://api.github.com";

export interface GistFile {
  filename: string;
  content: string;
  language?: string;
}

/** Extract gist ID from a URL or bare ID string. */
function parseGistId(input: string): string {
  const url = input.trim();
  const match = url.match(/gist\.github\.com\/(?:[^/]+\/)?([a-f0-9]+)/i);
  return match ? match[1] : url;
}

/** Fetch a gist and return its files. */
export async function fetchGist(idOrUrl: string): Promise<GistFile[]> {
  const id = parseGistId(idOrUrl);
  const resp = await fetch(`${GITHUB_API}/gists/${id}`);
  if (!resp.ok) {
    throw new Error(`GitHub API error ${resp.status}: ${resp.statusText}`);
  }
  const data = await resp.json();
  return Object.values(data.files as Record<string, { filename: string; content: string; language?: string }>).map(
    (f) => ({ filename: f.filename, content: f.content, language: f.language })
  );
}

/**
 * Import a gist as a Module.
 * Looks for the first .afe, .ts, or .txt file in the gist.
 */
export async function importGistAsModule(idOrUrl: string): Promise<Module> {
  const files = await fetchGist(idOrUrl);
  const file =
    files.find((f) => f.filename.endsWith(".afe")) ??
    files.find((f) => f.filename.endsWith(".ts")) ??
    files.find((f) => f.filename.endsWith(".txt")) ??
    files[0];

  if (!file) throw new Error("No files found in gist");

  const name = file.filename.replace(/\.(afe|ts|txt)$/, "");
  return { name, source: file.content, description: `Imported from gist ${parseGistId(idOrUrl)}` };
}

/**
 * Export a module to a GitHub Gist.
 * Requires a GitHub personal access token with the `gist` scope.
 * Returns the created/updated gist URL.
 */
export async function exportModuleAsGist(module: Module, token: string, existingGistId?: string): Promise<string> {
  const payload = {
    description: module.description ?? `${module.name} — afe-open module`,
    public: false,
    files: {
      [`${module.name}.afe`]: { content: module.source },
    },
  };

  const url = existingGistId ? `${GITHUB_API}/gists/${existingGistId}` : `${GITHUB_API}/gists`;
  const method = existingGistId ? "PATCH" : "POST";

  const resp = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!resp.ok) throw new Error(`GitHub API error ${resp.status}: ${resp.statusText}`);
  const data = await resp.json();
  return data.html_url as string;
}
