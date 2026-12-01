// Упаковані тексти уроків (lib/lessons.ts): віддаються байт у байт так само, як у content/lessons.js, і серверний бандл не наближається до ліміту Cloudflare.
// Запуск: node tests/lessons-pack.test.mjs
import assert from "node:assert/strict";
import { globSync } from "node:fs";
import { build } from "esbuild";
import { LESSONS } from "../content/lessons.js";
import { courseExists, courseKeys, courseLessons, lessonCount, lessonMeta } from "../lib/lessons.ts";
import { courseOutline, lessonPayload } from "../lib/content.ts";
import { lessonExists } from "../lib/xp.ts";
import { hasLevels } from "../lib/levels.ts";
import { taskForLesson } from "../content/tasks/index.ts";
import { isRemote } from "../src/tasks/types.ts";

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log("ok  -", name); };
const plain = (x) => JSON.parse(JSON.stringify(x));

await test("набір курсів і кількість уроків збігаються з content/lessons.js", () => {
  assert.deepEqual(courseKeys(), Object.keys(LESSONS));
  for (const [k, list] of Object.entries(LESSONS)) {
    assert.ok(courseExists(k), k);
    assert.equal(lessonCount(k), list.length, k);
  }
  for (const bad of ["", "nope", "__proto__", "constructor", "toString"]) {
    assert.equal(courseExists(bad), false, bad);
    assert.equal(lessonCount(bad), 0, bad);
    assert.equal(courseLessons(bad), undefined, bad);
    assert.equal(lessonMeta(bad), undefined, bad);
  }
});

await test("кожен урок після розпаковки той самий, що в content/lessons.js (усі курси, усі уроки)", () => {
  let n = 0;
  for (const [k, list] of Object.entries(LESSONS)) {
    assert.deepEqual(courseLessons(k), plain(list), k);
    n += list.length;
  }
  assert.ok(n > 1000, "уроків: " + n);
});

await test("lessonPayload: урок і завдання як раніше; чужі й неіснуючі адреси дають null", () => {
  for (const [k, list] of Object.entries(LESSONS)) for (const n of [1, Math.ceil(list.length / 2), list.length]) {
    const task = taskForLesson(`${k}/${n}`), p = lessonPayload(k, n);
    assert.deepEqual(p, plain({ lesson: list[n - 1], task: task ? (isRemote(task) ? { ...task, checks: [] } : task) : null }), `${k}/${n}`);
  }
  assert.equal(lessonPayload("python", 0), null);
  assert.equal(lessonPayload("python", 1.5), null);
  assert.equal(lessonPayload("python", LESSONS.python.length + 1), null);
  assert.equal(lessonPayload("__proto__", 1), null);
});

await test("courseOutline: назва, глава, рівень, завдання й проєкт кожного уроку як раніше", () => {
  const out = courseOutline();
  assert.deepEqual(Object.keys(out.courses), Object.keys(LESSONS));
  for (const [k, list] of Object.entries(LESSONS)) {
    assert.equal(out.courses[k].length, list.length, k);
    list.forEach((l, i) => {
      const o = out.courses[k][i];
      assert.equal(o.t, l.t, `${k}/${i + 1}`);
      assert.equal(o.ch, l.ch || undefined, `${k}/${i + 1}`);
      assert.equal(o.adv, l.adv ? true : undefined, `${k}/${i + 1}`);
    });
  }
});

await test("lessonExists і hasLevels: межі курсів, рівні лише там, де є просунуті уроки", () => {
  assert.equal(lessonExists("go/1"), true);
  assert.equal(lessonExists(`go/${LESSONS.go.length}`), true);
  assert.equal(lessonExists(`go/${LESSONS.go.length + 1}`), false);
  assert.equal(lessonExists("go/0"), false);
  assert.equal(lessonExists("go"), false);
  assert.equal(lessonExists("nope/1"), false);
  for (const [k, list] of Object.entries(LESSONS)) assert.equal(hasLevels(k), list.some((l) => l.adv), k);
  assert.equal(hasLevels("nope"), false);
});

await test("бандл Pages Functions (esbuild, як у wrangler: кирилиця екранується) значно менший за ліміт Cloudflare 25 МіБ", async () => {
  const entries = globSync("functions/**/*.ts");
  const contents = entries.map((e, i) => `import * as m${i} from "./${e}"; globalThis.__m${i} = m${i};`).join("\n");
  const r = await build({ stdin: { contents, resolveDir: process.cwd(), loader: "ts" }, bundle: true, format: "esm", platform: "neutral", target: "es2022", write: false, logLevel: "silent", external: ["node:*", "cloudflare:*"] });
  const mib = r.outputFiles[0].contents.length / 1048576;
  console.log(`      бандл Functions: ${mib.toFixed(1)} МіБ (ліміт Cloudflare 25 МіБ, запас до 20 МіБ)`);
  assert.ok(mib < 20, `бандл Functions ${mib.toFixed(1)} МіБ: наближається до ліміту Cloudflare Pages 25 МіБ (див. lib/lessons.ts)`);
});

console.log(`\nГотово: ${passed} тестів пройдено`);
