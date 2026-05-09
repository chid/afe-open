import React, { useCallback, useRef } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import { Button, Toolbar, ToolbarButton, Text, Spinner, Badge } from "@fluentui/react-components";
import { CheckmarkRegular, DismissRegular, TextEditStyleRegular } from "@fluentui/react-icons";
import { useFormula } from "../../hooks/useFormula";
import { formatFormula, collapseFormula } from "../../utils/formula-formatter";
import { registerExcelLanguage, LANGUAGE_ID } from "../../utils/monaco-excel";
import type * as Monaco from "monaco-editor";
import "./FormulaEditor.css";

export const FormulaEditor: React.FC = () => {
  const { formula, address, isDirty, isLoading, error, setFormula, commit, discard } = useFormula();
  const monacoRef = useRef<typeof Monaco | null>(null);

  const handleMount: OnMount = (editor, monaco) => {
    monacoRef.current = monaco;
    registerExcelLanguage(monaco);
    monaco.editor.setTheme("excel-light");

    // Ctrl+Enter / Cmd+Enter → commit
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => commit());
    // Escape → discard
    editor.addCommand(monaco.KeyCode.Escape, () => discard());
  };

  const handleFormat = useCallback(() => {
    setFormula(formatFormula(formula));
  }, [formula, setFormula]);

  const handleCollapse = useCallback(() => {
    setFormula(collapseFormula(formula));
  }, [formula, setFormula]);

  if (isLoading) return <div className="fe-center"><Spinner size="small" label="Loading…" /></div>;

  return (
    <div className="fe-root">
      <div className="fe-addressbar">
        <Text size={200} weight="semibold" className="fe-address">{address || "—"}</Text>
        {isDirty && <Badge appearance="tint" color="warning">Unsaved</Badge>}
      </div>

      <Toolbar size="small" className="fe-toolbar">
        <ToolbarButton icon={<TextEditStyleRegular />} onClick={handleFormat} title="Format formula">
          Format
        </ToolbarButton>
        <ToolbarButton onClick={handleCollapse} title="Collapse to single line">
          Collapse
        </ToolbarButton>
        <ToolbarButton
          icon={<CheckmarkRegular />}
          onClick={commit}
          disabled={!isDirty}
          appearance={isDirty ? "primary" : "subtle"}
          title="Commit (Ctrl+Enter)"
        >
          Commit
        </ToolbarButton>
        <ToolbarButton
          icon={<DismissRegular />}
          onClick={discard}
          disabled={!isDirty}
          title="Discard (Escape)"
        >
          Discard
        </ToolbarButton>
      </Toolbar>

      <div className="fe-editor-wrap">
        <Editor
          language={LANGUAGE_ID}
          value={formula}
          onChange={(v) => setFormula(v ?? "")}
          onMount={handleMount}
          options={{
            minimap: { enabled: false },
            lineNumbers: "off",
            wordWrap: "on",
            scrollBeyondLastLine: false,
            fontSize: 13,
            fontFamily: "'Cascadia Code', 'Consolas', monospace",
            renderLineHighlight: "none",
            overviewRulerLanes: 0,
            folding: false,
          }}
          theme="excel-light"
        />
      </div>

      {error && <div className="fe-error">{error}</div>}
    </div>
  );
};
