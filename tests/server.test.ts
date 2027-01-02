import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { strFromU8, unzipSync } from "fflate";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Complete } from "../src/llm/extract.js";
import { createApp, type AppDeps } from "../src/server/app.js";
import { LoginLimiter, SessionStore, UserStore } from "../src/server/auth.js";
import { ProviderConfig } from "../src/server/providers.js";
import { DocumentStore } from "../src/server/documents.js";
import { JobStore } from "../src/server/jobs.js";
import type { PdfPort } from "../src/server/pdf-port.js";

const fakePdf: PdfPort = {
  pageCount: () => 4,
  pageText: (_file, page) => (page === 1 ? "Unit 1: Tenses\nSome long enough text to count as a text page for the classifier here." : page === 3 ? "UNIT 2 - Past\nAnother page with enough readable words on it to be a text page." : ""),
  renderJpeg: () => "QUJD",
};

const exercise = (page: number) => ({
  exercise_id: `p${page}-1`,
  type: "multiple_choice",
  question_text: `Question on page ${page}`,
  content: { options: [{ option_id: "A", text: "a" }, { option_id: "B", text: "b" }] },
  answer_key: { status: "provided", data: { correct_option_ids: ["B"] } },
  provenance: { origin: "extracted", source_refs: [{ source_document_id: "d", page_start: page, page_end: page }] },
});

let dir: string;
let server: Server;
let base: string;
let pending: Promise<void>[];
let complete: Complete | undefined;
let auth: AppDeps["auth"];
let users: UserStore;

