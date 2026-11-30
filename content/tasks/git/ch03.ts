// Практичні завдання глави «Індекс, staging і .gitignore» (уроки 15–21). Запускаються на сервері як скрипти Bash (runtime: "remote"), результат перевіряється за stdout.
// Скрипти самодостатні: репозиторій у тимчасовій папці (mktemp -d), автор задається локально, у виводі лише теми комітів, лічильники й статус (без хешів і дат).
import type { RemoteTask } from "../../../src/tasks/types.ts";
import { base, sh } from "./base.ts";

export const TASKS_03: readonly RemoteTask[] = [
  {
    ...base, id: "git-three-areas", lesson: "git/15", xp: 20,
    title: "Три області: проіндексували, а потім змінили знову",
    context: "Запис MM у статусі — одна з найчастіших причин, що частина змін «загубилась» у коміті. Розуміння трьох областей допомагає завжди знати, що саме потрапить у наступний коміт.",
    brief: [
      "Файл <code>a.txt</code> уже закомічено зі змістом <code>v1</code>. Запишіть у нього <code>v2</code>, додайте в індекс, потім запишіть <code>v3</code> (без нового <code>git add</code>) і виведіть <code>git status --short</code>.",
      "Закомітьте командою <code>git commit -q -m \"Зафіксуй v2\"</code>. Потім виведіть вміст файла в коміті (<code>git show HEAD:a.txt</code>) і вміст файла в робочій папці (<code>cat a.txt</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo v1 > a.txt && git add a.txt && git commit -q -m "Старт"

# TODO 1: echo v2 > a.txt, git add a.txt, echo v3 > a.txt, потім git status --short
# TODO 2: git commit -q -m "Зафіксуй v2", git show HEAD:a.txt, cat a.txt
`,
    checks: [
      { on: "stdout", name: "Статус MM", has: "MM a.txt", hint: "Після add і нової зміни файл має зміни і в індексі, і в папці: MM." },
      { on: "stdout", name: "У коміт потрапила версія v2", has: "v2\nv3", hint: "git show HEAD:a.txt друкує v2, а cat a.txt друкує v3." },
      { on: "stdout", name: "Увесь вивід точний", equals: "MM a.txt\nv2\nv3", hint: "Порядок: статус, вміст у коміті, вміст у папці." },
      { on: "source", name: "Використано git add", matches: "git\\s+add\\s+a\\.txt", hint: "Версію v2 в індекс переносить git add a.txt." },
    ],
  },
  {
    ...base, id: "git-add-select", lesson: "git/16", xp: 20,
    title: "Вибіркове індексування: add -u і add -A",
    context: "Різниця між add -u і add -A вирішує, чи потраплять у коміт нові файли. Не знаючи її, легко забути новий файл або, навпаки, зачепити зайве.",
    brief: [
      "Репозиторій має відстежуваний <code>a.txt</code> зі змінами та новий неслідкований <code>new.txt</code>. Виконайте <code>git add -u</code> і виведіть <code>git status --short</code>.",
      "Потім виконайте <code>git add -A</code> і ще раз виведіть <code>git status --short</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo a > a.txt && git add a.txt && git commit -q -m "Старт"
echo a2 >> a.txt
echo new > new.txt

# TODO 1: git add -u, потім git status --short
# TODO 2: git add -A, потім git status --short
`,
    checks: [
      { on: "stdout", name: "Після add -u новий файл ще не відстежується", has: "M  a.txt\n?? new.txt", hint: "git add -u індексує лише відстежувані файли: нові лишаються ??." },
      { on: "stdout", name: "Після add -A усе в індексі", has: "M  a.txt\nA  new.txt", hint: "git add -A індексує й нові файли." },
      { on: "stdout", name: "Увесь вивід точний", equals: "M  a.txt\n?? new.txt\nM  a.txt\nA  new.txt", hint: "Два статуси: після add -u й після add -A." },
      { on: "source", name: "Використано add -u і add -A", matches: "git\\s+add\\s+-u[\\s\\S]*git\\s+add\\s+-A", hint: "Спершу git add -u, потім git add -A." },
    ],
  },
  {
    ...base, id: "git-unstage-file", lesson: "git/17", xp: 20,
    title: "Зняти зайвий файл з індексу",
    context: "Після git add . в індексі часто опиняється зайве: лог чи файл налагодження. Знати, як зняти файл з індексу, не втративши його, — базова навичка, що рятує від поганих комітів.",
    brief: [
      "Репозиторій має змінений <code>a.txt</code> і неслідкований <code>debug.log</code>, і обидва вже додані командою <code>git add .</code>. Зніміть з індексу лише <code>debug.log</code>: <code>git restore --staged debug.log</code>.",
      "Виведіть <code>git status --short</code>, а потім вміст файла <code>debug.log</code> (<code>cat debug.log</code>): він має лишитись на диску.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo a > a.txt && git add a.txt && git commit -q -m "Старт"
echo a2 >> a.txt
echo debug > debug.log
git add .

# TODO 1: git restore --staged debug.log
# TODO 2: git status --short, потім cat debug.log
`,
    checks: [
      { on: "stdout", name: "a.txt в індексі, debug.log ні", has: "M  a.txt\n?? debug.log", hint: "Після restore --staged debug.log знову неслідкований, a.txt лишається проіндексованим." },
      { on: "stdout", name: "Файл debug.log лишився на диску", has: "debug", hint: "restore --staged не видаляє файл: cat debug.log друкує його вміст." },
      { on: "stdout", name: "Увесь вивід точний", equals: "M  a.txt\n?? debug.log\ndebug", hint: "Спершу статус, потім вміст debug.log." },
      { on: "source", name: "Використано restore --staged", matches: "git\\s+restore\\s+--staged\\s+debug\\.log", hint: "Файл знімають з індексу командою git restore --staged." },
    ],
  },
  {
    ...base, id: "git-ignore-rules", lesson: "git/18", xp: 25,
    title: "Правила .gitignore: шаблони, папка й виняток",
    context: "Усе зайве (логи, збірка, тимчасові файли) має ігноруватись одним охайним файлом правил. Виняток через знак оклику допомагає лишити один потрібний лог, а check-ignore пояснює, чому файл ігнорується.",
    brief: [
      "У репозиторії лежать <code>app.log</code>, <code>keep.log</code>, <code>cache.tmp</code>, <code>build/out.js</code> і <code>main.sh</code>. Створіть <code>.gitignore</code> із правилами: <code>*.log</code>, <code>!keep.log</code>, <code>*.tmp</code> і <code>build/</code> (кожне з нового рядка).",
      "Виведіть <code>git status --short</code>, а потім команду <code>git check-ignore app.log</code>: вона друкує шлях, якщо файл ігнорується.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > app.log && echo 2 > keep.log && echo 3 > cache.tmp && echo 4 > main.sh
mkdir build && echo 5 > build/out.js

# TODO 1: створіть .gitignore із правилами *.log, !keep.log, *.tmp, build/
# TODO 2: git status --short, потім git check-ignore app.log
`,
    checks: [
      { on: "stdout", name: "Видно лише потрібні файли", has: "?? .gitignore\n?? keep.log\n?? main.sh", hint: "Ігноруються app.log, cache.tmp і build/, а keep.log повертає виняток із знаком оклику." },
      { on: "stdout", name: "check-ignore називає проігнорований файл", has: "app.log", hint: "git check-ignore app.log друкує шлях, якщо правило його ігнорує." },
      { on: "stdout", name: "Увесь вивід точний", equals: "?? .gitignore\n?? keep.log\n?? main.sh\napp.log", hint: "Статус, потім результат git check-ignore." },
      { on: "source", name: "У правилах є виняток", matches: "!keep\\.log", hint: "Виняток записують як !keep.log." },
    ],
  },
  {
    ...base, id: "git-rm-mv", lesson: "git/19", xp: 25,
    title: "git rm, git mv і rm --cached в одному коміті",
    context: "Видалення, перейменування й зняття з відстеження — три різні дії з різними наслідками для диска. Статус показує, що саме Git запише в коміт, тож його варто перевіряти перед фіксацією.",
    brief: [
      "Репозиторій має <code>a.txt</code>, <code>b.txt</code> і <code>secret.env</code>. Видаліть <code>a.txt</code> командою <code>git rm</code>, перейменуйте <code>b.txt</code> у <code>c.txt</code> командою <code>git mv</code>, а <code>secret.env</code> зніміть із відстеження через <code>git rm --cached</code>.",
      "Виведіть <code>git status --short</code>, а потім перевірте, що <code>secret.env</code> лишився на диску (<code>ls secret.env</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
printf 'один\nдва\nтри\nчотири\n' > a.txt
printf 'Земля\nМісяць\nСонце\nЗорі\n' > b.txt
printf 'ключ=1\n' > secret.env
git add . && git commit -q -m "Старт"

# TODO 1: git rm a.txt, git mv b.txt c.txt, git rm --cached secret.env
# TODO 2: git status --short, потім ls secret.env
`,
    checks: [
      { on: "stdout", name: "Видалено a.txt", has: "D  a.txt", hint: "git rm видаляє файл з диска й індексує видалення: D у першій колонці." },
      { on: "stdout", name: "secret.env знято з відстеження, але лишився", has: "secret.env\n", hint: "Після git rm --cached файл неслідкований (??) і лишається на диску." },
      { on: "stdout", name: "Перейменування b.txt на c.txt", matches: "R\\s+b\\.txt -> c\\.txt", hint: "git mv b.txt c.txt індексує перейменування: R b.txt -> c.txt." },
      { on: "source", name: "Використано git rm --cached", matches: "git\\s+rm\\s+(-q\\s+)?--cached\\s+secret\\.env", hint: "Зняття з відстеження без видалення з диска — git rm --cached." },
    ],
  },
  {
    ...base, id: "git-add-patch", lesson: "git/20", xp: 40,
    title: "Часткові коміти: add -p і два окремі коміти",
    context: "Дві різні правки в одному файлі краще зафіксувати окремими комітами. Git add -p дозволяє вибрати шматки, а решта лишається в робочій папці для наступного коміту.",
    brief: [
      "У файлі <code>f.txt</code> змінено другий і дев'ятнадцятий рядки. Через <code>printf 'y\\nn\\n' | git add -p f.txt</code> проіндексуйте лише перший шматок (відповіді <code>y</code> і <code>n</code>) і закомітьте його з повідомленням <code>Виправ другий рядок</code>.",
      "Виведіть тему останнього коміту (<code>git log -1 --format=%s</code>), потім файли, що лишились незафіксованими (<code>git diff --name-only</code>), і кількість доданих рядків у них: <code>git diff | grep -c '^+[^+]'</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
seq 1 20 > f.txt && git add f.txt && git commit -q -m "Старт"
sed -i '2s/.*/ДВА/' f.txt
sed -i '19s/.*/ДЕВЯТНАДЦЯТЬ/' f.txt

# TODO 1: printf 'y\nn\n' | git add -p f.txt > /dev/null, потім git commit -q -m "Виправ другий рядок"
# TODO 2: git log -1 --format=%s, git diff --name-only, git diff | grep -c '^+[^+]'
`,
    checks: [
      { on: "stdout", name: "Закомічено лише другий рядок", has: "Виправ другий рядок", hint: "Перший шматок вибирає відповідь y, другий пропускає відповідь n." },
      { on: "stdout", name: "Дев'ятнадцятий рядок лишився в папці", has: "f.txt\n1", hint: "git diff --name-only показує f.txt, а в diff лишився один доданий рядок." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Виправ другий рядок\nf.txt\n1", hint: "Тема коміту, файли в diff, кількість доданих рядків." },
      { on: "source", name: "Використано add -p", matches: "git\\s+add\\s+-p", hint: "Вибіркове індексування вмикає git add -p." },
    ],
  },
  {
    ...base, id: "git-ls-files", lesson: "git/21", xp: 35,
    title: "Що знає індекс: ls-files і неслідковані файли",
    context: "Скрипти збірки та перевірок часто потребують списку файлів проєкту. ls-files надає його швидко, враховує .gitignore й відрізняє відстежувані файли від неслідкованих.",
    brief: [
      "У репозиторії закомічено <code>.gitignore</code>, <code>a.txt</code> і <code>src/b.txt</code>; ще є неслідкований <code>n.txt</code> і ігнорований <code>x.log</code>. Виведіть усі відстежувані файли: <code>git ls-files</code>.",
      "Потім виведіть рядок <code>---</code> і неслідковані файли без ігнорованих: <code>git ls-files --others --exclude-standard</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo '*.log' > .gitignore
mkdir src && echo a > a.txt && echo b > src/b.txt
git add . && git commit -q -m "Старт"
echo n > n.txt && echo x > x.log

# TODO 1: git ls-files
# TODO 2: echo "---", потім git ls-files --others --exclude-standard
`,
    checks: [
      { on: "stdout", name: "Відстежувані файли", has: ".gitignore\na.txt\nsrc/b.txt", hint: "git ls-files друкує відстежувані файли в алфавітному порядку." },
      { on: "stdout", name: "Неслідкований файл без ігнорованих", has: "---\nn.txt", hint: "--others --exclude-standard показує n.txt, але не x.log." },
      { on: "stdout", name: "Увесь вивід точний", equals: ".gitignore\na.txt\nsrc/b.txt\n---\nn.txt", hint: "Відстежувані файли, рядок ---, неслідковані файли." },
      { on: "source", name: "Використано --others", matches: "--others", hint: "Неслідковані файли показує git ls-files --others." },
    ],
  },
];
