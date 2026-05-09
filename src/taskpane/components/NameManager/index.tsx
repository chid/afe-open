import React, { useState } from "react";
import {
  DataGrid, DataGridHeader, DataGridBody, DataGridRow, DataGridCell,
  DataGridHeaderCell, createTableColumn, TableCellLayout,
  Button, Spinner, Badge, Dialog, DialogTrigger, DialogSurface,
  DialogTitle, DialogBody, DialogActions, Input, Textarea, Label,
  Select, Toolbar, ToolbarButton, Text,
} from "@fluentui/react-components";
import { AddRegular, DeleteRegular, EditRegular } from "@fluentui/react-icons";
import { useNames } from "../../hooks/useNames";
import { type NamedItem, type NameKind } from "../../services/excel/names";
import { LambdaEditor } from "./LambdaEditor";
import "./NameManager.css";

export const NameManager: React.FC = () => {
  const { names, isLoading, error, refresh, save, remove } = useNames();
  const [editing, setEditing] = useState<NamedItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  const columns = [
    createTableColumn<NamedItem>({
      columnId: "name",
      renderHeaderCell: () => "Name",
      renderCell: (item) => <TableCellLayout>{item.name}</TableCellLayout>,
    }),
    createTableColumn<NamedItem>({
      columnId: "kind",
      renderHeaderCell: () => "Type",
      renderCell: (item) => (
        <Badge
          appearance="tint"
          color={item.kind === "Function" ? "brand" : item.kind === "Range" ? "success" : "informative"}
        >
          {item.kind}
        </Badge>
      ),
    }),
    createTableColumn<NamedItem>({
      columnId: "formula",
      renderHeaderCell: () => "Formula",
      renderCell: (item) => (
        <TableCellLayout>
          <code className="nm-formula-preview">{item.formula}</code>
        </TableCellLayout>
      ),
    }),
    createTableColumn<NamedItem>({
      columnId: "actions",
      renderHeaderCell: () => "",
      renderCell: (item) => (
        <div className="nm-actions">
          <Button
            size="small"
            icon={<EditRegular />}
            appearance="subtle"
            onClick={() => { setEditing({ ...item }); setIsNew(false); }}
          />
          <Button
            size="small"
            icon={<DeleteRegular />}
            appearance="subtle"
            onClick={() => remove(item.name)}
          />
        </div>
      ),
    }),
  ];

  const handleSave = async () => {
    if (!editing) return;
    await save(editing);
    setEditing(null);
  };

  const newItem: NamedItem = { name: "", formula: "=", kind: "Formula" };

  if (isLoading) return <div className="nm-center"><Spinner size="small" label="Loading names…" /></div>;

  return (
    <div className="nm-root">
      <Toolbar size="small" className="nm-toolbar">
        <ToolbarButton
          icon={<AddRegular />}
          onClick={() => { setEditing({ ...newItem }); setIsNew(true); }}
        >
          New
        </ToolbarButton>
        <ToolbarButton onClick={refresh}>Refresh</ToolbarButton>
        <Text size={200} className="nm-count">{names.length} name{names.length !== 1 ? "s" : ""}</Text>
      </Toolbar>

      {error && <div className="nm-error">{error}</div>}

      <div className="nm-grid-wrap">
        <DataGrid items={names} columns={columns} sortable getRowId={(item) => item.name} size="small">
          <DataGridHeader>
            <DataGridRow>
              {({ renderHeaderCell }) => <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>}
            </DataGridRow>
          </DataGridHeader>
          <DataGridBody<NamedItem>>
            {({ item, rowId }) => (
              <DataGridRow<NamedItem> key={rowId}>
                {({ renderCell }) => <DataGridCell>{renderCell(item)}</DataGridCell>}
              </DataGridRow>
            )}
          </DataGridBody>
        </DataGrid>
      </div>

      {/* Edit / New dialog */}
      <Dialog open={!!editing} onOpenChange={(_, d) => !d.open && setEditing(null)}>
        <DialogSurface>
          <DialogTitle>{isNew ? "New Name" : `Edit: ${editing?.name}`}</DialogTitle>
          <DialogBody>
            {editing && (
              <div className="nm-form">
                <Label htmlFor="nm-name">Name</Label>
                <Input
                  id="nm-name"
                  value={editing.name}
                  disabled={!isNew}
                  onChange={(_, d) => setEditing({ ...editing, name: d.value })}
                />

                <Label htmlFor="nm-kind">Type</Label>
                <Select
                  id="nm-kind"
                  value={editing.kind}
                  onChange={(_, d) => setEditing({ ...editing, kind: d.value as NameKind })}
                >
                  <option value="Formula">Formula</option>
                  <option value="Range">Range</option>
                  <option value="Function">Function (LAMBDA)</option>
                </Select>

                {editing.kind === "Function" ? (
                  <LambdaEditor
                    name={editing.name}
                    formula={editing.formula}
                    onChange={(formula) => setEditing({ ...editing, formula })}
                  />
                ) : (
                  <>
                    <Label htmlFor="nm-formula">Formula</Label>
                    <Textarea
                      id="nm-formula"
                      value={editing.formula}
                      onChange={(_, d) => setEditing({ ...editing, formula: d.value })}
                      rows={4}
                      style={{ fontFamily: "monospace", fontSize: 12 }}
                    />
                  </>
                )}

                <Label htmlFor="nm-comment">Comment</Label>
                <Input
                  id="nm-comment"
                  value={editing.comment ?? ""}
                  onChange={(_, d) => setEditing({ ...editing, comment: d.value })}
                  placeholder="Optional description"
                />
              </div>
            )}
          </DialogBody>
          <DialogActions>
            <Button appearance="primary" onClick={handleSave}>Save</Button>
            <Button onClick={() => setEditing(null)}>Cancel</Button>
          </DialogActions>
        </DialogSurface>
      </Dialog>
    </div>
  );
};
