import { describe, expect, it } from "vitest";
import { classifyText, parsePageRange } from "../src/pdf/pages.js";

describe("classifyText", () => {
  it("treats a page with real content as text", () => {
    expect(classifyText("Questions 176-180 refer to the following press release and review. ".repeat(2))).toBe("text");
  });
  it("treats an empty page or a stray character as image", () => {
    expect(classifyText("")).toBe("image");
    expect(classifyText("\f 1 \n")).toBe("image");
  });
});

describe("parsePageRange", () => {
  it("expands ranges and lists", () => {
    expect(parsePageRange("5-7,10")).toEqual([5, 6, 7, 10]);
  });
  it("rejects a backwards range", () => {
    expect(() => parsePageRange("9-3")).toThrow();
  });
});
