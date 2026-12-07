// Сторінка «Regex-квест» у Студії: розмітка (без DOM). Поведінка в regex-quest-mount.ts. Без JS читаються список рівнів і довідка.
import { tr } from "./i18n.ts";
import { cta } from "./platform-pages.ts";
import { more, top } from "./study-pages.ts";
import { LEVELS } from "./regex-quest-logic.ts";
import { esc } from "./util.ts";

const SYNTAX: readonly [string, string, string][] = [
  ["^  $", "Початок і кінець рядка", "Start and end of a line"], [".", "Будь-який символ", "Any character"], ["\\d  \\w  \\s", "Цифра, літера чи _, пропуск", "A digit, a letter or _, a space"],
  ["[abc]  [a-z]  [^abc]", "Клас символів: один із, діапазон, будь-який крім", "A character class: one of, a range, anything except"], ["?  *  +  {n,m}", "Скільки разів: 0-1, 0+, 1+, від n до m", "How many times: 0-1, 0+, 1+, n to m"],
  ["a|b  (ab)", "Вибір і група", "Choice and a group"], ["\\b", "Межа слова", "Word boundary"], ["(\\w)\\1", "Повтор групи (зворотне посилання)", "Repeating a group (backreference)"], ["(?=...)", "Перевірка наперед", "Lookahead"],
];

export const regexQuestHtml = (crumbs: string, btn: string): string => `${top(crumbs, "/regex-quest", "Regex-квест", "Regex quest", "П'ятнадцять рівнів: напишіть регулярний вираз, що підходить одним рядкам і не підходить іншим. Перевірка наживо, зірки за рівні без підказок.", "Fifteen levels: write a regular expression that matches some lines and not others. Live checking, stars for levels without hints.")}
  <section class="rq" id="rq" aria-labelledby="rq-h">
    <h2 class="section-title" id="rq-h">${tr("Рівні", "Levels")} <span class="rq-prog" id="rq-prog"></span></h2>
    <div class="rq-levels" id="rq-levels" role="group" aria-label="${tr("Вибір рівня", "Level picker")}" hidden></div>
    <div class="rq-card" id="rq-card" hidden></div>
    <noscript><p>${tr("Для квесту потрібен JavaScript.", "The quest needs JavaScript.")}</p></noscript>
    <ol class="rq-list">${LEVELS.map((l) => `<li><b>${esc(tr(l.uk, l.en))}</b>: ${esc(tr(l.goalUk, l.goalEn))}</li>`).join("")}</ol>
  </section>
  <section aria-labelledby="rq-s"><h2 class="section-title" id="rq-s">${tr("Шпаргалка", "Cheat sheet")}</h2>
    <div class="st-wrap"><table class="st-table"><thead><tr><th scope="col">${tr("Запис", "Syntax")}</th><th scope="col">${tr("Що означає", "What it means")}</th></tr></thead><tbody>${SYNTAX.map(([c, u, e]) => `<tr><th scope="row"><code>${esc(c)}</code></th><td>${tr(u, e)}</td></tr>`).join("")}</tbody></table></div>
    <p class="section-sub">${tr("Квест працює з регулярними виразами JavaScript. Небезпечні шаблони з вкладеними повторами блокуються, щоб сторінка не зависла.", "The quest uses JavaScript regular expressions. Dangerous patterns with nested repeats are blocked so the page cannot freeze.")}</p></section>
  ${more("/regex-quest")}
  ${cta(btn, tr("Регулярки стануть звичкою", "Regular expressions become second nature"), tr("У курсах ви застосуєте їх у справжніх завданнях: перевірка форм, пошук у тексті, розбір даних.", "In the courses you use them in real tasks: form validation, text search, data parsing."))}`;
