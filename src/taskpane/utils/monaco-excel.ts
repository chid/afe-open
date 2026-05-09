/**
 * monaco-excel.ts — register an "excel-formula" language in Monaco with
 * syntax highlighting for Excel functions, operators, and cell references.
 */

import type * as Monaco from "monaco-editor";

export const LANGUAGE_ID = "excel-formula";

// A representative subset of Excel functions — extend as needed
const EXCEL_FUNCTIONS = [
  "ABS","AND","AVERAGE","AVERAGEIF","AVERAGEIFS","CEILING","CHOOSE","COUNTA","COUNTIF","COUNTIFS",
  "DATE","DATEVALUE","DAY","DAYS","DROP","EDATE","EOMONTH","FILTER","FIND","FLOOR","HLOOKUP",
  "HOUR","IF","IFERROR","IFNA","IFS","IMAGE","INDEX","INDIRECT","INT","ISBLANK","ISERROR",
  "ISNA","ISNUMBER","ISTEXT","LAMBDA","LEFT","LEN","LET","LOWER","MAKEARRAY","MAP","MATCH",
  "MAX","MAXIFS","MID","MIN","MINIFS","MINUTE","MOD","MONTH","NOT","NOW","NUMBERVALUE","OFFSET",
  "OR","REDUCE","REPT","RIGHT","ROUND","ROUNDDOWN","ROUNDUP","ROW","ROWS","SCAN","SEARCH",
  "SEQUENCE","SORT","SORTBY","SUBSTITUTE","SUM","SUMIF","SUMIFS","SUMPRODUCT","SWITCH","T",
  "TEXT","TEXTAFTER","TEXTBEFORE","TEXTJOIN","TEXTSPLIT","TODAY","TRANSPOSE","TRIM","UNIQUE",
  "UPPER","VALUE","VLOOKUP","WEEKDAY","WORKDAY","XMATCH","XLOOKUP","YEAR",
];

export function registerExcelLanguage(monaco: typeof Monaco): void {
  if (monaco.languages.getLanguages().some((l) => l.id === LANGUAGE_ID)) return;

  monaco.languages.register({ id: LANGUAGE_ID });

  monaco.languages.setMonarchTokensProvider(LANGUAGE_ID, {
    ignoreCase: true,
    keywords: EXCEL_FUNCTIONS,
    tokenizer: {
      root: [
        // Functions
        [/[A-Z_][A-Z0-9_.]*(?=\s*\()/, {
          cases: {
            "@keywords": "keyword",
            "@default": "identifier",
          },
        }],
        // Cell references: A1, $A$1, Sheet1!A1
        [/\$?[A-Z]{1,3}\$?[0-9]+/, "variable"],
        // Named ranges (unquoted identifiers not followed by paren)
        [/[A-Z_][A-Z0-9_.]*(?!\s*\()/, "type"],
        // Numbers
        [/-?\d+(\.\d+)?([eE][+-]?\d+)?/, "number"],
        // Strings
        [/"([^"\\]|\\.)*"/, "string"],
        // Operators
        [/[=+\-*/<>!&:@,;]/, "operator"],
        // Parens
        [/[()[\]]/, "delimiter.parenthesis"],
      ],
    },
  });

  monaco.languages.registerCompletionItemProvider(LANGUAGE_ID, {
    provideCompletionItems(model, position) {
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };
      const suggestions: Monaco.languages.CompletionItem[] = EXCEL_FUNCTIONS.map((fn) => ({
        label: fn,
        kind: monaco.languages.CompletionItemKind.Function,
        insertText: `${fn}(`,
        range,
        documentation: `Excel function: ${fn}`,
      }));
      return { suggestions };
    },
  });

  monaco.editor.defineTheme("excel-light", {
    base: "vs",
    inherit: true,
    rules: [
      { token: "keyword", foreground: "0070c0", fontStyle: "bold" },
      { token: "variable", foreground: "107c10" },
      { token: "type", foreground: "7719aa" },
      { token: "operator", foreground: "cc6600" },
      { token: "number", foreground: "098658" },
      { token: "string", foreground: "a31515" },
    ],
    colors: {},
  });
}
