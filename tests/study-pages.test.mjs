// Сторінки «Студії»: реєстрація, розмітка, посилання, англійська версія, повний вміст без JS, приховані до JS керування.
import assert from "node:assert/strict";
import { STUDY_PATHS, BAR_N } from "../src/study-pages.ts";
import { findPage, publicPages } from "../src/pages.ts";
import { inLang } from "../src/i18n.ts";
import { CARDS } from "../src/study-data-cards.ts";
import { IDEAS, SHEETS } from "../src/study-data-ref.ts";
const t = (n, f) => { f(); console.log("ok  -", n); };
const page = (p, lang = "uk") => inLang(lang, () => findPage(p, lang).html(false));

t("усі одинадцять сторінок зареєстровані в обох мовах, заголовки й описи унікальні, довжини в межах", () => {
  assert.equal(STUDY_PATHS.length, 11);
  for (const lang of ["uk", "en"]) {
    const all = publicPages(lang);
    for (const p of STUDY_PATHS) { const x = all.find((y) => y.path === p); assert.ok(x, lang + " " + p); assert.ok(x.title.length <= 80 && x.desc.length >= 60 && x.desc.length <= 175, p + " " + x.title.length + "/" + x.desc.length); }
    for (const k of ["title", "desc"]) assert.equal(new Set(all.map((x) => x[k])).size, all.length, k);
  }
});
t("кожна сторінка: один h1, смуги переходів, заклик; хаб ще й цифри; поточний пункт позначено", () => {
  for (const p of STUDY_PATHS) {
    const h = page(p);
    assert.equal((h.match(/<h1 /g) || []).length, 1, p); assert.ok(h.includes("pf-nav") && h.includes("lab-nav") && h.includes("lp-cta"), p);
    if (p !== "/study") assert.ok(new RegExp(`<a href="${p}" aria-current="page"`).test(h), p);
    assert.ok(!h.includes("{{"), p + ": токени шаблону");
  }
  assert.ok(page("/study").includes("hm-stats"));
});
t("внутрішні посилання ведуть на наявні сторінки", () => {
  for (const p of STUDY_PATHS) for (const m of page(p).matchAll(/href="(\/[^"#]*)"/g)) assert.ok(findPage(m[1], "uk") || ["/register"].includes(m[1]), p + " → " + m[1]);
});
t("англійська версія без кирилиці й у змісті, і в заголовках", () => {
  for (const p of STUDY_PATHS) { const h = page(p, "en"); assert.ok(!/[А-Яа-яІіЇїЄє]/.test(h), p); const x = publicPages("en").find((y) => y.path === p); assert.ok(!/[А-Яа-яІіЇїЄє]/.test(x.title + x.desc), p); }
});
t("сортування: стовпчики й таблиця повні без JS, керування приховані", () => {
  const h = page("/sorting");
  assert.equal((h.match(/<i style="height:/g) || []).length, BAR_N);
  assert.equal((h.match(/<option value=/g) || []).length, 5);
  assert.equal((h.match(/<tr><th scope="row">/g) || []).length, 5);
  for (const id of ["so-bar", "so-stats", "so-actions"]) assert.ok(new RegExp(`id="${id}" hidden`).test(h), id);
});
t("складність: графік із сімома лініями й таблиця з 7 рядками, значення збігаються з формулами", () => {
  const h = page("/bigo");
  assert.equal((h.match(/<polyline /g) || []).length, 7); assert.equal((h.match(/class="bo-key /g) || []).length, 7);
  assert.ok(h.includes("<td>1024</td>") && h.includes("<td>100</td>") && h.includes("<td>1M</td>"), "n=10: 2ⁿ=1024, n²=100; n=1000: n²=1M");
  assert.ok(/id="bo-bar" hidden/.test(h) && /class="bo-key[^>]*disabled/.test(h));
});
t("шпаргалки: усі рядки в розмітці, код екранований, пошуковий рядок у data-t", () => {
  const h = page("/cheatsheets"), n = SHEETS.reduce((a, s) => a + s.items.length, 0);
  assert.equal((h.match(/<li data-t="/g) || []).length, n); assert.equal((h.match(/class="sh-sheet"/g) || []).length, 8);
  assert.ok(!h.includes("<script") && !/<code>[^<]*<[a-z]/.test(h.replace(/<code>(?:[^<]|<(?!\/code))*<\/code>/g, "")));
  assert.ok(/id="sh-bar" hidden/.test(h) && /id="sh-chips"[^>]* hidden/.test(h));
});
t("картки: усі 100 карток читаються без JS у details, панель повторення прихована", () => {
  const h = page("/flashcards");
  assert.equal((h.match(/<details class="fq-item">/g) || []).length, CARDS.length);
  for (const id of ["fc-card", "fc-stats", "fc-actions"]) assert.ok(new RegExp(`id="${id}" hidden`).test(h), id);
  assert.equal((h.match(/<h3 class="fc-grp">/g) || []).length, 10);
});
t("фокус: годинник 25:00, пресети, тиждень із семи днів, пояснення без JS", () => {
  const h = page("/focus");
  assert.ok(h.includes(">25:00<") && /id="fo-presets"[^>]* hidden/.test(h)); assert.equal((h.match(/data-w="/g) || []).length, 3);
  assert.equal((h.match(/<div><i style=/g) || []).length, 7); assert.ok(h.includes("fo-steps"));
});
t("ідеї: 30 карток із планом, рівні й напрями, фільтри приховані до JS", () => {
  const h = page("/ideas");
  assert.equal((h.match(/class="hm-card id-card"/g) || []).length, IDEAS.length);
  assert.equal((h.match(/<summary>(?:План кроків|Step plan)<\/summary>/g) || []).length, IDEAS.length);
  for (const id of ["id-level", "id-topic", "id-actions"]) assert.ok(new RegExp(`id="${id}"[^>]* hidden`).test(h), id);
});
console.log("\nУсі перевірки сторінок «Студії» пройдено");
t("пошук шляху й структури даних: контейнери для JS, таблиця алгоритмів, керування приховані без JS", () => {
  const a = page("/maze"); assert.ok(a.includes('id="pf-grid"') && a.includes('id="pf-bar" hidden') && a.includes("st-table"));
  for (const k of ["BFS", "DFS", "A*"]) assert.ok(a.includes(k), k);
  const b = page("/structures"); for (const id of ["ds-stack-v", "ds-queue-v", "ds-tree-v", "ds-trav"]) assert.ok(b.includes(`id="${id}"`), id);
  assert.ok((b.match(/class="ds-ctl"[^>]*hidden/g) || []).length >= 3);
});
t("git-тренажер: контейнери, вісім місій і таблиця команд без JS, термінал прихований", () => {
  const h = page("/git-lab");
  for (const id of ["gx-term", "gx-graph", "gx-missions", "gx-prog"]) assert.ok(h.includes(`id="${id}"`), id);
  assert.ok(h.includes('id="gx-term" hidden')); assert.equal((h.match(/<li data-m="m\d"/g) || []).length, 8);
  for (const c of ["git init", "git merge", "git reset --hard HEAD~1"]) assert.ok(h.includes(c), c);
});
t("regex-квест: контейнери для JS, 15 пунктів без JS, шпаргалка, рівні прихованi до JS", () => {
  const h = page("/regex-quest");
  for (const id of ["rq-levels", "rq-card", "rq-prog"]) assert.ok(h.includes(`id="${id}"`), id);
  assert.ok(h.includes('id="rq-levels" role="group"') && /id="rq-levels"[^>]*hidden/.test(h)); assert.equal((h.match(/<ol class="rq-list">[\s\S]*?<\/ol>/)[0].match(/<li>/g) || []).length, 15);
  assert.ok(h.includes("st-table"));
});
