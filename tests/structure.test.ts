import { describe, expect, it } from "vitest";
import type { Dataset } from "../src/contract/types.js";
import { assignUnits, detectUnits, newStructure, pagesOfUnit, reviseStructure, unitOfPage, validateStructure } from "../src/structure/structure.js";

const pages = [
  { page: 1, text: "Contents\nUnit 1 ..... 3" },
  { page: 2, text: "Unit 1: Present tenses\nBlah" },
  { page: 3, text: "exercise text" },
  { page: 4, text: "UNIT 2 - Past tenses\nmore" },
  { page: 5, text: "" },
  { page: 6, text: "Test 1\nListening" },
];

describe("detectUnits", () => {
  const units = detectUnits(pages);

  it("finds a unit per heading with titles", () => {
    expect(units.map((u) => [u.unit_id, u.title])).toEqual([["UNIT-01", "Present tenses"], ["UNIT-02", "Past tenses"], ["TEST-01", "Test 1"]]);
  });
  it("runs each unit to the page before the next heading, image-only pages included", () => {
    expect(units.map((u) => [u.page_start, u.page_end])).toEqual([[2, 3], [4, 5], [6, 6]]);
  });
  it("ignores a contents line that is not at the start of the line", () => {
    expect(detectUnits([{ page: 1, text: "Contents\nSee Unit 1 on page 3" }])).toEqual([]);
  });
  it("returns nothing for pages without headings", () => {
    expect(detectUnits([{ page: 1, text: "" }])).toEqual([]);
  });
});

describe("validateStructure", () => {
  it("accepts detected units and catches overlaps, bad ranges and duplicates", () => {
    const s = newStructure("DOC", detectUnits(pages));
    expect(validateStructure(s, 6)).toEqual([]);
    s.units[1]!.page_start = 3;
    expect(validateStructure(s).map((i) => i.message).join()).toContain("inside the previous unit");
    s.units[1]!.page_end = 1;
    expect(validateStructure(s).map((i) => i.message).join()).toContain("bad page range");
    s.units[2]!.unit_id = "UNIT-01";
    expect(validateStructure(s).map((i) => i.message).join()).toContain("not unique");
  });
  it("catches a unit that ends after the last page", () => {
    expect(validateStructure(newStructure("DOC", [{ unit_id: "U", title: "t", page_start: 1, page_end: 9 }]), 5)).toHaveLength(1);
  });
});

describe("revisions and lookups", () => {
  const base = newStructure("DOC", detectUnits(pages));
  it("keeps the old revision and marks the new one as person-saved", () => {
    const next = reviseStructure(base, [{ unit_id: "UNIT-01", title: "All", page_start: 1, page_end: 6 }]);
    expect(next).toMatchObject({ revision: 2, structure_revision_id: "STRUCT-DOC-r2", detected: false });
    expect(base.revision).toBe(1);
  });
  it("lists pages of a unit and finds the unit of a page", () => {
    expect(pagesOfUnit(base, "UNIT-02")).toEqual([4, 5]);
    expect(unitOfPage(base, 5)?.unit_id).toBe("UNIT-02");
    expect(() => pagesOfUnit(base, "NOPE")).toThrow();
  });
});

describe("assignUnits", () => {
  it("sets unit ids from the first source page and records the revision", () => {
    const structure = newStructure("DOC", detectUnits(pages));
    const ex = (id: string, page: number) => ({ exercise_id: id, provenance: { origin: "extracted", source_refs: [{ source_document_id: "DOC", page_start: page }] } });
    const dataset = { structure_revision_id: "x", exercises: [ex("a", 3), ex("b", 5), ex("c", 1)] } as unknown as Dataset;
    assignUnits(dataset, structure);
    expect(dataset.exercises.map((e) => e.unit_id)).toEqual(["UNIT-01", "UNIT-02", undefined]);
    expect(dataset.exercises[0]?.provenance.source_refs[0]?.unit_id).toBe("UNIT-01");
    expect(dataset.structure_revision_id).toBe("STRUCT-DOC-r1");
  });
});
