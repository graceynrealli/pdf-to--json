import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { toAppLesson } from "../src/adapter/to-app-lesson.js";
import type { Dataset } from "../src/contract/types.js";

const example = (): Dataset => JSON.parse(readFileSync(new URL("../examples/canonical-dataset.example.json", import.meta.url), "utf8")) as Dataset;
const options = { id: "ets-reading-sample", title: "Bài mẫu", level: "B2" as const, order: 1 };

describe("toAppLesson", () => {
  const { lesson, warnings } = toAppLesson(example(), options);

  it("keeps the lesson header fields", () => {
    expect(lesson).toMatchObject({ id: "ets-reading-sample", slug: "ets-reading-sample", level: "B2", order: 1, version: 1 });
    expect(lesson.sections).toHaveLength(1);
  });

  it("turns multiple choice into a choice level with the answer index", () => {
    expect(lesson.exercises[0]).toMatchObject({ type: "choice", difficulty: "easy" });
    const item = lesson.exercises[0]?.items[0] as { options: string[]; answer: number; explanation: string };
    expect(item.options).toEqual(["Coal", "Solar energy"]);
    expect(item.answer).toBe(1);
    expect(item.explanation).toBe("Solar energy is naturally replenished.");
  });

  it("turns a blank into a fill item with all accepted answers", () => {
    expect(lesson.exercises[1]).toMatchObject({ type: "fill", difficulty: "medium" });
    expect(lesson.exercises[1]?.items[0]).toMatchObject({ prompt: "Water freezes at ___ degrees Celsius.", answers: ["zero", "0"], explanation: "Đáp án đúng: zero." });
  });

  it("splits matching into one choice per left item", () => {
    const level = lesson.exercises[2];
    expect(level?.type).toBe("choice");
    const items = level?.items as { prompt: string; answer: number; options: string[] }[];
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ prompt: "Match each term to its definition. evaporation", answer: 1 });
  });

  it("puts the base word in the prompt of word formation", () => {
    expect(lesson.exercises[3]?.items[0]).toMatchObject({ prompt: "The artist showed great ___ in the design. (create)", answers: ["creativity"] });
  });

  it("skips types the app cannot grade and says so", () => {
    expect(lesson.exercises).toHaveLength(4);
    expect(warnings.join()).toContain("EX-EXT-001");
  });

  it("skips exercises whose answer is not provided", () => {
    const d = example();
    d.exercises[0]!.answer_key = { status: "needs_review", data: {} };
    const result = toAppLesson(d, options);
    expect(result.lesson.exercises).toHaveLength(3);
    expect(result.warnings.join()).toContain("EX-MCQ-001");
  });

  it("shows the reading passage above the question", () => {
    const d = example();
    d.exercises[0]!.content = { ...d.exercises[0]!.content, passage: "Read this." };
    const item = toAppLesson(d, options).lesson.exercises[0]?.items[0] as { prompt: string };
    expect(item.prompt).toBe("Read this.\n\nWhich source is renewable?");
  });
});
