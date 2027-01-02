import { describe, expect, it } from "vitest";
import type { Dataset } from "../src/contract/types.js";
import { applyAnswerKey, QUESTION_NUMBER } from "../src/key/apply-answer-key.js";
import { parseAnswerKeyPage } from "../src/key/parse-answer-key.js";

const PAGE = `   TEST 1                 video      TEST 2
101 (B)   102 (D)   103 (C)   101 (A)   102 (b)   103 (D)
104 (A)   105 (C)   106 (D)   104 (C)   105 (B)   106 (A)
`;

describe("parseAnswerKeyPage", () => {
  it("splits two side-by-side columns into two labelled sheets", () => {
    const sheets = parseAnswerKeyPage(PAGE);
    expect(sheets).toHaveLength(2);
    expect(sheets[0]?.get(101)).toBe("B");
    expect(sheets[0]?.get(106)).toBe("D");
    expect(sheets[1]?.get(102)).toBe("B");
    expect(sheets[0]?.label).toBe("TEST 1");
    expect(sheets[1]?.label).toBe("TEST 2");
    expect(sheets[0]?.size).toBe(6);
  });

  it("handles a single column", () => {
    const sheets = parseAnswerKeyPage("1 (A) 2 (B) 3 (C)\n4 (D) 5 (A)\n");
    expect(sheets).toHaveLength(1);
    expect(sheets[0]?.size).toBe(5);
  });

  it("returns nothing for a page without answers", () => {
    expect(parseAnswerKeyPage("Contents\nTest 1 ..... 3")).toEqual([]);
  });
});

const mcq = (id: string, n: number, answer: { status: "provided" | "not_provided"; ids?: string[] }) => ({
  exercise_id: id,
  type: "multiple_choice",
  question_text: "q",
  content: { options: ["A", "B", "C", "D"].map((o) => ({ option_id: o, text: o })) },
  answer_key: { status: answer.status, data: answer.ids ? { correct_option_ids: answer.ids } : {} },
  metadata: { [QUESTION_NUMBER]: n },
  provenance: { origin: "extracted" as const, source_refs: [] },
});

const dataset = (exercises: ReturnType<typeof mcq>[]): Dataset => ({ exercises } as unknown as Dataset);

describe("applyAnswerKey", () => {
  const sheet = new Map([[1, "B"], [2, "C"], [3, "A"]]);

  it("fills missing answers, counts matches and flags disagreements", () => {
    const d = dataset([mcq("e1", 1, { status: "not_provided" }), mcq("e2", 2, { status: "provided", ids: ["C"] }), mcq("e3", 3, { status: "provided", ids: ["D"] }), mcq("e4", 9, { status: "not_provided" })]);
    const report = applyAnswerKey(d, sheet);
    expect(report.applied).toEqual(["e1"]);
    expect(report.matched).toEqual(["e2"]);
    expect(report.mismatched).toEqual([{ exercise_id: "e3", fromBook: "D", fromKey: "A" }]);
    expect(report.missingInKey).toEqual(["e4"]);
    expect(d.exercises[0]?.answer_key).toEqual({ status: "provided", data: { correct_option_ids: ["B"] } });
    expect(d.exercises[2]?.answer_key.status).toBe("needs_review");
  });

  it("flags a key letter that is not an option", () => {
    const d = dataset([mcq("e1", 1, { status: "not_provided" })]);
    const report = applyAnswerKey(d, new Map([[1, "Z"]]));
    expect(report.mismatched).toHaveLength(1);
    expect(d.exercises[0]?.answer_key.status).toBe("needs_review");
  });
});
