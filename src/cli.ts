import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { parseArgs } from "node:util";
import { ROLES, UserStore, type Role } from "./server/auth.js";
import { startServer, usersFileOf } from "./server/main.js";
import { assignUnits, detectUnits, newStructure, pagesOfUnit, validateStructure, type Structure } from "./structure/structure.js";
import { estimateRun } from "./estimate.js";
import { buildXlsx } from "./export/xlsx.js";
import { buildCsvPackage, buildSingleCsv } from "./export/csv.js";
import { toAppLesson, type AdapterOptions } from "./adapter/to-app-lesson.js";
import { validateDataset } from "./contract/validate.js";
import type { Dataset, ProcessingMode } from "./contract/types.js";
import { applyAnswerKey } from "./key/apply-answer-key.js";
import { parseAnswerKeyPages } from "./key/parse-answer-key.js";
import { anthropicComplete, DEFAULT_MODEL, extractDataset, type PageInput } from "./llm/extract.js";
import { inspectPages, pageCount, pageText, parsePageRange, renderPageJpeg } from "./pdf/pages.js";

const USAGE = `Usage:
  pdf-to-json add-user --name <name> --role viewer|editor|admin    password from PDF_TO_JSON_PASSWORD or the first line of stdin
  pdf-to-json serve                          local web server (env: PORT=3000, HOST=127.0.0.1, WORK_DIR=work/server, MAX_UPLOAD_MB=300)
  pdf-to-json inspect <pdf> [--pages 1-20]
  pdf-to-json detect-structure <pdf> --out <structure.json> [--doc-id ID]   guess units from headings; edit the file, then use it
  pdf-to-json estimate <pdf> --pages 20-25 [--group 1] [--price-in USD_PER_M --price-out USD_PER_M]
  pdf-to-json extract <pdf> --pages 20-25 --out <dir> [--mode extract_restructure|generate_new] [--group 1] [--doc-id ID] [--structure structure.json --unit UNIT-01]
  pdf-to-json key <key.pdf> [--pages 1-4]                 list the answer sheets found (question count per sheet)
  pdf-to-json apply-key <dataset.json> <key.pdf> --sheet N --out <dataset.json>
  pdf-to-json validate <dataset.json>
  pdf-to-json export-csv <dataset.json> --out <file.zip>  [--single]   (--single writes one CSV instead of a ZIP package)
  pdf-to-json export-xlsx <dataset.json> --out <file.xlsx>
  pdf-to-json export-app <dataset.json> --id <lesson-id> --title <text> --level B1 --order 1 --out <lesson.json>

Keep the PDFs and every output directory outside git (they are in .gitignore).`;

const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

const readJson = <T>(file: string): T => JSON.parse(readFileSync(file, "utf8")) as T;

const writeJson = (file: string, value: unknown): void => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
};

const pagesOf = (pdf: string, spec: string | undefined): number[] => (spec ? parsePageRange(spec) : Array.from({ length: pageCount(pdf) }, (_v, i) => i + 1));

const chunk = <T>(items: T[], size: number): T[][] => Array.from({ length: Math.ceil(items.length / size) }, (_v, i) => items.slice(i * size, i * size + size));

const inspect = (pdf: string, spec: string | undefined): void => {
  const range = pagesOf(pdf, spec);
  const infos = inspectPages(pdf, range[0], range[range.length - 1]);
  const text = infos.filter((p) => p.kind === "text").length;
  console.log(`${infos.length} page(s): ${text} with a text layer, ${infos.length - text} image-only.`);
  for (const p of infos.slice(0, 40)) console.log(`  page ${p.page}: ${p.kind} (${p.chars} characters)`);
  if (infos.length > 40) console.log(`  ... ${infos.length - 40} more`);
};

const estimate = (pdf: string, values: { pages?: string; group?: string; "price-in"?: string; "price-out"?: string }): void => {
  const range = pagesOf(pdf, values.pages);
  const infos = inspectPages(pdf, range[0], range[range.length - 1]).filter((p) => range.includes(p.page));
  const prices = values["price-in"] && values["price-out"] ? { inputPerMillion: Number(values["price-in"]), outputPerMillion: Number(values["price-out"]) } : undefined;
  const e = estimateRun(infos, Math.max(1, Number(values.group ?? 1)), prices);
  console.log(`${e.pages} page(s): ${e.textPages} text, ${e.imagePages} image; ${e.calls} model call(s).`);
  console.log(`About ${e.inputTokens} input and ${e.outputTokens} output tokens (rough; see src/estimate.ts for the assumptions).`);
  console.log(e.costUsd === undefined ? "Pass --price-in and --price-out (USD per million tokens, from the current price list) to get a cost." : `About ${e.costUsd.toFixed(2)} USD at those prices.`);
};

