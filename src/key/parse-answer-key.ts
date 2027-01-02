/** One answer sheet: question number to the chosen letter. `label` is the test name printed above the column, when found (for example "TEST 9"). */
export type AnswerSheet = Map<number, string> & { label?: string };

const TOKEN = /(\d{1,4})\s*\(\s*([A-Za-z])\s*\)/g;

/**
 * Reads answer-key text laid out as "101 (B)   102 (D) ..." in one or more side-by-side columns.
 * A line whose question numbers drop (for example 105 then 101) starts the next column; columns keep
 * their index across lines and pages, so each column becomes one sheet, in reading order.
 */
export const parseAnswerKeyPage = (pageText: string): AnswerSheet[] => {
  const sheets: AnswerSheet[] = [];
  const labels: string[] = [];
  for (const line of pageText.split("\n")) {
    if (!TOKEN.test(line)) labels.push(...[...line.matchAll(/TEST\s*(\d+)/gi)].map((m) => `TEST ${m[1]}`));
    TOKEN.lastIndex = 0;
    const tokens = [...line.matchAll(TOKEN)];
    if (tokens.length === 0) continue;
    let column = 0;
    let previous = -1;
    for (const token of tokens) {
      const number = Number(token[1]);
      if (number < previous) column += 1;
      previous = number;
      (sheets[column] ??= new Map()).set(number, (token[2] ?? "").toUpperCase());
    }
  }
  sheets.forEach((sheet, i) => {
    const label = labels[i];
    if (label !== undefined) sheet.label = label;
  });
  return sheets;
};

/** One sheet list per page, concatenated in page order. The caller picks the sheet that belongs to the section it is checking. */
export const parseAnswerKeyPages = (pages: string[]): AnswerSheet[] => pages.flatMap(parseAnswerKeyPage);
