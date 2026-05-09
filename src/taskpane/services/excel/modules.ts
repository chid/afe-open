/**
 * modules.ts — store and retrieve module definitions using CustomXmlParts.
 *
 * A module is a named collection of LAMBDA functions stored as code text.
 * We persist them in a CustomXmlPart keyed by a well-known namespace so they
 * travel with the workbook file (.xlsx).
 */

const NS = "afe-open:modules:v1";
const ROOT_TAG = "modules";

export interface Module {
  name: string;
  /** Raw source code — one LAMBDA definition per line, friendly syntax */
  source: string;
  description?: string;
}

// ── XML helpers ──────────────────────────────────────────────────────────────

function modulesToXml(modules: Module[]): string {
  const items = modules
    .map(
      (m) =>
        `<module name="${escapeAttr(m.name)}" description="${escapeAttr(m.description ?? "")}">${escapeText(m.source)}</module>`
    )
    .join("\n");
  return `<?xml version="1.0"?><${ROOT_TAG} xmlns="${NS}">\n${items}\n</${ROOT_TAG}>`;
}

function xmlToModules(xml: string): Module[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, "text/xml");
  return Array.from(doc.getElementsByTagName("module")).map((el) => ({
    name: el.getAttribute("name") ?? "",
    description: el.getAttribute("description") ?? "",
    source: el.textContent ?? "",
  }));
}

function escapeAttr(s: string) {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function escapeText(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

// ── Storage ───────────────────────────────────────────────────────────────────

async function getOrCreatePart(ctx: Excel.RequestContext): Promise<Excel.CustomXmlPart> {
  const parts = ctx.workbook.customXmlParts;
  const results = parts.getByNamespace(NS);
  results.load("items");
  await ctx.sync();

  if (results.items.length > 0) return results.items[0];

  // Create fresh
  const created = parts.add(modulesToXml([]));
  await ctx.sync();
  return created;
}

export async function loadModules(): Promise<Module[]> {
  return Excel.run(async (ctx) => {
    const part = await getOrCreatePart(ctx);
    const xml = part.getXml();
    await ctx.sync();
    return xmlToModules(xml.value);
  });
}

export async function saveModules(modules: Module[]): Promise<void> {
  return Excel.run(async (ctx) => {
    const part = await getOrCreatePart(ctx);
    part.setXml(modulesToXml(modules));
    await ctx.sync();
  });
}

/**
 * Sync a module's named functions into the workbook Name Manager.
 * Each function line must be in the format:  FunctionName(arg1, arg2) = body
 */
export async function syncModuleToNames(module: Module): Promise<void> {
  const { buildLambda } = await import("../lambda/builder");
  return Excel.run(async (ctx) => {
    const names = ctx.workbook.names;
    const lines = module.source
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("//"));

    for (const line of lines) {
      const lambda = buildLambda(line);
      if (!lambda) continue;
      try {
        const existing = names.getItem(lambda.name);
        existing.formula = lambda.formula;
      } catch {
        names.add(lambda.name, lambda.formula);
      }
    }
    await ctx.sync();
  });
}
