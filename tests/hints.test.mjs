// Підказки до завдань курсів C, C++, TypeScript, Go, Java, Git, JavaScript, HTML і Bash: у кожного завдання є згорнута підказка з 2–3 абзаців, текст охайний, розмітка воркспейсу правильна.
// Запуск: node tests/hints.test.mjs
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { C_TASKS } from "../content/tasks/c/index.ts";
import { CPP_TASKS } from "../content/tasks/cpp/index.ts";
import { TS_TASKS } from "../content/tasks/ts/index.ts";
import { GO_TASKS } from "../content/tasks/go/index.ts";
import { JAVA_TASKS } from "../content/tasks/java/index.ts";
import { GIT_TASKS } from "../content/tasks/git/index.ts";
import { JS_TASKS } from "../content/tasks/js/index.ts";
import { HTML_TASKS } from "../content/tasks/html/index.ts";
import { BASH_TASKS } from "../content/tasks/bash/index.ts";

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log("ok  -", name); };

const courses = [["c", C_TASKS], ["cpp", CPP_TASKS], ["ts", TS_TASKS], ["go", GO_TASKS], ["java", JAVA_TASKS], ["git", GIT_TASKS], ["js", JS_TASKS], ["html", HTML_TASKS], ["bash", BASH_TASKS]];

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
