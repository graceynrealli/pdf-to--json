import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { DEFAULT_MODEL } from "../llm/extract.js";

const MODEL_ID = /^[A-Za-z0-9._:-]{1,100}$/;

/**
 * Which models processing users may pick (PD-06). Administrators edit this list; editors only choose from it.
 * The API key never lives here: it comes from the server environment and is never returned by any route.
 */
export class ProviderConfig {
  constructor(private readonly file: string, private readonly fallback: string[] = [DEFAULT_MODEL]) {}

  models(): string[] {
    if (!existsSync(this.file)) return this.fallback;
    const saved = (JSON.parse(readFileSync(this.file, "utf8")) as { models?: string[] }).models;
    return saved && saved.length > 0 ? saved : this.fallback;
  }

  setModels(models: string[]): string[] {
    const clean = [...new Set(models.map((m) => m.trim()).filter((m) => m !== ""))];
    if (clean.length === 0) throw new Error("Keep at least one model enabled");
    if (clean.some((m) => !MODEL_ID.test(m))) throw new Error("A model id has characters that are not allowed");
    mkdirSync(dirname(this.file), { recursive: true });
    writeFileSync(this.file, `${JSON.stringify({ models: clean }, null, 2)}\n`);
    return clean;
  }

  isEnabled(model: string): boolean {
    return this.models().includes(model);
  }

  default(): string {
    return this.models()[0] ?? DEFAULT_MODEL;
  }
}
