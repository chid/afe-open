import React, { useState, useEffect, useCallback } from "react";
import {
  Button, Input, Label, Spinner, Text, Toolbar, ToolbarButton,
  Dialog, DialogSurface, DialogTitle, DialogBody, DialogActions,
  List, ListItem, Badge,
} from "@fluentui/react-components";
import { AddRegular, ArrowSyncRegular, ArrowDownloadRegular, DeleteRegular, EditRegular } from "@fluentui/react-icons";
import { loadModules, saveModules, syncModuleToNames, type Module } from "../../services/excel/modules";
import { importGistAsModule } from "../../services/github/gist";
import { ModuleEditor } from "./ModuleEditor";
import { GistImport } from "./GistImport";
import "./ModuleManager.css";

export const ModuleManager: React.FC = () => {
  const [modules, setModules] = useState<Module[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Module | null>(null);
  const [showGistImport, setShowGistImport] = useState(false);
  const [syncingName, setSyncingName] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setModules(await loadModules());
    } catch (e) {
      setError(String(e));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const persist = async (updated: Module[]) => {
    await saveModules(updated);
    setModules(updated);
  };

  const handleSaveModule = async (module: Module) => {
    const idx = modules.findIndex((m) => m.name === module.name);
    const updated = idx >= 0
      ? modules.map((m, i) => (i === idx ? module : m))
      : [...modules, module];
    await persist(updated);
    setEditing(null);
  };

  const handleDelete = async (name: string) => {
    await persist(modules.filter((m) => m.name !== name));
  };

  const handleSync = async (module: Module) => {
    setSyncingName(module.name);
    try {
      await syncModuleToNames(module);
    } catch (e) {
      setError(String(e));
    } finally {
      setSyncingName(null);
    }
  };

  const handleGistImport = async (idOrUrl: string) => {
    const module = await importGistAsModule(idOrUrl);
    // Avoid name collision
    const base = module.name;
    let name = base;
    let i = 1;
    while (modules.some((m) => m.name === name)) name = `${base}_${i++}`;
    await persist([...modules, { ...module, name }]);
    setShowGistImport(false);
  };

  if (isLoading) return <div className="mm-center"><Spinner size="small" label="Loading modules…" /></div>;

  return (
    <div className="mm-root">
      <Toolbar size="small" className="mm-toolbar">
        <ToolbarButton
          icon={<AddRegular />}
          onClick={() => setEditing({ name: "", source: "// Write LAMBDA functions here\n// Example:\n// ADD(x, y) = x + y\n", description: "" })}
        >
          New
        </ToolbarButton>
        <ToolbarButton icon={<ArrowDownloadRegular />} onClick={() => setShowGistImport(true)}>
          Import Gist
        </ToolbarButton>
        <ToolbarButton onClick={load}>Refresh</ToolbarButton>
      </Toolbar>

      {error && <div className="mm-error">{error}</div>}

      <div className="mm-list-wrap">
        {modules.length === 0 ? (
          <div className="mm-empty">
            <Text size={300}>No modules yet.</Text>
            <Text size={200}>Create one or import from a GitHub Gist.</Text>
          </div>
        ) : (
          <List>
            {modules.map((m) => (
              <ListItem key={m.name} className="mm-module-item">
                <div className="mm-module-info">
                  <Text weight="semibold">{m.name}</Text>
                  {m.description && <Text size={200} className="mm-desc">{m.description}</Text>}
                  <Badge appearance="tint" color="informative">
                    {m.source.split("\n").filter((l) => l.trim() && !l.startsWith("//")).length} functions
                  </Badge>
                </div>
                <div className="mm-module-actions">
                  <Button size="small" icon={<EditRegular />} appearance="subtle"
                    onClick={() => setEditing({ ...m })} />
                  <Button size="small" icon={<ArrowSyncRegular />} appearance="subtle"
                    title="Sync to Name Manager"
                    onClick={() => handleSync(m)}
                    disabled={syncingName === m.name}
                  />
                  <Button size="small" icon={<DeleteRegular />} appearance="subtle"
                    onClick={() => handleDelete(m.name)} />
                </div>
              </ListItem>
            ))}
          </List>
        )}
      </div>

      {/* Module editor dialog */}
      <Dialog open={!!editing} onOpenChange={(_, d) => !d.open && setEditing(null)}>
        <DialogSurface style={{ maxWidth: 640, width: "95vw" }}>
          <DialogTitle>{editing?.name ? `Edit: ${editing.name}` : "New Module"}</DialogTitle>
          <DialogBody>
            {editing && (
              <ModuleEditor module={editing} onChange={setEditing} />
            )}
          </DialogBody>
          <DialogActions>
            <Button appearance="primary" onClick={() => editing && handleSaveModule(editing)}>Save</Button>
            <Button onClick={() => setEditing(null)}>Cancel</Button>
          </DialogActions>
        </DialogSurface>
      </Dialog>

      {/* Gist import dialog */}
      <Dialog open={showGistImport} onOpenChange={(_, d) => !d.open && setShowGistImport(false)}>
        <DialogSurface>
          <DialogTitle>Import from GitHub Gist</DialogTitle>
          <DialogBody>
            <GistImport onImport={handleGistImport} onCancel={() => setShowGistImport(false)} />
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </div>
  );
};
