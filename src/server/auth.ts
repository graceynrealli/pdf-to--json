import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;

export type Role = "viewer" | "editor" | "admin";
export const ROLES: Role[] = ["viewer", "editor", "admin"];

export type User = { name: string; role: Role; password_hash: string };

const KEYLEN = 64;

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, KEYLEN);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
};

export const verifyPassword = async (password: string, stored: string): Promise<boolean> => {
  const [scheme, saltHex, hashHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scrypt(password, Buffer.from(saltHex, "hex"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};

/** Users in a JSON file; passwords are stored only as salted scrypt hashes. */
export class UserStore {
  constructor(private readonly file: string) {}

  private read(): User[] {
    return existsSync(this.file) ? (JSON.parse(readFileSync(this.file, "utf8")) as User[]) : [];
  }

  list(): { name: string; role: Role }[] {
    return this.read().map(({ name, role }) => ({ name, role }));
  }

  async add(name: string, role: Role, password: string): Promise<void> {
    if (!/^[A-Za-z0-9._-]{2,40}$/.test(name)) throw new Error("User name must be 2-40 letters, digits, dot, dash or underscore");
    if (!ROLES.includes(role)) throw new Error(`Role must be one of ${ROLES.join(", ")}`);
    if (password.length < 10) throw new Error("Password must have at least 10 characters");
    const users = this.read().filter((u) => u.name !== name);
    users.push({ name, role, password_hash: await hashPassword(password) });
    mkdirSync(dirname(this.file), { recursive: true });
    writeFileSync(this.file, `${JSON.stringify(users, null, 2)}\n`, { mode: 0o600 });
  }

  async verify(name: string, password: string): Promise<{ name: string; role: Role } | undefined> {
    const user = this.read().find((u) => u.name === name);
    // Hash even for an unknown name so the response time does not reveal which names exist.
    const ok = await verifyPassword(password, user?.password_hash ?? "scrypt$00$00");
    return user && ok ? { name: user.name, role: user.role } : undefined;
  }
}

export const SESSION_HOURS = 12;

export type Session = { id: string; name: string; role: Role; expires: number };

export class SessionStore {
  private sessions = new Map<string, Session>();
  constructor(private readonly now: () => number = Date.now) {}

  create(name: string, role: Role): Session {
    const session = { id: randomBytes(32).toString("hex"), name, role, expires: this.now() + SESSION_HOURS * 3600 * 1000 };
    this.sessions.set(session.id, session);
    return session;
  }

  get(id: string | undefined): Session | undefined {
    const session = id === undefined ? undefined : this.sessions.get(id);
    if (!session) return undefined;
    if (session.expires <= this.now()) {
      this.sessions.delete(session.id);
      return undefined;
    }
    return session;
  }

  destroy(id: string): void {
    this.sessions.delete(id);
  }
}

/** Counts failed sign-ins per key (name and address) in a sliding window. */
export class LoginLimiter {
  private failures = new Map<string, number[]>();
  constructor(private readonly max = 5, private readonly windowMs = 15 * 60 * 1000, private readonly now: () => number = Date.now) {}

  private recent(key: string): number[] {
    const cutoff = this.now() - this.windowMs;
    const list = (this.failures.get(key) ?? []).filter((t) => t > cutoff);
    this.failures.set(key, list);
    return list;
  }

  blocked(key: string): boolean {
    return this.recent(key).length >= this.max;
  }

  fail(key: string): void {
    this.recent(key).push(this.now());
  }

  clear(key: string): void {
    this.failures.delete(key);
  }
}

/** viewer: read and export; editor: also upload, edit and run jobs; admin: also change the enabled models. */
export const canDo = (role: Role, method: string, path: string): boolean => {
  if (path === "/api/providers" && method === "PUT") return role === "admin";
  if (method === "GET" || method === "HEAD") return true;
  return role === "editor" || role === "admin";
};

export const parseCookie = (header: string | undefined, name: string): string | undefined => {
  for (const part of (header ?? "").split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return undefined;
};
