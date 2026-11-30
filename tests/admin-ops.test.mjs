import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";

import { createSession, currentUser } from "../lib/session.ts";
import { ensureSchema } from "../lib/schema.ts";
import { applyAction, supportList, reportsList, systemInfo } from "../lib/admin-ops.ts";
import { onRequestPost as actApi } from "../functions/api/admin/act.ts";
import { onRequestGet as supportApi } from "../functions/api/admin/support.ts";
import { onRequestGet as reportsApi } from "../functions/api/admin/reports.ts";
import { onRequestGet as systemApi } from "../functions/api/admin/system.ts";

const sqlite = new DatabaseSync(":memory:");
const stmt = (q) => ({
  q, p: [],
  bind(...a) { this.p = a; return this; },
  async first() { return sqlite.prepare(q).get(...this.p) ?? null; },
  async all() { return { results: sqlite.prepare(q).all(...this.p) }; },
  async run() { const r = sqlite.prepare(q).run(...this.p); return { success: true, meta: { changes: Number(r.changes) } }; },
});
const DB = { prepare: stmt, async batch(list) { const out = []; for (const s of list) out.push(/^\s*select/i.test(s.q) ? await s.all() : await s.run()); return out; } };
const env = { DB, SESSION_SECRET: "s".repeat(40), ADMIN_EMAILS: "owner@x.example", RESEND_API_KEY: "SECRET-KEY", MAIL_FROM: "a@b.c" };
await ensureSchema(env);

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log("ok  -", name); };
const user = (id, email, extra = {}) => sqlite.prepare("INSERT INTO users (id, email, name, nick, profile_public, email_verified) VALUES (?1, ?2, ?3, ?4, ?5, ?6)").run(id, email, extra.name ?? "N", extra.nick ?? null, extra.pub ?? 0, extra.verified ?? 1);
user("adm", "owner@x.example"); user("u1", "anna@x.example", { nick: "anna", pub: 1 }); user("u2", "bob@x.example", { verified: 0 });
sqlite.prepare("INSERT INTO user_progress (user_id, lesson_id) VALUES ('u1','c/1'),('u1','c/2'),('u1','cpp/1')").run();
sqlite.prepare("INSERT INTO xp_events (user_id, amount, reason, ref) VALUES ('u1', 10, 'lesson', 'c/1'), ('u1', 10, 'lesson', 'c/2'), ('u1', 10, 'lesson', 'cpp/1'), ('u1', 20, 'task', 'py-hello')").run();
const act = (b) => applyAction(env, "adm", b);
const row = (id) => sqlite.prepare("SELECT * FROM users WHERE id = ?1").get(id);
const xp = (id) => sqlite.prepare("SELECT COALESCE(SUM(amount),0) AS s FROM xp_events WHERE user_id = ?1").get(id).s;
const req = (path, o = {}) => new Request("https://iteris-code.pages.dev" + path, { method: o.body ? "POST" : "GET", headers: { ...(o.cookie ? { Cookie: o.cookie } : {}), ...(o.origin === false ? {} : { Origin: "https://iteris-code.pages.dev" }), "Content-Type": "application/json" }, body: o.body });

