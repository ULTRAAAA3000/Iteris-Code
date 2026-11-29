import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";

import { createSession, currentUser } from "../lib/session.ts";
import { ensureSchema } from "../lib/schema.ts";
import { applyAction } from "../lib/admin-ops.ts";
import { securityData } from "../lib/admin-security.ts";
import { signupsClosed } from "../lib/settings.ts";
import { signInWithProfile } from "../lib/oauth.ts";
import { onRequestPost as register } from "../functions/api/auth/register.ts";
import { onRequestGet as dataApi } from "../functions/api/admin/data.ts";

const sqlite = new DatabaseSync(":memory:");
const stmt = (q) => ({
  q, p: [],
  bind(...a) { this.p = a; return this; },
  async first() { return sqlite.prepare(q).get(...this.p) ?? null; },
  async all() { return { results: sqlite.prepare(q).all(...this.p) }; },
  async run() { const r = sqlite.prepare(q).run(...this.p); return { success: true, meta: { changes: Number(r.changes) } }; },
});
const DB = { prepare: stmt, async batch(list) { const out = []; for (const s of list) out.push(/^\s*select/i.test(s.q) ? await s.all() : await s.run()); return out; } };
const env = { DB, SESSION_SECRET: "s".repeat(40), ADMIN_EMAILS: "owner@x.example, ghost@x.example", RESEND_API_KEY: "SECRET-KEY", ADMIN_PASSWORD: "H" };
await ensureSchema(env);

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log("ok  -", name); };
const add = (id, email, o = {}) => sqlite.prepare("INSERT INTO users (id, email, name, password_hash, email_verified, created_at) VALUES (?1,?2,'N',?3,?4,datetime('now', ?5))").run(id, email, o.pw ?? null, o.verified ?? 1, `-${o.age ?? 0} day`);
add("adm", "owner@x.example", { pw: "H" });
add("u1", "anna@x.example");
add("old1", "stale1@x.example", { pw: "H", verified: 0, age: 40 });
add("old2", "stale2@x.example", { pw: "H", verified: 0, age: 40 });
add("oldp", "progress@x.example", { pw: "H", verified: 0, age: 40 });
add("new1", "fresh@x.example", { pw: "H", verified: 0, age: 2 });
add("oldv", "verified@x.example", { pw: "H", verified: 1, age: 40 });
sqlite.prepare("INSERT INTO user_progress (user_id, lesson_id) VALUES ('oldp','c/1')").run();
sqlite.prepare("INSERT INTO users (id, email, password_hash, email_verified, created_at) VALUES ('oldowner','ghost@x.example','H',0,datetime('now','-40 day'))").run();
const act = (b) => applyAction(env, "adm", b);
const regBody = (email) => JSON.stringify({ email, password: "Str0ng-Passw0rd!", name: "New", age: 20 });
const doRegister = (email) => register({ request: new Request("https://iteris-code.pages.dev/api/auth/register", { method: "POST", headers: { Origin: "https://iteris-code.pages.dev", "Content-Type": "application/json" }, body: regBody(email) }), env });
const count = (email) => sqlite.prepare("SELECT COUNT(*) AS n FROM users WHERE lower(email) = ?1").get(email).n;

