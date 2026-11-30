// Практичні завдання глави «Віддалені репозиторії» (уроки 33–40). Запускаються на сервері як скрипти Bash (runtime: "remote"), результат перевіряється за stdout.
// «Сервер» імітується голим репозиторієм у тимчасовій папці (git init --bare), мережа не потрібна; у виводі лише теми комітів, лічильники й статус (без хешів і дат).
import type { RemoteTask } from "../../../src/tasks/types.ts";
import { base, sh } from "./base.ts";

export const TASKS_05: readonly RemoteTask[] = [
  {
    ...base, id: "git-remote-first-push", lesson: "git/33", xp: 20,
    title: "Підключити remote і зробити перший push",
    context: "Кожен локальний проєкт, що має потрапити на сервер, починається з підключення remote і першого push. Після цього з'являється origin/main, з якою Git порівнює вашу гілку.",
    brief: [
      "Папка <code>$srv/origin.git</code> уже створена як «голий» репозиторій (імітація сервера), у локальному репозиторії є коміт «Перший». Додайте remote <code>origin</code> командою <code>git remote add origin \"$srv/origin.git\"</code> і відправте гілку: <code>git push -q -u origin main</code>.",
      "Виведіть назву remote (<code>git remote</code>), віддалені гілки (<code>git branch -r --format='%(refname:short)'</code>) і тему останнього коміту в <code>origin/main</code> (<code>git log -1 --format=%s origin/main</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
echo 1 > f.txt && git add f.txt && git commit -q -m "Перший"

# TODO 1: git remote add origin "$srv/origin.git", git push -q -u origin main
# TODO 2: git remote, git branch -r --format='%(refname:short)', git log -1 --format=%s origin/main
`,
    checks: [
      { on: "stdout", name: "Ім'я remote й віддалена гілка", has: "origin\norigin/main", hint: "git remote друкує origin, а git branch -r — origin/main." },
      { on: "stdout", name: "Тема коміту на origin/main", has: "origin/main\nПерший", hint: "git log -1 --format=%s origin/main друкує тему коміту «Перший»." },
      { on: "stdout", name: "Увесь вивід точний", equals: "origin\norigin/main\nПерший", hint: "Ім'я remote, віддалені гілки, тема коміту." },
      { on: "source", name: "Використано push -u", matches: "git\\s+push\\s+(-q\\s+)?-u\\s+origin\\s+main", hint: "Відправити й запам'ятати upstream дозволяє git push -u origin main." },
    ],
  },
  {
    ...base, id: "git-clone-project", lesson: "git/34", xp: 20,
    title: "Клонування репозиторію з сервера",
    context: "Приєднання до проєкту починається з git clone: одна команда дає повну історію й готове підключення до сервера. Далі pull і push працюють без додаткових налаштувань.",
    brief: [
      "«Сервер» <code>$srv/origin.git</code> уже містить коміт «Перший». Склонуйте його в нову папку: <code>copy=$(mktemp -d)/проєкт</code>, потім <code>git clone -q \"$srv/origin.git\" \"$copy\"</code>.",
      "Виведіть ім'я remote у клоні (<code>git -C \"$copy\" remote</code>), тему коміту (<code>git -C \"$copy\" log --format=%s</code>) і remote, який відстежує гілка main (<code>git -C \"$copy\" config --get branch.main.remote</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
echo 1 > f.txt && git add f.txt && git commit -q -m "Перший"
git push -q "$srv/origin.git" main

# TODO 1: copy=$(mktemp -d)/проєкт, git clone -q "$srv/origin.git" "$copy"
# TODO 2: git -C "$copy" remote, git -C "$copy" log --format=%s, git -C "$copy" config --get branch.main.remote
`,
    checks: [
      { on: "stdout", name: "Клон має remote origin", has: "origin\nПерший", hint: "Після git clone автоматично з'являється remote origin." },
      { on: "stdout", name: "main відстежує origin", has: "Перший\norigin", hint: "Налаштування branch.main.remote дорівнює origin." },
      { on: "stdout", name: "Увесь вивід точний", equals: "origin\nПерший\norigin", hint: "Ім'я remote, тема коміту, remote гілки main." },
      { on: "source", name: "Використано git clone", matches: "git\\s+clone", hint: "Клонує git clone." },
    ],
  },
  {
    ...base, id: "git-fetch-review", lesson: "git/35", xp: 25,
    title: "fetch: побачити чуже, нічого не змінивши",
    context: "Fetch дозволяє подивитись, що нового на сервері, і не чіпає вашу гілку. Це безпечна розвідка перед тим, як вирішувати, чи зливати зміни.",
    brief: [
      "Олена працює в клоні <code>olena</code>, а Богдан уже відправив на сервер коміт «Від Богдана». Виконайте <code>git fetch -q</code>, потім виведіть теми комітів, які є на сервері, але немає в локальній гілці: <code>git log --format=%s main..origin/main</code>.",
      "Виведіть кількість таких комітів (<code>git rev-list --count HEAD..@{u}</code>) і тему останнього коміту локальної <code>main</code> (<code>git log -1 --format=%s</code>): fetch не повинен її змінити.",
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
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
git -C "$work/bohdan" config user.name "Богдан"
git -C "$work/bohdan" config user.email "bohdan@example.com"
echo 2 > "$work/bohdan/b.txt"
git -C "$work/bohdan" add b.txt
git -C "$work/bohdan" commit -q -m "Від Богдана"
git -C "$work/bohdan" push -q origin main

# TODO 1: git fetch -q, git log --format=%s main..origin/main
# TODO 2: git rev-list --count HEAD..@{u}, git log -1 --format=%s
`,
    checks: [
      { on: "stdout", name: "Чужий коміт видно після fetch", has: "Від Богдана", hint: "git log main..origin/main показує коміти, яких немає в локальній гілці." },
      { on: "stdout", name: "Локальна гілка не змінилась", has: "1\nОснова", hint: "Відставання 1, а останній локальний коміт — «Основа»." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Від Богдана\n1\nОснова", hint: "Тема чужого коміту, відставання, тема локального." },
      { on: "source", name: "Використано git fetch", matches: "git\\s+fetch", hint: "Завантажує нове без злиття git fetch." },
    ],
  },
  {
    ...base, id: "git-pull-merge", lesson: "git/36", xp: 25,
    title: "pull на розбіжній історії зі злиттям",
    context: "Коли і ви, і колега додали коміти, pull створює merge-коміт. Важливо, щоб після нього нічого не лишилось незавершеним, а обидві роботи були в історії.",
    brief: [
      "На сервері є коміт «Від Богдана», а в локальній гілці — власний «Від Олени», тож історії розійшлись. Виконайте <code>git pull -q --no-edit</code> (стратегія злиття вже задана в налаштуваннях).",
      "Виведіть кількість merge-комітів, відсортовані теми звичайних комітів (<code>git log --no-merges --format=%s | sort</code>) і кількість змінених файлів у статусі (<code>git status --short | wc -l</code>).",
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
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
git -C "$work/bohdan" config user.name "Богдан"
git -C "$work/bohdan" config user.email "bohdan@example.com"
echo 2 > "$work/bohdan/b.txt"
git -C "$work/bohdan" add b.txt
git -C "$work/bohdan" commit -q -m "Від Богдана"
git -C "$work/bohdan" push -q origin main
echo 3 > o.txt && git add o.txt && git commit -q -m "Від Олени"

# TODO 1: git pull -q --no-edit
# TODO 2: git rev-list --merges --count HEAD, git log --no-merges --format=%s | sort, git status --short | wc -l
`,
    checks: [
      { on: "stdout", name: "Одне злиття", has: "1\nВід Богдана", hint: "Pull на розбіжній історії створює один merge-коміт." },
      { on: "stdout", name: "Усі три коміти в історії", has: "Від Богдана\nВід Олени\nОснова", hint: "Теми звичайних комітів у відсортованому вигляді." },
      { on: "stdout", name: "Увесь вивід точний", equals: "1\nВід Богдана\nВід Олени\nОснова\n0", hint: "Merge-коміти, теми, чиста робоча папка." },
      { on: "source", name: "Використано git pull", matches: "git\\s+pull", hint: "Отримує й зливає git pull." },
    ],
  },
  {
    ...base, id: "git-push-upstream", lesson: "git/37", xp: 25,
    title: "Нова гілка: push -u і невідправлені коміти",
    context: "Перший push нової гілки з -u пов'язує її з сервером. Після цього легко бачити, які коміти ще не відправлені, і користуватись короткими git push та git pull.",
    brief: [
      "Створіть гілку <code>feature</code> (<code>git switch -q -c feature</code>), додайте файл <code>g.txt</code> і закомітьте «Функція». Відправте гілку командою <code>git push -q -u origin feature</code>.",
      "Виведіть відстежувану гілку (<code>git rev-parse --abbrev-ref @{u}</code>) і кількість невідправлених комітів (<code>git log --format=%s @{u}..HEAD | wc -l</code>). Потім закомітьте ще «Ще один» і виведіть теми невідправлених комітів.",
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
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main

# TODO 1: switch -c feature, коміт «Функція», git push -q -u origin feature
# TODO 2: git rev-parse --abbrev-ref @{u}, кількість @{u}..HEAD, ще коміт «Ще один», git log --format=%s @{u}..HEAD
`,
    checks: [
      { on: "stdout", name: "Upstream гілки feature", has: "origin/feature", hint: "git rev-parse --abbrev-ref @{u} друкує відстежувану гілку." },
      { on: "stdout", name: "Спершу 0 невідправлених, потім один", has: "origin/feature\n0\nЩе один", hint: "Після push невідправлених комітів 0, після нового — один." },
      { on: "stdout", name: "Увесь вивід точний", equals: "origin/feature\n0\nЩе один", hint: "Upstream, кількість, тема невідправленого коміту." },
      { on: "source", name: "Використано push -u", matches: "git\\s+push\\s+(-q\\s+)?-u\\s+origin\\s+feature", hint: "Зв'язок з сервером задає push -u." },
    ],
  },
  {
    ...base, id: "git-push-rejected", lesson: "git/38", xp: 30,
    title: "Відхилений push: pull, а потім push",
    context: "Відхилений push — звична подія в командній роботі. Правильна реакція — забрати чуже, поєднати зі своїм і відправити знову, а не вмикати --force.",
    brief: [
      "На сервері вже є коміт «Від Богдана», тож push Олени буде відхилено. Спробуйте <code>git push -q origin main</code> і при помилці виведіть <code>push відхилено</code> (додайте <code>2&gt; /dev/null || echo \"push відхилено\"</code>).",
      "Виконайте <code>git pull -q --no-edit</code> і повторіть <code>git push -q origin main</code>. Виведіть відсортовані теми комітів на сервері: <code>git --git-dir=\"$srv/origin.git\" log --no-merges --format=%s main | sort</code>.",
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
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git clone -q "$srv/origin.git" "$work/bohdan"
git -C "$work/bohdan" config user.name "Богдан"
git -C "$work/bohdan" config user.email "bohdan@example.com"
echo 2 > "$work/bohdan/b.txt"
git -C "$work/bohdan" add b.txt
git -C "$work/bohdan" commit -q -m "Від Богдана"
git -C "$work/bohdan" push -q origin main
echo 3 > o.txt && git add o.txt && git commit -q -m "Від Олени"

# TODO 1: git push -q origin main 2> /dev/null || echo "push відхилено"
# TODO 2: git pull -q --no-edit, git push -q origin main, git --git-dir="$srv/origin.git" log --no-merges --format=%s main | sort
`,
    checks: [
      { on: "stdout", name: "Перший push відхилено", has: "push відхилено\n", hint: "Сервер відмовляє, бо має коміт, якого немає в Олени." },
      { on: "stdout", name: "На сервері є всі коміти", has: "Від Богдана\nВід Олени\nОснова", hint: "Після pull і повторного push на сервері три коміти." },
      { on: "stdout", name: "Увесь вивід точний", equals: "push відхилено\nВід Богдана\nВід Олени\nОснова", hint: "Повідомлення, потім відсортовані теми з сервера." },
      { on: "source", name: "Є pull перед повторним push", matches: "git\\s+pull[\\s\\S]*git\\s+push", hint: "Спершу pull, потім push." },
    ],
  },
  {
    ...base, id: "git-force-lease", lesson: "git/39", xp: 35,
    title: "Безпечний force-push після amend",
    context: "Після amend історія гілки змінюється, і звичайний push не проходить. force-with-lease оновлює гілку на сервері й одночасно захищає від втрати чужих комітів.",
    brief: [
      "Гілка <code>feature</code> уже відправлена з комітом «Функція (чернетка)». Змініть повідомлення: <code>git commit -q --amend -m \"Функція\"</code>. Спробуйте звичайний <code>git push -q origin feature</code> і при помилці виведіть <code>звичайний push відхилено</code> (з <code>2&gt; /dev/null || echo …</code>).",
      "Відправте безпечно: <code>git push -q --force-with-lease origin feature</code>. Виведіть тему останнього коміту гілки <code>feature</code> на сервері: <code>git --git-dir=\"$srv/origin.git\" log -1 --format=%s feature</code>.",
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
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main
git switch -q -c feature
echo 2 > g.txt && git add g.txt && git commit -q -m "Функція (чернетка)"
git push -q -u origin feature

# TODO 1: git commit -q --amend -m "Функція", звичайний push з повідомленням про відмову
# TODO 2: git push -q --force-with-lease origin feature, git --git-dir="$srv/origin.git" log -1 --format=%s feature
`,
    checks: [
      { on: "stdout", name: "Звичайний push відхилено", has: "звичайний push відхилено", hint: "Після amend гілка не є продовженням серверної." },
      { on: "stdout", name: "Сервер отримав переписаний коміт", has: "звичайний push відхилено\nФункція", hint: "force-with-lease замінив коміт на сервері." },
      { on: "stdout", name: "Увесь вивід точний", equals: "звичайний push відхилено\nФункція", hint: "Повідомлення про відмову й нова тема на сервері." },
      { on: "source", name: "Використано --force-with-lease", matches: "--force-with-lease", hint: "Безпечна примусова відправка — --force-with-lease." },
    ],
  },
  {
    ...base, id: "git-upstream-remote", lesson: "git/40", xp: 40,
    title: "Fork workflow: оновити main з upstream",
    context: "В open source ви працюєте у власному форку, а оригінал підключаєте як upstream. Так вашу копію можна наздоганяти без права писати в оригінал.",
    brief: [
      "Є «оригінал» <code>$base/upstream.git</code> із новим комітом «Новий в оригіналі», твій форк <code>$base/origin.git</code> і клон <code>$work/my</code>. Перейдіть у клон, додайте remote <code>upstream</code> на <code>\"$base/upstream.git\"</code> і виконайте <code>git fetch -q upstream</code>.",
      "Перемотайте <code>main</code> до <code>upstream/main</code> (<code>git merge -q --ff-only upstream/main</code>) і відправте у форк (<code>git push -q origin main</code>). Виведіть теми комітів локальної гілки та тему останнього коміту форка на сервері.",
    ],
    starter: sh`#!/usr/bin/env bash
base=$(mktemp -d)
git init -q --bare -b main "$base/upstream.git"
seed=$(mktemp -d)
git clone -q "$base/upstream.git" "$seed/s" 2> /dev/null
git -C "$seed/s" config user.name "Автор"
git -C "$seed/s" config user.email "author@example.com"
echo 1 > "$seed/s/f.txt" && git -C "$seed/s" add f.txt && git -C "$seed/s" commit -q -m "Перший"
git -C "$seed/s" push -q origin main
git clone -q --bare "$base/upstream.git" "$base/origin.git"
work=$(mktemp -d)
git clone -q "$base/origin.git" "$work/my"
echo 2 > "$seed/s/g.txt" && git -C "$seed/s" add g.txt && git -C "$seed/s" commit -q -m "Новий в оригіналі"
git -C "$seed/s" push -q origin main

# TODO 1: cd "$work/my", git remote add upstream "$base/upstream.git", git fetch -q upstream
# TODO 2: git merge -q --ff-only upstream/main, git push -q origin main, git log --format=%s, git --git-dir="$base/origin.git" log -1 --format=%s main
`,
    checks: [
      { on: "stdout", name: "Локальна історія оновлена", has: "Новий в оригіналі\nПерший", hint: "Після merge --ff-only upstream/main нові коміти в локальній main." },
      { on: "stdout", name: "Форк оновлено", has: "Перший\nНовий в оригіналі", hint: "Останній коміт форка на сервері збігається з оригіналом." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Новий в оригіналі\nПерший\nНовий в оригіналі", hint: "Локальна історія, потім тема з форка." },
      { on: "source", name: "Додано remote upstream", matches: "git\\s+remote\\s+add\\s+upstream", hint: "Оригінал підключають командою git remote add upstream." },
    ],
  },
];
