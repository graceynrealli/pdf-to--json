import { readFileSync } from "node:fs";
import { Ajv2020 } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import type { Dataset, Exercise, Option } from "./types.js";

const schemaUrl = new URL("../../schemas/exercise-dataset.schema.json", import.meta.url);

export type Issue = { path: string; message: string };

const buildSchemaValidator = () => {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats.default(ajv);
  return ajv.compile(JSON.parse(readFileSync(schemaUrl, "utf8")) as object);
};

let schemaValidator: ReturnType<typeof buildSchemaValidator> | undefined;

/** Structural check against schemas/exercise-dataset.schema.json. */
export const validateSchema = (dataset: unknown): Issue[] => {
  schemaValidator ??= buildSchemaValidator();
  if (schemaValidator(dataset)) return [];
  return (schemaValidator.errors ?? []).map((e) => ({ path: e.instancePath || "/", message: e.message ?? "invalid" }));
};

const placeholders = (template: string): string[] => [...template.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1] ?? "");

const asArray = (value: unknown): Record<string, unknown>[] => (Array.isArray(value) ? (value as Record<string, unknown>[]) : []);

const idsOf = (items: Record<string, unknown>[], key: string): string[] => items.map((i) => String(i[key] ?? ""));

const duplicates = (values: string[]): string[] => values.filter((v, i) => values.indexOf(v) !== i);

const checkMultipleChoice = (ex: Exercise, at: string, out: Issue[]) => {
  const options = asArray(ex.content["options"]) as unknown as Option[];
  const ids = options.map((o) => o.option_id);
  if (duplicates(ids).length > 0) out.push({ path: `${at}/content/options`, message: "option_id values must be unique" });
  if (ex.answer_key.status !== "provided") return;
  const correct = ex.answer_key.data["correct_option_ids"];
  if (!Array.isArray(correct) || correct.length === 0) {
    out.push({ path: `${at}/answer_key`, message: "provided answer needs correct_option_ids" });
    return;
  }
  for (const id of correct) if (!ids.includes(String(id))) out.push({ path: `${at}/answer_key`, message: `correct option ${String(id)} is not an option` });
};

const checkFillInTheBlank = (ex: Exercise, at: string, out: Issue[]) => {
  const template = String(ex.content["text_template"] ?? "");
  const blanks = idsOf(asArray(ex.content["blanks"]), "blank_id");
  const used = placeholders(template);
  for (const id of blanks) if (!used.includes(id)) out.push({ path: `${at}/content`, message: `blank ${id} has no placeholder in text_template` });
  for (const id of used) if (!blanks.includes(id)) out.push({ path: `${at}/content`, message: `placeholder ${id} is not declared in blanks` });
  if (ex.answer_key.status !== "provided") return;
  const answered = asArray(ex.answer_key.data["blanks"]);
  for (const id of blanks) {
    const entry = answered.find((a) => a["blank_id"] === id);
    const accepted = entry?.["accepted_answers"];
    if (!Array.isArray(accepted) || accepted.length === 0) out.push({ path: `${at}/answer_key`, message: `blank ${id} has no accepted answer` });
  }
};

const checkMatching = (ex: Exercise, at: string, out: Issue[]) => {
  const left = idsOf(asArray(ex.content["left_items"]), "item_id");
  const right = idsOf(asArray(ex.content["right_items"]), "item_id");
  if (ex.answer_key.status !== "provided") return;
  const pairs = asArray(ex.answer_key.data["pairs"]);
  if (pairs.length === 0) out.push({ path: `${at}/answer_key`, message: "provided answer needs at least one pair" });
  for (const p of pairs) {
    if (!left.includes(String(p["left_item_id"]))) out.push({ path: `${at}/answer_key`, message: `unknown left item ${String(p["left_item_id"])}` });
    if (!right.includes(String(p["right_item_id"]))) out.push({ path: `${at}/answer_key`, message: `unknown right item ${String(p["right_item_id"])}` });
  }
  const lefts = pairs.map((p) => String(p["left_item_id"]));
  if (duplicates(lefts).length > 0) out.push({ path: `${at}/answer_key`, message: "a left item is matched more than once (default is one-to-one)" });
  const rights = pairs.map((p) => String(p["right_item_id"]));
  if (duplicates(rights).length > 0) out.push({ path: `${at}/answer_key`, message: "a right item is matched more than once (default is one-to-one)" });
};

const checkWordFormation = (ex: Exercise, at: string, out: Issue[]) => {
  const items = asArray(ex.content["items"]);
  for (const item of items) {
    if (!String(item["sentence_template"] ?? "").includes("{{answer}}")) out.push({ path: `${at}/content/items`, message: `item ${String(item["item_id"])} has no {{answer}} placeholder` });
  }
  if (ex.answer_key.status !== "provided") return;
  const answered = asArray(ex.answer_key.data["items"]);
  for (const id of idsOf(items, "item_id")) {
    const accepted = answered.find((a) => a["item_id"] === id)?.["accepted_answers"];
    if (!Array.isArray(accepted) || accepted.length === 0) out.push({ path: `${at}/answer_key`, message: `item ${id} has no accepted answer` });
  }
};

const checkers: Record<string, (ex: Exercise, at: string, out: Issue[]) => void> = {
  multiple_choice: checkMultipleChoice,
  fill_in_the_blank: checkFillInTheBlank,
  matching: checkMatching,
  word_formation: checkWordFormation,
};

/** Rules a JSON Schema cannot express: unique ids, references, placeholders, answer completeness for core types. */
export const validateSemantics = (dataset: Dataset): Issue[] => {
  const out: Issue[] = [];
  const ids = dataset.exercises.map((e) => e.exercise_id);
  for (const id of new Set(duplicates(ids))) out.push({ path: "/exercises", message: `exercise_id ${id} is not unique` });
  dataset.exercises.forEach((ex, i) => checkers[ex.type]?.(ex, `/exercises/${i}`, out));
  return out;
};

/** Schema first; semantic rules only run when the structure is valid. */
export const validateDataset = (dataset: unknown): Issue[] => {
  const structural = validateSchema(dataset);
  return structural.length > 0 ? structural : validateSemantics(dataset as Dataset);
};
