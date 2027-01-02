import { classifyText, pageCount, pageText, renderPageJpeg } from "../pdf/pages.js";
import type { PageInput } from "../llm/extract.js";

/** The PDF operations the server needs, so tests can run without poppler. */
export type PdfPort = {
  pageCount(file: string): number;
  pageText(file: string, page: number): string;
  renderJpeg(file: string, page: number): string;
};

export const popplerPdf: PdfPort = { pageCount, pageText, renderJpeg: renderPageJpeg };

/** Per page: the text layer when it has real content, otherwise the page image. */
export const readPage = (pdf: PdfPort, file: string, page: number): PageInput => {
  const text = pdf.pageText(file, page);
  return classifyText(text) === "text" ? { page, kind: "text", text } : { page, kind: "image", jpegBase64: pdf.renderJpeg(file, page) };
};
