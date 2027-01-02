import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anthropicComplete } from "../llm/extract.js";
import { createApp } from "./app.js";
import { DocumentStore } from "./documents.js";
import { JobStore } from "./jobs.js";
import { popplerPdf } from "./pdf-port.js";

export const startServer = (env: NodeJS.ProcessEnv = process.env): void => {
  const workDir = resolve(env["WORK_DIR"] ?? "work/server");
  const host = env["HOST"] ?? "127.0.0.1";
  const port = Number(env["PORT"] ?? 3000);
  const apiKey = env["ANTHROPIC_API_KEY"];
  const model = env["PDF_TO_JSON_MODEL"];
  const app = createApp({
    pdf: popplerPdf,
    documents: new DocumentStore(join(workDir, "documents"), popplerPdf),
    jobs: new JobStore(join(workDir, "jobs")),
    completeFor: () => (apiKey ? anthropicComplete(apiKey, model) : undefined),
    maxUploadBytes: Number(env["MAX_UPLOAD_MB"] ?? 300) * 1024 * 1024,
    staticDir: fileURLToPath(new URL("../../public", import.meta.url)),
  });
  app.listen(port, host, () => console.log(`Listening on http://${host}:${port} (files in ${workDir})${apiKey ? "" : "; no ANTHROPIC_API_KEY, extraction is disabled"}`));
};