const exportCsv = (file: string, values: { out?: string; single?: boolean }): void => {
  if (!values.out) return fail(USAGE);
  const dataset = readJson<Dataset>(file);
  const issues = validateDataset(dataset);
  if (issues.length > 0) return fail(`Dataset is invalid (${issues.length} issue(s)); run validate first.`);
  mkdirSync(dirname(values.out), { recursive: true });
  writeFileSync(values.out, values.single ? buildSingleCsv(dataset) : buildCsvPackage(dataset));
  console.log(`Wrote ${values.out} (${dataset.exercises.length} exercise(s)). Draft export for internal review.`);
};

const exportXlsx = async (file: string, values: { out?: string }): Promise<void> => {
  if (!values.out) return fail(USAGE);
  const dataset = readJson<Dataset>(file);
  const issues = validateDataset(dataset);
  if (issues.length > 0) return fail(`Dataset is invalid (${issues.length} issue(s)); run validate first.`);
  mkdirSync(dirname(values.out), { recursive: true });
  writeFileSync(values.out, await buildXlsx(dataset));
  console.log(`Wrote ${values.out} (${dataset.exercises.length} exercise(s)). Draft export for internal review.`);
};

const docIdOf = (pdf: string, given?: string): string => given ?? basename(pdf).replace(/\.pdf$/i, "").replace(/[^A-Za-z0-9]+/g, "-").slice(0, 40);

const detectStructure = (pdf: string, values: { out?: string; "doc-id"?: string }): void => {
  if (!values.out) return fail(USAGE);
  const total = pageCount(pdf);
  const pages = Array.from({ length: total }, (_v, i) => ({ page: i + 1, text: pageText(pdf, i + 1) }));
  const units = detectUnits(pages);
  const structure = newStructure(docIdOf(pdf, values["doc-id"]), units);
  const issues = validateStructure(structure, total);
  writeJson(values.out, structure);
  console.log(`Found ${units.length} unit(s) in ${total} page(s); wrote ${values.out}.`);
  if (units.length === 0) console.log("No headings in a text layer (image scans have none). Write the units by hand in that file.");
  for (const i of issues) console.error(`  ${i.message}`);
};

const extract = async (pdf: string, values: { pages?: string; out?: string; mode?: string; group?: string; "doc-id"?: string; structure?: string; unit?: string }): Promise<void> => {
  let structure: Structure | undefined;
  let pageSpec = values.pages;
  if (values.structure) {
    structure = readJson<Structure>(values.structure);
    const issues = validateStructure(structure, pageCount(pdf));
    if (issues.length > 0) return fail(`Structure is invalid: ${issues[0]?.message ?? ""}`);
    if (values.unit) pageSpec = pagesOfUnit(structure, values.unit).join(",");
  }
  if (!pageSpec || !values.out) return fail(USAGE);
  const mode = (values.mode ?? "extract_restructure") as ProcessingMode;
  if (mode !== "extract_restructure" && mode !== "generate_new") return fail(`Unknown mode: ${mode}`);
  const apiKey = process.env["ANTHROPIC_API_KEY"];
  if (!apiKey) return fail("Set ANTHROPIC_API_KEY first (see .env.example).");
  const inputs: PageInput[] = parsePageRange(pageSpec).map((page) => {
    const text = pageText(pdf, page);
    return (text.match(/[\p{L}\p{N}]/gu) ?? []).length >= 40 ? { page, kind: "text", text } : { page, kind: "image", jpegBase64: renderPageJpeg(pdf, page) };
  });
  const groups = chunk(inputs, Math.max(1, Number(values.group ?? 1)));
  const sourceDocumentId = structure?.source_document_id ?? docIdOf(pdf, values["doc-id"]);
  console.log(`Reading ${inputs.length} page(s) in ${groups.length} call(s) with ${process.env["PDF_TO_JSON_MODEL"] ?? DEFAULT_MODEL}...`);
  const { dataset, failed } = await extractDataset(groups, anthropicComplete(apiKey, process.env["PDF_TO_JSON_MODEL"]), { mode, sourceDocumentId });
  if (structure) assignUnits(dataset, structure);
  const issues = validateDataset(dataset);
  const file = join(values.out, "dataset.json");
  writeJson(file, dataset);
  console.log(`Wrote ${dataset.exercises.length} exercise(s) to ${file}.`);
  for (const f of failed) console.error(`Pages ${f.pages.join(",")} stayed invalid: ${f.issues[0]?.message ?? ""}`);
  for (const i of issues.slice(0, 10)) console.error(`  ${i.path}: ${i.message}`);
  if (failed.length > 0 || issues.length > 0) process.exitCode = 1;
};

