import { zipSync, strToU8 } from "fflate";
import type { Dataset, Exercise } from "../contract/types.js";

type Cell = string | number | boolean | null | undefined;
type Table = { columns: string[]; rows: Cell[][] };

/** RFC 4180 quoting: wrap in quotes when the cell holds a comma, quote or line break; double inner quotes. */
export const csvCell = (value: Cell): string => {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const toCsv = (table: Table): string => `${[table.columns, ...table.rows].map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`;

const asArray = (value: unknown): Record<string, unknown>[] => (Array.isArray(value) ? (value as Record<string, unknown>[]) : []);
const json = (value: unknown): string => JSON.stringify(value ?? null);
const str = (value: unknown): string => (typeof value === "string" ? value : value === undefined || value === null ? "" : String(value));

const correctOptionIds = (ex: Exercise): string[] | undefined => {
  if (ex.answer_key.status !== "provided") return undefined;
  const ids = ex.answer_key.data["correct_option_ids"];
  return Array.isArray(ids) ? ids.map(String) : undefined;
};

/** Builds the normalized tables of docs/DATA-CONTRACT.md section 7.1. Content and answer JSON columns are the lossless payloads. */
export const buildTables = (dataset: Dataset): Record<string, Table> => {
  const t = (columns: string[]): Table => ({ columns, rows: [] });
  const tables = {
    "exercises.csv": t(["dataset_id", "exercise_id", "unit_id", "type", "question_text", "instructions", "explanation", "language", "difficulty", "provenance_origin"]),
    "exercise_options.csv": t(["exercise_id", "option_id", "position", "text", "is_correct"]),
    "exercise_content.csv": t(["exercise_id", "content_json"]),
    "exercise_blanks.csv": t(["exercise_id", "blank_id", "position"]),
    "exercise_matching_items.csv": t(["exercise_id", "side", "item_id", "position", "text"]),
    "matching_pairs.csv": t(["exercise_id", "left_item_id", "right_item_id"]),
    "word_formation_items.csv": t(["exercise_id", "item_id", "position", "base_word", "sentence_template"]),
    "accepted_answers.csv": t(["exercise_id", "item_id", "answer_scope", "answer_value", "position"]),
    "answer_key_status.csv": t(["exercise_id", "answer_status", "answer_data_json"]),
    "source_refs.csv": t(["exercise_id", "source_document_id", "unit_id", "page_start", "page_end", "locator"]),
    "metadata.csv": t(["scope", "record_id", "key", "value_json"]),
  } satisfies Record<string, Table>;

  for (const ex of dataset.exercises) {
    const id = ex.exercise_id;
    tables["exercises.csv"].rows.push([dataset.dataset_id, id, ex.unit_id, ex.type, ex.question_text, ex.instructions, ex.explanation, ex.language, ex.difficulty, ex.provenance.origin]);
    tables["exercise_content.csv"].rows.push([id, json(ex.content)]);
    tables["answer_key_status.csv"].rows.push([id, ex.answer_key.status, json(ex.answer_key.data)]);
    for (const ref of ex.provenance.source_refs) tables["source_refs.csv"].rows.push([id, ref.source_document_id, ref.unit_id, ref.page_start, ref.page_end, ref.locator]);
    for (const [key, value] of Object.entries(ex.metadata ?? {})) tables["metadata.csv"].rows.push(["exercise", id, key, json(value)]);

    if (ex.type === "multiple_choice") {
      const correct = correctOptionIds(ex);
      for (const o of asArray(ex.content["options"])) tables["exercise_options.csv"].rows.push([id, str(o["option_id"]), o["position"] as number | undefined, str(o["text"]), correct === undefined ? undefined : correct.includes(str(o["option_id"]))]);
    }
    if (ex.type === "fill_in_the_blank") {
      for (const b of asArray(ex.content["blanks"])) tables["exercise_blanks.csv"].rows.push([id, str(b["blank_id"]), b["position"] as number | undefined]);
    }
    if (ex.type === "matching") {
      for (const side of ["left", "right"] as const) for (const i of asArray(ex.content[`${side}_items`])) tables["exercise_matching_items.csv"].rows.push([id, side, str(i["item_id"]), i["position"] as number | undefined, str(i["text"])]);
      for (const p of asArray(ex.answer_key.data["pairs"])) tables["matching_pairs.csv"].rows.push([id, str(p["left_item_id"]), str(p["right_item_id"])]);
    }
    if (ex.type === "word_formation") {
      for (const i of asArray(ex.content["items"])) tables["word_formation_items.csv"].rows.push([id, str(i["item_id"]), i["position"] as number | undefined, str(i["base_word"]), str(i["sentence_template"])]);
    }
    const scoped: [string, string, string][] = ex.type === "fill_in_the_blank" ? [["blanks", "blank_id", "blank"]] : ex.type === "word_formation" ? [["items", "item_id", "word_formation_item"]] : [];
    for (const [listKey, idKey, scope] of scoped) {
      for (const entry of asArray(ex.answer_key.data[listKey])) {
        const answers = Array.isArray(entry["accepted_answers"]) ? (entry["accepted_answers"] as unknown[]) : [];
        answers.forEach((value, position) => tables["accepted_answers.csv"].rows.push([id, str(entry[idKey]), scope, str(value), position]));
      }
    }
  }
  for (const [key, value] of Object.entries(dataset.metadata ?? {})) tables["metadata.csv"].rows.push(["dataset", dataset.dataset_id, key, json(value)]);
  return tables;
};

export const buildManifest = (dataset: Dataset, files: string[]): Record<string, unknown> => ({
  schema_version: dataset.schema_version,
  dataset_id: dataset.dataset_id,
  revision: dataset.revision,
  language: dataset.language,
  processing_mode: dataset.processing_mode,
  source_document_id: dataset.source_document_id,
  processing_job_id: dataset.processing_job_id,
  structure_revision_id: dataset.structure_revision_id,
  status: dataset.status,
  label: "DRAFT export for internal review. Not approved for external distribution.",
  files,
});

/** One ZIP holding manifest.json and the normalized CSV files (UTF-8, comma, CRLF, RFC 4180 quoting). */
export const buildCsvPackage = (dataset: Dataset): Uint8Array => {
  const tables = buildTables(dataset);
  const names = Object.keys(tables);
  const entries: Record<string, Uint8Array> = { "manifest.json": strToU8(`${JSON.stringify(buildManifest(dataset, ["manifest.json", ...names]), null, 2)}\n`) };
  for (const [name, table] of Object.entries(tables)) entries[name] = strToU8(toCsv(table));
  return zipSync(entries);
};

/** Single-CSV fallback: one row per exercise, complex fields as JSON strings. */
export const buildSingleCsv = (dataset: Dataset): string =>
  toCsv({
    columns: ["dataset_id", "revision", "exercise_id", "unit_id", "type", "question_text", "instructions", "explanation", "language", "difficulty", "provenance_origin", "content_json", "answer_key_json", "source_refs_json", "metadata_json"],
    rows: dataset.exercises.map((ex) => [dataset.dataset_id, dataset.revision, ex.exercise_id, ex.unit_id, ex.type, ex.question_text, ex.instructions, ex.explanation, ex.language, ex.difficulty, ex.provenance.origin, json(ex.content), json(ex.answer_key), json(ex.provenance.source_refs), json(ex.metadata ?? {})]),
  });
