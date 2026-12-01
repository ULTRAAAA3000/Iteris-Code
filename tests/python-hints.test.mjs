// Підказки до завдань Python: є в усіх 110 завдань, безпечна розмітка, не містять готового рішення, доходять до браузера.
// Запуск: node tests/python-hints.test.mjs
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { PYTHON_TASKS } from "../content/tasks/python/index.ts";
import { PYTHON_HINTS } from "../content/tasks/python/hints.ts";
import { TASKS } from "../content/tasks/index.ts";
import { lessonPayload } from "../lib/content.ts";

let ok = 0;
const t = async (name, fn) => { await fn(); ok++; console.log("ok  -", name); };
const plain = (h) => h.replace(/<\/?code>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

await t("кожне з 110 завдань Python має підказку, зайвих ключів у hints.ts немає", () => {
  assert.equal(PYTHON_TASKS.length, 110);
  const ids = new Set(PYTHON_TASKS.map((x) => x.id));
  for (const x of PYTHON_TASKS) assert.ok(typeof x.hint === "string" && x.hint.length > 0, x.id + ": немає підказки");
  for (const k of Object.keys(PYTHON_HINTS)) assert.ok(ids.has(k), k + ": підказка до неіснуючого завдання");
});

await t("довжина підказки розумна: не порожня відмовка й не стіна тексту (120–700 символів)", () => {
  for (const x of PYTHON_TASKS) { const n = plain(x.hint).length; assert.ok(n >= 120 && n <= 700, `${x.id}: ${n} символів`); }
});

await t("розмітка безпечна: лише парні <code>, інших тегів і голих < > & немає (їх пишемо як &lt; &gt; &amp;)", () => {
  for (const x of PYTHON_TASKS) {
    assert.equal((x.hint.match(/<code>/g) ?? []).length, (x.hint.match(/<\/code>/g) ?? []).length, x.id + ": непарні <code>");
    const rest = x.hint.replace(/<\/?code>/g, "");
    assert.ok(!/[<>]/.test(rest), x.id + ": зайвий тег або голий < >");
    assert.ok(!/&(?!lt;|gt;|amp;)/.test(rest), x.id + ": голий &");
  }
});

await t("підказка одним абзацом, без блоків коду на кілька рядків", () => {
  for (const x of PYTHON_TASKS) assert.ok(!/\n/.test(x.hint) && !/```/.test(x.hint), x.id);
});

await t("підказка не дублює умову: жодне речення з brief не повторено дослівно", () => {
  for (const x of PYTHON_TASKS) {
    const h = plain(x.hint);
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
    const h = plain(x.hint), given = new Set(x.starter.split("\n").map((l) => l.trim()));
    for (const raw of (SOL[x.id] ?? "").split("\n")) {
      const l = raw.trim();
      if (l.length < 22 || l.startsWith("#") || /^(import|from) /.test(l) || given.has(l)) continue;
      assert.ok(!h.includes(l), `${x.id}: у підказці готовий рядок рішення «${l}»`);
    }
  }
});

await t("підказка є лише в Python: в інших курсів поля hint немає (функція вмикається по одному курсу)", () => {
  assert.equal(TASKS.filter((x) => x.course !== "python" && "hint" in x).length, 0);
  assert.equal(TASKS.filter((x) => x.course === "python" && x.hint).length, 110);
});

await t("сервер віддає підказку браузеру разом із завданням, а очікувані перевірки (checks) лишаються закритими", () => {
  const p = lessonPayload("python", 8);
  assert.equal(p.task.id, "python-slugify");
  assert.equal(p.task.hint, PYTHON_HINTS["python-slugify"]);
  assert.deepEqual(p.task.checks, []);
});

console.log(`\nУсі тести підказок Python пройдено: ${ok}`);