await test("блокування: сесія не діє, розблокування повертає доступ, профіль закривається", async () => {
  const cookie = new Request("https://x.example", { headers: { Cookie: "session=" + (await createSession(env, "u1")) } });
  assert.equal((await currentUser(cookie, env))?.id, "u1");
  assert.deepEqual(await act({ action: "block", email: "ANNA@x.example" }), { ok: true });
  assert.equal(await currentUser(cookie, env), null);
  assert.equal(row("u1").profile_public, 0);
  await act({ action: "unblock", email: "anna@x.example" });
  assert.equal(row("u1").blocked, 0);
  assert.equal(await currentUser(cookie, env), null);   // стара сесія відкликана, потрібен новий вхід
  const fresh = new Request("https://x.example", { headers: { Cookie: "session=" + (await createSession(env, "u1")) } });
  assert.equal((await currentUser(fresh, env))?.id, "u1");
});
await test("власників захищено від блокування, виходу, скидання й видалення", async () => {
  for (const action of ["block", "logout", "reset", "delete"]) assert.deepEqual(await act({ action, email: "owner@x.example", course: "c", confirm: "owner@x.example" }), { ok: false, error: "protected", status: 403 });
  assert.equal(row("adm").blocked ?? 0, 0);
});
await test("пошта, Pro, XP: підтвердження, дні, межі", async () => {
  await act({ action: "verify", email: "bob@x.example" });
  assert.equal(row("u2").email_verified, 1);
  await act({ action: "pro", email: "bob@x.example", days: 30 });
  assert.equal(row("u2").is_pro, 1);
  assert.ok(new Date(row("u2").pro_until.replace(" ", "T") + "Z") > new Date(Date.now() + 29 * 864e5));
  await act({ action: "pro", email: "bob@x.example", days: 0 });
  assert.deepEqual([row("u2").is_pro, row("u2").pro_until], [0, null]);
  for (const days of [-1, 4000, 1.5, "7"]) assert.equal((await act({ action: "pro", email: "bob@x.example", days })).ok, false);
  await act({ action: "xp", email: "bob@x.example", amount: 50 });
  await act({ action: "xp", email: "bob@x.example", amount: -20 });
  assert.equal(xp("u2"), 30);
  for (const amount of [0, 1001, -1001, 2.5, "5", null]) assert.equal((await act({ action: "xp", email: "bob@x.example", amount })).ok, false);
});
await test("скидання курсу: лише обраний курс (c не чіпає cpp), разом з XP за його уроки", async () => {
  await act({ action: "reset", email: "anna@x.example", course: "c" });
  assert.deepEqual(sqlite.prepare("SELECT lesson_id FROM user_progress WHERE user_id = 'u1'").all().map((r) => r.lesson_id), ["cpp/1"]);
  assert.equal(xp("u1"), 30);
  assert.equal((await act({ action: "reset", email: "anna@x.example", course: "c'; DROP" })).ok, false);
});
await test("видалення: потрібне підтвердження поштою, зникають дані й акаунт", async () => {
  assert.deepEqual(await act({ action: "delete", email: "anna@x.example", confirm: "nope" }), { ok: false, error: "confirm_required", status: 400 });
  assert.ok(row("u1"));
  assert.deepEqual(await act({ action: "delete", email: "anna@x.example", confirm: "Anna@x.example" }), { ok: true });
  assert.equal(row("u1"), undefined);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM user_progress WHERE user_id = 'u1'").get().n, 0);
  assert.equal((await act({ action: "block", email: "nobody@x.example" })).status, 404);
  assert.equal((await act({ action: "format-disk", email: "bob@x.example" })).ok, false);
});
await test("підтримка: нові/опрацьовані, перемикання, нічого зайвого", async () => {
  const ins = sqlite.prepare("INSERT INTO support_messages (id, user_id, name, email, topic, message) VALUES (?1, ?2, 'n', ?3, 'bug', ?4)");
  ins.run("m1", "u2", "bob@x.example", "<b>one</b>"); ins.run("m2", null, "guest@x.example", "two");
  let l = await supportList(DB, "open", 0);
  assert.equal(l.open, 2);
  assert.deepEqual(l.items.map((i) => [i.id, i.registered]).sort(), [["m1", true], ["m2", false]]);
  assert.equal((await act({ action: "support_done", id: "m1" })).ok, true);
  assert.deepEqual((await supportList(DB, "open", 0)).items.map((i) => i.id), ["m2"]);
  assert.deepEqual((await supportList(DB, "done", 0)).items.map((i) => i.id), ["m1"]);
  assert.equal((await supportList(DB, "all", 0)).items.length, 2);
  await act({ action: "support_open", id: "m1" });
  assert.equal((await supportList(DB, "open", 0)).open, 2);
  assert.equal((await act({ action: "support_done", id: "zzz" })).status, 404);
  assert.equal((await supportList(DB, "whatever", 0)).items.length, 2);
});
await test("скарги: групування за ніком, закриття профілю, відхилення", async () => {
  user("u3", "carl@x.example", { nick: "carl", pub: 1 });
  const rep = sqlite.prepare("INSERT INTO reports (id, reporter_id, nick, reason) VALUES (?1, ?2, 'carl', ?3)");
  rep.run("r1", "x1", "spam"); rep.run("r2", "x2", "abuse"); rep.run("r3", "x3", "spam");
  const l = await reportsList(DB);
  assert.deepEqual([l[0].nick, l[0].count, l[0].email, l[0].isPublic], ["carl", 3, "carl@x.example", true]);
  assert.deepEqual(l[0].reasons.split(",").sort(), ["abuse", "spam"]);
  await act({ action: "report_hide", nick: "carl" });
  assert.equal(row("u3").profile_public, 0);
  assert.equal((await reportsList(DB))[0].isPublic, false);
  await act({ action: "report_dismiss", nick: "carl" });
  assert.equal((await reportsList(DB)).length, 0);
  assert.equal((await act({ action: "report_hide", nick: "x" })).ok, false);
});
await test("система: лічильники, прапорці без секретів, журнал дій", async () => {
  const s = await systemInfo(env);
  assert.equal(s.counts.users, sqlite.prepare("SELECT COUNT(*) AS n FROM users").get().n);
  assert.deepEqual([s.flags.mail, s.flags.google, s.flags.adminEmails], [true, false, true]);
  assert.ok(!JSON.stringify(s).includes("SECRET-KEY"));
  assert.ok(s.log.length >= 10);
  assert.ok(s.log.some((l) => l.action === "delete" && l.target === "anna@x.example"));
  assert.ok(s.log.every((l) => l.admin === "owner@x.example"));
});
await test("API: адмін працює, гості й звичайні користувачі отримують 404, чужий Origin і погане тіло відхиляються", async () => {
  const adm = "session=" + (await createSession(env, "adm")), rnd = "session=" + (await createSession(env, "u2"));
  const body = JSON.stringify({ action: "xp", email: "bob@x.example", amount: 5 });
  for (const cookie of [null, rnd]) {
    assert.equal((await actApi({ request: req("/api/admin/act", { cookie, body }), env })).status, 404);
    for (const [fn, p] of [[supportApi, "/api/admin/support"], [reportsApi, "/api/admin/reports"], [systemApi, "/api/admin/system"]]) {
      const r = await fn({ request: req(p, { cookie }), env });
      assert.equal(r.status, 404); assert.ok(!(await r.text()).includes("@"));
    }
  }
  const before = xp("u2");
  assert.equal((await actApi({ request: req("/api/admin/act", { cookie: adm, body, origin: false }), env })).status, 403);
  assert.equal((await actApi({ request: req("/api/admin/act", { cookie: adm, body: "не json" }), env })).status, 400);
  assert.equal(xp("u2"), before);
  assert.equal((await actApi({ request: req("/api/admin/act", { cookie: adm, body }), env })).status, 200);
  assert.equal(xp("u2"), before + 5);
  const bad = await actApi({ request: req("/api/admin/act", { cookie: adm, body: JSON.stringify({ action: "block", email: "owner@x.example" }) }), env });
  assert.equal(bad.status, 403);
  for (const [fn, p] of [[supportApi, "/api/admin/support?status=all"], [reportsApi, "/api/admin/reports"], [systemApi, "/api/admin/system"]]) {
    const r = await fn({ request: req(p, { cookie: adm }), env });
    assert.equal(r.status, 200); assert.equal(r.headers.get("Cache-Control"), "no-store");
  }
});

console.log(`\nУсі перевірки керування пройдено: ${passed}`);