beforeEach(async () => {
  dir = mkdtempSync(join(tmpdir(), "p2j-"));
  pending = [];
  auth = undefined;
  users = new UserStore(join(dir, "users.json"));
  complete = async ({ content }) => {
    const page = Number(/Page (\d+)/.exec(content.map((c) => (c.type === "text" ? c.text : "")).join("\n"))?.[1]);
    return JSON.stringify({ exercises: [exercise(page)] });
  };
  server = createApp({
    pdf: fakePdf,
    documents: new DocumentStore(join(dir, "documents"), fakePdf),
    jobs: new JobStore(join(dir, "jobs")),
    providers: new ProviderConfig(join(dir, "providers.json"), ["model-a", "model-b"]),
    completeFor: () => complete,
    maxUploadBytes: 1000,
    background: (work) => void pending.push(work),
    ...(auth ? { auth } : {}),
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterEach(async () => {
  await new Promise((resolve) => server.close(resolve));
  rmSync(dir, { recursive: true, force: true });
});

const upload = async (body: string = "%PDF-1.4 fake") => (await fetch(`${base}/api/documents?name=book.pdf`, { method: "POST", body })).json() as Promise<{ document_id: string; pages: number; error?: string }>;

describe("documents", () => {
  it("uploads a PDF and lists it", async () => {
    const doc = await upload();
    expect(doc.pages).toBe(4);
    const list = (await (await fetch(`${base}/api/documents`)).json()) as { document_id: string }[];
    expect(list.map((d) => d.document_id)).toEqual([doc.document_id]);
  });
  it("refuses a file that is not a PDF and one that is too large", async () => {
    expect((await upload("hello world")).error).toContain("Not a PDF");
    expect((await upload(`%PDF-${"x".repeat(2000)}`)).error).toContain("larger than");
  });
  it("reports the kind of each page", async () => {
    const doc = await upload();
    const pages = (await (await fetch(`${base}/api/documents/${doc.document_id}/pages`)).json()) as { page: number; kind: string }[];
    expect(pages.map((p) => p.kind)).toEqual(["text", "image", "text", "image"]);
  });
  it("rejects a document id that is not a uuid", async () => {
    expect((await fetch(`${base}/api/documents/..%2F..%2Fetc/pages`)).status).toBe(404);
  });
});

describe("structure", () => {
  it("detects units, saves a corrected revision and validates it", async () => {
    const doc = await upload();
    const detected = (await (await fetch(`${base}/api/documents/${doc.document_id}/structure`, { method: "POST" })).json()) as { units: { unit_id: string; page_end: number }[] };
    expect(detected.units.map((u) => u.unit_id)).toEqual(["UNIT-01", "UNIT-02"]);
    const put = (units: unknown) => fetch(`${base}/api/documents/${doc.document_id}/structure`, { method: "PUT", body: JSON.stringify({ units }) });
    const ok = await put([{ unit_id: "UNIT-01", title: "All", page_start: 1, page_end: 4 }]);
    expect(((await ok.json()) as { revision: number }).revision).toBe(2);
    expect((await put([{ unit_id: "UNIT-01", title: "Bad", page_start: 1, page_end: 9 }])).status).toBe(400);
  });
});

describe("jobs", () => {
  const start = async (body: unknown) => {
    const doc = await upload();
    const res = await fetch(`${base}/api/documents/${doc.document_id}/jobs`, { method: "POST", body: JSON.stringify(body) });
    return { doc, res };
  };

  it("runs a job to the end, reports progress and keeps the dataset", async () => {
    const { res } = await start({ pages: [1, 2, 3] });
    expect(res.status).toBe(202);
    const job = (await res.json()) as { job_id: string; total: number };
    await Promise.all(pending);
    const done = (await (await fetch(`${base}/api/jobs/${job.job_id}`)).json()) as { status: string; done: number; total: number; dataset_issues: unknown[] };
    expect(done).toMatchObject({ status: "succeeded", done: 3, total: 3, dataset_issues: [] });
    const dataset = (await (await fetch(`${base}/api/jobs/${job.job_id}/dataset`)).json()) as { exercises: unknown[] };
    expect(dataset.exercises).toHaveLength(3);
  });

  it("streams events as server-sent events and replays them after Last-Event-ID", async () => {
    const { res } = await start({ pages: [1, 2] });
    const job = (await res.json()) as { job_id: string };
    await Promise.all(pending);
    const all = await (await fetch(`${base}/api/jobs/${job.job_id}/events`)).text();
    expect(all).toContain("event: status");
    expect(all).toContain('"status":"succeeded"');
    const after = await (await fetch(`${base}/api/jobs/${job.job_id}/events`, { headers: { "last-event-id": "3" } })).text();
    expect(after.split("\n\n").filter(Boolean).length).toBeLessThan(all.split("\n\n").filter(Boolean).length);
    expect(after).not.toContain("id: 1\n");
  });

  it("uses a saved structure's unit and stamps unit ids", async () => {
    const doc = await upload();
    await fetch(`${base}/api/documents/${doc.document_id}/structure`, { method: "POST" });
    const res = await fetch(`${base}/api/documents/${doc.document_id}/jobs`, { method: "POST", body: JSON.stringify({ unit: "UNIT-02" }) });
    const job = (await res.json()) as { job_id: string; pages: number[] };
    expect(job.pages).toEqual([3, 4]);
    await Promise.all(pending);
    const dataset = (await (await fetch(`${base}/api/jobs/${job.job_id}/dataset`)).json()) as { exercises: { unit_id: string }[]; structure_revision_id: string };
    expect(dataset.exercises.map((e) => e.unit_id)).toEqual(["UNIT-02", "UNIT-02"]);
    expect(dataset.structure_revision_id).toContain("-r1");
  });

  it("stops after the current group when cancelled", async () => {
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const inner = complete!;
    complete = async (request) => {
      await gate;
      return inner(request);
    };
    const { res } = await start({ pages: [1, 2, 3] });
    const job = (await res.json()) as { job_id: string };
    expect(((await (await fetch(`${base}/api/jobs/${job.job_id}/cancel`, { method: "POST" })).json()) as { cancelled: boolean }).cancelled).toBe(true);
    release();
    await Promise.all(pending);
    const done = (await (await fetch(`${base}/api/jobs/${job.job_id}`)).json()) as { status: string; done: number };
    expect(done.status).toBe("cancelled");
    expect(done.done).toBeLessThan(3);
  });

  it("validates the request", async () => {
    expect((await start({ pages: [99] })).res.status).toBe(400);
    expect((await start({ pages: [1], mode: "nope" })).res.status).toBe(400);
    expect((await start({ unit: "UNIT-09" })).res.status).toBe(400);
  });

  it("says so when no provider is configured", async () => {
    complete = undefined;
    expect((await start({ pages: [1] })).res.status).toBe(503);
  });

  it("marks a job failed when the model call throws", async () => {
    complete = async () => {
      throw new Error("provider down");
    };
    const { res } = await start({ pages: [1] });
    const job = (await res.json()) as { job_id: string };
    await Promise.all(pending);
    const done = (await (await fetch(`${base}/api/jobs/${job.job_id}`)).json()) as { status: string; failed_groups: unknown[] };
    expect(done.failed_groups.length + (done.status === "failed" ? 1 : 0)).toBeGreaterThan(0);
  });
});

describe("export", () => {
  const finished = async () => {
    const doc = await upload();
    const res = await fetch(`${base}/api/documents/${doc.document_id}/jobs`, { method: "POST", body: JSON.stringify({ pages: [1, 3] }) });
    const job = (await res.json()) as { job_id: string };
    await Promise.all(pending);
    return job.job_id;
  };

  it("exports JSON, CSV package, single CSV, XLSX and app lesson with a draft label", async () => {
    const id = await finished();
    const get = (q: string) => fetch(`${base}/api/jobs/${id}/export?${q}`);
    const json = await get("format=json");
    expect(json.headers.get("x-export-label")).toContain("DRAFT");
    const zip = unzipSync(new Uint8Array(await (await get("format=csv")).arrayBuffer()));
    expect(strFromU8(zip["exercises.csv"]!)).toContain("p1-1");
    expect(await (await get("format=csv-single")).text()).toContain("exercise_id");
    expect((await (await get("format=xlsx")).arrayBuffer()).byteLength).toBeGreaterThan(1000);
    const lesson = (await (await get("format=app-lesson&id=my-lesson&title=T&level=B1&order=1")).json()) as { id: string; exercises: unknown[] };
    expect(lesson).toMatchObject({ id: "my-lesson" });
    expect(lesson.exercises).toHaveLength(2);
    expect((await get("format=app-lesson&id=Bad Id&title=T&level=B1&order=1")).status).toBe(400);
    expect((await get("format=pdf")).status).toBe(400);
  });

  it("refuses to save an invalid dataset", async () => {
    const id = await finished();
    const res = await fetch(`${base}/api/jobs/${id}/dataset`, { method: "PUT", body: JSON.stringify({ nope: true }) });
    expect(res.status).toBe(400);
  });
});

describe("model choice", () => {
  it("lists the enabled models and rejects one that is not enabled", async () => {
    const list = (await (await fetch(`${base}/api/providers`)).json()) as { models: string[]; default: string };
    expect(list).toEqual({ models: ["model-a", "model-b"], default: "model-a" });
    const doc = await upload();
    const res = await fetch(`${base}/api/documents/${doc.document_id}/jobs`, { method: "POST", body: JSON.stringify({ pages: [1], model: "other" }) });
    expect(res.status).toBe(400);
    const ok = await fetch(`${base}/api/documents/${doc.document_id}/jobs`, { method: "POST", body: JSON.stringify({ pages: [1], model: "model-b" }) });
    expect(((await ok.json()) as { model: string }).model).toBe("model-b");
    await Promise.all(pending);
  });
  it("saves a new list and keeps at least one model", async () => {
    const put = (models: unknown) => fetch(`${base}/api/providers`, { method: "PUT", body: JSON.stringify({ models }) });
    expect(((await (await put(["m1", " m2 ", "m1"])).json()) as { models: string[] }).models).toEqual(["m1", "m2"]);
    expect((await put([])).status).toBe(400);
    expect((await put(["bad id!"])).status).toBe(400);
  });
  it("never returns the API key or any secret", async () => {
    process.env["ANTHROPIC_API_KEY"] = "sk-test-secret";
    const text = await (await fetch(`${base}/api/providers`)).text();
    delete process.env["ANTHROPIC_API_KEY"];
    expect(text).not.toContain("sk-test");
  });
});

describe("local mode", () => {
  it("answers /api/me as the local admin without a login", async () => {
    expect(await (await fetch(`${base}/api/me`)).json()).toEqual({ name: "local", role: "admin", mode: "local" });
    expect((await fetch(`${base}/api/login`, { method: "POST", body: "{}" })).status).toBe(404);
  });
});
