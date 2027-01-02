import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Dataset } from "../src/contract/types.js";
import { validateDataset } from "../src/contract/validate.js";

const example = (): Dataset => JSON.parse(readFileSync(new URL("../examples/canonical-dataset.example.json", import.meta.url), "utf8")) as Dataset;

describe("validateDataset", () => {
  it("accepts the committed example", () => {
    expect(validateDataset(example())).toEqual([]);
  });

  it("reports a structural problem before semantic ones", () => {
    const d = example() as unknown as Record<string, unknown>;
    delete d["language"];
    expect(validateDataset(d).length).toBeGreaterThan(0);
  });

  it("rejects a correct option that is not among the options", () => {
    const d = example();
    d.exercises[0]!.answer_key = { status: "provided", data: { correct_option_ids: ["Z"] } };
    expect(validateDataset(d).map((i) => i.message).join()).toContain("not an option");
  });

  it("rejects a blank without a placeholder and a placeholder without a blank", () => {
    const d = example();
    d.exercises[1]!.content = { text_template: "Water freezes at {{blank_2}} degrees.", blanks: [{ blank_id: "blank_1", position: 0 }] };
    const messages = validateDataset(d).map((i) => i.message).join("|");
    expect(messages).toContain("blank blank_1 has no placeholder");
    expect(messages).toContain("placeholder blank_2 is not declared");
  });

  it("rejects duplicate exercise ids", () => {
    const d = example();
    d.exercises[1]!.exercise_id = d.exercises[0]!.exercise_id;
    expect(validateDataset(d).map((i) => i.message).join()).toContain("is not unique");
  });

  it("rejects a right item matched twice", () => {
    const d = example();
    d.exercises[2]!.answer_key = { status: "provided", data: { pairs: [{ left_item_id: "L1", right_item_id: "R2" }, { left_item_id: "L2", right_item_id: "R2" }] } };
    expect(validateDataset(d).map((i) => i.message).join()).toContain("right item is matched more than once");
  });

  it("requires the answer placeholder in word formation", () => {
    const d = example();
    d.exercises[3]!.content = { items: [{ item_id: "W1", base_word: "create", sentence_template: "No placeholder here.", position: 0 }] };
    expect(validateDataset(d).map((i) => i.message).join()).toContain("{{answer}}");
  });
});
