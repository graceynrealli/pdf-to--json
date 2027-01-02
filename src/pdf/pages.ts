import { execFileSync } from "node:child_process";

export type PageKind = "text" | "image";

export type PageInfo = { page: number; kind: PageKind; chars: number };

/** A page with fewer letters and digits than this counts as image-only (scans often carry a stray character). */
export const TEXT_THRESHOLD = 40;

const run = (cmd: string, args: string[]): string => execFileSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });

export const pageCount = (pdf: string): number => {
  const match = /^Pages:\s+(\d+)/m.exec(run("pdfinfo", [pdf]));
  if (!match) throw new Error("pdfinfo did not report a page count");
  return Number(match[1]);
};

export const pageText = (pdf: string, page: number): string => run("pdftotext", ["-f", String(page), "-l", String(page), "-layout", pdf, "-"]);

export const classifyText = (text: string): PageKind => ((text.match(/[\p{L}\p{N}]/gu) ?? []).length >= TEXT_THRESHOLD ? "text" : "image");

/** Per-page decision: use the text layer when it has real content, otherwise the page must be read from its image. */
export const inspectPages = (pdf: string, first = 1, last = pageCount(pdf)): PageInfo[] => {
  const pages: PageInfo[] = [];
  for (let page = first; page <= last; page += 1) {
    const text = pageText(pdf, page);
    pages.push({ page, kind: classifyText(text), chars: (text.match(/[\p{L}\p{N}]/gu) ?? []).length });
  }
  return pages;
};

/** Renders one page to a JPEG (base64) for a vision model. */
export const renderPageJpeg = (pdf: string, page: number, dpi = 110): string => {
  const out = execFileSync("pdftoppm", ["-f", String(page), "-l", String(page), "-r", String(dpi), "-jpeg", "-singlefile", pdf, "-"], { maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
  return out.toString("base64");
};

/** "5-9,12" to [5,6,7,8,9,12]. */
export const parsePageRange = (spec: string): number[] => {
  const pages = new Set<number>();
  for (const part of spec.split(",")) {
    const [a, b] = part.trim().split("-");
    const start = Number(a);
    const end = b === undefined ? start : Number(b);
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start) throw new Error(`Bad page range: ${part}`);
    for (let p = start; p <= end; p += 1) pages.add(p);
  }
  return [...pages].sort((x, y) => x - y);
};
