import React, { useState } from "react";
import { Tab, TabList, Button, Tooltip } from "@fluentui/react-components";
import { SettingsRegular } from "@fluentui/react-icons";
import { FormulaEditor } from "./components/FormulaEditor";
import { NameManager } from "./components/NameManager";
import { ModuleManager } from "./components/ModuleManager";
import { ErrorBoundary } from "./components/shared/ErrorBoundary";
import { SettingsPanel } from "./components/shared/SettingsPanel";
import { useSettings } from "./hooks/useSettings";
import "./App.css";

type TabId = "grid" | "names" | "modules";

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>("grid");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { settings } = useSettings();

  return (
    <div className="app">
      <header className="app-header">
        <TabList
          selectedValue={activeTab}
          onTabSelect={(_, data) => setActiveTab(data.value as TabId)}
          size="small"
        >
          <Tab value="grid">Grid</Tab>
          <Tab value="names">Names</Tab>
          <Tab value="modules">Modules</Tab>
        </TabList>

        <Tooltip content="Settings" relationship="label">
          <Button
            icon={<SettingsRegular />}
            appearance="subtle"
            size="small"
            className="app-settings-btn"
            onClick={() => setSettingsOpen(true)}
          />
        </Tooltip>
      </header>

      <main className="app-body">
        <ErrorBoundary label="Formula editor error">
          {activeTab === "grid" && <FormulaEditor collapseOnCommit={settings.collapseOnCommit} />}
        </ErrorBoundary>
        <ErrorBoundary label="Name manager error">
          {activeTab === "names" && <NameManager />}
        </ErrorBoundary>
        <ErrorBoundary label="Module manager error">
          {activeTab === "modules" && <ModuleManager />}
        </ErrorBoundary>
      </main>

      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
};
