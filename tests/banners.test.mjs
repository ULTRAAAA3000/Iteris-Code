// Банери профілю: каталог, правила отримання, «глибоке» проходження курсу й запрошення (чиста логіка + кілька запитів до фейкової БД).
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { BANNERS, bannerById, bannerSrc, earnedBanners } from "../src/data/banners.ts";
import { deepDone } from "../lib/profile.ts";
import { TASKS } from "../content/tasks/index.ts";
import { claimInvite } from "../lib/invite.ts";
const t = (n, f) => Promise.resolve(f()).then(() => console.log("ok  -", n));
const z = { lessons: 0, tasks: 0, level: 1, streakBest: 0, coursesDone: 0, deepCourses: 0, quests: 0, taskLangs: 0 };

await t("каталог: id унікальні, картинки є, рівно один банер чекає на магазин", () => {
  assert.equal(new Set(BANNERS.map((b) => b.id)).size, BANNERS.length);
  for (const b of BANNERS) assert.ok(existsSync(`static/banners/${b.img}.webp`), b.id);
  assert.equal(BANNERS.filter((b) => b.kind === "shop").length, 1);
  assert.equal(bannerSrc("green"), "/banners/green.webp"); assert.equal(bannerSrc("x"), ""); assert.equal(bannerById("x"), undefined);
});
await t("зелений найпростіший, білий найважчий", () => {
  assert.equal(Math.min(...BANNERS.map((b) => b.tier)), bannerById("green").tier);
  assert.equal(Math.max(...BANNERS.map((b) => b.tier)), bannerById("master").tier);
  assert.deepEqual(earnedBanners(z), []);
  assert.deepEqual(earnedBanners({ ...z, lessons: 1 }), ["green"]);
});
await t("правила: квест, серія 14, три глибоко пройдені курси; монітор і магазин цифрами не відкриваються", () => {
  assert.ok(earnedBanners({ ...z, quests: 1 }).includes("quest"));
  assert.ok(!earnedBanners({ ...z, streakBest: 7 }).includes("streak")); assert.ok(earnedBanners({ ...z, streakBest: 14 }).includes("streak"));
  assert.ok(!earnedBanners({ ...z, deepCourses: 2 }).includes("master")); assert.ok(earnedBanners({ ...z, deepCourses: 3 }).includes("master"));
  const all = earnedBanners({ lessons: 999, tasks: 999, level: 99, streakBest: 999, coursesDone: 99, deepCourses: 99, quests: 99, taskLangs: 99 });
  assert.ok(!all.includes("desk") && !all.includes("sakura"));
});
await t("deepDone: потрібні і відмічені уроки, і розв'язана практика", () => {
  const tk = TASKS.find((x) => !x.premium && /^[a-z]+\/\d+$/.test(String(x.lesson)));
  const [k, n] = String(tk.lesson).split("/");
  const lessons = new Set([`${k}/${n}`]), solved = new Set();
  assert.equal(deepDone(k, +n, solved, new Set([...Array(+n)].map((_, i) => `${k}/${i + 1}`))), false);   // практику не розв'язано
  assert.equal(deepDone(k, +n, new Set(TASKS.filter((x) => String(x.lesson).startsWith(k + "/")).map((x) => x.id)), new Set([...Array(+n)].map((_, i) => `${k}/${i + 1}`))), true);
  assert.equal(deepDone(k, +n, new Set(TASKS.map((x) => x.id)), lessons), +n === 1);   // не всі уроки відмічено
});
await t("claimInvite: поганий код, свій код, повторне прийняття", async () => {
  const users = { a: { id: "a", ref_code: "aaaaaaaa", invited_by: null, created_at: "2000-01-01 00:00:00" }, b: { id: "b", ref_code: null, invited_by: null, created_at: new Date().toISOString().replace("T", " ").slice(0, 19) } };
  const banners = [];
  const DB = { prepare: (sql) => ({ bind: (...a) => ({
    first: async () => /ref_code = \?1/.test(sql) && /SELECT id/.test(sql) ? Object.values(users).find((u) => u.ref_code === a[0]) ?? null : /invited_by, created_at/.test(sql) ? users[a[0]] : /COUNT/.test(sql) ? { n: 0 } : null,
    run: async () => { if (/UPDATE users SET invited_by/.test(sql)) { if (users[a[1]].invited_by) return { meta: { changes: 0 } }; users[a[1]].invited_by = a[0]; return { meta: { changes: 1 } }; } if (/INSERT OR IGNORE INTO user_banners/.test(sql)) banners.push(a[0]); return { meta: { changes: 1 } }; } }) }) };
  assert.equal(await claimInvite({ DB }, "b", "zzzzzzzz"), "bad_code");
  assert.equal(await claimInvite({ DB }, "b", 5), "bad_code");
  assert.equal(await claimInvite({ DB }, "a", "aaaaaaaa"), "self");
  assert.equal(await claimInvite({ DB }, "b", "AAAAAAAA"), "ok"); assert.deepEqual(banners, ["a"]);
  assert.equal(await claimInvite({ DB }, "b", "aaaaaaaa"), "already");
});
