# afe-open

An open-source Advanced Formula Environment for Microsoft Excel — a Monaco-powered formula editor, name manager, LAMBDA helper, and module system that lives as an Office task-pane add-in.

Inspired by the [Microsoft Garage AFE project](https://aka.ms/get-afe). Built entirely on public Office JS APIs.

---

## Features

| Feature | Status |
|---|---|
| Monaco formula editor for selected cell | ✅ |
| Auto-format / collapse formulas | ✅ |
| Excel syntax highlighting + autocomplete | ✅ |
| Name Manager (list / create / edit / delete) | ✅ |
| Friendly LAMBDA editor (no raw LAMBDA syntax) | ✅ |
| Module system (stored in workbook CustomXML) | ✅ |
| GitHub Gist import | ✅ |
| GitHub Gist export | ✅ |
| Formula localization | 🔜 planned |

---

## Getting started

### Prerequisites

- Node.js 18+
- Excel on Desktop, Web, or Mac (Office JS 1.1+)

### Install & run

```bash
npm install
npm run dev
```

Then sideload `manifest.xml` into Excel:
- **Excel on Windows/Mac**: Insert → Add-ins → My Add-ins → Upload manifest
- **Excel on Web**: [Office Add-ins sideloading guide](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-office-add-ins-for-testing)

The dev server runs on `https://localhost:3000`. You may need to trust the self-signed certificate.

### Build for production

```bash
npm run build
# output: dist/
```

---

## Architecture

```
src/taskpane/
├── index.tsx                  # Office.onReady entry point
├── App.tsx                    # Tab shell (Grid / Names / Modules)
├── components/
│   ├── FormulaEditor/         # Monaco editor + cell read/write
│   ├── NameManager/           # Named items CRUD + LAMBDA editor
│   └── ModuleManager/         # Module CRUD + Gist import/export
├── hooks/
│   ├── useFormula.ts          # Selected cell formula state
│   └── useNames.ts            # Workbook named items state
├── services/
│   ├── excel/
│   │   ├── formula.ts         # getActiveFormula / setActiveFormula
│   │   ├── names.ts           # listNames / upsertName / deleteName
│   │   └── modules.ts         # CustomXmlPart-based module storage
│   ├── github/
│   │   └── gist.ts            # Gist import/export
│   └── lambda/
│       └── builder.ts         # Friendly syntax ↔ LAMBDA formula
└── utils/
    ├── formula-formatter.ts   # Pretty-print / collapse formulas
    └── monaco-excel.ts        # Excel formula language definition
```

---

## Module syntax

Modules use a friendly function syntax — no raw LAMBDA needed:

```
// MyModule.afe

// Adds two numbers
ADD(x, y) = x + y

// Returns the Nth Fibonacci number
FIB(n) = IF(n <= 1, n, FIB(n-1) + FIB(n-2))

// Capitalizes first letter
PROPER_FIRST(text) = UPPER(LEFT(text, 1)) & LOWER(MID(text, 2, LEN(text)))
```

Click **Sync** on a module to push its functions into the workbook Name Manager as LAMBDA formulas.

---

## References

The `references/script-lab/` directory contains a copy of the open-source [Script Lab](https://github.com/OfficeDev/script-lab) packages (MIT licensed) for reference — particularly the Monaco editor integration patterns.

---

## Contributing

PRs welcome. Please open an issue first for significant changes.

## License

MIT
