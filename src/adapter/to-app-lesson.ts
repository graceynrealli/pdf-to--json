import type { Dataset, Exercise, Option } from "../contract/types.js";

/** Lesson JSON as the IELTS practice app imports it (docs/content-schema.md in that app). Only the parts this tool produces. */
export type AppLesson = {
  id: string;
  slug: string;
  title: string;
  level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  order: number;
  version: number;
  tracks?: ("ielts" | "cefr" | "grammar")[];
  sections: { type: "text"; title?: string; body: string }[];
  exercises: AppLevel[];
};

type Difficulty = "easy" | "medium" | "hard";
type ChoiceItem = { prompt: string; options: string[]; answer: number; explanation: string };
type FillItem = { prompt: string; answers: string[]; explanation: string };
type AppLevel =
  | { type: "choice"; difficulty: Difficulty; title: string; instruction: string; items: ChoiceItem[] }
  | { type: "fill"; difficulty: Difficulty; title: string; instruction: string; items: FillItem[] };

export type AdapterOptions = {
  id: string;
  title: string;
  level: AppLesson["level"];
  order: number;
  intro?: string;
  tracks?: AppLesson["tracks"];
};

export type AdapterResult = { lesson: AppLesson; warnings: string[] };

const BLANK = "___";

const asArray = <T>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

const difficultyOf = (ex: Exercise): Difficulty => (ex.difficulty === "easy" || ex.difficulty === "hard" ? ex.difficulty : "medium");

const fallbackExplanation = (correct: string): string => `Đáp án đúng: ${correct}.`;

const fillTemplate = (template: string, values: Record<string, string>): string => template.replace(/\{\{(\w+)\}\}/g, (_m, id: string) => values[id] ?? BLANK);

const sortByPosition = <T extends { position?: number }>(items: T[]): T[] => [...items].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

/** Reading questions keep their passage in content.passage; the app has no passage field, so it is shown above the question. */
const withPassage = (ex: Exercise, question: string): string => {
  const passage = ex.content["passage"];
  return typeof passage === "string" && passage.trim() !== "" ? `${passage.trim()}\n\n${question}` : question;
};

const toChoice = (ex: Exercise, warnings: string[]): ChoiceItem[] => {
  const options = sortByPosition(asArray<Option>(ex.content["options"]));
  const correct = asArray<string>(ex.answer_key.data["correct_option_ids"]);
  if (ex.answer_key.status !== "provided" || correct.length !== 1) {
    warnings.push(`${ex.exercise_id}: skipped, needs exactly one provided correct option`);
    return [];
  }
  const index = options.findIndex((o) => o.option_id === correct[0]);
  if (index < 0) {
    warnings.push(`${ex.exercise_id}: skipped, correct option not found`);
    return [];
  }
  return [{ prompt: withPassage(ex, ex.question_text), options: options.map((o) => o.text), answer: index, explanation: ex.explanation ?? fallbackExplanation(options[index]?.text ?? "") }];
};

const toFillFromBlanks = (ex: Exercise, warnings: string[]): FillItem[] => {
  const template = String(ex.content["text_template"] ?? "");
  const blanks = sortByPosition(asArray<{ blank_id: string; position?: number }>(ex.content["blanks"]));
  const answered = asArray<{ blank_id: string; accepted_answers: string[] }>(ex.answer_key.data["blanks"]);
  if (ex.answer_key.status !== "provided") {
    warnings.push(`${ex.exercise_id}: skipped, answers are not provided`);
    return [];
  }
  const first: Record<string, string> = {};
  for (const a of answered) first[a.blank_id] = a.accepted_answers[0] ?? BLANK;
  return blanks.flatMap((blank) => {
    const accepted = answered.find((a) => a.blank_id === blank.blank_id)?.accepted_answers ?? [];
    if (accepted.length === 0) return [];
    const others = { ...first };
    delete others[blank.blank_id];
    return [{ prompt: fillTemplate(template, others).replace(`{{${blank.blank_id}}}`, BLANK), answers: accepted, explanation: ex.explanation ?? fallbackExplanation(accepted[0] ?? "") }];
  });
};

