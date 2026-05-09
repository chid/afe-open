import React, { useState } from "react";
import { Tab, TabList } from "@fluentui/react-components";
import { FormulaEditor } from "./components/FormulaEditor";
import { NameManager } from "./components/NameManager";
import { ModuleManager } from "./components/ModuleManager";
import "./App.css";

type TabId = "grid" | "names" | "modules";

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>("grid");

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
      </header>

      <main className="app-body">
        {activeTab === "grid" && <FormulaEditor />}
        {activeTab === "names" && <NameManager />}
        {activeTab === "modules" && <ModuleManager />}
      </main>
    </div>
  );
};
