// Практичні завдання глави «Гілки й злиття» (уроки 22–32). Запускаються на сервері як скрипти Bash (runtime: "remote"), результат перевіряється за stdout.
// Скрипти самодостатні: репозиторій у тимчасовій папці (mktemp -d), автор задається локально, у виводі лише теми комітів, лічильники й статус (без хешів і дат).
import type { RemoteTask } from "../../../src/tasks/types.ts";
import { base, sh } from "./base.ts";

export const TASKS_04: readonly RemoteTask[] = [
  {
    ...base, id: "git-branch-pointer", lesson: "git/22", xp: 20,
    title: "Гілка як вказівник: HEAD і відставання",
    context: "Щоб упевнено працювати з гілками, треба розуміти, що це лише вказівник, який посувається разом із комітами. Тоді зникає страх перед створенням нових гілок.",
    brief: [
      "У репозиторії один коміт «Перший» у <code>main</code>. Виведіть вміст файла <code>.git/HEAD</code> (<code>cat .git/HEAD</code>).",
      "Створіть гілку <code>feature</code> (<code>git branch feature</code>), додайте до <code>f.txt</code> рядок і закомітьте «Другий». Якщо <code>main</code> і <code>feature</code> вказують на різні коміти, виведіть <code>feature відстала</code>, а потім тему коміту, на який вказує <code>feature</code> (<code>git log -1 --format=%s feature</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Перший"

# TODO 1: cat .git/HEAD
# TODO 2: git branch feature, новий коміт «Другий» у main, порівняння git rev-parse main і feature, git log -1 --format=%s feature
`,
    checks: [
      { on: "stdout", name: "HEAD вказує на main", has: "ref: refs/heads/main", hint: "У файлі .git/HEAD записано, на яку гілку вказує HEAD." },
      { on: "stdout", name: "feature лишилась на старому коміті", has: "feature відстала\nПерший", hint: "Новий коміт посунув main, а feature лишилась на коміті «Перший»." },
      { on: "stdout", name: "Увесь вивід точний", equals: "ref: refs/heads/main\nfeature відстала\nПерший", hint: "Порядок: вміст HEAD, повідомлення, тема коміту feature." },
      { on: "source", name: "Створено гілку командою git branch", matches: "git\\s+branch\\s+feature", hint: "Гілку створює git branch feature." },
    ],
  },
  {
    ...base, id: "git-switch-create", lesson: "git/23", xp: 20,
    title: "Створити гілку, закомітити й повернутись",
    context: "Щоденний цикл розробника: створити гілку завдання, закомітити роботу й повернутись у main. Робоча папка при цьому підлаштовується під гілку.",
    brief: [
      "У репозиторії є коміт у <code>main</code> із файлом <code>f.txt</code>. Створіть і перемкніться на гілку <code>feature</code> (<code>git switch -c feature</code>), додайте файл <code>g.txt</code> і закомітьте «Функція». Виведіть поточну гілку (<code>git branch --show-current</code>).",
      "Перемкніться назад на <code>main</code>, знову виведіть поточну гілку й список файлів (<code>ls</code>): файла з гілки <code>feature</code> тут бути не повинно.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"

# TODO 1: git switch -c feature, створіть g.txt, git commit, git branch --show-current
# TODO 2: git switch main, git branch --show-current, ls
`,
    checks: [
      { on: "stdout", name: "Спершу feature, потім main", has: "feature\nmain", hint: "git branch --show-current друкує назву поточної гілки." },
      { on: "stdout", name: "У main немає файла з feature", has: "main\nf.txt", hint: "Після повернення в main папка містить лише f.txt." },
      { on: "stdout", name: "Увесь вивід точний", equals: "feature\nmain\nf.txt", hint: "Гілка, гілка, список файлів." },
      { on: "source", name: "Використано switch -c", matches: "git\\s+switch\\s+(-q\\s+)?-c\\s+feature", hint: "Створює й перемикає git switch -c feature." },
    ],
  },
  {
    ...base, id: "git-branch-cleanup", lesson: "git/24", xp: 25,
    title: "Прибирання гілок: --merged, --no-merged і -d",
    context: "Після злиттів гілок стає багато. Команди --merged і --no-merged показують, які з них безпечно видаляти, а -d захищає від втрати незлитої роботи.",
    brief: [
      "Репозиторій має гілки <code>done</code> (уже включена в <code>main</code>) і <code>wip</code> (з незлитим комітом). Виведіть назви злитих гілок: <code>git branch --format='%(refname:short)' --merged</code> (параметр --format ставте перед --merged, бо --merged сприйме наступний аргумент як коміт).",
      "Потім виведіть <code>---</code> і назви незлитих гілок (<code>git branch --format='%(refname:short)' --no-merged</code>). Видаліть <code>done</code> командою <code>git branch -d done</code> і виведіть список гілок, які лишились (<code>git branch --format='%(refname:short)'</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Старт"
git branch done
git switch -q -c wip
echo 2 > g.txt && git add g.txt && git commit -q -m "Незлита робота"
git switch -q main

# TODO 1: git branch --format='%(refname:short)' --merged
# TODO 2: echo "---", git branch --format=... --no-merged, git branch -d done, git branch --format='%(refname:short)'
`,
    checks: [
      { on: "stdout", name: "Злиті гілки", has: "done\nmain\n---", hint: "--merged показує done і main: їхні коміти вже в поточній гілці." },
      { on: "stdout", name: "Незлита гілка й залишок", has: "---\nwip\nmain\nwip", hint: "Після --- йде wip, а після видалення done лишаються main і wip." },
      { on: "stdout", name: "Увесь вивід точний", equals: "done\nmain\n---\nwip\nmain\nwip", hint: "Злиті, роздільник, незлиті, гілки після видалення." },
      { on: "source", name: "Використано безпечне видалення -d", matches: "git\\s+branch\\s+-d\\s+done", hint: "Безпечно видаляє гілку git branch -d." },
    ],
  },
  {
    ...base, id: "git-detached-rescue", lesson: "git/25", xp: 25,
    title: "Detached HEAD: подивитись у минуле й урятувати коміт",
    context: "Перехід на старий коміт дозволяє подивитись, як виглядав проєкт раніше. Але нові коміти без гілки легко втратити, тож їх одразу прив'язують до гілки.",
    brief: [
      "У репозиторії три коміти. Перейдіть у відв'язаний стан на два коміти назад: <code>git switch --detach HEAD~2</code>. Виведіть вміст <code>f.txt</code> і кількість рядків виводу <code>git branch --show-current | wc -l</code> (0 означає, що гілки немає).",
      "Створіть файл <code>g.txt</code> і закомітьте «Експеримент». Збережіть коміт у гілці <code>rescue</code> (<code>git switch -c rescue</code>), поверніться в <code>main</code> і виведіть тему останнього коміту гілки <code>rescue</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3; do echo "$i" > f.txt; git add f.txt; git commit -q -m "Крок $i"; done

# TODO 1: git switch --detach HEAD~2, cat f.txt, git branch --show-current | wc -l
# TODO 2: коміт «Експеримент», git switch -c rescue, git switch main, git log -1 --format=%s rescue
`,
    checks: [
      { on: "stdout", name: "Стан двох комітів тому без гілки", has: "1\n0", hint: "Файл має зміст першого кроку, а гілки немає: wc -l дає 0." },
      { on: "stdout", name: "Коміт збережено в rescue", has: "Експеримент", hint: "Гілка rescue вказує на коміт «Експеримент»." },
      { on: "stdout", name: "Увесь вивід точний", equals: "1\n0\nЕксперимент", hint: "Вміст f.txt, 0, тема коміту гілки rescue." },
      { on: "source", name: "Використано --detach", matches: "--detach", hint: "Відв'язатися від гілки допомагає git switch --detach." },
    ],
  },
  {
    ...base, id: "git-fast-forward", lesson: "git/26", xp: 20,
    title: "Злиття з перемотуванням",
    context: "Якщо основна гілка не рухалась, злиття — це перестановка вказівника без нового коміту. Так виходить пряма історія без зайвих вузлів злиття.",
    brief: [
      "У репозиторії є гілка <code>feature</code> з одним новим комітом «Функція», а <code>main</code> не змінювалась. Перемкніться на <code>main</code> і злийте <code>feature</code> командою <code>git merge feature</code>.",
      "Виведіть теми всіх комітів (<code>git log --format=%s</code>) і кількість merge-комітів (<code>git rev-list --merges --count HEAD</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo 2 > g.txt && git add g.txt && git commit -q -m "Функція"

# TODO 1: git switch main, git merge feature
# TODO 2: git log --format=%s, git rev-list --merges --count HEAD
`,
    checks: [
      { on: "stdout", name: "У main з'явився коміт гілки", has: "Функція\nОснова", hint: "Після перемотування main містить коміти feature." },
      { on: "stdout", name: "Merge-комітів немає", has: "Основа\n0", hint: "Fast-forward не створює нового коміту: merge-комітів 0." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Функція\nОснова\n0", hint: "Теми комітів і кількість merge-комітів." },
      { on: "source", name: "Використано git merge", matches: "git\\s+merge\\s+(-q\\s+)?feature", hint: "Злиття виконує git merge feature." },
    ],
  },
  {
    ...base, id: "git-merge-commit", lesson: "git/27", xp: 25,
    title: "Merge-коміт: коли обидві гілки пішли вперед",
    context: "Коли гілки розійшлись, перемотування неможливе й Git створює merge-коміт із двома батьками. Його можна впізнати за кількістю батьків і лічильником merge-комітів.",
    brief: [
      "Гілки <code>main</code> і <code>feature</code> мають різні нові коміти. Злийте <code>feature</code> в <code>main</code> з повідомленням <code>Злий feature</code>: <code>git merge -m \"Злий feature\" feature</code>.",
      "Виведіть кількість слів у рядку <code>git rev-list --parents -1 HEAD</code> (коміт і його батьки), кількість merge-комітів і теми головної лінії <code>git log --first-parent --format=%s</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo 2 > g.txt && git add g.txt && git commit -q -m "Функція"
git switch -q main
echo 3 > h.txt && git add h.txt && git commit -q -m "Зміна в main"

# TODO 1: git merge -m "Злий feature" feature
# TODO 2: git rev-list --parents -1 HEAD | wc -w, git rev-list --merges --count HEAD, git log --first-parent --format=%s
`,
    checks: [
      { on: "stdout", name: "Коміт і два батьки — три слова", has: "3\n1", hint: "Merge-коміт має хеш і двох батьків: три слова; merge-комітів 1." },
      { on: "stdout", name: "Головна лінія", has: "Злий feature\nЗміна в main\nОснова", hint: "--first-parent іде лише першими батьками." },
      { on: "stdout", name: "Увесь вивід точний", equals: "3\n1\nЗлий feature\nЗміна в main\nОснова", hint: "Слова, merge-коміти, головна лінія." },
      { on: "source", name: "Повідомлення задано параметром -m", matches: "git\\s+merge\\s+(-q\\s+)?-m\\s+\"Злий feature\"", hint: "Повідомлення коміту злиття задає параметр -m." },
    ],
  },
  {
    ...base, id: "git-conflict-detect", lesson: "git/28", xp: 25,
    title: "Розпізнати конфлікт: статус і маркери",
    context: "Першим кроком до розв'язання є розпізнавання конфлікту: статус UU, перелік файлів і маркери в тексті. Це відразу показує масштаб проблеми.",
    brief: [
      "Гілки <code>main</code> і <code>feature</code> змінили один рядок у <code>f.txt</code>. Запустіть злиття <code>git merge feature</code> (воно завершиться помилкою, тож додайте <code>&gt; /dev/null || true</code>).",
      "Виведіть <code>git status --short</code>, потім перелік конфліктних файлів (<code>git diff --name-only --diff-filter=U</code>) і кількість маркерів початку конфлікту: <code>grep -c '^&lt;&lt;&lt;&lt;&lt;&lt;&lt;' f.txt</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "привіт" > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo "привіт із feature" > f.txt && git commit -q -am "feature"
git switch -q main
echo "привіт із main" > f.txt && git commit -q -am "main"

# TODO 1: git merge feature > /dev/null || true
# TODO 2: git status --short, git diff --name-only --diff-filter=U, grep -c '^<<<<<<<' f.txt
`,
    checks: [
      { on: "stdout", name: "Статус UU", has: "UU f.txt", hint: "UU означає, що обидві сторони змінили файл." },
      { on: "stdout", name: "Один маркер початку конфлікту", has: "f.txt\n1", hint: "grep -c рахує рядки, що починаються з <<<<<<<." },
      { on: "stdout", name: "Увесь вивід точний", equals: "UU f.txt\nf.txt\n1", hint: "Статус, конфліктний файл, кількість маркерів." },
      { on: "source", name: "Використано --diff-filter=U", matches: "--diff-filter=U", hint: "Лише конфліктні файли показує --diff-filter=U." },
    ],
  },
  {
    ...base, id: "git-conflict-resolve", lesson: "git/29", xp: 30,
    title: "Розв'язати конфлікт і завершити злиття",
    context: "Розв'язання конфлікту — це редагування файла, git add і коміт. Важливо, щоб у коміт не потрапили маркери, інакше код перестане збиратися.",
    brief: [
      "Гілки мають конфлікт у <code>f.txt</code>. Запустіть <code>git merge feature</code> (з <code>&gt; /dev/null || true</code>), потім перепишіть <code>f.txt</code> так, щоб лишились обидва рядки: <code>привіт із main</code> і <code>привіт із feature</code>.",
      "Додайте файл (<code>git add f.txt</code>), завершіть злиття <code>git commit -q --no-edit</code>. Виведіть кількість merge-комітів, вміст файла й кількість залишених маркерів: <code>grep -c '^&lt;&lt;&lt;&lt;&lt;&lt;&lt;' f.txt || true</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "привіт" > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo "привіт із feature" > f.txt && git commit -q -am "feature"
git switch -q main
echo "привіт із main" > f.txt && git commit -q -am "main"

# TODO 1: git merge feature > /dev/null || true, потім запишіть у f.txt два рядки без маркерів
# TODO 2: git add f.txt, git commit -q --no-edit, git rev-list --merges --count HEAD, cat f.txt, grep -c '^<<<<<<<' f.txt || true
`,
    checks: [
      { on: "stdout", name: "Злиття завершено merge-комітом", has: "1\nпривіт із main", hint: "Після коміту є один merge-коміт." },
      { on: "stdout", name: "Обидва рядки в файлі, маркерів немає", has: "привіт із feature\n0", hint: "Результат містить обидві версії, а маркерів 0." },
      { on: "stdout", name: "Увесь вивід точний", equals: "1\nпривіт із main\nпривіт із feature\n0", hint: "Merge-коміти, вміст файла, кількість маркерів." },
      { on: "source", name: "Використано git add і commit", matches: "git\\s+add\\s+f\\.txt[\\s\\S]*git\\s+commit", hint: "Після редагування файл додають і комітять." },
    ],
  },
  {
    ...base, id: "git-range-compare", lesson: "git/30", xp: 35,
    title: "Порівняння гілок: A..B і ahead/behind",
    context: "Перед злиттям хочеться знати, що принесе гілка і наскільки вона відстала. Діапазони A..B та A...B відповідають на це без гортання історії.",
    brief: [
      "Гілка <code>feature</code> має два коміти понад спільну основу, а <code>main</code> — один. Виведіть теми комітів, які є у <code>feature</code>, але немає в <code>main</code>: <code>git log --format=%s main..feature</code>.",
      "Потім виведіть <code>---</code> і пару чисел «лише в main / лише у feature»: <code>git rev-list --left-right --count main...feature | tr '\\t' ' '</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo 2 > a.txt && git add a.txt && git commit -q -m "feature: крок 1"
echo 3 > b.txt && git add b.txt && git commit -q -m "feature: крок 2"
git switch -q main
echo 4 > c.txt && git add c.txt && git commit -q -m "main: крок"

# TODO 1: git log --format=%s main..feature
# TODO 2: echo "---", git rev-list --left-right --count main...feature | tr '\t' ' '
`,
    checks: [
      { on: "stdout", name: "Коміти feature, яких немає в main", has: "feature: крок 2\nfeature: крок 1", hint: "main..feature показує те, що принесе гілка." },
      { on: "stdout", name: "Пара чисел ahead/behind", has: "---\n1 2", hint: "В main один унікальний коміт, у feature два." },
      { on: "stdout", name: "Увесь вивід точний", equals: "feature: крок 2\nfeature: крок 1\n---\n1 2", hint: "Теми комітів, роздільник, пара чисел." },
      { on: "source", name: "Використано --left-right", matches: "--left-right", hint: "Рахувати з обох боків допомагає --left-right --count." },
    ],
  },
  {
    ...base, id: "git-worktree", lesson: "git/31", xp: 35,
    title: "Друга робоча папка: git worktree",
    context: "Для термінового виправлення не обов'язково ховати незакінчену роботу: додаткова робоча папка тримає іншу гілку відкритою, а коміти спільні для всіх дерев.",
    brief: [
      "У репозиторії є коміт «Основа». Створіть шлях <code>wt=$(mktemp -d)/hotfix</code> і додайте дерево командою <code>git worktree add -q \"$wt\" -b fix-login</code>.",
      "У новому дереві (<code>cd \"$wt\"</code>) створіть <code>fix.txt</code> і закомітьте «Виправ вхід». Потім поверніться в основну папку й виведіть тему останнього коміту гілки <code>fix-login</code> та кількість дерев (<code>git worktree list | wc -l</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
main_dir=$(pwd)

# TODO 1: wt=$(mktemp -d)/hotfix, git worktree add -q "$wt" -b fix-login
# TODO 2: у "$wt" створіть fix.txt і закомітьте «Виправ вхід»; потім cd "$main_dir", git log -1 --format=%s fix-login, git worktree list | wc -l
`,
    checks: [
      { on: "stdout", name: "Коміт із додаткового дерева видно в сховищі", has: "Виправ вхід", hint: "Сховище спільне: гілка fix-login уже містить новий коміт." },
      { on: "stdout", name: "Два робочі дерева", has: "Виправ вхід\n2", hint: "git worktree list показує основну папку й додаткову." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Виправ вхід\n2", hint: "Тема коміту й кількість дерев." },
      { on: "source", name: "Використано git worktree add", matches: "git\\s+worktree\\s+add", hint: "Додаткову папку створює git worktree add." },
    ],
  },
  {
    ...base, id: "git-rerere", lesson: "git/32", xp: 40,
    title: "rerere: повторне злиття без повторного розв'язання",
    context: "Коли той самий конфлікт доводиться розв'язувати знову (довга гілка, репетиція злиття), rerere робить це за вас, а ви лише перевіряєте результат.",
    brief: [
      "Гілки мають конфлікт у <code>f.txt</code>. Увімкніть <code>git config rerere.enabled true</code>, злийте <code>feature</code> (з <code>&gt; /dev/null 2&gt;&amp;1 || true</code>), розв'яжіть конфлікт, записавши в файл <code>A і B</code>, і закомітьте <code>git commit -q --no-edit</code>.",
      "Скасуйте злиття: <code>git reset -q --hard HEAD~1</code> і знову злийте <code>feature</code>. Виведіть вміст <code>f.txt</code> і кількість маркерів конфлікту (<code>grep -c '^&lt;&lt;&lt;&lt;&lt;&lt;&lt;' f.txt || true</code>): rerere має відтворити розв'язання.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "привіт" > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo "A" > f.txt && git commit -q -am "feature"
git switch -q main
echo "B" > f.txt && git commit -q -am "main"

# TODO 1: git config rerere.enabled true, злиття з конфліктом, розв'язання «A і B», коміт
# TODO 2: git reset -q --hard HEAD~1, ще раз git merge feature, потім cat f.txt і grep -c '^<<<<<<<' f.txt || true
`,
    checks: [
      { on: "stdout", name: "Розв'язання відтворено", has: "A і B", hint: "rerere підставила записане розв'язання в f.txt." },
      { on: "stdout", name: "Маркерів у файлі немає", has: "A і B\n0", hint: "Після повторного злиття маркерів конфлікту лишилось 0." },
      { on: "stdout", name: "Увесь вивід точний", equals: "A і B\n0", hint: "Вміст файла й кількість маркерів." },
      { on: "source", name: "Увімкнено rerere", matches: "rerere\\.enabled\\s+true", hint: "rerere вмикає git config rerere.enabled true." },
    ],
  },
];
