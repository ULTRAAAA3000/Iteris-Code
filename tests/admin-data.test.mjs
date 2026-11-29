import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";

import { createSession } from "../lib/session.ts";
import { ensureSchema } from "../lib/schema.ts";
import { activityData, billingData, lessonsData } from "../lib/admin-data.ts";
import { listUsers, usersCsv } from "../lib/admin-users.ts";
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
const env = { DB, SESSION_SECRET: "s".repeat(40), ADMIN_EMAILS: "owner@x.example" };
await ensureSchema(env);

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log("ok  -", name); };
const add = (id, email, o = {}) => sqlite.prepare("INSERT INTO users (id, email, name, password_hash, email_verified, is_pro, pro_until, subscription_id, blocked, last_active_at, created_at) VALUES (?1,?2,'N',?3,?4,?5,?6,?7,?8,?9,datetime('now', ?10))")
  .run(id, email, o.pw ?? null, o.verified ?? 1, o.pro ?? 0, o.until ?? null, o.sub ?? null, o.blocked ?? 0, o.active ?? null, `-${o.age ?? 1} day`);
add("adm", "owner@x.example", { active: "2099-01-01 00:00:00", age: 0 });
add("p1", "pro1@x.example", { pro: 1, until: "2099-01-01 00:00:00", sub: "sub_1", active: "2099-01-01 00:00:00" });
add("p2", "pro2@x.example", { pro: 1, until: "2000-01-01T00:00:00Z", active: "2099-01-01 00:00:00" });
add("p3", "forever@x.example", { pro: 1, active: "2099-01-01 00:00:00" });
add("b1", "ban@x.example", { blocked: 1, active: "2099-01-01 00:00:00" });
add("n1", "nover@x.example", { pw: "H", verified: 0, active: "2099-01-01 00:00:00" });
add("i1", "idle@x.example", { active: "2000-01-01 00:00:00" });
add("i2", "never@x.example");

await test("фільтр за статусом: Pro, заблоковані, непідтверджені, неактивні; невідомий статус ігнорується", async () => {
  const mails = async (status) => (await listUsers(DB, { status })).users.map((u) => u.email).sort();
  assert.deepEqual(await mails("pro"), ["forever@x.example", "pro1@x.example", "pro2@x.example"]);
  assert.deepEqual(await mails("blocked"), ["ban@x.example"]);
  assert.deepEqual(await mails("unverified"), ["nover@x.example"]);
  assert.deepEqual(await mails("inactive"), ["idle@x.example", "never@x.example"]);
  assert.equal((await listUsers(DB, { status: "x' OR '1'='1" })).total, 8);
  assert.equal((await listUsers(DB, { status: "pro", q: "pro1" })).total, 1);
  assert.equal((await listUsers(DB, { status: "pro", limit: 1 })).users.length, 1);
  assert.equal((await usersCsv(DB, { status: "blocked" })).trim().split("\r\n").length, 2);
});
await test("оплата: активні й прострочені Pro, безстрокові, події й підсумок за назвою", async () => {
  sqlite.prepare("INSERT INTO payment_events (id, provider, event_name, user_id) VALUES ('e1','ls','order_created','p1'),('e2','ls','order_created','p2'),('e3','ls','subscription_expired','p2')").run();
  const b = await billingData(DB);
  assert.equal(b.active, 2);
  assert.deepEqual(b.pro.map((p) => [p.email, p.active, p.subscription]), [["pro2@x.example", false, false], ["pro1@x.example", true, true], ["forever@x.example", true, false]]);
  assert.deepEqual(b.byEvent.map((e) => [e.name, e.count]), [["order_created", 2], ["subscription_expired", 1]]);
  assert.equal(b.events.length, 3);
  assert.ok(b.events.every((e) => e.email));
});
await test("уроки: перший і останній урок, найбільші втрати між уроками, нечислові id пропускаються", async () => {
  const p = sqlite.prepare("INSERT INTO user_progress (user_id, lesson_id) VALUES (?1, ?2)");
  for (const u of ["p1", "p2", "p3", "b1"]) p.run(u, "go/1");
  for (const u of ["p1", "p2"]) p.run(u, "go/2");
  p.run("p1", "go/3"); p.run("p1", "go/4");
  p.run("p1", "c/1"); p.run("p1", "go/abc"); p.run("p1", "go/0");
  const l = await lessonsData(DB);
  const go = l.courses.find((c) => c.course === "go");
  assert.deepEqual([go.first, go.last, go.maxLesson], [4, 1, 4]);
  assert.deepEqual(go.drops, [{ lesson: 1, lost: 2 }, { lesson: 2, lost: 1 }]);
  assert.equal(l.courses[0].course, "go");
  assert.deepEqual(l.courses.find((c) => c.course === "c").drops, []);
});
await test("активність: нові акаунти й останні дії, найновіші першими", async () => {
  sqlite.prepare("INSERT INTO task_submissions (id, user_id, task_id, code, is_passed, created_at) VALUES ('t1','p1','py-hello','SECRET-CODE',1,'2099-01-01 00:00:00'),('t2','p2','py-x','x',0,'2098-01-01 00:00:00')").run();
  const a = await activityData(DB);
  assert.equal(a.signups.length, 8);
  assert.equal(a.signups[0].email, "owner@x.example");
  assert.deepEqual([a.recent[0].kind, a.recent[0].ref, a.recent[0].ok], ["task", "py-hello", true]);
  assert.equal(a.recent[1].ok, false);
  assert.ok(!JSON.stringify(a).includes("SECRET-CODE"));
});
await test("API: лише адміну, 400 на невідомий вид, відповіді без кешу", async () => {
  const call = async (kind, cookie) => dataApi({ request: new Request("https://iteris-code.pages.dev/api/admin/data?kind=" + kind, { headers: cookie ? { Cookie: cookie } : {} }), env });
  const adm = "session=" + (await createSession(env, "adm")), rnd = "session=" + (await createSession(env, "p1"));
  for (const cookie of [null, rnd]) for (const k of ["activity", "billing", "lessons"]) { const r = await call(k, cookie); assert.equal(r.status, 404); assert.ok(!(await r.text()).includes("@")); }
  for (const k of ["activity", "billing", "lessons"]) { const r = await call(k, adm); assert.equal(r.status, 200); assert.equal(r.headers.get("Cache-Control"), "no-store"); }
  assert.equal((await call("x", adm)).status, 400);
});

console.log(`\nУсі перевірки даних адмінки пройдено: ${passed}`);
