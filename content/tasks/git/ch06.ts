// Практичні завдання глави «Скасування й відновлення» (уроки 41–49). Запускаються на сервері як скрипти Bash (runtime: "remote"), результат перевіряється за stdout.
// Скрипти самодостатні: репозиторій у тимчасовій папці (mktemp -d), автор задається локально, у виводі лише теми комітів, лічильники й статус (без хешів і дат).
import type { RemoteTask } from "../../../src/tasks/types.ts";
import { base, sh } from "./base.ts";

export const TASKS_06: readonly RemoteTask[] = [
  {
    ...base, id: "git-restore-source", lesson: "git/41", xp: 20,
    title: "restore: відкинути зміни й дістати стару версію",
    context: "Відкат незакоміченого та повернення старої версії одного файла — найчастіші дії після невдалого експерименту. Обидві виконує restore, не чіпаючи решти проєкту.",
    brief: [
      "Файл <code>a.txt</code> змінено й не закомічено, а <code>doc.txt</code> має три версії в історії. Відкиньте зміни в <code>a.txt</code> (<code>git restore a.txt</code>) і поверніть <code>doc.txt</code> до стану двох комітів тому: <code>git restore --source=HEAD~2 doc.txt</code>.",
      "Виведіть вміст <code>a.txt</code>, вміст <code>doc.txt</code> і кількість рядків короткого статусу (<code>git status --short | wc -l</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "стабільно" > a.txt && echo "версія 1" > doc.txt && git add . && git commit -q -m "Версія 1"
echo "версія 2" > doc.txt && git commit -q -am "Версія 2"
echo "версія 3" > doc.txt && git commit -q -am "Версія 3"
echo "експеримент" > a.txt

# TODO 1: git restore a.txt, git restore --source=HEAD~2 doc.txt
# TODO 2: cat a.txt, cat doc.txt, git status --short | wc -l
`,
    checks: [
      { on: "stdout", name: "a.txt повернуто до коміту", has: "стабільно", hint: "git restore a.txt відкидає незакомічені зміни." },
      { on: "stdout", name: "doc.txt зі старої версії", has: "стабільно\nверсія 1", hint: "--source=HEAD~2 бере файл із коміту двома кроками раніше." },
      { on: "stdout", name: "Увесь вивід точний", equals: "стабільно\nверсія 1\n1", hint: "Вміст a.txt, вміст doc.txt, один змінений файл у статусі." },
      { on: "source", name: "Використано --source", matches: "--source=HEAD~2", hint: "Стару версію файла бере restore --source." },
    ],
  },
  {
    ...base, id: "git-reset-modes", lesson: "git/42", xp: 25,
    title: "Три режими reset: --soft, --mixed, --hard",
    context: "Режими reset відрізняються тим, що лишається від скасованого коміту: індекс, файли в папці чи нічого. Розуміючи це, ви обираєте режим під задачу, а не навмання.",
    brief: [
      "Репозиторій має три коміти (кожен додає свій файл: <code>a.txt</code>, <code>b.txt</code>, <code>c.txt</code>). Скасуйте останній коміт у режимі <code>--soft</code> (<code>git reset -q --soft HEAD~1</code>) і виведіть <code>git status --short</code>.",
      "Закомітьте знову («Третій знову»), скасуйте режимом <code>--mixed</code> і виведіть статус. Потім додайте <code>c.txt</code>, закомітьте «Третій», скасуйте режимом <code>--hard</code>, виведіть <code>ls</code> і теми комітів.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > a.txt && git add a.txt && git commit -q -m "Перший"
echo 2 > b.txt && git add b.txt && git commit -q -m "Другий"
echo 3 > c.txt && git add c.txt && git commit -q -m "Третій"

# TODO 1: git reset -q --soft HEAD~1, git status --short
# TODO 2: git commit -q -m "Третій знову", git reset -q --mixed HEAD~1, git status --short
# TODO 3: git add c.txt, git commit -q -m "Третій", git reset -q --hard HEAD~1, ls, git log --format=%s
`,
    checks: [
      { on: "stdout", name: "soft лишає файл в індексі, mixed у папці", has: "A  c.txt\n?? c.txt", hint: "Після --soft c.txt проіндексований (A), після --mixed неслідкований (??)." },
      { on: "stdout", name: "hard прибирає файл і коміт", has: "a.txt\nb.txt\nДругий\nПерший", hint: "Після --hard c.txt зникає, лишається два коміти." },
      { on: "stdout", name: "Увесь вивід точний", equals: "A  c.txt\n?? c.txt\na.txt\nb.txt\nДругий\nПерший", hint: "Статус після soft, статус після mixed, ls і історія після hard." },
      { on: "source", name: "Використано всі три режими", matches: "--soft[\\s\\S]*--mixed[\\s\\S]*--hard", hint: "Потрібні режими --soft, --mixed і --hard." },
    ],
  },
  {
    ...base, id: "git-revert-pushed", lesson: "git/43", xp: 25,
    title: "Скасувати відправлений коміт через revert",
    context: "Хибний коміт вже на сервері, тому історію не переписують: створюють revert-коміт і відправляють звичайним push. Колеги отримають виправлення звичайним pull.",
    brief: [
      "Хибний коміт «Хибна зміна» уже відправлений на сервер. Скасуйте його: <code>git revert --no-edit HEAD</code> і відправте <code>git push -q origin main</code>.",
      "Виведіть кількість комітів на сервері (<code>git --git-dir=\"$srv/origin.git\" log --format=%s main | wc -l</code>), вміст <code>f.txt</code> і перші шість символів теми останнього коміту: <code>git log -1 --format=%s | cut -c1-6</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
git config pull.rebase false
echo "добре" > f.txt && git add f.txt && git commit -q -m "Робочий стан"
echo "поломка" >> f.txt && git commit -q -am "Хибна зміна"
git push -q -u origin main

# TODO 1: git revert --no-edit HEAD > /dev/null, git push -q origin main
# TODO 2: git --git-dir="$srv/origin.git" log --format=%s main | wc -l, cat f.txt, git log -1 --format=%s | cut -c1-6
`,
    checks: [
      { on: "stdout", name: "Історія виросла до трьох комітів", has: "3\nдобре", hint: "На сервері коміти: «Робочий стан», «Хибна зміна» і revert." },
      { on: "stdout", name: "Остання тема починається з Revert", has: "добре\nRevert", hint: "Повідомлення revert-коміту починається зі слова Revert." },
      { on: "stdout", name: "Увесь вивід точний", equals: "3\nдобре\nRevert", hint: "Кількість комітів, вміст файла, початок теми." },
      { on: "source", name: "Використано git revert", matches: "git\\s+revert", hint: "Безпечно скасовує git revert." },
    ],
  },
  {
    ...base, id: "git-amend-fix", lesson: "git/44", xp: 20,
    title: "amend: виправити повідомлення й додати забутий файл",
    context: "Одним amend можна виправити повідомлення й додати файл, який забули, не створюючи зайвих комітів. Працює лише для останнього, ще не відправленого коміту.",
    brief: [
      "Є коміт «Допис фічі» з файлом <code>a.txt</code>, а файл <code>b.txt</code> уже в індексі. Замініть коміт: <code>git commit -q --amend -m \"Додай a.txt і b.txt\"</code>.",
      "Виведіть теми комітів, їх кількість (<code>git rev-list --count HEAD</code>) і імена файлів останнього коміту: <code>git show --name-only --format= HEAD</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > a.txt && git add a.txt && git commit -q -m "Допис фічі"
echo 2 > b.txt && git add b.txt

# TODO 1: git commit -q --amend -m "Додай a.txt і b.txt"
# TODO 2: git log --format=%s, git rev-list --count HEAD, git show --name-only --format= HEAD
`,
    checks: [
      { on: "stdout", name: "Повідомлення виправлено", has: "Додай a.txt і b.txt", hint: "amend замінює повідомлення останнього коміту." },
      { on: "stdout", name: "Коміт один, файли обидва", has: "1\na.txt\nb.txt", hint: "Нового коміту не з'явилось, а b.txt потрапив у той самий." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Додай a.txt і b.txt\n1\na.txt\nb.txt", hint: "Тема, кількість комітів, файли." },
      { on: "source", name: "Використано --amend", matches: "--amend", hint: "Останній коміт змінює git commit --amend." },
    ],
  },
  {
    ...base, id: "git-clean-safe", lesson: "git/45", xp: 25,
    title: "git clean: репетиція й прибирання",
    context: "Видалення неслідкованих файлів незворотне, тож спершу завжди репетиція -n. Ігноровані файли за замовчуванням лишаються, і це теж варто знати.",
    brief: [
      "У папці є неслідкований <code>draft.txt</code>, неслідкована тека <code>tmp/</code> і ігнорований <code>run.log</code>. Виведіть репетицію прибирання <code>git clean -nd</code>.",
      "Потім виконайте справжнє прибирання <code>git clean -fdq</code> і виведіть <code>ls</code>: має лишитись відстежуваний файл і ігнорований лог.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && echo "*.log" > .gitignore && git add . && git commit -q -m "Старт"
echo "чернетка" > draft.txt
mkdir tmp && echo 1 > tmp/out.o
echo "лог" > run.log

# TODO 1: git clean -nd
# TODO 2: git clean -fdq, ls
`,
    checks: [
      { on: "stdout", name: "Репетиція показує, що буде видалено", has: "Would remove draft.txt\nWould remove tmp/", hint: "git clean -nd лише перелічує, нічого не видаляючи." },
      { on: "stdout", name: "Лишились відстежуваний і ігнорований файли", has: "f.txt\nrun.log", hint: "Ігнорований run.log clean за замовчуванням не чіпає." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Would remove draft.txt\nWould remove tmp/\nf.txt\nrun.log", hint: "Репетиція, потім ls після прибирання." },
      { on: "source", name: "Спершу -n, потім -f", matches: "git\\s+clean\\s+-nd[\\s\\S]*git\\s+clean\\s+-fd", hint: "Починайте з git clean -nd, а потім виконуйте git clean -fdq." },
    ],
  },
  {
    ...base, id: "git-reflog-recover", lesson: "git/46", xp: 25,
    title: "reflog: повернути коміти після reset --hard",
    context: "Reset --hard здається незворотним, але reflog пам'ятає, де був HEAD. Це один із найкорисніших навичок для впевненої роботи з Git.",
    brief: [
      "Репозиторій має три коміти «Крок 1» … «Крок 3». Виконайте <code>git reset -q --hard HEAD~2</code> і виведіть теми комітів: лишився один.",
      "Поверніть усе, скориставшись reflog: <code>git reset -q --hard HEAD@{1}</code>, і ще раз виведіть теми комітів.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3; do echo "$i" > f.txt; git add f.txt; git commit -q -m "Крок $i"; done

# TODO 1: git reset -q --hard HEAD~2, git log --format=%s
# TODO 2: git reset -q --hard HEAD@{1}, git log --format=%s
`,
    checks: [
      { on: "stdout", name: "Після reset --hard лишився один коміт", has: "Крок 1\nКрок 3", hint: "Спершу друкується єдиний коміт, потім повна історія." },
      { on: "stdout", name: "Історію відновлено", has: "Крок 3\nКрок 2\nКрок 1", hint: "HEAD@{1} вказує на коміт до reset." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Крок 1\nКрок 3\nКрок 2\nКрок 1", hint: "Історія після reset і після відновлення." },
      { on: "source", name: "Використано HEAD@{1}", matches: "HEAD@\\{1\\}", hint: "Повертає стан запис reflog HEAD@{1}." },
    ],
  },
  {
    ...base, id: "git-remove-secret", lesson: "git/47", xp: 40,
    title: "Прибрати секретний файл із усієї історії",
    context: "Секрет, що потрапив у коміт, лишається в історії, навіть якщо файл видалили пізніше. Переписування історії прибирає його з усіх комітів, а перевірка пошуком підтверджує результат.",
    brief: [
      "У репозиторії три коміти, і в другому з'явився файл <code>secret.env</code> зі значенням <code>abc123</code>. Виведіть кількість комітів, що додали або прибрали цей рядок: <code>git log -S'abc123' --all --format=%s | wc -l</code>.",
      "Перепишіть історію: <code>export FILTER_BRANCH_SQUELCH_WARNING=1</code>, потім <code>git filter-branch -f --index-filter 'git rm -q --cached --ignore-unmatch secret.env' -- --all</code> (вивід спрямуйте в <code>/dev/null</code>). Видаліть резервне посилання <code>git update-ref -d refs/original/refs/heads/main</code> (filter-branch залишає його як копію старої історії). Виведіть кількість знахідок знову та кількість комітів історії.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > app.txt && git add app.txt && git commit -q -m "Додай програму"
echo "ключ=abc123" > secret.env && git add secret.env && git commit -q -m "Додай конфіг"
echo 2 >> app.txt && git commit -q -am "Оновлення"

# TODO 1: git log -S'abc123' --all --format=%s | wc -l
# TODO 2: export FILTER_BRANCH_SQUELCH_WARNING=1, git filter-branch -f --index-filter 'git rm -q --cached --ignore-unmatch secret.env' -- --all > /dev/null 2>&1
# TODO 3: git update-ref -d refs/original/refs/heads/main, ще раз рахунок знахідок і git log --format=%s | wc -l
`,
    checks: [
      { on: "stdout", name: "Секрет був в історії, а потім зник", has: "1\n0", hint: "Перед очищенням знахідка одна, після — жодної." },
      { on: "stdout", name: "Кількість комітів збережено", has: "1\n0\n3", hint: "Усі три коміти лишились, але без файла secret.env." },
      { on: "stdout", name: "Увесь вивід точний", equals: "1\n0\n3", hint: "Знахідки до, знахідки після, кількість комітів." },
      { on: "source", name: "Використано filter-branch або filter-repo", matches: "filter-(branch|repo)", hint: "Переписування історії виконує git filter-branch або git filter-repo." },
    ],
  },
  {
    ...base, id: "git-fsck-recover", lesson: "git/48", xp: 35,
    title: "fsck: врятувати висячий коміт",
    context: "Коли reflog уже очищений, висячий коміт ще можна знайти через fsck і повернути гілкою. Після gc --prune=now це вже неможливо, тож діяти треба вчасно.",
    brief: [
      "Репозиторій має два коміти. Скасуйте другий: <code>git reset -q --hard HEAD~1</code>, і очистіть reflog: <code>git reflog expire --expire=now --all</code>.",
      "Знайдіть хеш висячого коміту: <code>hash=$(git fsck --no-reflogs 2&gt; /dev/null | awk '/dangling commit/ {print $3}')</code>. Створіть гілку <code>recovered</code> за цим хешем, виведіть тему її коміту та список гілок (<code>git branch --format='%(refname:short)'</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Перший"
echo 2 > g.txt && git add g.txt && git commit -q -m "Цінний коміт"

# TODO 1: git reset -q --hard HEAD~1, git reflog expire --expire=now --all
# TODO 2: hash=$(git fsck --no-reflogs 2> /dev/null | awk '/dangling commit/ {print $3}')
# TODO 3: git branch recovered "$hash", git log -1 --format=%s recovered, git branch --format='%(refname:short)'
`,
    checks: [
      { on: "stdout", name: "Висячий коміт врятовано", has: "Цінний коміт", hint: "Гілка recovered вказує на коміт, знайдений через fsck." },
      { on: "stdout", name: "Є гілки main і recovered", has: "Цінний коміт\nmain\nrecovered", hint: "git branch --format друкує обидві гілки." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Цінний коміт\nmain\nrecovered", hint: "Тема врятованого коміту й список гілок." },
      { on: "source", name: "Використано git fsck", matches: "git\\s+fsck", hint: "Висячі об'єкти знаходить git fsck." },
    ],
  },
  {
    ...base, id: "git-disaster-recovery", lesson: "git/49", xp: 40,
    title: "Дві аварії поспіль: не та гілка й видалена гілка",
    context: "Реальні аварії рідко приходять поодинці. Вміння поєднати branch, reset та reflog перетворює їх на кілька хвилин спокійної роботи.",
    brief: [
      "Коміт «Функція (помилково в main)» зроблено в <code>main</code>. Створіть у цій точці гілку <code>feature</code>, поверніть <code>main</code> назад (<code>git reset -q --hard HEAD~1</code>) і перемкніться на <code>feature</code>. Виведіть теми комітів <code>main</code>, потім <code>feature</code>.",
      "Тепер перемкніться на <code>main</code> і видаліть <code>feature</code> командою <code>git branch -D feature</code>. Відновіть її за reflog: <code>git branch feature \"$(git rev-parse HEAD@{1})\"</code>, і виведіть тему останнього коміту гілки <code>feature</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
echo 2 > g.txt && git add g.txt && git commit -q -m "Функція (помилково в main)"

# TODO 1: git branch feature, git reset -q --hard HEAD~1, git switch -q feature, git log --format=%s main, git log --format=%s feature
# TODO 2: git switch -q main, git branch -D feature, відновити через HEAD@{1}, git log -1 --format=%s feature
`,
    checks: [
      { on: "stdout", name: "main очищено, коміт у feature", has: "Основа\nФункція (помилково в main)\nОснова", hint: "main має лише «Основа», а feature обидва коміти." },
      { on: "stdout", name: "Видалену гілку відновлено", has: "Основа\nФункція (помилково в main)", hint: "Після відновлення feature знову вказує на «Функція (помилково в main)»." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Основа\nФункція (помилково в main)\nОснова\nФункція (помилково в main)", hint: "main, feature, потім відновлена feature." },
      { on: "source", name: "Використано branch -D і HEAD@{1}", matches: "branch\\s+-D\\s+feature[\\s\\S]*HEAD@\\{1\\}", hint: "Видалення -D і відновлення через HEAD@{1}." },
    ],
  },
];
