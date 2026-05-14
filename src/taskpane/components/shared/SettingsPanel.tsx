import React from "react";
import {
  Drawer, DrawerHeader, DrawerHeaderTitle, DrawerBody,
  Button, Switch, Input, Label, Text, Divider,
} from "@fluentui/react-components";
import { DismissRegular } from "@fluentui/react-icons";
import { useSettings } from "../../hooks/useSettings";

interface Props {
  open: boolean;
  onClose: () => void;
}

export const SettingsPanel: React.FC<Props> = ({ open, onClose }) => {
  const { settings, update } = useSettings();

  return (
    <Drawer type="overlay" open={open} onOpenChange={(_, d) => !d.open && onClose()} position="end">
      <DrawerHeader>
        <DrawerHeaderTitle
          action={
            <Button appearance="subtle" icon={<DismissRegular />} onClick={onClose} />
          }
        >
          Settings
        </DrawerHeaderTitle>
      </DrawerHeader>

      <DrawerBody style={{ display: "flex", flexDirection: "column", gap: 16, padding: 16 }}>
        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Text weight="semibold" size={300}>Formula editor</Text>

          <Switch
            label="Collapse formula to single line on commit"
            checked={settings.collapseOnCommit}
            onChange={(_, d) => update({ collapseOnCommit: d.checked })}
          />

          <Switch
            label="Fix formulas to English (ignore workbook locale)"
            checked={settings.forceEnglish}
            onChange={(_, d) => update({ forceEnglish: d.checked })}
          />
        </section>

        <Divider />

        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Text weight="semibold" size={300}>GitHub</Text>
          <Text size={200} style={{ color: "#666" }}>
            A personal access token with the <code>gist</code> scope is required to export modules to GitHub Gists.{" "}
            <a href="https://github.com/settings/tokens/new?scopes=gist" target="_blank" rel="noreferrer">
              Create one
            </a>
          </Text>
          <Label htmlFor="sp-token">Personal access token</Label>
          <Input
            id="sp-token"
            type="password"
            value={settings.githubToken}
            onChange={(_, d) => update({ githubToken: d.value })}
            placeholder="ghp_…"
          />
        </section>

        <Divider />

        <Text size={200} style={{ color: "#999" }}>
          Settings are saved to your Office session and persist across workbooks.
        </Text>
      </DrawerBody>
    </Drawer>
  );
};
