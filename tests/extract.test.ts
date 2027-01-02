import { describe, expect, it } from "vitest";
import { extractDataset, extractPages, parseModelJson, type Complete, type PageInput } from "../src/llm/extract.js";

const page = (n: number): PageInput => ({ page: n, kind: "text", text: `page ${n} text` });
const opts = { mode: "extract_restructure" as const, sourceDocumentId: "DOC-1", now: () => new Date("2027-01-02T00:00:00Z") };

const exercise = (id: string) => ({
  exercise_id: id,
  type: "multiple_choice",
  question_text: "q",
  content: { options: [{ option_id: "A", text: "a" }, { option_id: "B", text: "b" }] },
  answer_key: { status: "not_provided", data: {} },
  provenance: { origin: "extracted", source_refs: [{ source_document_id: "DOC-1", page_start: 1 }] },
});

describe("parseModelJson", () => {
  it("strips a code fence", () => {
    expect(parseModelJson('```json\n{"exercises":[]}\n```')).toEqual({ exercises: [] });
  });
  it("throws when there is no object", () => {
    expect(() => parseModelJson("sorry")).toThrow();
  });
});

describe("extractPages", () => {
  it("returns valid exercises from the first reply", async () => {
    const complete: Complete = async () => JSON.stringify({ exercises: [exercise("p1-1")] });
    const result = await extractPages([page(1)], complete, opts);
    expect(result.issues).toEqual([]);
    expect(result.exercises).toHaveLength(1);
  });

  it("retries once with the problems and accepts the corrected reply", async () => {
    const seen: string[] = [];
    const complete: Complete = async ({ content }) => {
      seen.push(content.map((c) => (c.type === "text" ? c.text : "")).join("\n"));
      return seen.length === 1 ? "not json" : JSON.stringify({ exercises: [exercise("p1-1")] });
    };
    const result = await extractPages([page(1)], complete, opts);
    expect(result.exercises).toHaveLength(1);
    expect(seen[1]).toContain("Your previous reply had these problems");
  });

  it("gives up after two bad replies", async () => {
    const complete: Complete = async () => "nope";
    const result = await extractPages([page(1)], complete, opts);
    expect(result.exercises).toEqual([]);
    expect(result.issues.length).toBeGreaterThan(0);
  });

  it("sends image pages as image parts", async () => {
    let parts: string[] = [];
    const complete: Complete = async ({ content }) => {
      parts = content.map((c) => c.type);
      return '{"exercises":[]}';
    };
    await extractPages([{ page: 2, kind: "image", jpegBase64: "AAAA" }], complete, opts);
    expect(parts).toContain("image");
  });
});

describe("extractDataset", () => {
  it("merges groups and reports the group that failed", async () => {
    let call = 0;
    const complete: Complete = async () => {
      call += 1;
      return call === 1 ? JSON.stringify({ exercises: [exercise("p1-1")] }) : "bad";
    };
    const { dataset, failed } = await extractDataset([[page(1)], [page(2)]], complete, opts);
    expect(dataset.exercises.map((e) => e.exercise_id)).toEqual(["p1-1"]);
    expect(failed).toHaveLength(1);
    expect(failed[0]?.pages).toEqual([2]);
    expect(dataset.processing_mode).toBe("extract_restructure");
  });
});
