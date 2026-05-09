/**
 * LambdaEditor — a friendly editor for LAMBDA functions.
 *
 * Instead of writing =LAMBDA(x, y, x+y), the user writes:
 *   Parameters: x, y
 *   Body:       x + y
 *
 * The component syncs bidirectionally with the raw formula string.
 */
import React, { useState, useEffect } from "react";
import { Label, Input, Textarea, Text } from "@fluentui/react-components";
import { parseLambda, buildLambda } from "../../services/lambda/builder";

interface Props {
  name: string;
  formula: string;
  onChange: (formula: string) => void;
}

export const LambdaEditor: React.FC<Props> = ({ name, formula, onChange }) => {
  const [params, setParams] = useState("");
  const [body, setBody] = useState("");

  // Parse formula → friendly fields on mount / external change
  useEffect(() => {
    const friendly = parseLambda(name, formula);
    if (friendly) {
      const match = friendly.match(/^[^(]+\(([^)]*)\)\s*=\s*(.+)$/s);
      if (match) {
        setParams(match[1]);
        setBody(match[2]);
        return;
      }
    }
    // Fallback: formula already in raw form
    setBody(formula);
  }, [name, formula]);

  const rebuild = (newParams: string, newBody: string) => {
    const line = `${name}(${newParams}) = ${newBody}`;
    const result = buildLambda(line);
    onChange(result ? result.formula : formula);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <Label htmlFor="le-params">Parameters <Text size={100}>(comma-separated)</Text></Label>
      <Input
        id="le-params"
        value={params}
        placeholder="x, y, z"
        onChange={(_, d) => {
          setParams(d.value);
          rebuild(d.value, body);
        }}
        style={{ fontFamily: "monospace" }}
      />

      <Label htmlFor="le-body">Body</Label>
      <Textarea
        id="le-body"
        value={body}
        rows={4}
        onChange={(_, d) => {
          setBody(d.value);
          rebuild(params, d.value);
        }}
        style={{ fontFamily: "monospace", fontSize: 12 }}
        placeholder="x + y"
      />

      <Text size={100} style={{ color: "#666" }}>
        Preview: <code style={{ fontSize: 11 }}>
          =LAMBDA({params ? params + ", " : ""}{body || "…"})
        </code>
      </Text>
    </div>
  );
};
