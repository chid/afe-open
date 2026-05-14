/**
 * monaco-module.ts — register an "afe-module" language in Monaco.
 *
 * Syntax: one function definition per line
 *   NAME(param1, param2) = body
 *   // comment
 */

import type * as Monaco from "monaco-editor";

export const MODULE_LANGUAGE_ID = "afe-module";

export function registerModuleLanguage(monaco: typeof Monaco): void {
  if (monaco.languages.getLanguages().some((l) => l.id === MODULE_LANGUAGE_ID)) return;

  monaco.languages.register({ id: MODULE_LANGUAGE_ID });

  monaco.languages.setMonarchTokensProvider(MODULE_LANGUAGE_ID, {
    ignoreCase: true,
    tokenizer: {
      root: [
        // Comments
        [/\/\/.*$/, "comment"],
        // Function name before opening paren
        [/^[A-Za-z_][A-Za-z0-9_.]*(?=\s*\()/, "keyword"],
        // Parameters (inside parens after function name) — rough approximation
        [/\b[a-z_][a-z0-9_]*\b/, "variable"],
        // = separator
        [/=/, "operator"],
        // Excel function calls in body
        [/\b[A-Z][A-Z0-9.]*(?=\s*\()/, "type"],
        // Numbers
        [/-?\d+(\.\d+)?/, "number"],
        // Strings
        [/"([^"\\]|\\.)*"/, "string"],
        // Operators
        [/[+\-*/<>&,;]/, "operator"],
        [/[()[\]]/, "delimiter.parenthesis"],
      ],
    },
  });

  monaco.editor.defineTheme("module-light", {
    base: "vs",
    inherit: true,
    rules: [
      { token: "keyword", foreground: "0070c0", fontStyle: "bold" },   // function name
      { token: "variable", foreground: "7719aa" },                      // parameters
      { token: "type", foreground: "107c10" },                          // Excel functions in body
      { token: "operator", foreground: "cc6600" },
      { token: "number", foreground: "098658" },
      { token: "string", foreground: "a31515" },
      { token: "comment", foreground: "008000", fontStyle: "italic" },
    ],
    colors: {},
  });
}
