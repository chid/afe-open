import React from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import { Input, Label, Text } from "@fluentui/react-components";
import type { Module } from "../../services/excel/modules";
import { registerModuleLanguage, MODULE_LANGUAGE_ID } from "../../utils/monaco-module";

interface Props {
  module: Module;
  onChange: (m: Module) => void;
}

export const ModuleEditor: React.FC<Props> = ({ module, onChange }) => {
  const handleMount: OnMount = (_, monaco) => {
    registerModuleLanguage(monaco);
    monaco.editor.setTheme("module-light");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <Label htmlFor="me-name">Module Name</Label>
      <Input
        id="me-name"
        value={module.name}
        onChange={(_, d) => onChange({ ...module, name: d.value })}
        placeholder="MyModule"
        disabled={!!module.name && module.name.length > 0}
      />

      <Label htmlFor="me-desc">Description</Label>
      <Input
        id="me-desc"
        value={module.description ?? ""}
        onChange={(_, d) => onChange({ ...module, description: d.value })}
        placeholder="Optional description"
      />

      <Label>Functions <Text size={100}>(one per line: <code>NAME(args) = body</code>)</Text></Label>
      <div style={{ height: 260, border: "1px solid #e0e0e0", borderRadius: 4, overflow: "hidden" }}>
        <Editor
          language={MODULE_LANGUAGE_ID}
          value={module.source}
          onChange={(v) => onChange({ ...module, source: v ?? "" })}
          onMount={handleMount}
          options={{
            minimap: { enabled: false },
            lineNumbers: "on",
            wordWrap: "on",
            fontSize: 13,
            fontFamily: "'Cascadia Code', 'Consolas', monospace",
            scrollBeyondLastLine: false,
          }}
        />
      </div>
    </div>
  );
};
