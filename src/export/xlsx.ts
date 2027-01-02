import ExcelJS from "exceljs";
import type { Dataset, Exercise } from "../contract/types.js";

/** Excel stores at most this many characters in one cell. Longer values are rejected instead of cut. */
export const MAX_CELL_CHARS = 32767;

const TRIGGERS = /^[=+\-@\t\r]/;

/** Text that a spreadsheet could read as a formula gets a leading apostrophe; `unneutralize` reverses it. */
export const neutralize = (value: string): string => (TRIGGERS.test(value) ? `'${value}` : value);
export const unneutralize = (value: string): string => (value.startsWith("'") && TRIGGERS.test(value.slice(1)) ? value.slice(1) : value);

type Cell = string | number | boolean | null | undefined;

const checked = (value: string, where: string): string => {
  if (value.length > MAX_CELL_CHARS) throw new Error(`${where}: value has ${value.length} characters, more than a cell can hold (${MAX_CELL_CHARS})`);
  return value;
};

const asArray = (value: unknown): Record<string, unknown>[] => (Array.isArray(value) ? (value as Record<string, unknown>[]) : []);
const str = (value: unknown): string => (typeof value === "string" ? value : value === undefined || value === null ? "" : String(value));
const json = (value: unknown): string => JSON.stringify(value ?? null);

const correctIds = (ex: Exercise): string[] | undefined => {
  const ids = ex.answer_key.status === "provided" ? ex.answer_key.data["correct_option_ids"] : undefined;
  return Array.isArray(ids) ? ids.map(String) : undefined;
};

const addSheet = (wb: ExcelJS.Workbook, name: string, columns: string[], rows: { cells: Cell[]; json?: number[] }[]): void => {
  const sheet = wb.addWorksheet(name);
  sheet.addRow(columns);
  sheet.getRow(1).font = { bold: true };
  sheet.views = [{ state: "frozen", ySplit: 1 }];
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: columns.length } };
  rows.forEach((row, r) => {
    const values = row.cells.map((cell, c) => {
      if (typeof cell !== "string") return cell ?? null;
      const safe = row.json?.includes(c) ? cell : neutralize(cell);
      return checked(safe, `${name} row ${r + 2} column ${columns[c]}`);
    });
    sheet.addRow(values);
  });
};

/**
 * Review workbook (docs/DATA-CONTRACT.md section 8): Exercises, Options, MatchingPairs and Metadata, linked by exercise_id.
 * The JSON columns of Exercises are the lossless payloads; the other sheets are projections. Every cell is written as text or a
 * number (never a formula), and text that starts with = + - @ is neutralized with a leading apostrophe.
 */
export const buildXlsx = async (dataset: Dataset): Promise<Uint8Array> => {
  const wb = new ExcelJS.Workbook();
  wb.creator = "pdf-to-json";
  wb.title = `DRAFT ${dataset.dataset_id} r${dataset.revision}`;

  addSheet(
    wb,
    "Exercises",
    ["dataset_id", "revision", "exercise_id", "unit_id", "type", "question_text", "instructions", "explanation", "language", "difficulty", "provenance_origin", "content_json", "answer_key_json", "source_refs_json"],
    dataset.exercises.map((ex) => ({
      cells: [dataset.dataset_id, dataset.revision, ex.exercise_id, ex.unit_id, ex.type, ex.question_text, ex.instructions, ex.explanation, ex.language, ex.difficulty, ex.provenance.origin, json(ex.content), json(ex.answer_key), json(ex.provenance.source_refs)],
      json: [11, 12, 13],
    })),
  );

  addSheet(
    wb,
    "Options",
    ["exercise_id", "option_id", "position", "text", "is_correct"],
    dataset.exercises
      .filter((ex) => ex.type === "multiple_choice")
      .flatMap((ex) => {
        const correct = correctIds(ex);
        return asArray(ex.content["options"]).map((o) => ({ cells: [ex.exercise_id, str(o["option_id"]), o["position"] as number | undefined, str(o["text"]), correct === undefined ? null : correct.includes(str(o["option_id"]))] }));
      }),
  );

  addSheet(
    wb,
    "MatchingPairs",
    ["exercise_id", "left_item_id", "left_text", "right_item_id", "right_text", "position"],
    dataset.exercises
      .filter((ex) => ex.type === "matching")
      .flatMap((ex) => {
        const text = (side: string, id: string) => str(asArray(ex.content[`${side}_items`]).find((i) => i["item_id"] === id)?.["text"]);
        return asArray(ex.answer_key.data["pairs"]).map((p, position) => ({ cells: [ex.exercise_id, str(p["left_item_id"]), text("left", str(p["left_item_id"])), str(p["right_item_id"]), text("right", str(p["right_item_id"])), position] }));
      }),
  );

  const metadata: { cells: Cell[]; json: number[] }[] = [];
  for (const [key, value] of Object.entries(dataset.metadata ?? {})) metadata.push({ cells: ["dataset", dataset.dataset_id, key, json(value)], json: [3] });
  for (const ex of dataset.exercises) for (const [key, value] of Object.entries(ex.metadata ?? {})) metadata.push({ cells: ["exercise", ex.exercise_id, key, json(value)], json: [3] });
  addSheet(wb, "Metadata", ["scope", "record_id", "key", "value_json"], metadata);

  return new Uint8Array(await wb.xlsx.writeBuffer());
};
