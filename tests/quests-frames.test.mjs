import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";

import { createSession } from "../lib/session.ts";
import { ensureSchema } from "../lib/schema.ts";
import { weeklyBoard } from "../lib/leaderboard.ts";
import { questsInfo } from "../lib/quests.ts";
import { syncXp } from "../lib/xp.ts";
import { onRequestGet as profileGet, onRequestPost as profilePost } from "../functions/api/profile.ts";
import { onRequestGet as dashboardApi } from "../functions/api/dashboard.ts";
import { questsOfWeek, weekEnd, weekStart } from "../src/data/quests.ts";
import { TASKS } from "../content/tasks/index.ts";
import { FRAMES, unlockedFrames } from "../src/data/frames.ts";

const sqlite = new DatabaseSync(":memory:");
const stmt = (q) => ({
  q, p: [],
  bind(...a) { this.p = a; return this; },
  async first() { return sqlite.prepare(q).get(...this.p) ?? null; },
  async all() { return { results: sqlite.prepare(q).all(...this.p) }; },
  async run() { const r = sqlite.prepare(q).run(...this.p); return { success: true, meta: { changes: Number(r.changes) } }; },
});
const DB = { prepare: stmt, async batch(list) { const out = []; for (const s of list) out.push(/^\s*select/i.test(s.q) ? await s.all() : await s.run()); return out; } };
const env = { DB, SESSION_SECRET: "s".repeat(40) };
await ensureSchema(env);

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log("ok  -", name); };
sqlite.prepare("INSERT INTO users (id, email, name) VALUES ('u1','anna@x.example','A'),('u2','bob@x.example','B')").run();
const now = new Date().toISOString().slice(0, 19).replace("T", " ");
const lastWeek = new Date(Date.now() - 8 * 86400000).toISOString().slice(0, 19).replace("T", " ");
const lesson = (u, id, at = now) => sqlite.prepare("INSERT INTO user_progress (user_id, lesson_id, completed_at) VALUES (?1,?2,?3)").run(u, id, at);
const task = (u, id, ok = 1, at = now) => sqlite.prepare("INSERT INTO task_submissions (id, user_id, task_id, code, is_passed, created_at) VALUES (?1,?2,?3,'x',?4,?5)").run(crypto.randomUUID(), u, id, ok, at);
const cookie = async (id) => "session=" + (await createSession(env, id));
const origin = "https://iteris-code.pages.dev";
const get = async (fn, path, id) => fn({ request: new Request(origin + path, { headers: { Cookie: await cookie(id) } }), env });
const post = async (fn, path, body, id) => fn({ request: new Request(origin + path, { method: "POST", headers: { Origin: origin, "Content-Type": "application/json", Cookie: await cookie(id) }, body: JSON.stringify(body) }), env });
const userRow = (id) => sqlite.prepare("SELECT id, streak_count, last_active_at FROM users WHERE id = ?1").get(id);

await test("тиждень починається в понеділок (UTC), набір із трьох квестів стабільний і різних типів", () => {
  assert.equal(weekStart(Date.parse("2026-12-01T10:00:00Z")), "2026-11-30");
  assert.equal(weekStart(Date.parse("2026-11-30T00:00:00Z")), "2026-11-30");
  assert.equal(weekStart(Date.parse("2026-12-06T23:59:59Z")), "2026-11-30");
  assert.equal(weekStart(Date.parse("2026-12-07T00:00:00Z")), "2026-12-07");
  assert.equal(weekEnd("2026-11-30"), "2026-12-07");
  const q = questsOfWeek("2026-11-30");
  assert.equal(q.length, 3);
  assert.deepEqual(q.map((x) => x.kind).sort(), ["days", "lessons", "tasks"]);
  assert.deepEqual(questsOfWeek("2026-11-30"), q);
  assert.notDeepEqual(questsOfWeek("2026-12-07"), q);
});

await test("прогрес квестів рахує лише поточний тиждень, унікальні завдання й різні дні", async () => {
  const seen = new Set(), real = TASKS.filter((x) => !seen.has(x.lesson) && seen.add(x.lesson)).slice(0, 12);
  assert.equal(real.length, 12);
  for (let i = 1; i <= 30; i++) lesson("u1", "go/" + i);
  real.forEach((x) => { lesson("u1", x.lesson); task("u1", x.id); });
  task("u1", real[0].id);
  task("u1", TASKS.find((x) => !seen.has(x.lesson) || true && x.id !== real[0].id && !real.includes(x)).id, 0);
  task("u1", real[1].id, 1, lastWeek);
  const info = await questsInfo(env, "u1");
  const by = Object.fromEntries(info.quests.map((x) => [x.id, x]));
  const kinds = questsOfWeek(info.week);
  const lessonsQ = kinds.find((x) => x.kind === "lessons"), tasksQ = kinds.find((x) => x.kind === "tasks"), daysQ = kinds.find((x) => x.kind === "days");
  assert.equal(by[lessonsQ.id].progress, Math.min(lessonsQ.goal, 12));
  assert.equal(by[tasksQ.id].progress, Math.min(tasksQ.goal, 12));
  assert.equal(by[daysQ.id].progress, 1);
  assert.equal(by[daysQ.id].done, false);
  assert.equal(by[lessonsQ.id].done, true);
  assert.equal(by[tasksQ.id].done, true);
  assert.equal((await questsInfo(env, "u2")).quests.every((x) => x.progress === 0), true);
});

