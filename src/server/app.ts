import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { toAppLesson } from "../adapter/to-app-lesson.js";
import type { Dataset, ProcessingMode } from "../contract/types.js";
import { validateDataset } from "../contract/validate.js";
import { buildCsvPackage, buildSingleCsv } from "../export/csv.js";
import { buildXlsx } from "../export/xlsx.js";
import type { Complete } from "../llm/extract.js";
import { detectUnits, newStructure, pagesOfUnit, reviseStructure, validateStructure, type Structure, type Unit } from "../structure/structure.js";
import { canDo, LoginLimiter, parseCookie, SessionStore, UserStore } from "./auth.js";
import { DocumentStore } from "./documents.js";
import { datasetPath, isTerminal, JobStore, readDataset, runJob } from "./jobs.js";
import type { PdfPort } from "./pdf-port.js";
import type { ProviderConfig } from "./providers.js";
import { writeFileSync } from "node:fs";

export type AppDeps = {
  pdf: PdfPort;
  documents: DocumentStore;
  jobs: JobStore;
  providers: ProviderConfig;
  /** Returns the model call for the chosen model, or undefined when no provider key is configured. */
  completeFor: (model: string) => Complete | undefined;
  maxUploadBytes: number;
  staticDir?: string;
  /** Server mode: sign-in, sessions and roles. Left out for local single-user mode, where the server must stay on a loopback address. */
  auth?: { users: UserStore; sessions: SessionStore; limiter: LoginLimiter; secureCookie: boolean };
  /** Jobs are awaited in tests; in production they run in the background. */
  background?: (work: Promise<void>) => void;
};

class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

const send = (res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}): void => {
  const isBuffer = body instanceof Uint8Array || typeof body === "string";
  res.writeHead(status, { "content-type": isBuffer ? "application/octet-stream" : "application/json; charset=utf-8", "cache-control": "no-store", ...headers });
  res.end(isBuffer ? body : JSON.stringify(body));
};

const readJsonBody = async (req: IncomingMessage, limit = 5 * 1024 * 1024): Promise<unknown> => {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > limit) throw new HttpError(413, "Request body is too large");
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString("utf8");
  if (text.trim() === "") return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, "Body is not valid JSON");
  }
};

const MIME: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml" };

const serveStatic = (dir: string, path: string, res: ServerResponse): boolean => {
  const clean = normalize(path === "/" ? "/index.html" : path).replace(/^([/\\])+/, "");
  if (clean.startsWith("..")) return false;
  const file = join(dir, clean);
  if (!file.startsWith(dir) || !existsSync(file)) return false;
  res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
  res.end(readFileSync(file));
  return true;
};

const asPositiveInt = (value: unknown, name: string): number => {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1) throw new HttpError(400, `${name} must be a positive whole number`);
  return value;
};

const parsePages = (value: unknown, total: number): number[] => {
  if (!Array.isArray(value) || value.length === 0) throw new HttpError(400, "pages must be a non-empty list of page numbers");
  const pages = value.map((p) => asPositiveInt(p, "page"));
  if (pages.some((p) => p > total)) throw new HttpError(400, `pages must be between 1 and ${total}`);
  return [...new Set(pages)].sort((a, b) => a - b);
};

