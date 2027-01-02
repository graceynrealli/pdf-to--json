import { readFileSync } from "node:fs";
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import type { Dataset } from "../src/contract/types.js";
import { buildXlsx, MAX_CELL_CHARS, neutralize, unneutralize } from "../src/export/xlsx.js";

const example = (): Dataset => JSON.parse(readFileSync(new URL("../examples/canonical-dataset.example.json", import.meta.url), "utf8")) as Dataset;

const load = async (d: Dataset) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load((await buildXlsx(d)).buffer as ArrayBuffer);
  return wb;
};

describe("neutralize", () => {
  it("prefixes formula triggers and leaves other text alone", () => {
    expect(neutralize("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(neutralize("-5 degrees")).toBe("'-5 degrees");
    expect(neutralize("plain")).toBe("plain");
  });
  it("reverses only what it added", () => {
    expect(unneutralize(neutralize("@user"))).toBe("@user");
    expect(unneutralize("'quoted")).toBe("'quoted");
  });
});

describe("buildXlsx", () => {
  it("has the four sheets", async () => {
    const wb = await load(example());
    expect(wb.worksheets.map((s) => s.name)).toEqual(["Exercises", "Options", "MatchingPairs", "Metadata"]);
  });

  it("writes one Exercises row per exercise with valid JSON payloads", async () => {
    const sheet = (await load(example())).getWorksheet("Exercises")!;
    expect(sheet.rowCount).toBe(6);
    const content = JSON.parse(String(sheet.getRow(2).getCell(12).value)) as { options: unknown[] };
    expect(content.options).toHaveLength(2);
  });

  it("joins Options and MatchingPairs to exercises by exercise_id", async () => {
    const wb = await load(example());
    const ids = new Set<string>();
    wb.getWorksheet("Exercises")!.eachRow((row, n) => n > 1 && ids.add(String(row.getCell(3).value)));
    for (const name of ["Options", "MatchingPairs"]) wb.getWorksheet(name)!.eachRow((row, n) => n > 1 && expect(ids.has(String(row.getCell(1).value))).toBe(true));
    expect(wb.getWorksheet("MatchingPairs")!.getRow(2).getCell(3).value).toBe("evaporation");
  });

  it("never writes a formula and neutralizes dangerous text", async () => {
    const d = example();
    d.exercises[0]!.question_text = "=HYPERLINK(\"http://x\")";
    const cell = (await load(d)).getWorksheet("Exercises")!.getRow(2).getCell(6);
    expect(cell.type).toBe(ExcelJS.ValueType.String);
    expect(cell.value).toBe("'=HYPERLINK(\"http://x\")");
  });

  it("rejects a value too long for one cell", async () => {
    const d = example();
    d.exercises[0]!.explanation = "x".repeat(MAX_CELL_CHARS + 1);
    await expect(buildXlsx(d)).rejects.toThrow(/more than a cell can hold/);
  });
});
