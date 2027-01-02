import Anthropic from "@anthropic-ai/sdk";
import type { Dataset, Exercise, ProcessingMode } from "../contract/types.js";
import { validateDataset, type Issue } from "../contract/validate.js";
import { systemPromptFor } from "./prompts.js";

export type PageInput = { page: number; kind: "text"; text: string } | { page: number; kind: "image"; jpegBase64: string };

/** The model call, injectable so tests never hit the network. `content` is plain text or text plus images. */
export type Complete = (request: { system: string; content: ContentPart[] }) => Promise<string>;

export type ContentPart = { type: "text"; text: string } | { type: "image"; jpegBase64: string };

export type ExtractOptions = {
  mode: ProcessingMode;
  sourceDocumentId: string;
  language?: string;
  jobId?: string;
  now?: () => Date;
  /** Called after each group of pages is done (for progress reporting). */
  onProgress?: (done: number, total: number) => void;
  /** Checked before each group; when it returns true the run stops and keeps what it has. */
  isCancelled?: () => boolean;
};

export const DEFAULT_MODEL = "claude-sonnet-5-6";

export const anthropicComplete = (apiKey: string, model = DEFAULT_MODEL): Complete => {
  const client = new Anthropic({ apiKey });
  return async ({ system, content }) => {
    const message = await client.messages.create({
      model,
      max_tokens: 16000,
      system,
      messages: [
        {
          role: "user",
          content: content.map((part) => (part.type === "text" ? { type: "text" as const, text: part.text } : { type: "image" as const, source: { type: "base64" as const, media_type: "image/jpeg" as const, data: part.jpegBase64 } })),
        },
      ],
    });
    return message.content.map((block) => (block.type === "text" ? block.text : "")).join("");
  };
};

export const parseModelJson = (raw: string): unknown => {
  const trimmed = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("model reply has no JSON object");
  return JSON.parse(trimmed.slice(start, end + 1));
};

const partsFor = (pages: PageInput[], sourceDocumentId: string, feedback?: string): ContentPart[] => {
  const parts: ContentPart[] = [{ type: "text", text: `source_document_id: ${sourceDocumentId}` }];
  for (const p of pages) {
    parts.push({ type: "text", text: p.kind === "text" ? `--- Page ${p.page} (text layer) ---\n${p.text}` : `--- Page ${p.page} (image) ---` });
    if (p.kind === "image") parts.push({ type: "image", jpegBase64: p.jpegBase64 });
  }
  if (feedback) parts.push({ type: "text", text: `Your previous reply had these problems. Reply again with the full corrected JSON:\n${feedback}` });
  return parts;
};

const wrapDataset = (exercises: Exercise[], opts: ExtractOptions): Dataset => {
  const now = (opts.now?.() ?? new Date()).toISOString();
  return {
    schema_version: "1.0.0",
    dataset_id: `DS-${opts.sourceDocumentId}`,
    revision: 1,
    status: "DRAFT",
    source_document_id: opts.sourceDocumentId,
    processing_job_id: opts.jobId ?? `JOB-${now.replace(/\D/g, "").slice(0, 14)}`,
    structure_revision_id: "STRUCT-MANUAL-PAGE-RANGE",
    processing_mode: opts.mode,
    language: opts.language ?? "en",
    created_at: now,
    updated_at: now,
    exercises,
  };
};

const format = (issues: Issue[]): string => issues.slice(0, 20).map((i) => `${i.path}: ${i.message}`).join("\n");

/** Extracts one group of pages. Retries once with the validation problems when the first reply is invalid. */
export const extractPages = async (pages: PageInput[], complete: Complete, opts: ExtractOptions): Promise<{ exercises: Exercise[]; issues: Issue[] }> => {
  const system = systemPromptFor(opts.mode);
  let feedback: string | undefined;
  let lastIssues: Issue[] = [];
  for (let attempt = 0; attempt < 2; attempt += 1) {
    let exercises: Exercise[];
    try {
      const reply = parseModelJson(await complete({ system, content: partsFor(pages, opts.sourceDocumentId, feedback) })) as { exercises?: Exercise[] };
      exercises = reply.exercises ?? [];
    } catch (error) {
      lastIssues = [{ path: "/", message: error instanceof Error ? error.message : "unreadable reply" }];
      feedback = format(lastIssues);
      continue;
    }
    lastIssues = validateDataset(wrapDataset(exercises, opts));
    if (lastIssues.length === 0) return { exercises, issues: [] };
    feedback = format(lastIssues);
  }
  return { exercises: [], issues: lastIssues };
};

/** Extracts page groups one after another and merges them into one dataset. Groups that stay invalid are reported, not merged. */
export const extractDataset = async (groups: PageInput[][], complete: Complete, opts: ExtractOptions): Promise<{ dataset: Dataset; failed: { pages: number[]; issues: Issue[] }[] }> => {
  const exercises: Exercise[] = [];
  const failed: { pages: number[]; issues: Issue[] }[] = [];
  let done = 0;
  for (const group of groups) {
    if (opts.isCancelled?.()) break;
    const result = await extractPages(group, complete, opts);
    if (result.issues.length > 0) failed.push({ pages: group.map((p) => p.page), issues: result.issues });
    exercises.push(...result.exercises);
    done += 1;
    opts.onProgress?.(done, groups.length);
  }
  return { dataset: wrapDataset(exercises, opts), failed };
};
