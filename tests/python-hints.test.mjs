// Підказки (поле help) до завдань Python: те, чого немає в спільному tests/hints.test.mjs (довжина, розмітка, 2–3 абзаци там уже перевіряються):
// файл глави містить рівно завдання своєї глави, підказка не повторює умову й не містить рядків еталона, а також доходить до браузера.
// Запуск: node tests/python-hints.test.mjs
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { PYTHON_TASKS } from "../content/tasks/python/index.ts";
import { TASKS } from "../content/tasks/index.ts";
import { lessonPayload } from "../lib/content.ts";

let ok = 0;
const t = async (name, fn) => { await fn(); ok++; console.log("ok  -", name); };
const plain = (h) => (Array.isArray(h) ? h.join(" ") : h).replace(/<\/?(code|b|i)>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

const files = [];
for (let n = 1; n <= 12; n++) {
  const id = String(n).padStart(2, "0");
  files.push([id, (await import(`../content/tasks/python/hints-ch${id}.ts`))[`HINTS_${id}`], (await import(`../content/tasks/python/ch${id}.ts`))[`TASKS_${id}`]]);
}

await t("кожне з 110 завдань Python має підказку (help), а кожен файл hints-chNN містить рівно завдання своєї глави", () => {
  assert.equal(PYTHON_TASKS.length, 110);
  for (const x of PYTHON_TASKS) assert.ok(Array.isArray(x.help) && x.help.length >= 1 && x.help.length <= 3, x.id + ": потрібно 1–3 абзаци підказки");
  for (const [ch, map, tasks] of files) assert.deepEqual(Object.keys(map).sort(), tasks.map((x) => x.id).sort(), "hints-ch" + ch + ": ключі не збігаються із завданнями глави");
});

await t("підказка не дублює умову: жодне речення з brief не повторено дослівно", () => {
  for (const x of PYTHON_TASKS) {
    const h = plain(x.help);
    for (const para of x.brief) for (const s of plain(para).split(/(?<=[.!?])\s+/)) if (s.length >= 50) assert.ok(!h.includes(s), `${x.id}: повторено «${s.slice(0, 40)}…»`);
  }
});

await t("підказка не містить готового рішення: жодного значущого рядка еталона дослівно", async () => {
  const SOL = {};
  for (const f of readdirSync(new URL("./solutions/", import.meta.url)).filter((f) => /^python-ch\d+\.mjs$/.test(f))) {
    const m = await import("./solutions/" + f); for (const v of Object.values(m)) Object.assign(SOL, v);
  }
  assert.ok(Object.keys(SOL).length >= 110);
  for (const x of PYTHON_TASKS) {
    const h = plain(x.help), given = new Set(x.starter.split("\n").map((l) => l.trim()));
    for (const raw of (SOL[x.id] ?? "").split("\n")) {
      const l = raw.trim();
      if (l.length < 22 || l.startsWith("#") || /^(import|from) /.test(l) || given.has(l)) continue;
      assert.ok(!h.includes(l), `${x.id}: у підказці готовий рядок рішення «${l}»`);
    }
  }
});

await t("єдине поле підказки це help (як у курсу C): дубльованого hint у завданнях немає", () => {
  assert.equal(TASKS.filter((x) => "hint" in x).length, 0);
  assert.equal(TASKS.filter((x) => x.course === "python" && x.help?.length).length, 110);
});

await t("сервер віддає підказку браузеру разом із завданням, а очікувані перевірки (checks) лишаються закритими", () => {
  const p = lessonPayload("python", 8);
  assert.equal(p.task.id, "python-slugify");
  assert.deepEqual(p.task.help, PYTHON_TASKS.find((x) => x.id === "python-slugify").help);
  assert.deepEqual(p.task.checks, []);
});

console.log(`\nУсі тести підказок Python пройдено: ${ok}`);
