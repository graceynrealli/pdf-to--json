import { mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { canDo, hashPassword, LoginLimiter, parseCookie, SessionStore, UserStore, verifyPassword } from "../src/server/auth.js";
import { createApp } from "../src/server/app.js";
import { DocumentStore } from "../src/server/documents.js";
import { JobStore } from "../src/server/jobs.js";
import type { PdfPort } from "../src/server/pdf-port.js";
import { ProviderConfig } from "../src/server/providers.js";

describe("passwords", () => {
  it("verifies the right password only and salts each hash", async () => {
    const a = await hashPassword("correct horse battery");
    const b = await hashPassword("correct horse battery");
    expect(a).not.toBe(b);
    expect(await verifyPassword("correct horse battery", a)).toBe(true);
    expect(await verifyPassword("wrong password here", a)).toBe(false);
    expect(await verifyPassword("x", "garbage")).toBe(false);
  });
});

describe("sessions and limiter", () => {
  it("expires sessions", () => {
    let now = 0;
    const store = new SessionStore(() => now);
    const s = store.create("ann", "editor");
    expect(store.get(s.id)?.name).toBe("ann");
    now += 13 * 3600 * 1000;
    expect(store.get(s.id)).toBeUndefined();
    expect(store.get(undefined)).toBeUndefined();
  });
  it("blocks after too many failures and forgets them after the window", () => {
    let now = 0;
    const limiter = new LoginLimiter(3, 1000, () => now);
    for (let i = 0; i < 3; i += 1) limiter.fail("k");
    expect(limiter.blocked("k")).toBe(true);
    now += 1001;
    expect(limiter.blocked("k")).toBe(false);
  });
});

describe("roles and cookies", () => {
  it("lets viewers read, editors write and only admins change models", () => {
    expect(canDo("viewer", "GET", "/api/jobs")).toBe(true);
    expect(canDo("viewer", "POST", "/api/documents")).toBe(false);
    expect(canDo("editor", "POST", "/api/documents")).toBe(true);
    expect(canDo("editor", "PUT", "/api/providers")).toBe(false);
    expect(canDo("admin", "PUT", "/api/providers")).toBe(true);
  });
  it("reads one cookie by name", () => {
    expect(parseCookie("a=1; sid=abc=; b=2", "sid")).toBe("abc=");
    expect(parseCookie(undefined, "sid")).toBeUndefined();
  });
});

const pdf: PdfPort = { pageCount: () => 1, pageText: () => "", renderJpeg: () => "QQ==" };
let dir: string;
let server: Server;
let base: string;

beforeEach(async () => {
  dir = mkdtempSync(join(tmpdir(), "p2j-auth-"));
  const users = new UserStore(join(dir, "users.json"));
  await users.add("ann", "editor", "ann-password-1");
  await users.add("vic", "viewer", "vic-password-1");
  await users.add("root", "admin", "root-password-1");
  server = createApp({
    pdf,
    documents: new DocumentStore(join(dir, "d"), pdf),
    jobs: new JobStore(join(dir, "j")),
    providers: new ProviderConfig(join(dir, "p.json"), ["m"]),
    completeFor: () => undefined,
    maxUploadBytes: 1000,
    auth: { users, sessions: new SessionStore(), limiter: new LoginLimiter(3), secureCookie: true },
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterEach(async () => {
  await new Promise((resolve) => server.close(resolve));
  rmSync(dir, { recursive: true, force: true });
});

const login = async (name: string, password: string) => {
  const res = await fetch(`${base}/api/login`, { method: "POST", body: JSON.stringify({ name, password }) });
  const cookie = res.headers.get("set-cookie")?.split(";")[0];
  return { res, cookie: cookie ?? "" };
};

const CSRF = { "x-requested-with": "pdf-to-json" };

describe("server mode", () => {
  it("stores only hashes, in a file others cannot read", () => {
    expect(statSync(join(dir, "users.json")).mode & 0o077).toBe(0);
  });

  it("keeps everything except health behind sign-in", async () => {
    expect((await fetch(`${base}/api/health`)).status).toBe(200);
    expect((await fetch(`${base}/api/documents`)).status).toBe(401);
    expect((await fetch(`${base}/api/me`)).status).toBe(401);
  });

  it("signs in with a cookie that is HttpOnly, SameSite=Strict and Secure", async () => {
    const { res, cookie } = await login("ann", "ann-password-1");
    expect(res.status).toBe(200);
    const header = res.headers.get("set-cookie") ?? "";
    expect(header).toMatch(/HttpOnly/);
    expect(header).toMatch(/SameSite=Strict/);
    expect(header).toMatch(/Secure/);
    const me = (await (await fetch(`${base}/api/me`, { headers: { cookie } })).json()) as { name: string; role: string };
    expect(me).toMatchObject({ name: "ann", role: "editor" });
  });

  it("refuses a wrong password with the same message for unknown users, then rate limits", async () => {
    const wrong = await login("ann", "not-the-password");
    const unknown = await login("nobody", "not-the-password");
    expect(wrong.res.status).toBe(401);
    expect(await wrong.res.text()).toBe(await unknown.res.text());
    await login("ann", "x");
    await login("ann", "x");
    expect((await login("ann", "ann-password-1")).res.status).toBe(429);
  });

  it("enforces roles and the request header on writes", async () => {
    const viewer = (await login("vic", "vic-password-1")).cookie;
    const editor = (await login("ann", "ann-password-1")).cookie;
    const admin = (await login("root", "root-password-1")).cookie;
    const put = (cookie: string, headers: Record<string, string> = CSRF) => fetch(`${base}/api/providers`, { method: "PUT", headers: { cookie, ...headers }, body: JSON.stringify({ models: ["m2"] }) });
    expect((await fetch(`${base}/api/documents`, { headers: { cookie: viewer } })).status).toBe(200);
    expect((await fetch(`${base}/api/documents?name=a.pdf`, { method: "POST", headers: { cookie: viewer, ...CSRF }, body: "%PDF-1" })).status).toBe(403);
    expect((await fetch(`${base}/api/documents?name=a.pdf`, { method: "POST", headers: { cookie: editor, ...CSRF }, body: "%PDF-1" })).status).toBe(201);
    expect((await fetch(`${base}/api/documents?name=a.pdf`, { method: "POST", headers: { cookie: editor }, body: "%PDF-1" })).status).toBe(403);
    expect((await put(editor)).status).toBe(403);
    expect((await put(admin)).status).toBe(200);
    expect((await put(admin, {})).status).toBe(403);
  });

  it("ends the session on logout", async () => {
    const { cookie } = await login("ann", "ann-password-1");
    expect((await fetch(`${base}/api/logout`, { method: "POST", headers: { cookie, ...CSRF } })).status).toBe(200);
    expect((await fetch(`${base}/api/documents`, { headers: { cookie } })).status).toBe(401);
  });
});

describe("UserStore", () => {
  it("rejects a short password, a bad name and a bad role", async () => {
    const store = new UserStore(join(dir, "other.json"));
    await expect(store.add("ok-name", "editor", "short")).rejects.toThrow(/10 characters/);
    await expect(store.add("bad name!", "editor", "long-enough-password")).rejects.toThrow(/User name/);
    await expect(store.add("okname", "boss" as never, "long-enough-password")).rejects.toThrow(/Role/);
  });
  it("replaces a user with the same name", async () => {
    const store = new UserStore(join(dir, "other.json"));
    await store.add("sam", "viewer", "long-enough-password");
    await store.add("sam", "admin", "long-enough-password");
    expect(store.list()).toEqual([{ name: "sam", role: "admin" }]);
    expect(await store.verify("sam", "long-enough-password")).toEqual({ name: "sam", role: "admin" });
  });
});
