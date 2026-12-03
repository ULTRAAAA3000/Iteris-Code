// Підказки до завдань усіх курсів, де вони є: у кожного завдання є згорнута підказка з 2–3 абзаців, текст охайний, розмітка воркспейсу правильна.
// Курси знаходяться з даних (усі, де хоча б в одного завдання є help), тож новий курс додавати в цей файл не треба: раніше кожна гілка з підказками правила тут один список і конфліктувала з іншими.
// Запуск: node tests/hints.test.mjs
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { TASKS } from "../content/tasks/index.ts";

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log("ok  -", name); };

// Курси, у яких підказки вже є й не можуть зникнути (страховка від випадкового видалення); нові курси з підказками додавати сюди не обов'язково
const REQUIRED = ["c", "cpp", "ts", "go", "java", "python", "git", "js", "html", "sql", "css", "bash", "php"];
const byCourse = new Map();
for (const t of TASKS) { if (!byCourse.has(t.course)) byCourse.set(t.course, []); byCourse.get(t.course).push(t); }
const courses = [...byCourse].filter(([, list]) => list.some((t) => t.help?.length));

await test("курси з підказками знайдено з даних, і жоден із відомих курсів їх не втратив", () => {
  const found = new Set(courses.map(([lang]) => lang));
  for (const lang of REQUIRED) assert.ok(found.has(lang), `курс ${lang} більше не має підказок`);
});

for (const [lang, tasks] of courses) {
  const files = [];
  // Глав у курсів різна кількість (у Git їх 8): беремо всі файли hints-chNN.ts, що є в папці курсу
  const chapters = readdirSync(new URL(`../content/tasks/${lang}/`, import.meta.url)).map((f) => /^hints-ch(\d\d)\.ts$/.exec(f)?.[1]).filter(Boolean).sort();
  for (const ch of chapters) {
    files.push([ch, (await import(`../content/tasks/${lang}/hints-ch${ch}.ts`))[`HINTS_${ch}`]]);
  }

  await test(`${lang}: у кожного завдання є підказка з 2–3 абзаців, жодна підказка не лишилась без завдання`, () => {
    const ids = new Set(tasks.map((t) => t.id));
    for (const t of tasks) assert.ok(t.help && t.help.length >= 2 && t.help.length <= 3, `${t.id}: потрібно 2–3 абзаци підказки`);
    for (const [ch, map] of files) for (const id of Object.keys(map)) assert.ok(ids.has(id), `${lang} hints-ch${ch}: немає завдання ${id}`);
    assert.equal(files.reduce((n, [, m]) => n + Object.keys(m).length, 0), tasks.length, "підказок рівно стільки, скільки завдань");
  });

  await test(`${lang}: текст підказок: абзаци 40–700 символів, лише <code>, <b>, <i>, «<», «>» і «&» екрановано, без блоків готового коду`, () => {
    for (const t of tasks) {
      for (const p of t.help) {
        assert.ok(p.trim().length >= 40 && p.length <= 700, `${t.id}: довжина абзацу ${p.length}`);
        const bare = p.replace(/<\/?(code|b|i)>/g, "");
        assert.ok(!/[<>]/.test(bare), `${t.id}: «<» і «>» треба писати як &lt; та &gt;`);
        assert.ok(!/&(?!lt;|gt;|amp;)/.test(bare), `${t.id}: «&» треба писати як &amp;`);
        assert.ok(!/```|^\s*#include/m.test(p), `${t.id}: у підказці немає блоків готового коду`);
      }
      assert.notDeepEqual(t.help, t.brief, `${t.id}: підказка не копія умови`);
    }
  });
}

await test("розмітка воркспейсу: підказка в <details> без open, лише коли вона є", () => {
  const src = readFileSync(new URL("../src/workspace.ts", import.meta.url), "utf8");
  assert.ok(/t\.help\?\.length \? `<details class="task-help"><summary>/.test(src) && !/task-help"[^>]*open/.test(src));
});

console.log(`\nУсі тести підказок пройдено: ${passed}`);
