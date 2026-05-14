import React, { useCallback, useRef } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import { Toolbar, ToolbarButton, Text, Spinner, Badge, Tooltip } from "@fluentui/react-components";
import { CheckmarkRegular, DismissRegular, TextEditStyleRegular } from "@fluentui/react-icons";
import { useFormula } from "../../hooks/useFormula";
import { formatFormula, collapseFormula } from "../../utils/formula-formatter";
import { registerExcelLanguage, LANGUAGE_ID } from "../../utils/monaco-excel";
import type * as Monaco from "monaco-editor";
import "./FormulaEditor.css";

interface Props {
  collapseOnCommit?: boolean;
}

const isMac = typeof navigator !== "undefined" && /mac/i.test(navigator.platform);
const MOD = isMac ? "⌘" : "Ctrl";

export const FormulaEditor: React.FC<Props> = ({ collapseOnCommit = true }) => {
  const { formula, address, isDirty, isLoading, error, setFormula, commit, discard } = useFormula();
  const monacoRef = useRef<typeof Monaco | null>(null);

  const handleCommit = useCallback(async () => {
    if (collapseOnCommit) setFormula(collapseFormula(formula));
    await commit();
  }, [collapseOnCommit, formula, setFormula, commit]);

  const handleMount: OnMount = (editor, monaco) => {
    monacoRef.current = monaco;
    registerExcelLanguage(monaco);
    monaco.editor.setTheme("excel-light");

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => handleCommit());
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
        <Tooltip content="Pretty-print with indentation" relationship="label">
          <ToolbarButton icon={<TextEditStyleRegular />} onClick={handleFormat}>
            Format
          </ToolbarButton>
        </Tooltip>

        <Tooltip content="Collapse to single line" relationship="label">
          <ToolbarButton onClick={handleCollapse}>
            Collapse
          </ToolbarButton>
        </Tooltip>

        <Tooltip content={`Commit formula to cell (${MOD}+Enter)`} relationship="label">
          <ToolbarButton
            icon={<CheckmarkRegular />}
            onClick={handleCommit}
            disabled={!isDirty}
            appearance={isDirty ? "primary" : "subtle"}
          >
            Commit
          </ToolbarButton>
        </Tooltip>

        <Tooltip content="Discard changes (Esc)" relationship="label">
          <ToolbarButton
            icon={<DismissRegular />}
            onClick={discard}
            disabled={!isDirty}
          >
            Discard
          </ToolbarButton>
        </Tooltip>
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