export const createApp = (deps: AppDeps): Server => {
  const { documents, jobs } = deps;
  const background = deps.background ?? ((work) => void work);

  const docOr404 = (id: string) => {
    const meta = documents.get(id);
    if (!meta) throw new HttpError(404, "No such document");
    return meta;
  };
  const jobOr404 = (id: string) => {
    const job = jobs.get(id);
    if (!job) throw new HttpError(404, "No such job");
    return job;
  };

  const handle = async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const path = url.pathname;
    const method = req.method ?? "GET";
    const m = (pattern: RegExp): RegExpExecArray | null => pattern.exec(path);

    if (!path.startsWith("/api/")) {
      if (method === "GET" && deps.staticDir && serveStatic(deps.staticDir, path, res)) return;
      throw new HttpError(404, "Not found");
    }
    if (path === "/api/health") return send(res, 200, { ok: true });
    if (deps.auth) {
      const { users, sessions, limiter, secureCookie } = deps.auth;
      const cookieFlags = `HttpOnly; SameSite=Strict; Path=/${secureCookie ? "; Secure" : ""}`;
      if (path === "/api/login" && method === "POST") {
        const body = (await readJsonBody(req)) as { name?: unknown; password?: unknown };
        const name = typeof body.name === "string" ? body.name : "";
        const key = `${name}|${req.socket.remoteAddress ?? ""}`;
        if (limiter.blocked(key)) throw new HttpError(429, "Quá nhiều lần đăng nhập sai. Thử lại sau 15 phút.");
        const user = typeof body.password === "string" ? await users.verify(name, body.password) : undefined;
        if (!user) {
          limiter.fail(key);
          throw new HttpError(401, "Sai tên hoặc mật khẩu");
        }
        limiter.clear(key);
        const session = sessions.create(user.name, user.role);
        return send(res, 200, user, { "set-cookie": `sid=${session.id}; ${cookieFlags}; Max-Age=${12 * 3600}` });
      }
      const session = sessions.get(parseCookie(req.headers.cookie, "sid"));
      if (path === "/api/me") return session ? send(res, 200, { name: session.name, role: session.role, mode: "server" }) : send(res, 401, { error: "Chưa đăng nhập" });
      if (!session) throw new HttpError(401, "Chưa đăng nhập");
      if (path === "/api/logout" && method === "POST") {
        sessions.destroy(session.id);
        return send(res, 200, { ok: true }, { "set-cookie": `sid=; ${cookieFlags}; Max-Age=0` });
      }
      if (!canDo(session.role, method, path)) throw new HttpError(403, "Tài khoản này không có quyền làm việc này");
      // A cross-site form cannot set this header, which backs up SameSite=Strict.
      if (method !== "GET" && method !== "HEAD" && req.headers["x-requested-with"] !== "pdf-to-json") throw new HttpError(403, "Thiếu tiêu đề X-Requested-With");
    } else if (path === "/api/me") return send(res, 200, { name: "local", role: "admin", mode: "local" });

    if (path === "/api/providers" && method === "GET") return send(res, 200, { models: deps.providers.models(), default: deps.providers.default() });
    if (path === "/api/providers" && method === "PUT") {
      const body = (await readJsonBody(req)) as { models?: unknown };
      if (!Array.isArray(body.models)) throw new HttpError(400, "models must be a list");
      try {
        return send(res, 200, { models: deps.providers.setModels(body.models.map(String)) });
      } catch (error) {
        throw new HttpError(400, error instanceof Error ? error.message : "bad models");
      }
    }

    if (path === "/api/documents" && method === "GET") return send(res, 200, documents.list());
    if (path === "/api/documents" && method === "POST") {
      const name = url.searchParams.get("name") ?? "document.pdf";
      try {
        return send(res, 201, await documents.upload(name, req, deps.maxUploadBytes));
      } catch (error) {
        throw new HttpError(400, error instanceof Error ? error.message : "Upload failed");
      }
    }

    let hit = m(/^\/api\/documents\/([^/]+)\/pages$/);
    if (hit && method === "GET") {
      const meta = docOr404(hit[1] ?? "");
      const first = Number(url.searchParams.get("from") ?? 1);
      const last = Math.min(meta.pages, Number(url.searchParams.get("to") ?? meta.pages));
      if (!Number.isInteger(first) || !Number.isInteger(last) || first < 1 || last < first) throw new HttpError(400, "Bad page range");
      return send(res, 200, documents.inspect(meta.document_id, first, last));
    }

    hit = m(/^\/api\/documents\/([^/]+)\/structure$/);
    if (hit) {
      const meta = docOr404(hit[1] ?? "");
      if (method === "GET") return send(res, 200, documents.latestStructure(meta.document_id) ?? null);
      if (method === "POST") {
        const pages = Array.from({ length: meta.pages }, (_v, i) => ({ page: i + 1, text: deps.pdf.pageText(documents.file(meta.document_id), i + 1) }));
        const structure = newStructure(meta.document_id, detectUnits(pages));
        documents.saveStructure(meta.document_id, structure);
        return send(res, 201, structure);
      }
      if (method === "PUT") {
        const body = (await readJsonBody(req)) as { units?: Unit[] };
        const previous = documents.latestStructure(meta.document_id) ?? newStructure(meta.document_id, []);
        const next = reviseStructure(previous, Array.isArray(body.units) ? body.units : []);
        const issues = validateStructure(next, meta.pages);
        if (issues.length > 0) throw new HttpError(400, issues.map((i) => i.message).join("; "));
        documents.saveStructure(meta.document_id, next);
        return send(res, 200, next);
      }
    }

    hit = m(/^\/api\/documents\/([^/]+)\/jobs$/);
    if (hit && method === "POST") {
      const meta = docOr404(hit[1] ?? "");
      const body = (await readJsonBody(req)) as { mode?: string; pages?: unknown; unit?: string; group?: unknown };
      const mode = (body.mode ?? "extract_restructure") as ProcessingMode;
      if (mode !== "extract_restructure" && mode !== "generate_new") throw new HttpError(400, "mode must be extract_restructure or generate_new");
      const structure: Structure | undefined = documents.latestStructure(meta.document_id);
      let pages: number[];
      if (typeof body.unit === "string") {
        if (!structure) throw new HttpError(400, "Save a structure before choosing a unit");
        try {
          pages = pagesOfUnit(structure, body.unit);
        } catch (error) {
          throw new HttpError(400, error instanceof Error ? error.message : "bad unit");
        }
      } else pages = parsePages(body.pages, meta.pages);
      const group = body.group === undefined ? 1 : asPositiveInt(body.group, "group");
      const model = (body as { model?: unknown }).model ?? deps.providers.default();
      if (typeof model !== "string" || !deps.providers.isEnabled(model)) throw new HttpError(400, "Mô hình này chưa được bật trên máy chủ");
      const complete = deps.completeFor(model);
      if (!complete) throw new HttpError(503, "No model provider is configured on this server (set ANTHROPIC_API_KEY)");
      const job = jobs.create({ document_id: meta.document_id, mode, pages, group, model, ...(structure ? { structure_revision_id: structure.structure_revision_id } : {}) });
      background(runJob(jobs, job, { pdf: deps.pdf, file: documents.file(meta.document_id), complete, sourceDocumentId: meta.document_id, ...(structure ? { structure } : {}) }));
      return send(res, 202, job);
    }

    if (path === "/api/jobs" && method === "GET") return send(res, 200, jobs.list());

    hit = m(/^\/api\/jobs\/([^/]+)$/);
    if (hit && method === "GET") return send(res, 200, jobOr404(hit[1] ?? ""));

    hit = m(/^\/api\/jobs\/([^/]+)\/cancel$/);
    if (hit && method === "POST") {
      const job = jobOr404(hit[1] ?? "");
      return send(res, 200, { cancelled: jobs.cancel(job.job_id) });
    }

    hit = m(/^\/api\/jobs\/([^/]+)\/events$/);
    if (hit && method === "GET") {
      const job = jobOr404(hit[1] ?? "");
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store", connection: "keep-alive", "x-accel-buffering": "no" });
      const last = Number(req.headers["last-event-id"] ?? url.searchParams.get("last") ?? 0) || 0;
      const write = (e: { id: number; type: string; data: unknown }) => res.write(`id: ${e.id}\nevent: ${e.type}\ndata: ${JSON.stringify(e.data)}\n\n`);
      for (const e of jobs.eventsAfter(job.job_id, last)) write(e);
      if (isTerminal(job.status)) return void res.end();
      const unsubscribe = jobs.subscribe(job.job_id, (e) => {
        write(e);
        if (e.type === "status" && isTerminal(e.data["status"] as never)) {
          unsubscribe();
          clearInterval(beat);
          res.end();
        }
      });
      const beat = setInterval(() => res.write(": keep-alive\n\n"), 15000);
      req.on("close", () => {
        unsubscribe();
        clearInterval(beat);
      });
      return;
    }

    hit = m(/^\/api\/jobs\/([^/]+)\/dataset$/);
    if (hit) {
      const job = jobOr404(hit[1] ?? "");
      if (method === "GET") return send(res, 200, readDataset(jobs, job.job_id) ?? null);
      if (method === "PUT") {
        const body = await readJsonBody(req, 50 * 1024 * 1024);
        const issues = validateDataset(body);
        if (issues.length > 0) throw new HttpError(400, issues.slice(0, 5).map((i) => `${i.path}: ${i.message}`).join("; "));
        writeFileSync(datasetPath(jobs, job.job_id), `${JSON.stringify(body, null, 2)}\n`);
        return send(res, 200, { saved: true });
      }
    }

    hit = m(/^\/api\/jobs\/([^/]+)\/export$/);
    if (hit && method === "GET") {
      const job = jobOr404(hit[1] ?? "");
      const dataset: Dataset | undefined = readDataset(jobs, job.job_id);
      if (!dataset) throw new HttpError(409, "This job has no dataset yet");
      const issues = validateDataset(dataset);
      if (issues.length > 0) throw new HttpError(409, `Dataset is invalid: ${issues[0]?.path ?? ""} ${issues[0]?.message ?? ""}`);
      const format = url.searchParams.get("format") ?? "json";
      const draft = { "x-export-label": "DRAFT export for internal review" };
      if (format === "json") return send(res, 200, dataset, { ...draft, "content-disposition": 'attachment; filename="dataset.json"' });
      if (format === "csv") return send(res, 200, buildCsvPackage(dataset), { ...draft, "content-type": "application/zip", "content-disposition": 'attachment; filename="dataset-csv.zip"' });
      if (format === "csv-single") return send(res, 200, buildSingleCsv(dataset), { ...draft, "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="dataset.csv"' });
      if (format === "xlsx") return send(res, 200, await buildXlsx(dataset), { ...draft, "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "content-disposition": 'attachment; filename="dataset.xlsx"' });
      if (format === "app-lesson") {
        const id = url.searchParams.get("id");
        const title = url.searchParams.get("title");
        const level = url.searchParams.get("level");
        const order = Number(url.searchParams.get("order"));
        if (!id || !title || !level || !Number.isInteger(order) || order < 1) throw new HttpError(400, "app-lesson needs id, title, level and order");
        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw new HttpError(400, "id must be lowercase kebab-case");
        if (!["A1", "A2", "B1", "B2", "C1", "C2"].includes(level)) throw new HttpError(400, "level must be A1 to C2");
        const { lesson, warnings } = toAppLesson(dataset, { id, title, level: level as "A1", order });
        return send(res, 200, lesson, { "x-export-warnings": encodeURIComponent(warnings.join(" | ")), "content-disposition": `attachment; filename="${id}.json"` });
      }
      throw new HttpError(400, "format must be json, csv, csv-single, xlsx or app-lesson");
    }

    throw new HttpError(404, "Not found");
  };

  return createServer((req, res) => {
    handle(req, res).catch((error: unknown) => {
      if (res.headersSent) return void res.end();
      if (error instanceof HttpError) return send(res, error.status, { error: error.message });
      console.error(error);
      send(res, 500, { error: "Internal error" });
    });
  });
};
