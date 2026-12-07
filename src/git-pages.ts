// Сторінка «Git-тренажер» у Студії: розмітка (без DOM). Поведінка в git-mount.ts. Без JS читається пояснення й таблиця команд.
import { tr } from "./i18n.ts";
import { cta } from "./platform-pages.ts";
import { more, top } from "./study-pages.ts";
import { MISSIONS } from "./git-logic.ts";
import { esc } from "./util.ts";

const CMDS: readonly [string, string, string, string][] = [
  ["git init", "git init", "Створює порожній репозиторій.", "Creates an empty repository."],
  ["git status", "git status", "Показує поточну гілку, індекс і незакомічені зміни.", "Shows the current branch, the index and uncommitted changes."],
  ["git add <файл>", "git add <file>", "Кладе зміни файлу в індекс, тобто готує їх до коміту.", "Puts a file's changes in the index, getting them ready to commit."],
  ["git commit -m \"текст\"", "git commit -m \"text\"", "Робить знімок індексу й додає його в історію.", "Takes a snapshot of the index and adds it to the history."],
  ["git branch <ім'я>", "git branch <name>", "Створює нову гілку на поточному коміті.", "Creates a new branch at the current commit."],
  ["git switch <гілка>", "git switch <branch>", "Переходить на гілку; з -c ще й створює її.", "Moves to a branch; with -c it also creates it."],
  ["git merge <гілка>", "git merge <branch>", "Зливає гілку в поточну: перемотуванням або комітом злиття.", "Merges a branch into the current one: fast-forward or a merge commit."],
  ["git log --oneline", "git log --oneline", "Показує історію одним рядком на коміт.", "Shows the history, one line per commit."],
  ["git reset --hard HEAD~1", "git reset --hard HEAD~1", "Відкочує гілку на коміт назад і викидає зміни.", "Moves the branch back one commit and discards changes."],
];

export const gitLabHtml = (crumbs: string, btn: string): string => `${top(crumbs, "/git-lab", "Git-тренажер", "Git trainer", "Безпечний термінал з git: пишіть команди, дивіться, як росте граф комітів і гілок, і проходьте місії від init до злиття.", "A safe git terminal: type commands, watch the commit and branch graph grow and complete missions from init to merge.")}
  <section class="gx" id="gx" aria-labelledby="gx-h">
    <h2 class="section-title" id="gx-h">${tr("Термінал", "Terminal")}</h2>
    <div class="gx-term" id="gx-term" hidden>
      <div class="gx-out" id="gx-out" role="log" aria-live="polite" tabindex="0"></div>
      <form class="gx-form" id="gx-form" autocomplete="off"><label for="gx-in" class="gx-prompt" id="gx-prompt">$</label><input id="gx-in" class="gx-in" type="text" spellcheck="false" autocapitalize="off" autocorrect="off" enterkeyhint="send" aria-label="${tr("Команда", "Command")}" placeholder="${tr("введіть команду, наприклад help", "type a command, for example help")}"></form>
    </div>
    <div class="gx-chips" id="gx-chips" hidden aria-label="${tr("Швидкі команди", "Quick commands")}"></div>
    <div class="ty-actions" id="gx-actions" hidden><button class="btn small ghost" id="gx-reset" type="button">${tr("Почати спочатку", "Start over")}</button></div>
    <noscript><p>${tr("Для тренажера потрібен JavaScript.", "The trainer needs JavaScript.")}</p></noscript>
  </section>
  <section aria-labelledby="gx-g"><h2 class="section-title" id="gx-g">${tr("Граф комітів", "Commit graph")}</h2>
    <div class="gx-graph" id="gx-graph" role="img" aria-label="${tr("Граф комітів і гілок", "Commit and branch graph")}"><p class="dash-muted">${tr("Граф з'явиться після першого коміту.", "The graph appears after the first commit.")}</p></div>
  </section>
  <section aria-labelledby="gx-m"><h2 class="section-title" id="gx-m">${tr("Місії", "Missions")} <span class="gx-prog" id="gx-prog">0 / ${MISSIONS.length}</span></h2>
    <ol class="gx-missions" id="gx-missions">${MISSIONS.map((m) => `<li data-m="${m.id}"><span class="gx-ck" aria-hidden="true">○</span><span>${tr(m.uk, m.en)}</span></li>`).join("")}</ol>
    <p class="gx-hint" id="gx-hint" role="status" hidden></p>
  </section>
  <section aria-labelledby="gx-c"><h2 class="section-title" id="gx-c">${tr("Основні команди", "Core commands")}</h2>
    <div class="st-wrap"><table class="st-table"><thead><tr><th scope="col">${tr("Команда", "Command")}</th><th scope="col">${tr("Що робить", "What it does")}</th></tr></thead><tbody>${CMDS.map(([c, ce, u, e]) => `<tr><th scope="row"><code>${esc(tr(c, ce))}</code></th><td>${tr(u, e)}</td></tr>`).join("")}</tbody></table></div>
    <p class="section-sub">${tr("Це навчальна модель: вона не торкається ваших файлів, а вивід команд повторює справжній git, тож навичка переноситься на реальний термінал.", "This is a teaching model: it never touches your files, and the command output mirrors real git, so the skill carries over to a real terminal.")}</p></section>
  ${more("/git-lab")}
  ${cta(btn, tr("Git потрібен кожному розробнику", "Every developer needs git"), tr("У курсах ви працюватимете з реальними проєктами й історією змін.", "In the courses you work with real projects and change history."))}`;
