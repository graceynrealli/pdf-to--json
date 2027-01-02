import { classifyText, type PageInfo } from "../pdf/pages.js";
import type { PdfPort } from "./pdf-port.js";

export const inspectFromPort = (pdf: PdfPort, file: string, first: number, last: number): PageInfo[] => {
  const pages: PageInfo[] = [];
  for (let page = first; page <= last; page += 1) {
    const text = pdf.pageText(file, page);
    pages.push({ page, kind: classifyText(text), chars: (text.match(/[\p{L}\p{N}]/gu) ?? []).length });
  }
  return pages;
};
