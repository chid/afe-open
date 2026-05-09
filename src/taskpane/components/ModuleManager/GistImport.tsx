import React, { useState } from "react";
import { Button, Input, Label, Spinner, Text } from "@fluentui/react-components";

interface Props {
  onImport: (idOrUrl: string) => Promise<void>;
  onCancel: () => void;
}

export const GistImport: React.FC<Props> = ({ onImport, onCancel }) => {
  const [value, setValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImport = async () => {
    if (!value.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      await onImport(value.trim());
    } catch (e) {
      setError(String(e));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <Text size={300}>
        Paste a GitHub Gist URL or ID. The first <code>.afe</code>, <code>.ts</code>, or <code>.txt</code> file in the gist will be imported as a module.
      </Text>

      <Label htmlFor="gi-url">Gist URL or ID</Label>
      <Input
        id="gi-url"
        value={value}
        onChange={(_, d) => setValue(d.value)}
        placeholder="https://gist.github.com/user/abc123 or just abc123"
        disabled={isLoading}
      />

      {error && (
        <Text style={{ color: "#c50f1f", fontSize: 12 }}>{error}</Text>
      )}

      <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
        <Button
          appearance="primary"
          onClick={handleImport}
          disabled={!value.trim() || isLoading}
          icon={isLoading ? <Spinner size="tiny" /> : undefined}
        >
          Import
        </Button>
        <Button onClick={onCancel} disabled={isLoading}>Cancel</Button>
      </div>
    </div>
  );
};
