import { createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import type { Readable } from "node:stream";
import type { Structure } from "../structure/structure.js";
import { inspectFromPort } from "./inspect.js";
import type { PdfPort } from "./pdf-port.js";
import type { PageInfo } from "../pdf/pages.js";

export type DocumentMeta = { document_id: string; name: string; pages: number; uploaded_at: string };

export const ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Uploaded PDFs under <dir>/<id>/: source.pdf, meta.json and structure-rN.json for each saved structure revision. */
export class DocumentStore {
  constructor(private readonly dir: string, private readonly pdf: PdfPort, private readonly now: () => Date = () => new Date()) {
    mkdirSync(dir, { recursive: true });
  }

  private path(id: string, file: string): string {
    if (!ID_PATTERN.test(id)) throw new Error("bad document id");
    return join(this.dir, id, file);
  }

  file(id: string): string {
    return this.path(id, "source.pdf");
  }

  /** Streams the body to disk, refusing anything over `maxBytes` or without a PDF header. */
  async upload(name: string, body: Readable, maxBytes: number): Promise<DocumentMeta> {
    const id = randomUUID();
    mkdirSync(join(this.dir, id), { recursive: true });
    const target = this.file(id);
    let size = 0;
    let head = Buffer.alloc(0);
    const out = createWriteStream(target);
    out.on("error", () => undefined);
    await new Promise((resolve) => out.once("open", resolve).once("error", resolve));
    try {
      for await (const chunk of body as AsyncIterable<Buffer>) {
        size += chunk.length;
        if (size > maxBytes) throw new Error(`File is larger than the ${Math.round(maxBytes / 1024 / 1024)} MB limit`);
        if (head.length < 5) head = Buffer.concat([head, chunk]).subarray(0, 5);
        if (!out.write(chunk)) await new Promise((resolve) => out.once("drain", resolve));
      }
      await new Promise<void>((resolve, reject) => out.end((error?: Error | null) => (error ? reject(error) : resolve())));
      if (head.toString("latin1") !== "%PDF-") throw new Error("Not a PDF file");
      const meta: DocumentMeta = { document_id: id, name: name.slice(0, 200), pages: this.pdf.pageCount(target), uploaded_at: this.now().toISOString() };
      writeFileSync(this.path(id, "meta.json"), `${JSON.stringify(meta, null, 2)}\n`);
      return meta;
    } catch (error) {
      await new Promise<void>((resolve) => {
        out.once("close", () => resolve());
        out.destroy();
      });
      rmSync(join(this.dir, id), { recursive: true, force: true });
      throw error;
    }
  }

  get(id: string): DocumentMeta | undefined {
    if (!ID_PATTERN.test(id)) return undefined;
    const file = this.path(id, "meta.json");
    return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as DocumentMeta) : undefined;
  }

  list(): DocumentMeta[] {
    return readdirSync(this.dir)
      .filter((n) => ID_PATTERN.test(n))
      .map((n) => this.get(n))
      .filter((m): m is DocumentMeta => m !== undefined)
      .sort((a, b) => b.uploaded_at.localeCompare(a.uploaded_at));
  }

  inspect(id: string, first: number, last: number): PageInfo[] {
    return inspectFromPort(this.pdf, this.file(id), first, last);
  }

  latestStructure(id: string): Structure | undefined {
    const files = readdirSync(join(this.dir, id)).filter((n) => /^structure-r\d+\.json$/.test(n)).sort((a, b) => Number(/\d+/.exec(a)?.[0]) - Number(/\d+/.exec(b)?.[0]));
    const last = files[files.length - 1];
    return last ? (JSON.parse(readFileSync(this.path(id, last), "utf8")) as Structure) : undefined;
  }

  saveStructure(id: string, structure: Structure): void {
    writeFileSync(this.path(id, `structure-r${structure.revision}.json`), `${JSON.stringify(structure, null, 2)}\n`);
  }
}