const sheetsOf = (pdf: string, spec: string | undefined) => parseAnswerKeyPages(pagesOf(pdf, spec).map((p) => pageText(pdf, p)));

const key = (pdf: string, spec: string | undefined): void => {
  const sheets = sheetsOf(pdf, spec);
  sheets.forEach((sheet, i) => {
    const numbers = [...sheet.keys()].sort((a, b) => a - b);
    console.log(`sheet ${i + 1}${sheet.label ? ` (${sheet.label})` : ""}: ${sheet.size} answers, questions ${numbers[0]}-${numbers[numbers.length - 1]}`);
  });
};

const applyKey = (datasetFile: string, pdf: string, values: { sheet?: string; out?: string; pages?: string }): void => {
  if (!values.sheet || !values.out) return fail(USAGE);
  const sheet = sheetsOf(pdf, values.pages)[Number(values.sheet) - 1];
  if (!sheet) return fail(`No sheet ${values.sheet}; run the key command to list them.`);
  const dataset = readJson<Dataset>(datasetFile);
  const report = applyAnswerKey(dataset, sheet);
  writeJson(values.out, dataset);
  console.log(`filled ${report.applied.length}, matched ${report.matched.length}, mismatched ${report.mismatched.length}, not in key ${report.missingInKey.length}`);
  for (const m of report.mismatched) console.log(`  ${m.exercise_id}: book ${m.fromBook}, key ${m.fromKey} (needs_review)`);
};

const validate = (file: string): void => {
  const issues = validateDataset(readJson<unknown>(file));
  if (issues.length === 0) return console.log("Valid.");
  for (const i of issues) console.error(`${i.path}: ${i.message}`);
  process.exitCode = 1;
};

const exportApp = (file: string, values: { id?: string; title?: string; level?: string; order?: string; out?: string }): void => {
  if (!values.id || !values.title || !values.level || !values.order || !values.out) return fail(USAGE);
  const dataset = readJson<Dataset>(file);
  const issues = validateDataset(dataset);
  if (issues.length > 0) return fail(`Dataset is invalid (${issues.length} issue(s)); run validate first.`);
  const { lesson, warnings } = toAppLesson(dataset, { id: values.id, title: values.title, level: values.level as AdapterOptions["level"], order: Number(values.order) });
  writeJson(values.out, lesson);
  console.log(`Wrote lesson with ${lesson.exercises.length} level(s) to ${values.out}.`);
  for (const w of warnings) console.log(`  warning: ${w}`);
};

const addUser = async (values: { name?: string; role?: string }): Promise<void> => {
  if (!values.name || !values.role) return fail(USAGE);
  if (!ROLES.includes(values.role as Role)) return fail(`Role must be one of ${ROLES.join(", ")}`);
  let password = process.env["PDF_TO_JSON_PASSWORD"];
  if (password === undefined) {
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin as AsyncIterable<Buffer>) chunks.push(chunk);
    password = Buffer.concat(chunks).toString("utf8").split("\n")[0] ?? "";
  }
  try {
    await new UserStore(usersFileOf(process.env)).add(values.name, values.role as Role, password);
    console.log(`Saved user ${values.name} (${values.role}).`);
  } catch (error) {
    fail(error instanceof Error ? error.message : "Could not save the user");
  }
};

const main = async (): Promise<void> => {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { name: { type: "string" }, role: { type: "string" }, pages: { type: "string" }, out: { type: "string" }, mode: { type: "string" }, group: { type: "string" }, "doc-id": { type: "string" }, sheet: { type: "string" }, id: { type: "string" }, title: { type: "string" }, level: { type: "string" }, order: { type: "string" }, "price-in": { type: "string" }, structure: { type: "string" }, unit: { type: "string" }, "price-out": { type: "string" }, single: { type: "boolean" } },
  });
  const [command, first, second] = positionals;
  if (command === "inspect" && first) return inspect(first, values.pages);
  if (command === "serve") return startServer();
  if (command === "add-user") return addUser(values);
  if (command === "detect-structure" && first) return detectStructure(first, values);
  if (command === "estimate" && first) return estimate(first, values);
  if (command === "export-xlsx" && first) return exportXlsx(first, values);
  if (command === "export-csv" && first) return exportCsv(first, values);
  if (command === "extract" && first) return extract(first, values);
  if (command === "key" && first) return key(first, values.pages);
  if (command === "apply-key" && first && second) return applyKey(first, second, values);
  if (command === "validate" && first) return validate(first);
  if (command === "export-app" && first) return exportApp(first, values);
  fail(USAGE);
};

void main();