await test("нагорода за квест видається один раз, повторна синхронізація XP нічого не додає", async () => {
  const a = await syncXp(env, userRow("u1"));
  const quests = a.gained.filter((e) => e.reason === "quest");
  assert.equal(quests.length, 2);
  assert.equal(a.gained.filter((e) => e.reason === "lesson").length, 12, "XP за урок лише там, де розв'язано завдання, а не за 30 ручних відміток");
  const kinds = questsOfWeek(weekStart(Date.now()));
  const expected = kinds.filter((x) => x.kind !== "days").reduce((s, x) => s + x.xp, 0);
  assert.equal(quests.reduce((s, e) => s + e.amount, 0), expected);
  const b = await syncXp(env, userRow("u1"));
  assert.equal(b.gained.length, 0);
  assert.equal((await questsInfo(env, "u1")).completed, 2);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM xp_events WHERE user_id = 'u1' AND reason = 'quest'").get().n, 2);
});

await test("кабінет віддає квести тижня", async () => {
  const r = await get(dashboardApi, "/api/dashboard", "u1");
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(d.quests.quests.length, 3);
  assert.equal(d.quests.completed, 2);
  assert.equal(d.quests.week, weekStart(Date.now()));
});

await test("рамки: правила відкриття за статистикою", () => {
  const none = { lessons: 0, level: 1, streakBest: 0, coursesDone: 0, quests: 0 };
  assert.deepEqual(unlockedFrames(none), []);
  assert.deepEqual(unlockedFrames({ ...none, lessons: 1 }), ["copper"]);
  assert.equal(unlockedFrames({ lessons: 99, level: 99, streakBest: 99, coursesDone: 1, quests: 99 }).length, FRAMES.length);
  assert.ok(unlockedFrames({ ...none, quests: 3 }).includes("neon"));
  assert.ok(!unlockedFrames({ ...none, quests: 2 }).includes("neon"));
});

await test("профіль: рамку можна обрати лише відкриту, чужі й вигадані id відхиляються", async () => {
  const g = await (await get(profileGet, "/api/profile", "u1")).json();
  assert.ok(g.frames.includes("copper"));
  assert.ok(!g.frames.includes("legend"));
  assert.equal(g.frameId, null);
  assert.equal((await post(profilePost, "/api/profile", { frameId: "legend" }, "u1")).status, 403);
  assert.equal((await post(profilePost, "/api/profile", { frameId: "nope" }, "u1")).status, 400);
  assert.equal((await post(profilePost, "/api/profile", { frameId: "__proto__" }, "u1")).status, 400);
  const ok = await post(profilePost, "/api/profile", { frameId: "copper" }, "u1");
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).profile.frameId, "copper");
  assert.equal((await post(profilePost, "/api/profile", { frameId: "copper" }, "u2")).status, 403);
  const off = await post(profilePost, "/api/profile", { frameId: null }, "u1");
  assert.equal((await off.json()).profile.frameId, null);
});

await test("рейтинг тижня: лише відкриті профілі в списку, місце рахується серед усіх, минулий тиждень не береться", async () => {
  sqlite.prepare("INSERT INTO users (id, email, name, nick, profile_public) VALUES ('p1','p1@x.example','P','pub_one',1),('p2','p2@x.example','P','closed_two',0),('p3','p3@x.example','P','pub_three',1)").run();
  const xp = (u, n, at = now) => sqlite.prepare("INSERT INTO xp_events (user_id, amount, reason, ref, created_at) VALUES (?1,?2,'lesson',?3,?4)").run(u, n, crypto.randomUUID(), at);
  xp("p1", 500); xp("p2", 900); xp("p3", 100); xp("p3", 9999, lastWeek);
  const b = await weeklyBoard(env, "u2");
  assert.deepEqual(b.top.map((r) => r.nick), ["pub_one", "pub_three"]);
  assert.ok(!JSON.stringify(b).includes("closed_two"));
  assert.equal(b.myRank, null);
  const me = await weeklyBoard(env, "p3");
  assert.equal(me.myXp, 100);
  assert.equal(me.myRank, me.players);
  assert.equal(me.top.find((r) => r.nick === "pub_three").me, true);
  const d = await (await get(dashboardApi, "/api/dashboard", "u1")).json();
  assert.ok(Array.isArray(d.board.top) && d.board.players >= 3);
});

console.log(`\nУсі перевірки квестів і рамок пройдено: ${passed}`);