await test("закриття реєстрації: нові акаунти не створюються ні паролем, ні через Google/GitHub; наявні входять", async () => {
  assert.equal(await signupsClosed(DB), false);
  assert.equal((await doRegister("open@x.example")).status, 200);
  assert.equal(count("open@x.example"), 1);
  assert.deepEqual(await act({ action: "signups_close" }), { ok: true });
  assert.equal(await signupsClosed(DB), true);
  const r = await doRegister("closed@x.example");
  assert.deepEqual([r.status, (await r.json()).error], [403, "signups_closed"]);
  assert.equal(count("closed@x.example"), 0);
  assert.equal((await doRegister("anna@x.example")).status, 403);
  const oauth = await signInWithProfile(env, { id: "g-new", email: "newgoogle@x.example", name: "G", picture: null }, undefined);
  assert.equal(oauth.status, 403);
  assert.equal(count("newgoogle@x.example"), 0);
  const known = await signInWithProfile(env, { id: "u1", email: "anna@x.example", name: "A", picture: null }, undefined);
  assert.equal(known.status, 200);
  assert.equal((await signInWithProfile(env, { id: "g-x", email: "anna@x.example", name: "A", picture: null }, undefined)).status, 200);
  await act({ action: "signups_open" });
  assert.equal(await signupsClosed(DB), false);
  assert.equal((await signInWithProfile(env, { id: "g-new", email: "newgoogle@x.example", name: "G", picture: null }, undefined)).status, 200);
  assert.equal(count("newgoogle@x.example"), 1);
});
await test("видалення непідтверджених: лише старі, з паролем, без прогресу; власників і свіжі не чіпає; межі днів", async () => {
  for (const days of [6, 366, 7.5, "30", null]) assert.equal((await act({ action: "purge_unverified", days })).ok, false);
  const r = await act({ action: "purge_unverified", days: 30 });
  assert.deepEqual(r, { ok: true, count: 2 });
  const left = sqlite.prepare("SELECT email FROM users").all().map((u) => u.email);
  for (const gone of ["stale1@x.example", "stale2@x.example"]) assert.ok(!left.includes(gone));
  for (const kept of ["progress@x.example", "fresh@x.example", "verified@x.example", "ghost@x.example", "owner@x.example", "anna@x.example"]) assert.ok(left.includes(kept), kept);
});
await test("вийти всім: усі старі сесії перестають діяти, нові працюють", async () => {
  const req = async (id) => new Request("https://x.example", { headers: { Cookie: "session=" + (await createSession(env, id)) } });
  const [a, b] = [await req("adm"), await req("u1")];
  assert.equal((await currentUser(a, env))?.id, "adm");
  assert.deepEqual(await act({ action: "logout_all" }), { ok: true });
  assert.equal(await currentUser(a, env), null);
  assert.equal(await currentUser(b, env), null);
  assert.equal((await currentUser(await req("u1"), env))?.id, "u1");
});
await test("дані безпеки: власники, лічильники, обмеження за типом, чутливі дії; без секретів і ключів лічильників", async () => {
  sqlite.exec("DELETE FROM auth_throttle");
  sqlite.prepare("INSERT INTO auth_throttle (key, count, reset_at) VALUES ('reg-ip:1.2.3.4', 4, ?1), ('reg-ip:5.6.7.8', 9, ?1), ('mail:a@x.example', 2, ?1), ('mail:old@x.example', 5, 1)").run(Math.floor(Date.now() / 1000) + 600);
  const d = await securityData(env);
  assert.equal(d.signupsClosed, false);
  assert.deepEqual(d.owners.map((o) => [o.email, o.exists, o.verified, o.hasPassword]), [["owner@x.example", true, true, true], ["ghost@x.example", true, false, true]]);
  assert.deepEqual(d.throttle.map((t) => [t.prefix, t.active, t.maxCount]), [["reg-ip", 2, 9], ["mail", 1, 2]]);
  assert.ok(d.signups.day >= 1 && d.signups.hour >= 1);
  assert.equal(d.staleUnverified, 1);
  assert.deepEqual(d.sensitive.map((l) => l.action), ["logout_all", "purge_unverified", "signups_open", "signups_close"]);
  const dump = JSON.stringify(d);
  assert.ok(!dump.includes("SECRET-KEY") && !dump.includes("1.2.3.4") && !dump.includes("old@x.example"));
});
await test("API: безпека й трафік лише адміну, трафік без налаштувань не ходить у мережу", async () => {
  const real = globalThis.fetch; globalThis.fetch = () => { throw new Error("no network"); };
  const call = (kind, cookie) => dataApi({ request: new Request("https://iteris-code.pages.dev/api/admin/data?kind=" + kind, { headers: cookie ? { Cookie: cookie } : {} }), env });
  const adm = "session=" + (await createSession(env, "adm")), rnd = "session=" + (await createSession(env, "u1"));
  for (const k of ["security", "traffic"]) for (const c of [null, rnd]) assert.equal((await call(k, c)).status, 404);
  assert.deepEqual(await (await call("traffic", adm)).json(), { configured: false });
  assert.equal((await call("security", adm)).status, 200);
  globalThis.fetch = real;
});

console.log(`\nУсі перевірки безпеки адмінки пройдено: ${passed}`);
