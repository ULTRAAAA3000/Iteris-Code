// Практичні завдання глави «Stash, теги, rebase і пошук помилок» (уроки 50–59). Запускаються на сервері як скрипти Bash (runtime: "remote"), результат перевіряється за stdout.
// Скрипти самодостатні: репозиторій у тимчасовій папці (mktemp -d), автор задається локально, у виводі лише теми комітів, лічильники й статус (без хешів і дат).
import type { RemoteTask } from "../../../src/tasks/types.ts";
import { base, sh } from "./base.ts";

export const TASKS_07: readonly RemoteTask[] = [
  {
    ...base, id: "git-stash-cycle", lesson: "git/50", xp: 20,
    title: "stash: відкласти роботу, виправити й повернути",
    context: "Термінове прохання посеред незакінченої роботи — типова ситуація. Stash прибирає незавершені зміни з папки, а pop повертає їх, коли ви впораєтесь із терміновим.",
    brief: [
      "Файл <code>f.txt</code> змінено, а ще є новий неслідкований <code>new.txt</code>. Відкладіть усе разом із назвою: <code>git stash push -q -u -m \"чернетка\"</code>. Виведіть кількість рядків статусу (<code>git status --short | wc -l</code>), що має дорівнювати нулю, і вміст <code>f.txt</code>.",
      "Поверніть роботу командою <code>git stash pop -q</code>, виведіть вміст <code>f.txt</code>, список файлів (<code>ls</code>) і кількість записів у stash (<code>git stash list | wc -l</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "стабільно" > f.txt && git add f.txt && git commit -q -m "Старт"
echo "чернетка функції" >> f.txt
echo "новий" > new.txt

# TODO 1: git stash push -q -u -m "чернетка", git status --short | wc -l, cat f.txt
# TODO 2: git stash pop -q, cat f.txt, ls, git stash list | wc -l
`,
    checks: [
      { on: "stdout", name: "Папка чиста, файл у стані коміту", has: "0\nстабільно", hint: "Після stash -u статус порожній, а f.txt має зміст коміту." },
      { on: "stdout", name: "Роботу повернуто, stash порожній", has: "чернетка функції\nf.txt\nnew.txt\n0", hint: "pop повертає зміни й нові файли та видаляє запис." },
      { on: "stdout", name: "Увесь вивід точний", equals: "0\nстабільно\nстабільно\nчернетка функції\nf.txt\nnew.txt\n0", hint: "Статус, файл, потім файл, ls і кількість записів після pop." },
      { on: "source", name: "Використано -u", matches: "git\\s+stash\\s+push\\s+(-q\\s+)?-u", hint: "Нові файли відкладає stash push -u." },
    ],
  },
  {
    ...base, id: "git-tag-release", lesson: "git/51", xp: 20,
    title: "Анотований тег релізу та describe",
    context: "Реліз позначають анотованим тегом, а git describe показує, наскільки поточний коміт пішов уперед від нього. Це основа нумерації збірок.",
    brief: [
      "Репозиторій має коміт «Реліз». Створіть анотований тег <code>git tag -a v1.0 -m \"Реліз 1.0\"</code>. Додайте ще два коміти: «Після релізу» і «Ще один» (кожен з окремим файлом).",
      "Виведіть тип тега (<code>git cat-file -t v1.0</code>), список тегів (<code>git tag</code>) і опис поточного коміту без хеша: <code>git describe | sed 's/-g[0-9a-f]*$//'</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Реліз"

# TODO 1: git tag -a v1.0 -m "Реліз 1.0", два нові коміти
# TODO 2: git cat-file -t v1.0, git tag, git describe | sed 's/-g[0-9a-f]*$//'
`,
    checks: [
      { on: "stdout", name: "Тег анотований", has: "tag\nv1.0", hint: "git cat-file -t для анотованого тега друкує tag." },
      { on: "stdout", name: "Два коміти після релізу", has: "v1.0\nv1.0-2", hint: "git describe показує відстань від тега: v1.0-2." },
      { on: "stdout", name: "Увесь вивід точний", equals: "tag\nv1.0\nv1.0-2", hint: "Тип, список тегів, опис коміту." },
      { on: "source", name: "Використано git tag -a", matches: "git\\s+tag\\s+-a\\s+v1\\.0", hint: "Анотований тег створює git tag -a." },
    ],
  },
  {
    ...base, id: "git-cherry-pick-fix", lesson: "git/52", xp: 25,
    title: "cherry-pick: перенести виправлення в гілку релізу",
    context: "Коли виправлення потрібне й у стабільній гілці, а нових функцій main переносити не можна, cherry-pick бере лише потрібний коміт.",
    brief: [
      "У <code>main</code> є «Нова функція» та «Виправ помилку», а гілка <code>release</code> відгалужена до них. Збережіть хеш виправлення: <code>fix=$(git log --format=%H --grep='Виправ помилку')</code>, перемкніться на <code>release</code> і виконайте <code>git cherry-pick -x \"$fix\" &gt; /dev/null</code>.",
      "Виведіть теми комітів гілки <code>release</code>, список файлів (<code>ls</code>) і кількість рядків «cherry picked from» у тілі останнього коміту (<code>git log -1 --format=%b | grep -c 'cherry picked from commit'</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git branch release
echo 2 > a.txt && git add a.txt && git commit -q -m "Нова функція"
echo 3 > fix.txt && git add fix.txt && git commit -q -m "Виправ помилку"

# TODO 1: fix=$(git log --format=%H --grep='Виправ помилку'), git switch release, git cherry-pick -x "$fix" > /dev/null
# TODO 2: git log --format=%s, ls, git log -1 --format=%b | grep -c 'cherry picked from commit'
`,
    checks: [
      { on: "stdout", name: "У release лише виправлення й основа", has: "Виправ помилку\nОснова", hint: "Нової функції в release немає." },
      { on: "stdout", name: "Файл виправлення без нової функції", has: "f.txt\nfix.txt\n1", hint: "ls показує f.txt і fix.txt, а -x додав один рядок посилання." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Виправ помилку\nОснова\nf.txt\nfix.txt\n1", hint: "Теми, файли, лічильник посилань." },
      { on: "source", name: "Використано cherry-pick -x", matches: "git\\s+cherry-pick\\s+-x", hint: "Перенесення з посиланням на оригінал виконує cherry-pick -x." },
    ],
  },
  {
    ...base, id: "git-bisect-manual", lesson: "git/53", xp: 30,
    title: "bisect: знайти перший поганий коміт",
    context: "Двійковий пошук знаходить коміт, що вніс помилку, за кілька кроків. Тут ви самі проходите цикл good/bad у скрипті й дізнаєтесь результат.",
    brief: [
      "У репозиторії вісім комітів «Коміт 1» … «Коміт 8»; починаючи з п'ятого з'являється файл <code>bug.txt</code>. Запустіть <code>git bisect start HEAD HEAD~7 &gt; /dev/null</code>.",
      "У циклі (до п'яти разів) відповідайте <code>git bisect bad</code>, якщо файл <code>bug.txt</code> існує, і <code>git bisect good</code>, якщо ні, зупиняючись, коли вивід містить «first bad commit». Виведіть тему першого поганого коміту (<code>git log -1 --format=%s refs/bisect/bad</code>), виконайте <code>git bisect reset &gt; /dev/null 2&gt;&amp;1</code> і виведіть поточну гілку.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3 4 5 6 7 8; do
  echo "$i" > f.txt
  [ "$i" -ge 5 ] && echo bug > bug.txt
  git add -A
  git commit -q -m "Коміт $i"
done

# TODO 1: git bisect start HEAD HEAD~7 > /dev/null
# TODO 2: цикл for step in 1 2 3 4 5 з git bisect bad / good за наявністю bug.txt, зупинка за «first bad commit»
# TODO 3: git log -1 --format=%s refs/bisect/bad, git bisect reset > /dev/null 2>&1, git branch --show-current
`,
    checks: [
      { on: "stdout", name: "Знайдено п'ятий коміт", has: "Коміт 5", hint: "Перший коміт із bug.txt — п'ятий." },
      { on: "stdout", name: "Повернулись на main", has: "Коміт 5\nmain", hint: "git bisect reset повертає на початкову гілку." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Коміт 5\nmain", hint: "Тема першого поганого коміту й назва гілки." },
      { on: "source", name: "Використано git bisect", matches: "git\\s+bisect\\s+start[\\s\\S]*git\\s+bisect\\s+reset", hint: "Пошук починається з bisect start, завершується bisect reset." },
    ],
  },
  {
    ...base, id: "git-rebase-main", lesson: "git/54", xp: 25,
    title: "rebase: гілка поверх свіжого main",
    context: "Rebase укладає коміти гілки поверх оновленого main і робить історію лінійною, а наступне злиття стає простим перемотуванням.",
    brief: [
      "Гілка <code>feature</code> має два коміти, а <code>main</code> пішла вперед. Перейдіть на <code>feature</code> і виконайте <code>git rebase -q main</code>. Виведіть теми комітів і кількість merge-комітів (<code>git rev-list --merges --count HEAD</code>).",
      "Перемкніться на <code>main</code>, злийте <code>git merge --ff-only -q feature</code> і виведіть теми комітів ще раз.",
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

# TODO 1: git switch feature, git rebase -q main, git log --format=%s, git rev-list --merges --count HEAD
# TODO 2: git switch main, git merge --ff-only -q feature, git log --format=%s
`,
    checks: [
      { on: "stdout", name: "Коміти feature поверх main", has: "feature: крок 2\nfeature: крок 1\nmain: крок\nОснова\n0", hint: "Після rebase історія лінійна, merge-комітів 0." },
      { on: "stdout", name: "main отримала всі коміти перемотуванням", has: "0\nfeature: крок 2", hint: "Після ff-only main має ті самі коміти." },
      { on: "stdout", name: "Увесь вивід точний", equals: "feature: крок 2\nfeature: крок 1\nmain: крок\nОснова\n0\nfeature: крок 2\nfeature: крок 1\nmain: крок\nОснова", hint: "Історія feature, лічильник, історія main." },
      { on: "source", name: "Використано git rebase main", matches: "git\\s+rebase\\s+(-q\\s+)?main", hint: "Переносить гілку git rebase main." },
    ],
  },
  {
    ...base, id: "git-rebase-conflict", lesson: "git/55", xp: 30,
    title: "Конфлікт у rebase: розв'язати й продовжити",
    context: "Під час rebase конфлікт зупиняє процес на конкретному коміті. Розв'язання завершується командою --continue, а не новим комітом.",
    brief: [
      "Гілки <code>main</code> і <code>feature</code> змінили один рядок у <code>f.txt</code>. Перейдіть на <code>feature</code> і запустіть <code>git rebase main &gt; /dev/null 2&gt;&amp;1 || true</code>. Виведіть <code>git status --short</code>.",
      "Запишіть у <code>f.txt</code> рядок <code>з main і з feature</code>, додайте файл і продовжте: <code>GIT_EDITOR=true git rebase --continue &gt; /dev/null 2&gt;&amp;1</code>. Виведіть теми комітів і вміст файла.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "привіт" > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo "з feature" > f.txt && git commit -q -am "Зміна у feature"
git switch -q main
echo "з main" > f.txt && git commit -q -am "Зміна у main"

# TODO 1: git switch feature, git rebase main > /dev/null 2>&1 || true, git status --short
# TODO 2: записати рядок у f.txt, git add f.txt, GIT_EDITOR=true git rebase --continue > /dev/null 2>&1, git log --format=%s, cat f.txt
`,
    checks: [
      { on: "stdout", name: "Конфлікт у f.txt", has: "UU f.txt", hint: "Rebase зупинився на конфлікті." },
      { on: "stdout", name: "Після continue історія лінійна", has: "Зміна у feature\nЗміна у main\nОснова\nз main і з feature", hint: "Коміт feature застосовано поверх main." },
      { on: "stdout", name: "Увесь вивід точний", equals: "UU f.txt\nЗміна у feature\nЗміна у main\nОснова\nз main і з feature", hint: "Статус, історія, вміст файла." },
      { on: "source", name: "Використано rebase --continue", matches: "rebase\\s+--continue", hint: "Завершує rebase після розв'язання git rebase --continue." },
    ],
  },
  {
    ...base, id: "git-rebase-interactive", lesson: "git/56", xp: 30,
    title: "rebase -i: склеїти коміти й виправити повідомлення",
    context: "Інтерактивний rebase перетворює чорнові коміти на охайну історію перед pull request-ом. У скриптах і в автоматизації редактори підміняють змінними середовища, щоб процес не чекав на людину.",
    brief: [
      "Після «Основа» є три коміти: «Функція: початок», «WIP» і «Ще правка». Склейте останні два з першим: <code>GIT_SEQUENCE_EDITOR=\"sed -i '2,3s/^pick/squash/'\" GIT_EDITOR=true git rebase -q -i HEAD~3 &gt; /dev/null</code>.",
      "Виведіть теми комітів і список файлів (<code>ls</code>): усі файли лишаються, але коміт один.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
echo 1 > a.txt && git add a.txt && git commit -q -m "Функція: початок"
echo 2 > b.txt && git add b.txt && git commit -q -m "WIP"
echo 3 > c.txt && git add c.txt && git commit -q -m "Ще правка"

# TODO 1: GIT_SEQUENCE_EDITOR="sed -i '2,3s/^pick/squash/'" GIT_EDITOR=true git rebase -q -i HEAD~3 > /dev/null
# TODO 2: git log --format=%s, ls
`,
    checks: [
      { on: "stdout", name: "Два коміти замість чотирьох", has: "Функція: початок\nОснова", hint: "Коміти 2 і 3 склеєно з першим." },
      { on: "stdout", name: "Усі файли збережено", has: "Основа\na.txt\nb.txt\nc.txt\nf.txt", hint: "Склеювання не втрачає змін." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Функція: початок\nОснова\na.txt\nb.txt\nc.txt\nf.txt", hint: "Теми комітів і файли." },
      { on: "source", name: "Використано squash", matches: "squash", hint: "Склеюють у rebase -i командою squash." },
    ],
  },
  {
    ...base, id: "git-autosquash", lesson: "git/57", xp: 35,
    title: "fixup й autosquash: виправити давній коміт",
    context: "Виправлення давнішого коміту через fixup і autosquash не потребує ручного редагування списку: Git сам приклеює правку до потрібного коміту.",
    brief: [
      "Є коміти «Основа», «Функція A» і «Функція B». У файлі <code>a.txt</code> виправте вміст на <code>виправлено</code>, додайте його й створіть fixup до «Функція A»: <code>git commit -q --fixup=HEAD~1</code>.",
      "Виконайте <code>GIT_SEQUENCE_EDITOR=true git rebase -q -i --autosquash HEAD~3</code>. Виведіть теми комітів і вміст <code>a.txt</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
echo 1 > a.txt && git add a.txt && git commit -q -m "Функція A"
echo 2 > b.txt && git add b.txt && git commit -q -m "Функція B"

# TODO 1: echo "виправлено" > a.txt, git add a.txt, git commit -q --fixup=HEAD~1
# TODO 2: GIT_SEQUENCE_EDITOR=true git rebase -q -i --autosquash HEAD~3, git log --format=%s, cat a.txt
`,
    checks: [
      { on: "stdout", name: "Fixup-коміт зник із історії", has: "Функція B\nФункція A\nОснова", hint: "Лишились три коміти без «fixup!»." },
      { on: "stdout", name: "Правка потрапила у Функція A", has: "Основа\nвиправлено", hint: "a.txt має виправлений вміст." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Функція B\nФункція A\nОснова\nвиправлено", hint: "Теми комітів і вміст файла." },
      { on: "source", name: "Використано --fixup й --autosquash", matches: "--fixup=HEAD~1[\\s\\S]*--autosquash", hint: "Створити fixup і склеїти його допомагають --fixup та --autosquash." },
    ],
  },
  {
    ...base, id: "git-rebase-onto", lesson: "git/58", xp: 35,
    title: "rebase --onto: пересадити гілку з ланцюжка",
    context: "Коли друга гілка виросла з першої, а першу вже злили, --onto переносить лише власні коміти другої гілки на main.",
    brief: [
      "<code>feature-b</code> створена від <code>feature-a</code>, яка створена від <code>main</code>. Виконайте <code>git rebase -q --onto main feature-a feature-b</code> (команда сама перемкне на <code>feature-b</code>).",
      "Виведіть теми комітів, які є у <code>feature-b</code>, але немає в <code>main</code> (<code>git log --format=%s main..feature-b</code>), і всю історію гілки <code>feature-b</code> (<code>git log --format=%s feature-b</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature-a
echo 1 > a.txt && git add a.txt && git commit -q -m "A: крок"
git switch -q -c feature-b
echo 2 > b.txt && git add b.txt && git commit -q -m "B: крок"
git switch -q main

# TODO 1: git rebase -q --onto main feature-a feature-b
# TODO 2: git log --format=%s main..feature-b, git log --format=%s feature-b
`,
    checks: [
      { on: "stdout", name: "Лише власний коміт feature-b", has: "B: крок\nB: крок\nОснова", hint: "main..feature-b містить лише «B: крок»." },
      { on: "stdout", name: "Коміту A у feature-b більше немає", has: "B: крок\nОснова", hint: "feature-b тепер лежить прямо на main." },
      { on: "stdout", name: "Увесь вивід точний", equals: "B: крок\nB: крок\nОснова", hint: "Власні коміти, потім уся історія." },
      { on: "source", name: "Використано --onto", matches: "--onto\\s+main\\s+feature-a\\s+feature-b", hint: "Параметри: нова база main, стара база feature-a, гілка feature-b." },
    ],
  },
  {
    ...base, id: "git-bisect-run", lesson: "git/59", xp: 40,
    title: "bisect run і rebase --exec: автоматичні перевірки",
    context: "Скрипт може сам знайти поганий коміт і сам перевірити кожен коміт серії. Головне — правильні коди завершення: 0 добре, ненульовий погано.",
    brief: [
      "У репозиторії вісім комітів, bug.txt з'являється з п'ятого. Запустіть <code>git bisect start HEAD HEAD~7 &gt; /dev/null</code> і <code>git bisect run test ! -f bug.txt &gt; /dev/null</code>. Виведіть тему першого поганого коміту (<code>git log -1 --format=%s refs/bisect/bad</code>) і завершіть <code>git bisect reset &gt; /dev/null 2&gt;&amp;1</code>.",
      "Після цього створіть гілку <code>feature</code> від <code>main</code> із двома комітами та перенесіть її з перевіркою <code>git rebase -q -x 'test -f f.txt' main &gt; /dev/null</code>. Виведіть <code>ok</code>, якщо rebase завершився успішно.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3 4 5 6 7 8; do
  echo "$i" > f.txt
  [ "$i" -ge 5 ] && echo bug > bug.txt
  git add -A
  git commit -q -m "Коміт $i"
done
git rm -q bug.txt && git commit -q -m "Видали bug.txt"
git branch base-main

# TODO 1: git bisect start HEAD~1 HEAD~8 > /dev/null, git bisect run test ! -f bug.txt > /dev/null, git log -1 --format=%s refs/bisect/bad, git bisect reset > /dev/null 2>&1
# TODO 2: гілка feature з двома комітами, git rebase -q -x 'test -f f.txt' main > /dev/null && echo ok
`,
    checks: [
      { on: "stdout", name: "bisect run знайшов п'ятий коміт", has: "Коміт 5", hint: "Перший коміт із bug.txt — п'ятий." },
      { on: "stdout", name: "rebase --exec пройшов успішно", has: "Коміт 5\nok", hint: "Перевірка test -f f.txt успішна після кожного коміту." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Коміт 5\nok", hint: "Перший поганий коміт і результат rebase." },
      { on: "source", name: "Використано bisect run і rebase -x", matches: "bisect\\s+run[\\s\\S]*rebase\\s+-q\\s+-x", hint: "Потрібні git bisect run та git rebase -x." },
    ],
  },
];
