import type { Dataset } from "../contract/types.js";
import type { AnswerSheet } from "./parse-answer-key.js";

export type KeyReport = { applied: string[]; matched: string[]; mismatched: { exercise_id: string; fromBook: string; fromKey: string }[]; missingInKey: string[] };

/** Metadata key that extraction uses for the printed question number, used to look the answer up in the key. */
export const QUESTION_NUMBER = "source.question_number";

const letterOf = (options: { option_id: string }[], id: string): string => (options.find((o) => o.option_id === id) ? id.toUpperCase() : "");

/**
 * Cross-checks multiple-choice answers with a printed answer key.
 * - No answer in the extraction: the key answer is filled in and the exercise is marked provided.
 * - Same answer: counted as matched.
 * - Different answer: the exercise is marked needs_review and reported; the extracted answer is kept for the reviewer.
 * Mutates and returns the dataset.
 */
export const applyAnswerKey = (dataset: Dataset, sheet: AnswerSheet): KeyReport => {
  const report: KeyReport = { applied: [], matched: [], mismatched: [], missingInKey: [] };
  for (const ex of dataset.exercises) {
    if (ex.type !== "multiple_choice") continue;
    const number = ex.metadata?.[QUESTION_NUMBER];
    const keyLetter = typeof number === "number" ? sheet.get(number) : undefined;
    if (keyLetter === undefined) {
      report.missingInKey.push(ex.exercise_id);
      continue;
    }
    const options = (ex.content["options"] as { option_id: string }[] | undefined) ?? [];
    if (letterOf(options, keyLetter) === "") {
      report.mismatched.push({ exercise_id: ex.exercise_id, fromBook: "(no such option)", fromKey: keyLetter });
      ex.answer_key = { status: "needs_review", data: ex.answer_key.data };
      continue;
    }
    const current = ex.answer_key.status === "provided" ? (ex.answer_key.data["correct_option_ids"] as string[] | undefined) : undefined;
    if (current === undefined || current.length === 0) {
      ex.answer_key = { status: "provided", data: { correct_option_ids: [keyLetter] } };
      report.applied.push(ex.exercise_id);
    } else if (current.length === 1 && current[0]?.toUpperCase() === keyLetter) {
      report.matched.push(ex.exercise_id);
    } else {
      report.mismatched.push({ exercise_id: ex.exercise_id, fromBook: current.join(","), fromKey: keyLetter });
      ex.answer_key = { status: "needs_review", data: ex.answer_key.data };
    }
  }
  return report;
};
