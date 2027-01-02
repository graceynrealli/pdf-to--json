import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import type { Dataset, ProcessingMode } from "../contract/types.js";
import { validateDataset, type Issue } from "../contract/validate.js";
import { extractDataset, type Complete } from "../llm/extract.js";
import { assignUnits, type Structure } from "../structure/structure.js";
import { readPage, type PdfPort } from "./pdf-port.js";

export type JobStatus = "queued" | "running" | "succeeded" | "failed" | "cancelled";

export type JobEvent = { id: number; type: "status" | "progress"; data: Record<string, unknown> };

export type Job = {
  job_id: string;
  document_id: string;
  mode: ProcessingMode;
  pages: number[];
  group: number;
  model: string;
  status: JobStatus;
  done: number;
  total: number;
  created_at: string;
  updated_at: string;
  error?: string;
  failed_groups: { pages: number[]; issues: Issue[] }[];
  dataset_issues: Issue[];
  structure_revision_id?: string;
};

const TERMINAL: JobStatus[] = ["succeeded", "failed", "cancelled"];
export const isTerminal = (status: JobStatus): boolean => TERMINAL.includes(status);

type Listener = (event: JobEvent) => void;

/** Jobs kept in memory with an event log for progress streaming; each job's state is also written to <dir>/<id>/job.json. */
export class JobStore {
  private jobs = new Map<string, Job>();
  private events = new Map<string, JobEvent[]>();
  private listeners = new Map<string, Set<Listener>>();
  private cancelled = new Set<string>();

  constructor(private readonly dir: string, private readonly now: () => Date = () => new Date()) {
    mkdirSync(dir, { recursive: true });
    for (const name of readdirSync(dir)) {
      const file = join(dir, name, "job.json");
      if (!existsSync(file)) continue;
      const job = JSON.parse(readFileSync(file, "utf8")) as Job;
      if (!isTerminal(job.status)) Object.assign(job, { status: "failed", error: "Interrupted by a restart; start the job again." });
      this.jobs.set(job.job_id, job);
      this.events.set(job.job_id, []);
    }
  }

  jobDir(id: string): string {
    return join(this.dir, id);
  }

  create(input: { document_id: string; mode: ProcessingMode; pages: number[]; group: number; model: string; structure_revision_id?: string }): Job {
    const stamp = this.now().toISOString();
    const job: Job = { job_id: randomUUID(), ...input, status: "queued", done: 0, total: Math.ceil(input.pages.length / input.group), created_at: stamp, updated_at: stamp, failed_groups: [], dataset_issues: [] };
    this.jobs.set(job.job_id, job);
    this.events.set(job.job_id, []);
    mkdirSync(this.jobDir(job.job_id), { recursive: true });
    this.save(job);
    this.emit(job, "status", { status: job.status });
    return job;
  }

  get(id: string): Job | undefined {
    return this.jobs.get(id);
  }

  list(): Job[] {
    return [...this.jobs.values()].sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  eventsAfter(id: string, last: number): JobEvent[] {
    return (this.events.get(id) ?? []).filter((e) => e.id > last);
  }

  subscribe(id: string, listener: Listener): () => void {
    const set = this.listeners.get(id) ?? new Set<Listener>();
    set.add(listener);
    this.listeners.set(id, set);
    return () => set.delete(listener);
  }

  cancel(id: string): boolean {
    const job = this.jobs.get(id);
    if (!job || isTerminal(job.status)) return false;
    this.cancelled.add(id);
    return true;
  }

  isCancelled(id: string): boolean {
    return this.cancelled.has(id);
  }

  update(job: Job, patch: Partial<Job>): void {
    Object.assign(job, patch, { updated_at: this.now().toISOString() });
    this.save(job);
    this.emit(job, patch.status === undefined ? "progress" : "status", { status: job.status, done: job.done, total: job.total, ...(job.error ? { error: job.error } : {}) });
  }

  private save(job: Job): void {
    writeFileSync(join(this.jobDir(job.job_id), "job.json"), `${JSON.stringify(job, null, 2)}\n`);
  }

  private emit(job: Job, type: JobEvent["type"], data: Record<string, unknown>): void {
    const log = this.events.get(job.job_id) ?? [];
    const event: JobEvent = { id: log.length + 1, type, data };
    log.push(event);
    this.events.set(job.job_id, log);
    for (const listener of this.listeners.get(job.job_id) ?? []) listener(event);
  }
}

export type RunDeps = { pdf: PdfPort; file: string; complete: Complete; sourceDocumentId: string; structure?: Structure };

const chunk = <T>(items: T[], size: number): T[][] => Array.from({ length: Math.ceil(items.length / size) }, (_v, i) => items.slice(i * size, i * size + size));

export const datasetPath = (store: JobStore, id: string): string => join(store.jobDir(id), "dataset.json");

/** Runs one job to the end and records the outcome. Never throws: failures become job state. */
export const runJob = async (store: JobStore, job: Job, deps: RunDeps): Promise<void> => {
  store.update(job, { status: "running" });
  try {
    const inputs = job.pages.map((page) => readPage(deps.pdf, deps.file, page));
    const { dataset, failed } = await extractDataset(chunk(inputs, job.group), deps.complete, {
      mode: job.mode,
      sourceDocumentId: deps.sourceDocumentId,
      jobId: job.job_id,
      onProgress: (done) => store.update(job, { done }),
      isCancelled: () => store.isCancelled(job.job_id),
    });
    if (deps.structure) assignUnits(dataset, deps.structure);
    const dataset_issues = validateDataset(dataset);
    writeFileSync(datasetPath(store, job.job_id), `${JSON.stringify(dataset, null, 2)}\n`);
    const cancelled = store.isCancelled(job.job_id);
    store.update(job, { failed_groups: failed, dataset_issues, status: cancelled ? "cancelled" : "succeeded" });
  } catch (error) {
    store.update(job, { status: "failed", error: error instanceof Error ? error.message : "unknown error" });
  }
};

export const readDataset = (store: JobStore, id: string): Dataset | undefined => {
  const file = datasetPath(store, id);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Dataset) : undefined;
};
