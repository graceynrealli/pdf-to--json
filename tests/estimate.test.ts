import { describe, expect, it } from "vitest";
import { estimateRun, IMAGE_PAGE_TOKENS, OUTPUT_TOKENS_PER_PAGE, SYSTEM_PROMPT_TOKENS } from "../src/estimate.js";
import type { PageInfo } from "../src/pdf/pages.js";

const pages: PageInfo[] = [
  { page: 1, kind: "image", chars: 0 },
  { page: 2, kind: "image", chars: 0 },
  { page: 3, kind: "text", chars: 4000 },
];

describe("estimateRun", () => {
  it("counts image and text pages and calls", () => {
    const e = estimateRun(pages, 1);
    expect(e).toMatchObject({ pages: 3, textPages: 1, imagePages: 2, calls: 3 });
    expect(e.inputTokens).toBe(3 * SYSTEM_PROMPT_TOKENS + 2 * IMAGE_PAGE_TOKENS + 1000);
    expect(e.outputTokens).toBe(3 * OUTPUT_TOKENS_PER_PAGE);
  });
  it("uses fewer calls when pages are grouped", () => {
    expect(estimateRun(pages, 3).calls).toBe(1);
  });
  it("gives a cost only when both prices are given", () => {
    expect(estimateRun(pages, 1).costUsd).toBeUndefined();
    const e = estimateRun(pages, 1, { inputPerMillion: 1, outputPerMillion: 2 });
    expect(e.costUsd).toBeCloseTo((e.inputTokens * 1 + e.outputTokens * 2) / 1_000_000);
  });
});
