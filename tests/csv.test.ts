import { readFileSync } from "node:fs";
import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it } from "vitest";
import type { Dataset } from "../src/contract/types.js";
import { buildCsvPackage, buildSingleCsv, buildTables, csvCell, toCsv } from "../src/export/csv.js";

const example = (): Dataset => JSON.parse(readFileSync(new URL("../examples/canonical-dataset.example.json", import.meta.url), "utf8")) as Dataset;

const rowsOf = (tables: ReturnType<typeof buildTables>, name: string) => tables[name]?.rows ?? [];

describe("csvCell", () => {
  it("quotes commas, quotes and line breaks", () => {
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell("one\ntwo")).toBe('"one\ntwo"');
  });
  it("writes null and undefined as an empty cell and keeps 0 and false", () => {
    expect([null, undefined, 0, false].map(csvCell)).toEqual(["", "", "0", "false"]);
  });
});

describe("toCsv", () => {
  it("uses CRLF and a header row", () => {
    expect(toCsv({ columns: ["a", "b"], rows: [[1, "x,y"]] })).toBe('a,b\r\n1,"x,y"\r\n');
  });
});

describe("buildTables", () => {
  const tables = buildTables(example());

  it("has one exercises row per exercise", () => {
    expect(rowsOf(tables, "exercises.csv")).toHaveLength(5);
  });
  it("marks the correct option", () => {
    const rows = rowsOf(tables, "exercise_options.csv");
    expect(rows.find((r) => r[1] === "B")?.[4]).toBe(true);
    expect(rows.find((r) => r[1] === "A")?.[4]).toBe(false);
  });
  it("leaves is_correct empty when the answer is not provided", () => {
    const d = example();
    d.exercises[0]!.answer_key = { status: "needs_review", data: {} };
    expect(rowsOf(buildTables(d), "exercise_options.csv").every((r) => r[4] === undefined)).toBe(true);
  });
  it("lists accepted answers in order, one row each", () => {
    const rows = rowsOf(tables, "accepted_answers.csv");
    expect(rows.filter((r) => r[0] === "EX-FITB-001").map((r) => [r[3], r[4]])).toEqual([["zero", 0], ["0", 1]]);
    expect(rows.some((r) => r[2] === "word_formation_item" && r[3] === "creativity")).toBe(true);
  });
  it("projects matching items and pairs", () => {
    expect(rowsOf(tables, "exercise_matching_items.csv")).toHaveLength(4);
    expect(rowsOf(tables, "matching_pairs.csv")).toHaveLength(2);
  });
  it("keeps the extension type in the lossless payload columns", () => {
    expect(rowsOf(tables, "exercise_content.csv").some((r) => r[0] === "EX-EXT-001" && String(r[1]).includes("diagram_asset_ref"))).toBe(true);
    expect(rowsOf(tables, "answer_key_status.csv").find((r) => r[0] === "EX-EXT-001")?.[1]).toBe("needs_review");
  });
});

describe("buildCsvPackage", () => {
  it("zips a manifest and every table", () => {
    const files = unzipSync(buildCsvPackage(example()));
    expect(Object.keys(files)).toContain("manifest.json");
    expect(Object.keys(files)).toContain("exercises.csv");
    const manifest = JSON.parse(strFromU8(files["manifest.json"]!)) as { files: string[]; label: string };
    expect(manifest.files).toHaveLength(Object.keys(files).length);
    expect(manifest.label).toContain("DRAFT");
    expect(strFromU8(files["exercises.csv"]!).split("\r\n")[0]).toBe("dataset_id,exercise_id,unit_id,type,question_text,instructions,explanation,language,difficulty,provenance_origin");
  });
});

describe("buildSingleCsv", () => {
  it("writes valid JSON in the complex columns", () => {
    const [header, firstRow] = buildSingleCsv(example()).split("\r\n");
    expect(header?.split(",")).toHaveLength(15);
    expect(firstRow).toContain("{\"\"options\"\"");
  });
});
