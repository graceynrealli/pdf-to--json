import type { ProcessingMode } from "../contract/types.js";

const SHARED = `You convert pages of a study book into exercise records in a fixed JSON format.
Reply with ONE JSON object and nothing else: {"exercises":[ ... ]}.

Each exercise record has these fields:
- exercise_id: string, unique, form "p<page>-<n>" (page number of the first page it appears on, n counting from 1 on that page).
- type: "multiple_choice" | "fill_in_the_blank" | "matching" | "word_formation". Use another lowercase snake_case type only if the page has an exercise that fits none of these.
- question_text: the question or prompt the learner sees.
- instructions: optional, the printed instruction for the exercise.
- content: by type:
  - multiple_choice: {"options":[{"option_id":"A","text":"...","position":0}, ...], "passage": optional reading text the question refers to}
  - fill_in_the_blank: {"text_template":"... {{blank_1}} ...","blanks":[{"blank_id":"blank_1","position":0}]}
  - matching: {"left_items":[{"item_id":"L1","text":"...","position":0}],"right_items":[{"item_id":"R1","text":"...","position":0}]}
  - word_formation: {"items":[{"item_id":"W1","base_word":"create","sentence_template":"... {{answer}} ...","position":0}]}
- answer_key: {"status": "...", "data": {...}}. data by type: multiple_choice {"correct_option_ids":["B"]}; fill_in_the_blank {"blanks":[{"blank_id":"blank_1","accepted_answers":["..."]}]}; matching {"pairs":[{"left_item_id":"L1","right_item_id":"R2"}]}; word_formation {"items":[{"item_id":"W1","accepted_answers":["..."]}]}.
- explanation: optional, 1-2 sentences in Vietnamese saying why the answer is right.
- difficulty: optional, "easy" | "medium" | "hard".
- provenance: {"origin": "...", "source_refs":[{"source_document_id":"<the id given>","page_start":N,"page_end":N}]}
- metadata: {"source.question_number": <the printed question number as a number>} for every multiple_choice question that has a printed number; otherwise omit.

Rules:
- Keep English text exactly as printed. Do not fix typos in the source.
- Every blank in a fill_in_the_blank template must be declared in blanks, and the other way round.
- Several questions that share one reading passage: repeat the passage in each question's content.passage.
- If a page has no exercises (cover, table of contents, explanations only), return {"exercises":[]}.
- Never invent a printed answer. If the page does not show the answer, set answer_key to {"status":"not_provided","data":{}} (the tool fills it from the answer key later).
`;

const EXTRACT = `${SHARED}
Mode: extract_restructure. Copy the exercises that are printed on the pages. provenance.origin is "extracted". Do not write new questions.`;

const GENERATE = `${SHARED}
Mode: generate_new. Write new exercises that test the knowledge taught on the pages; do not copy printed questions. provenance.origin is "generated". Always give answer_key status "provided" with the correct answer, an explanation in Vietnamese, and make sure each question has exactly one correct answer.`;

export const systemPromptFor = (mode: ProcessingMode): string => (mode === "generate_new" ? GENERATE : EXTRACT);