const toFillFromWordFormation = (ex: Exercise, warnings: string[]): FillItem[] => {
  const items = sortByPosition(asArray<{ item_id: string; base_word: string; sentence_template: string; position?: number }>(ex.content["items"]));
  const answered = asArray<{ item_id: string; accepted_answers: string[] }>(ex.answer_key.data["items"]);
  if (ex.answer_key.status !== "provided") {
    warnings.push(`${ex.exercise_id}: skipped, answers are not provided`);
    return [];
  }
  return items.flatMap((item) => {
    const accepted = answered.find((a) => a.item_id === item.item_id)?.accepted_answers ?? [];
    if (accepted.length === 0) return [];
    return [{ prompt: `${item.sentence_template.replace("{{answer}}", BLANK)} (${item.base_word})`, answers: accepted, explanation: ex.explanation ?? fallbackExplanation(accepted[0] ?? "") }];
  });
};

/** The app has no matching type: each left item becomes a choice question whose options are the right-hand items. */
const toChoiceFromMatching = (ex: Exercise, warnings: string[]): ChoiceItem[] => {
  const left = sortByPosition(asArray<{ item_id: string; text: string; position?: number }>(ex.content["left_items"]));
  const right = sortByPosition(asArray<{ item_id: string; text: string; position?: number }>(ex.content["right_items"]));
  const pairs = asArray<{ left_item_id: string; right_item_id: string }>(ex.answer_key.data["pairs"]);
  if (ex.answer_key.status !== "provided") {
    warnings.push(`${ex.exercise_id}: skipped, answers are not provided`);
    return [];
  }
  return left.flatMap((l) => {
    const pair = pairs.find((p) => p.left_item_id === l.item_id);
    const index = right.findIndex((r) => r.item_id === pair?.right_item_id);
    if (index < 0) return [];
    return [{ prompt: `${ex.question_text} ${l.text}`.trim(), options: right.map((r) => r.text), answer: index, explanation: ex.explanation ?? fallbackExplanation(right[index]?.text ?? "") }];
  });
};

type Converted = { type: "choice"; items: ChoiceItem[] } | { type: "fill"; items: FillItem[] } | undefined;

const convert = (ex: Exercise, warnings: string[]): Converted => {
  switch (ex.type) {
    case "multiple_choice":
      return { type: "choice", items: toChoice(ex, warnings) };
    case "fill_in_the_blank":
      return { type: "fill", items: toFillFromBlanks(ex, warnings) };
    case "word_formation":
      return { type: "fill", items: toFillFromWordFormation(ex, warnings) };
    case "matching":
      return { type: "choice", items: toChoiceFromMatching(ex, warnings) };
    default:
      warnings.push(`${ex.exercise_id}: skipped, type ${ex.type} has no app equivalent`);
      return undefined;
  }
};

/**
 * Converts a canonical dataset into one app lesson: each convertible exercise becomes one app level
 * (exercises that share type and difficulty stay separate levels so their instructions are kept).
 * Exercises the app cannot grade yet are skipped and reported in `warnings`.
 */
export const toAppLesson = (dataset: Dataset, options: AdapterOptions): AdapterResult => {
  const warnings: string[] = [];
  const exercises: AppLevel[] = [];
  dataset.exercises.forEach((ex, i) => {
    const converted = convert(ex, warnings);
    if (!converted || converted.items.length === 0) return;
    const base = { difficulty: difficultyOf(ex), title: `Phần ${i + 1}`, instruction: ex.instructions ?? ex.question_text };
    exercises.push(converted.type === "choice" ? { type: "choice", ...base, items: converted.items } : { type: "fill", ...base, items: converted.items });
  });
  const lesson: AppLesson = {
    id: options.id,
    slug: options.id,
    title: options.title,
    level: options.level,
    order: options.order,
    version: 1,
    ...(options.tracks ? { tracks: options.tracks } : {}),
    sections: [{ type: "text", body: options.intro ?? "Bài luyện tập nhập từ tài liệu PDF. Làm lần lượt từng phần." }],
    exercises,
  };
  return { lesson, warnings };
};
