import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";

import { createSession } from "../lib/session.ts";
import { ensureSchema } from "../lib/schema.ts";
import { applyAction } from "../lib/admin-ops.ts";
import { coursesData } from "../lib/admin-data.ts";
import { blockedCourses } from "../lib/settings.ts";
import { onRequestGet as lessonApi } from "../functions/api/lesson.ts";
import { onRequestPost as runApi } from "../functions/api/run.ts";
import { onRequestPost as completeApi } from "../functions/api/progress/complete.ts";
import { onRequestPost as progressApi } from "../functions/api/progress.ts";
import { onRequestGet as statusApi } from "../functions/api/course-status.ts";
import { onRequestGet as coursesApi } from "../functions/api/courses.ts";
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
sqlite.prepare("INSERT INTO users (id, email, name) VALUES ('adm','owner@x.example','O'),('u1','anna@x.example','A'),('u2','bob@x.example','B')").run();
const ago = (min) => new Date(Date.now() - min * 60000).toISOString().slice(0, 19).replace("T", " ");
const prog = (u, id, min) => sqlite.prepare("INSERT INTO user_progress (user_id, lesson_id, completed_at) VALUES (?1,?2,?3)").run(u, id, ago(min));
const sub = (u, task, min, ok = 1) => sqlite.prepare("INSERT INTO task_submissions (id, user_id, task_id, code, is_passed, created_at) VALUES (?1,?2,?3,'x',?4,?5)").run(crypto.randomUUID(), u, task, ok, ago(min));
const act = (b) => applyAction(env, "adm", b);
const cookie = async (id) => "session=" + (await createSession(env, id));
const origin = "https://iteris-code.pages.dev";
const get = async (fn, path, id) => fn({ request: new Request(origin + path, { headers: id ? { Cookie: await cookie(id) } : {} }), env });
const post = async (fn, path, body, id) => fn({ request: new Request(origin + path, { method: "POST", headers: { Origin: origin, "Content-Type": "application/json", Cookie: await cookie(id) }, body: JSON.stringify(body) }), env });

await test("час на курсах: інтервали до 30 хв рахуються, паузи ні; завдання відносяться до свого курсу; 30 днів окремо", async () => {
  prog("u1", "go/1", 300);
  sub("u1", "go-hello-module", 290);
  prog("u1", "go/2", 280);
  prog("u1", "go/3", 100);
  prog("u2", "python/1", 60 * 24 * 40);
  prog("u2", "python/2", 60 * 24 * 40 - 12);
  sub("u2", "no-such-task", 10);
  const d = await coursesData(DB);
  const go = d.courses.find((c) => c.course === "go"), py = d.courses.find((c) => c.course === "python");
  assert.deepEqual([go.users, go.events, go.minutes, go.minutes30], [1, 4, 20, 20]);
  assert.deepEqual([py.users, py.events, py.minutes, py.minutes30], [1, 2, 12, 0]);
  assert.equal(d.courses[0].course, "go");
  assert.equal(d.gapMinutes, 30);
  assert.deepEqual(d.blocked, {});
});
await test("закриття курсу: перевірка даних, причина зберігається, повторне відкриття знімає", async () => {
  for (const course of ["", "Go!", "go/1", "toolongcoursename", 5, null]) assert.equal((await act({ action: "course_block", course })).ok, false, String(course));
  assert.deepEqual(await act({ action: "course_block", course: "GO", reason: "  помилка в завданнях  " }), { ok: true });
  const b = (await blockedCourses(DB)).go;
  assert.equal(b.reason, "помилка в завданнях");
  assert.ok(Date.now() - new Date(b.at).getTime() < 60000);
  await act({ action: "course_block", course: "python", reason: "x".repeat(500) });
  assert.equal((await blockedCourses(DB)).python.reason.length, 200);
  await act({ action: "course_unblock", course: "python" });
  assert.deepEqual(Object.keys(await blockedCourses(DB)), ["go"]);
  assert.deepEqual(Object.keys((await coursesData(DB)).blocked), ["go"]);
});
await test("закритий курс: уроки, запуск, збереження завдання й прогрес повертають 423 з причиною; інші курси працюють", async () => {
  const r = await get(lessonApi, "/api/lesson?k=go&n=1", "u1");
  assert.equal(r.status, 423);
  assert.deepEqual(await r.json(), { error: "course_blocked", course: "go", reason: "помилка в завданнях" });
  assert.equal(r.headers.get("Cache-Control"), "no-store");
  assert.equal((await get(lessonApi, "/api/lesson?k=python&n=1", "u1")).status, 200);
  for (const k of ["__proto__", "constructor", "toString", "hasOwnProperty"]) assert.equal((await get(lessonApi, "/api/lesson?k=" + k + "&n=1", "u1")).status, 404, k);
  assert.equal((await post(runApi, "/api/run", { taskId: "go-hello-module", code: "package main" }, "u1")).status, 423);
  assert.equal((await post(completeApi, "/api/progress/complete", { taskId: "go-hello-module", code: "x", passed: true }, "u1")).status, 423);
  assert.equal((await post(progressApi, "/api/progress", { lessonIds: ["go/5"] }, "u1")).status, 423);
  assert.equal((await post(progressApi, "/api/progress", { lessonIds: ["python/5", "go/6"], done: false }, "u1")).status, 423);
  assert.equal((await post(progressApi, "/api/progress", { lessonIds: ["python/5"] }, "u1")).status, 200);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM user_progress WHERE lesson_id IN ('go/5','go/6')").get().n, 0);
});
await test("закритий курс не відкривається й власнику; без входу все як раніше (401); статус віддається для живої плашки", async () => {
  assert.equal((await get(lessonApi, "/api/lesson?k=go&n=1", "adm")).status, 423);
  assert.equal((await (await get(statusApi, "/api/course-status", null)).json()).blocked.go, "помилка в завданнях");
  assert.equal((await get(lessonApi, "/api/lesson?k=go&n=1", null)).status, 401);
});
await test("список курсів віддає причину закриття всім, хто увійшов, і власнику теж (для плашки)", async () => {
  for (const who of ["u1", "adm"]) {
    const r = await get(coursesApi, "/api/courses", who);
    assert.equal(r.status, 200);
    assert.equal((await r.json()).blocked.go, "помилка в завданнях");
  }
  assert.equal((await get(coursesApi, "/api/courses", null)).status, 401);
});
await test("відкриття курсу повертає доступ одразу", async () => {
  await act({ action: "course_unblock", course: "go" });
  assert.equal((await get(lessonApi, "/api/lesson?k=go&n=1", "u1")).status, 200);
  assert.equal((await post(progressApi, "/api/progress", { lessonIds: ["go/5"] }, "u1")).status, 200);
  assert.deepEqual(await blockedCourses(DB), {});
});
await test("журнал і API: дії записано, дані курсів лише для адміна", async () => {
  const log = sqlite.prepare("SELECT action, target FROM admin_log ORDER BY rowid").all().map((r) => `${r.action}:${r.target}`);
  assert.deepEqual(log.filter((x) => x.startsWith("course_")), ["course_block:go", "course_block:python", "course_unblock:python", "course_unblock:go"]);
  assert.equal((await get(dataApi, "/api/admin/data?kind=courses", "u1")).status, 404);
  assert.equal((await get(dataApi, "/api/admin/data?kind=courses", null)).status, 404);
  const ok = await get(dataApi, "/api/admin/data?kind=courses", "adm");
  assert.equal(ok.status, 200); assert.equal(ok.headers.get("Cache-Control"), "no-store");
});

console.log(`\nУсі перевірки курсів і блокувань пройдено: ${passed}`);
