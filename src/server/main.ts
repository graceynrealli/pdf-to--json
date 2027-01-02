import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anthropicComplete, DEFAULT_MODEL } from "../llm/extract.js";
import { createApp } from "./app.js";
import { LoginLimiter, SessionStore, UserStore } from "./auth.js";
import { DocumentStore } from "./documents.js";
import { JobStore } from "./jobs.js";
import { popplerPdf } from "./pdf-port.js";
import { ProviderConfig } from "./providers.js";

const LOOPBACK = new Set(["127.0.0.1", "::1", "localhost"]);

export const usersFileOf = (env: NodeJS.ProcessEnv): string => resolve(env["USERS_FILE"] ?? join(env["WORK_DIR"] ?? "work/server", "users.json"));

/**
 * Local mode (default): no login, single user, only allowed on a loopback address.
 * Server mode (AUTH_MODE=server): sign-in with roles; needs at least one user (`add-user`). Set COOKIE_SECURE=1 behind HTTPS.
 */
export const startServer = (env: NodeJS.ProcessEnv = process.env): void => {
  const workDir = resolve(env["WORK_DIR"] ?? "work/server");
  const host = env["HOST"] ?? "127.0.0.1";
  const port = Number(env["PORT"] ?? 3000);
  const apiKey = env["ANTHROPIC_API_KEY"];
  const serverMode = env["AUTH_MODE"] === "server";

  if (!serverMode && !LOOPBACK.has(host)) {
    console.error(`Refusing to listen on ${host} without sign-in. Use AUTH_MODE=server (and add-user), or HOST=127.0.0.1.`);
    process.exit(1);
  }
  const users = new UserStore(usersFileOf(env));
  if (serverMode && users.list().length === 0) {
    console.error("AUTH_MODE=server needs at least one user. Run: pdf-to-json add-user --name <name> --role admin");
    process.exit(1);
  }

  const app = createApp({
    pdf: popplerPdf,
    documents: new DocumentStore(join(workDir, "documents"), popplerPdf),
    jobs: new JobStore(join(workDir, "jobs")),
    providers: new ProviderConfig(join(workDir, "providers.json"), [env["PDF_TO_JSON_MODEL"] ?? DEFAULT_MODEL]),
    completeFor: (model) => (apiKey ? anthropicComplete(apiKey, model) : undefined),
    maxUploadBytes: Number(env["MAX_UPLOAD_MB"] ?? 300) * 1024 * 1024,
    staticDir: fileURLToPath(new URL("../../public", import.meta.url)),
    ...(serverMode ? { auth: { users, sessions: new SessionStore(), limiter: new LoginLimiter(), secureCookie: env["COOKIE_SECURE"] === "1" } } : {}),
  });
  app.listen(port, host, () => console.log(`Listening on http://${host}:${port} in ${serverMode ? "server (sign-in)" : "local"} mode, files in ${workDir}${apiKey ? "" : "; no ANTHROPIC_API_KEY, extraction is disabled"}`));
};
