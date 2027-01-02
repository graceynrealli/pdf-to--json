import type { PageInfo } from "./pdf/pages.js";

/** Rough sizes, stated as assumptions: a page image rendered at 110 dpi is about 910x1210 px, and vision input costs about width*height/750 tokens. */
export const IMAGE_PAGE_TOKENS = Math.round((910 * 1210) / 750);
export const CHARS_PER_TOKEN = 4;
/** Output tokens per page for the JSON the model writes back; a guess, not a measurement. */
export const OUTPUT_TOKENS_PER_PAGE = 700;
export const SYSTEM_PROMPT_TOKENS = 900;

export type Estimate = {
  pages: number;
  textPages: number;
  imagePages: number;
  calls: number;
  inputTokens: number;
  outputTokens: number;
  /** Present only when both prices (USD per million tokens) were given. */
  costUsd?: number;
};

export type Prices = { inputPerMillion: number; outputPerMillion: number };

/** Token estimate for reading `pages`, `group` pages per model call. Prices are never built in: pass the current ones. */
export const estimateRun = (pages: PageInfo[], group: number, prices?: Prices): Estimate => {
  const textPages = pages.filter((p) => p.kind === "text");
  const imagePages = pages.length - textPages.length;
  const calls = Math.ceil(pages.length / Math.max(1, group));
  const inputTokens = calls * SYSTEM_PROMPT_TOKENS + imagePages * IMAGE_PAGE_TOKENS + textPages.reduce((sum, p) => sum + Math.ceil(p.chars / CHARS_PER_TOKEN), 0);
  const outputTokens = pages.length * OUTPUT_TOKENS_PER_PAGE;
  const estimate: Estimate = { pages: pages.length, textPages: textPages.length, imagePages, calls, inputTokens, outputTokens };
  if (prices) estimate.costUsd = (inputTokens * prices.inputPerMillion + outputTokens * prices.outputPerMillion) / 1_000_000;
  return estimate;
};
