// Практичні завдання глави «Історія й перегляд змін» (уроки 7–14). Запускаються на сервері як скрипти Bash (runtime: "remote"), результат перевіряється за stdout.
// Скрипти самодостатні: репозиторій у тимчасовій папці (mktemp -d), автор задається локально, у виводі лише теми комітів, лічильники й статус (без хешів і дат).
import type { RemoteTask } from "../../../src/tasks/types.ts";
import { base, sh } from "./base.ts";

export const TASKS_02: readonly RemoteTask[] = [
  {
    ...base, id: "git-log-filter", lesson: "git/7", xp: 20,
    title: "Читаємо історію: останні коміти й фільтр за автором",
    context: "Перед роботою над завданням розробник читає історію: що зроблено нещодавно і що додав конкретний колега. Фільтри log дають відповідь за секунди, без гортання сотень комітів.",
    brief: [
      "Репозиторій уже містить чотири коміти від двох авторів. Виведіть теми двох останніх комітів (<code>git log -2 --format=%s</code>).",
      "Потім виведіть рядок <code>---</code> і теми комітів автора Богдан (<code>--author=Богдан</code>), також через <code>--format=%s</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Додай README"
git -c user.name="Богдан" -c user.email="b@example.com" commit -q --allow-empty -m "Додай функцію"
echo 2 > f.txt && git commit -q -am "Виправ помилку"
git -c user.name="Богдан" -c user.email="b@example.com" commit -q --allow-empty -m "Онови документацію"

# TODO 1: git log -2 --format=%s
# TODO 2: echo "---", потім git log --author=Богдан --format=%s
`,
    checks: [
      { on: "stdout", name: "Два останні коміти", has: "Онови документацію\nВиправ помилку", hint: "git log -2 --format=%s друкує теми двох останніх комітів, найновіший першим." },
      { on: "stdout", name: "Коміти Богдана", has: "---\nОнови документацію\nДодай функцію", hint: "Після рядка --- виведіть git log --author=Богдан --format=%s." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Онови документацію\nВиправ помилку\n---\nОнови документацію\nДодай функцію", hint: "Порядок: два останні коміти, рядок ---, коміти Богдана." },
      { on: "source", name: "Використано --author", matches: "--author", hint: "Фільтр за автором задає параметр --author=ім'я." },
    ],
  },
  {
    ...base, id: "git-log-graph", lesson: "git/8", xp: 25,
    title: "Граф історії: гілка, що зливається",
    context: "Граф показує форму проєкту: де гілка відгалужилась і де її злили. У команді з ним швидко знаходять, що ще не потрапило в main, і розуміють чужу історію.",
    brief: [
      "Репозиторій уже має гілку <code>feature</code>, злиту в <code>main</code> merge-комітом. Виведіть граф: <code>git log --graph --format=%s</code>.",
      "Після графа виведіть кількість усіх комітів (<code>git rev-list --count HEAD</code>) і кількість merge-комітів (<code>git rev-list --merges --count HEAD</code>), кожну з нового рядка.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo base > f.txt && git add f.txt && git commit -q -m "Основа"
git switch -q -c feature
echo feat > g.txt && git add g.txt && git commit -q -m "Функція"
git switch -q main
echo fix > h.txt && git add h.txt && git commit -q -m "Виправлення"
git merge -q --no-ff -m "Злиття feature" feature

# TODO 1: git log --graph --format=%s
# TODO 2: git rev-list --count HEAD, потім git rev-list --merges --count HEAD
`,
    checks: [
      { on: "stdout", name: "Граф містить merge-коміт", matches: "\\*\\s+Злиття feature", hint: "git log --graph --format=%s ставить зірочку перед темою кожного коміту." },
      { on: "stdout", name: "Видно розгалуження", has: "|\\", hint: "Лінія |\\ показує, що історія розгалужується в місці злиття." },
      { on: "stdout", name: "Усі чотири коміти в графі", matches: "Основа[\\s\\S]*$", hint: "У графі мають бути Основа, Функція, Виправлення й Злиття." },
      { on: "stdout", name: "Лічильники: чотири коміти й одне злиття", matches: "(^|\\n)4\\n1\\s*$", hint: "Після графа виведіть git rev-list --count HEAD (4) і git rev-list --merges --count HEAD (1)." },
    ],
  },
  {
    ...base, id: "git-show-version", lesson: "git/9", xp: 20,
    title: "Стара версія файла через git show",
    context: "Щоб подивитися, як файл виглядав раніше, не обов'язково перемикати гілки чи відкочувати зміни. Запис КОМІТ:ШЛЯХ читає стару версію й не чіпає робочу папку.",
    brief: [
      "Файл <code>doc.txt</code> змінювали тричі. Виведіть його вміст у попередньому коміті: <code>git show HEAD~1:doc.txt</code>.",
      "Потім виведіть тему останнього коміту без diff: <code>git show -s --format=%s</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "версія 1" > doc.txt && git add doc.txt && git commit -q -m "Перша версія"
echo "версія 2" > doc.txt && git commit -q -am "Друга версія"
echo "версія 3" > doc.txt && git commit -q -am "Третя версія"

# TODO 1: git show HEAD~1:doc.txt
# TODO 2: git show -s --format=%s
`,
    checks: [
      { on: "stdout", name: "Вміст попередньої версії", has: "версія 2", hint: "git show HEAD~1:doc.txt друкує файл у минулому коміті." },
      { on: "stdout", name: "Тема останнього коміту", has: "Третя версія", hint: "git show -s --format=%s друкує лише тему." },
      { on: "stdout", name: "Рівно два рядки", equals: "версія 2\nТретя версія", hint: "Спершу вміст файла з HEAD~1, потім тема останнього коміту." },
      { on: "source", name: "Використано запис КОМІТ:ШЛЯХ", matches: "git\\s+show\\s+HEAD~1:doc\\.txt", hint: "Файл у минулій версії називають як HEAD~1:doc.txt." },
    ],
  },
  {
    ...base, id: "git-diff-forms", lesson: "git/10", xp: 25,
    title: "Три погляди на зміни: папка, індекс, коміт",
    context: "Перед комітом важливо знати, що вже в індексі, а що ні. Дві форми diff відповідають на різні питання, і їх плутання — причина випадкових чи пропущених змін у комітах.",
    brief: [
      "Репозиторій має два файли: <code>a.txt</code> змінено, але не проіндексовано, а <code>b.txt</code> змінено й додано в індекс. Виведіть рядок <code>не в індексі:</code> і за ним імена файлів із <code>git diff --name-only</code>.",
      "Потім виведіть рядок <code>в індексі:</code> і за ним імена файлів із <code>git diff --staged --name-only</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo a > a.txt && echo b > b.txt && git add . && git commit -q -m "Старт"
echo a2 >> a.txt
echo b2 >> b.txt && git add b.txt

# TODO 1: echo "не в індексі:", потім git diff --name-only
# TODO 2: echo "в індексі:", потім git diff --staged --name-only
`,
    checks: [
      { on: "stdout", name: "Неіндексована зміна — a.txt", has: "не в індексі:\na.txt", hint: "Простий git diff --name-only показує лише зміни, яких ще немає в індексі." },
      { on: "stdout", name: "Проіндексована зміна — b.txt", has: "в індексі:\nb.txt", hint: "git diff --staged --name-only показує те, що піде в наступний коміт." },
      { on: "stdout", name: "Увесь вивід точний", equals: "не в індексі:\na.txt\nв індексі:\nb.txt", hint: "Порядок: заголовок, файли без індексу, заголовок, файли в індексі." },
      { on: "source", name: "Використано --staged або --cached", matches: "--staged|--cached", hint: "Перегляд індексу вмикає параметр --staged." },
    ],
  },
  {
    ...base, id: "git-revisions", lesson: "git/11", xp: 20,
    title: "Посилання на коміти: HEAD~N і діапазон",
    context: "Хеші неможливо запам'ятати, тому досвідчені розробники називають коміти відносно HEAD. Записи HEAD~N і A..B використовують у reset, diff, rebase, а тому читати їх мають уміти всі.",
    brief: [
      "Репозиторій має п'ять комітів «Крок 1» … «Крок 5». Виведіть теми комітів <code>HEAD~2</code> і <code>HEAD~4</code> (кожну з нового рядка, через <code>git log -1 --format=%s</code>).",
      "Потім виведіть теми діапазону <code>HEAD~2..HEAD</code> одним викликом <code>git log --format=%s</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for i in 1 2 3 4 5; do echo "$i" > f.txt; git add f.txt; git commit -q -m "Крок $i"; done

# TODO 1: git log -1 --format=%s HEAD~2, потім те саме для HEAD~4
# TODO 2: git log --format=%s HEAD~2..HEAD
`,
    checks: [
      { on: "stdout", name: "HEAD~2 і HEAD~4", has: "Крок 3\nКрок 1", hint: "HEAD~2 — тема «Крок 3», HEAD~4 — «Крок 1»." },
      { on: "stdout", name: "Діапазон HEAD~2..HEAD", has: "Крок 5\nКрок 4", hint: "HEAD~2..HEAD — це коміти, додані після «Крок 3»: «Крок 5» і «Крок 4»." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Крок 3\nКрок 1\nКрок 5\nКрок 4", hint: "Спочатку HEAD~2 і HEAD~4, потім діапазон." },
      { on: "source", name: "Використано діапазон з двома крапками", matches: "HEAD~2\\.\\.HEAD", hint: "Діапазон записують як HEAD~2..HEAD." },
    ],
  },
  {
    ...base, id: "git-history-search", lesson: "git/12", xp: 30,
    title: "Пошук в історії: --grep і -S",
    context: "Знайти всі виправлення за місяць або коміт, де зник потрібний рядок, — звичайні завдання. Пошук за повідомленням і кирка -S розв'язують їх за секунди, без гортання історії вручну.",
    brief: [
      "Репозиторій має шість комітів, серед них два виправлення з префіксом <code>fix:</code>. Виведіть їх теми через <code>git log --grep='fix' --format=%s</code>.",
      "Потім виведіть рядок <code>---</code> і теми комітів, що додали або прибрали рядок <code>secret=1</code>, через <code>git log -S'secret=1' --format=%s</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo login > a.txt && git add a.txt && git commit -q -m "feat: вхід"
echo 2 >> a.txt && git commit -q -am "fix: пароль"
echo "secret=1" > cfg.txt && git add cfg.txt && git commit -q -m "Додай ключ"
echo search >> a.txt && git commit -q -am "feat: пошук"
echo 3 >> a.txt && git commit -q -am "fix: кнопка"
: > cfg.txt && git commit -q -am "Прибери ключ"

# TODO 1: git log --grep='fix' --format=%s
# TODO 2: echo "---", потім git log -S'secret=1' --format=%s
`,
    checks: [
      { on: "stdout", name: "Виправлення знайдено за повідомленням", has: "fix: кнопка\nfix: пароль", hint: "git log --grep='fix' --format=%s друкує теми з цим словом, найновіший першим." },
      { on: "stdout", name: "Кирка знайшла додавання й видалення", has: "---\nПрибери ключ\nДодай ключ", hint: "git log -S'secret=1' показує коміти, що змінили кількість входжень рядка." },
      { on: "stdout", name: "Увесь вивід точний", equals: "fix: кнопка\nfix: пароль\n---\nПрибери ключ\nДодай ключ", hint: "Порядок: збіги --grep, рядок ---, збіги -S." },
      { on: "source", name: "Використано кирку -S", matches: "-S\\s*'?secret=1", hint: "Пошук за зміною рядка вмикає параметр -S." },
    ],
  },
  {
    ...base, id: "git-blame-line", lesson: "git/13", xp: 35,
    title: "Хто змінив рядок: git blame",
    context: "Коли незрозуміло, чому рядок такий, blame показує коміт і автора, а далі читаємо повідомлення. Формат --porcelain стабільний, тому підходить для скриптів і перевірок.",
    brief: [
      "У файлі <code>f.txt</code> три рядки: перші два додала Олена, третій — Богдан. Виведіть автора й тему коміту третього рядка: <code>git blame -L 3,3 --porcelain f.txt</code>, відфільтрувавши рядки <code>author</code> і <code>summary</code> через <code>grep -E '^(author|summary) '</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
printf 'один\nдва\n' > f.txt && git add f.txt && git commit -q -m "Додай два рядки"
printf 'один\nдва\nтри\n' > f.txt
git -c user.name="Богдан" -c user.email="b@example.com" commit -q -am "Допиши третій рядок"

# TODO: git blame -L 3,3 --porcelain f.txt | grep -E '^(author|summary) '
`,
    checks: [
      { on: "stdout", name: "Автор третього рядка", has: "author Богдан", hint: "У форматі --porcelain автор записаний рядком «author ім'я»." },
      { on: "stdout", name: "Тема коміту третього рядка", has: "summary Допиши третій рядок", hint: "Тема коміту стоїть у рядку «summary …»." },
      { on: "stdout", name: "Рівно два рядки", equals: "author Богдан\nsummary Допиши третій рядок", hint: "Відфільтруйте лише author і summary через grep -E." },
      { on: "source", name: "Використано blame з діапазоном", matches: "git\\s+blame\\s+-L\\s*3,3", hint: "Діапазон рядків задає параметр -L 3,3." },
    ],
  },
  {
    ...base, id: "git-object-types", lesson: "git/14", xp: 35,
    title: "Об'єкти Git: типи й вміст дерева",
    context: "Коли звичайні команди мовчать, діагностика зводиться до об'єктів: який тип у хеша, що лежить у дереві. Знання об'єктної моделі допомагає відновлювати втрачене й розуміти, як Git зберігає історію.",
    brief: [
      "Репозиторій має один коміт із <code>README.md</code> і папкою <code>src</code>. Виведіть типи об'єктів через <code>git cat-file -t</code>: для <code>HEAD</code>, для <code>HEAD^{tree}</code> і для <code>HEAD:README.md</code> (кожен із нового рядка).",
      "Потім виведіть кількість записів у кореневому дереві: <code>git ls-tree HEAD | wc -l</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
mkdir src && echo "код" > src/app.sh && echo "# Проєкт" > README.md
git add . && git commit -q -m "Проєкт"

# TODO 1: git cat-file -t для HEAD, 'HEAD^{tree}' і HEAD:README.md
# TODO 2: git ls-tree HEAD | wc -l
`,
    checks: [
      { on: "stdout", name: "Типи commit, tree, blob", has: "commit\ntree\nblob", hint: "cat-file -t HEAD дає commit, HEAD^{tree} — tree, HEAD:README.md — blob." },
      { on: "stdout", name: "Два записи в кореневому дереві", matches: "blob\\s+2\\s*$", hint: "У корені лежать README.md та папка src: ls-tree HEAD | wc -l дає 2." },
      { on: "stdout", name: "Увесь вивід точний", equals: "commit\ntree\nblob\n2", hint: "Три типи, потім кількість записів." },
      { on: "source", name: "Використано cat-file", matches: "git\\s+cat-file\\s+-t", hint: "Тип об'єкта показує git cat-file -t." },
    ],
  },
];
