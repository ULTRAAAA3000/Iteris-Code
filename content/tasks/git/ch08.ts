// Практичні завдання глави «Робочі процеси, хуки й проєкти» (уроки 60–67). Запускаються на сервері як скрипти Bash (runtime: "remote"), результат перевіряється за stdout.
// «Сервер» імітується голим репозиторієм у тимчасовій папці (git init --bare), мережа не потрібна; у виводі лише теми комітів, лічильники й статус (без хешів і дат).
import type { RemoteTask } from "../../../src/tasks/types.ts";
import { base, sh } from "./base.ts";

export const TASKS_08: readonly RemoteTask[] = [
  {
    ...base, id: "git-pr-flow", lesson: "git/60", xp: 20,
    title: "GitHub Flow: гілка, push, злиття запиту й прибирання",
    context: "Увесь життєвий цикл гілки завдання вміщується в кілька команд: створити, відправити, злити після рев'ю й прибрати. Вони однакові в будь-якій команді.",
    brief: [
      "У репозиторії є коміт «Основа» в <code>main</code>, і він відправлений на «сервер». Створіть гілку <code>fix-login</code>, додайте файл <code>login.txt</code> і закомітьте «Виправ вхід». Відправте гілку: <code>git push -q -u origin fix-login</code>.",
      "«Злийте запит»: перемкніться на <code>main</code>, виконайте <code>git merge -q --no-ff -m \"Злий запит: виправ вхід\" fix-login</code>, відправте <code>main</code>, видаліть гілку на сервері (<code>git push -q origin --delete fix-login</code>) і локально (<code>git branch -d fix-login &gt; /dev/null</code>). Виведіть гілки сервера та головну лінію історії (<code>git log --format=%s --first-parent</code>).",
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

# TODO 1: git switch -q -c fix-login, коміт «Виправ вхід», git push -q -u origin fix-login
# TODO 2: злиття --no-ff у main, push, видалення гілки, git --git-dir="$srv/origin.git" branch --format='%(refname:short)', git log --format=%s --first-parent
`,
    checks: [
      { on: "stdout", name: "На сервері лишилась лише main", has: "main\nЗлий запит", hint: "Гілку fix-login на сервері видалено." },
      { on: "stdout", name: "Головна лінія з merge-комітом", has: "Злий запит: виправ вхід\nОснова", hint: "--first-parent показує merge-коміт і основу." },
      { on: "stdout", name: "Увесь вивід точний", equals: "main\nЗлий запит: виправ вхід\nОснова", hint: "Гілки сервера й головна лінія історії." },
      { on: "source", name: "Використано --no-ff і видалення на сервері", matches: "--no-ff[\\s\\S]*--delete\\s+fix-login", hint: "Злиття з вузлом --no-ff і push --delete." },
    ],
  },
  {
    ...base, id: "git-gitflow-release", lesson: "git/61", xp: 25,
    title: "GitFlow: випуск релізу з гілки release",
    context: "У GitFlow реліз проходить через гілку release і зливається в main з тегом. Це чітка послідовність, яку легко відтворити командами.",
    brief: [
      "Є <code>main</code> («Початковий реліз») і <code>develop</code> зі злитою функцією. Створіть гілку <code>release/1.1</code> від <code>develop</code> (<code>git switch -q -c release/1.1 develop</code>), додайте файл <code>VERSION</code> зі значенням <code>1.1</code> і закомітьте «Підготуй реліз 1.1».",
      "Перемкніться на <code>main</code>, злийте <code>git merge -q --no-ff -m \"Реліз 1.1\" release/1.1</code> і поставте анотований тег <code>v1.1</code>. Виведіть головну лінію (<code>git log --first-parent --format=%s</code>) і <code>git describe --tags</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 0 > f.txt && git add f.txt && git commit -q -m "Початковий реліз"
git switch -q -c develop
git switch -q -c feature/search
echo 1 > search.txt && git add search.txt && git commit -q -m "Додай пошук"
git switch -q develop
git merge -q --no-ff -m "Злий feature/search" feature/search
git switch -q main

# TODO 1: git switch -q -c release/1.1 develop, VERSION, коміт «Підготуй реліз 1.1»
# TODO 2: git switch main, merge --no-ff -m "Реліз 1.1" release/1.1, git tag -a v1.1 -m "Версія 1.1", git log --first-parent --format=%s, git describe --tags
`,
    checks: [
      { on: "stdout", name: "Реліз у головній лінії", has: "Реліз 1.1\nПочатковий реліз", hint: "main отримала merge-коміт релізу." },
      { on: "stdout", name: "Тег на релізі", has: "Початковий реліз\nv1.1", hint: "git describe --tags називає тег v1.1." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Реліз 1.1\nПочатковий реліз\nv1.1", hint: "Головна лінія й описаний тег." },
      { on: "source", name: "Створено анотований тег", matches: "git\\s+tag\\s+-a\\s+v1\\.1", hint: "Реліз позначають анотованим тегом." },
    ],
  },
  {
    ...base, id: "git-conventional-log", lesson: "git/62", xp: 20,
    title: "Журнал змін за типами Conventional Commits",
    context: "Єдиний формат повідомлень дозволяє одним фільтром отримати список нових можливостей і виправлень. Саме на цьому будують автоматичні журнали змін.",
    brief: [
      "Репозиторій має п'ять комітів із типами feat, fix, docs та chore. Виведіть заголовок <code>Нові можливості:</code> і список комітів типу feat від найстарішого: <code>git log --reverse --grep='^feat' --format='- %s'</code>.",
      "Потім виведіть заголовок <code>Виправлення:</code> і список комітів типу fix тим самим способом.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
for m in "feat: додай вхід" "fix: виправ округлення" "docs: опиши запуск" "feat(search): додай фільтри" "chore: онови залежності"; do
  echo "$m" >> log.txt; git add log.txt; git commit -q -m "$m"
done

# TODO 1: echo "Нові можливості:", git log --reverse --grep='^feat' --format='- %s'
# TODO 2: echo "Виправлення:", git log --reverse --grep='^fix' --format='- %s'
`,
    checks: [
      { on: "stdout", name: "Список feat від старого до нового", has: "Нові можливості:\n- feat: додай вхід\n- feat(search): додай фільтри", hint: "--grep='^feat' знаходить також feat із областю в дужках." },
      { on: "stdout", name: "Список fix", has: "Виправлення:\n- fix: виправ округлення", hint: "Один коміт типу fix." },
      { on: "stdout", name: "Увесь вивід точний", equals: "Нові можливості:\n- feat: додай вхід\n- feat(search): додай фільтри\nВиправлення:\n- fix: виправ округлення", hint: "Два розділи журналу." },
      { on: "source", name: "Використано --grep і --reverse", matches: "--reverse[\\s\\S]*--grep|--grep[\\s\\S]*--reverse", hint: "Фільтр за темою задає --grep, порядок — --reverse." },
    ],
  },
  {
    ...base, id: "git-hook-precommit", lesson: "git/63", xp: 30,
    title: "Хук pre-commit: заборонити TODO у комітах",
    context: "Хук може відхилити коміт, поки проблему не виправлено. Перевірка проіндексованих змін ловить забуті TODO ще до появи коміту в історії.",
    brief: [
      "Створіть файл <code>.git/hooks/pre-commit</code>: скрипт <code>#!/bin/sh</code>, що через <code>git diff --cached | grep -q '^+.*TODO'</code> виявляє TODO у проіндексованих змінах, друкує повідомлення й завершується з кодом 1. Зробіть його виконуваним (<code>chmod +x</code>).",
      "Закомітьте чистий файл <code>a.txt</code> («Чистий коміт»). Потім проіндексуйте <code>b.txt</code> зі словом TODO і спробуйте закомітити: при відмові виведіть <code>коміт відхилено</code>. Наприкінці виведіть кількість комітів (<code>git log --format=%s | wc -l</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
# (репозиторій порожній, хук ще не встановлено)

# TODO 1: створіть .git/hooks/pre-commit і зробіть його виконуваним
# TODO 2: чистий коміт, потім файл із TODO — коміт має бути відхилений, git log --format=%s | wc -l
`,
    checks: [
      { on: "stdout", name: "Коміт із TODO відхилено", has: "коміт відхилено", hint: "Хук завершується з кодом 1, і Git не створює коміт." },
      { on: "stdout", name: "В історії лише чистий коміт", has: "коміт відхилено\n1", hint: "Після відмови в історії один коміт." },
      { on: "stdout", name: "Увесь вивід точний", equals: "коміт відхилено\n1", hint: "Повідомлення й кількість комітів." },
      { on: "source", name: "Хук зроблено виконуваним", matches: "chmod\\s+\\+x\\s+\\.git/hooks/pre-commit", hint: "Хук має бути виконуваним: chmod +x." },
    ],
  },
  {
    ...base, id: "git-protected-main", lesson: "git/64", xp: 30,
    title: "Захищена main: push відхилено, гілка прийнята",
    context: "Сервер із захистом main пропускає тільки запити платформи. Прямий push відхиляється, а гілки приймаються, тож працювати доводиться через pull request.",
    brief: [
      "Сервер уже має хук <code>pre-receive</code>, який забороняє пряме оновлення <code>main</code>, а локальна <code>main</code> відправлена. Зробіть коміт «Прямо в main» і спробуйте <code>git push -q origin main 2&gt; /dev/null</code>; при відмові виведіть <code>прямий push відхилено</code>, а потім скасуйте коміт (<code>git reset -q --hard HEAD~1</code>).",
      "Створіть гілку <code>feature/search</code> із комітом «Додай пошук» і відправте її: після успіху виведіть <code>гілку прийнято</code>. «Платформа зливає запит»: <code>git switch -q main</code>, <code>git merge -q --ff-only feature/search</code>, <code>PLATFORM=1 git push -q origin main</code>. Виведіть тему останнього коміту <code>main</code> на сервері.",
    ],
    starter: sh`#!/usr/bin/env bash
srv=$(mktemp -d)
git init -q --bare -b main "$srv/origin.git"
cat > "$srv/origin.git/hooks/pre-receive" <<'HOOK'
#!/bin/sh
zero=0000000000000000000000000000000000000000
while read old new ref; do
  if [ "$ref" = "refs/heads/main" ] && [ "$old" != "$zero" ] && [ -z "$PLATFORM" ]; then
    echo "main захищена: відкрийте pull request" >&2
    exit 1
  fi
done
HOOK
chmod +x "$srv/origin.git/hooks/pre-receive"
work=$(mktemp -d)
git clone -q "$srv/origin.git" "$work/olena" 2> /dev/null
cd "$work/olena"
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "Основа"
git push -q -u origin main

# TODO 1: коміт «Прямо в main», git push -q origin main 2> /dev/null || echo "прямий push відхилено", git reset -q --hard HEAD~1
# TODO 2: гілка feature/search, push з повідомленням «гілку прийнято», злиття ff-only і PLATFORM=1 git push, тема на сервері
`,
    checks: [
      { on: "stdout", name: "Прямий push відхилено", has: "прямий push відхилено\nгілку прийнято", hint: "Хук відхиляє main, але приймає нову гілку." },
      { on: "stdout", name: "Платформа злила запит", has: "гілку прийнято\nДодай пошук", hint: "З PLATFORM=1 push у main проходить." },
      { on: "stdout", name: "Увесь вивід точний", equals: "прямий push відхилено\nгілку прийнято\nДодай пошук", hint: "Три повідомлення по порядку." },
      { on: "source", name: "Є PLATFORM=1", matches: "PLATFORM=1\\s+git\\s+push", hint: "Злиття запиту імітує PLATFORM=1 git push." },
    ],
  },
  {
    ...base, id: "git-rescue-main", lesson: "git/65", xp: 35,
    title: "Врятувати зламану main: bisect run і revert",
    context: "Зламану спільну гілку рятують у три кроки: знайти коміт, скасувати його revert-ом і перевірити, що решта на місці. Історію при цьому не переписують.",
    brief: [
      "Після релізу <code>v1.0.0</code> у <code>main</code> з'явився коміт «feat: зламана функція», що створив файл <code>broken.txt</code>. Знайдіть його автоматично: <code>git bisect start HEAD v1.0.0 &gt; /dev/null</code>, потім <code>git bisect run test ! -f broken.txt &gt; /dev/null</code>. Виведіть тему першого поганого коміту (<code>git log -1 --format=%s refs/bisect/bad</code>) і запам'ятайте його хеш: <code>bad=$(git rev-parse refs/bisect/bad)</code>.",
      "Завершіть пошук (<code>git bisect reset &gt; /dev/null 2&gt;&amp;1</code>), скасуйте коміт: <code>git revert --no-edit \"$bad\" &gt; /dev/null</code>. Виведіть список файлів (<code>ls</code>) і перші шість символів теми останнього коміту (<code>git log -1 --format=%s | cut -c1-6</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo "робочий" > app.txt && git add app.txt && git commit -q -m "Реліз 1.0"
git tag v1.0.0
for i in 1 2 3; do echo "$i" > "f$i.txt"; git add -A; git commit -q -m "feat: функція $i"; done
echo "BROKEN" > broken.txt && git add -A && git commit -q -m "feat: зламана функція"
echo 5 > f5.txt && git add -A && git commit -q -m "feat: функція 5"

# TODO 1: bisect start/run, git log -1 --format=%s refs/bisect/bad, bad=$(git rev-parse refs/bisect/bad)
# TODO 2: git bisect reset > /dev/null 2>&1, git revert --no-edit "$bad" > /dev/null, ls, git log -1 --format=%s | cut -c1-6
`,
    checks: [
      { on: "stdout", name: "Знайдено зламаний коміт", has: "feat: зламана функція", hint: "bisect run знаходить перший коміт із broken.txt." },
      { on: "stdout", name: "Файл broken.txt зник, решта лишилась", has: "app.txt\nf1.txt\nf2.txt\nf3.txt\nf5.txt\nRevert", hint: "revert скасував лише зламаний коміт." },
      { on: "stdout", name: "Увесь вивід точний", equals: "feat: зламана функція\napp.txt\nf1.txt\nf2.txt\nf3.txt\nf5.txt\nRevert", hint: "Тема, список файлів, початок теми revert-коміту." },
      { on: "source", name: "Використано bisect run і revert", matches: "bisect\\s+run[\\s\\S]*git\\s+revert", hint: "Знайти — bisect run, скасувати — git revert." },
    ],
  },
  {
    ...base, id: "git-submodule-add", lesson: "git/66", xp: 35,
    title: "Підмодуль: додати залежність з фіксованим комітом",
    context: "Підмодуль зберігає адресу залежності й вказівник на конкретний коміт. Додавання змінює .gitmodules та індекс, а колеги отримають ту саму версію.",
    brief: [
      "Репозиторій <code>$base/lib.git</code> містить «Версію 1 бібліотеки». Додайте його підмодулем: <code>git -c protocol.file.allow=always submodule add -q \"$base/lib.git\" libs/tool</code> (прапорець потрібен лише для локального шляху).",
      "Виведіть <code>git status --short</code>, кількість рядків <code>path = libs/tool</code> у <code>.gitmodules</code> (<code>grep -c 'path = libs/tool' .gitmodules</code>), закомітьте «Додай підмодуль» і виведіть файли підмодуля (<code>ls libs/tool</code>).",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
base=$(mktemp -d)
git init -q --bare -b main "$base/lib.git"
seed=$(mktemp -d)
git clone -q "$base/lib.git" "$seed/s" 2> /dev/null
git -C "$seed/s" config user.name "Автор"
git -C "$seed/s" config user.email "author@example.com"
echo "бібліотека" > "$seed/s/lib.txt"
git -C "$seed/s" add lib.txt && git -C "$seed/s" commit -q -m "Версія 1 бібліотеки"
git -C "$seed/s" push -q origin main

# TODO 1: git -c protocol.file.allow=always submodule add -q "$base/lib.git" libs/tool
# TODO 2: git status --short, grep -c 'path = libs/tool' .gitmodules, git commit -q -m "Додай підмодуль", ls libs/tool
`,
    checks: [
      { on: "stdout", name: "Додано .gitmodules і вказівник", has: "A  .gitmodules\nA  libs/tool", hint: "Підмодуль індексується як вказівник, а не набір файлів." },
      { on: "stdout", name: "У підмодулі є файл бібліотеки", has: "1\nlib.txt", hint: "У .gitmodules один запис, а в теці файл lib.txt." },
      { on: "stdout", name: "Увесь вивід точний", equals: "A  .gitmodules\nA  libs/tool\n1\nlib.txt", hint: "Статус, лічильник, вміст підмодуля." },
      { on: "source", name: "Використано submodule add", matches: "submodule\\s+add", hint: "Підмодуль додає git submodule add." },
    ],
  },
  {
    ...base, id: "git-release-changelog", lesson: "git/67", xp: 40,
    title: "Випуск версії: журнал змін, тег і опис",
    context: "Випуск версії складається з журналу змін між тегами, коміту з ним і нового тега. Усе це робиться простими командами, які можна автоматизувати.",
    brief: [
      "Після тега <code>v1.0.0</code> є чотири коміти (feat, fix, docs, feat). Визначте попередній тег: <code>prev=$(git describe --tags --abbrev=0)</code>. Збудуйте <code>CHANGELOG.md</code> блоком <code>{ … }</code>: рядок <code>## 1.1.0</code>, рядок <code>### Нові можливості</code>, коміти <code>git log \"$prev\"..HEAD --reverse --grep='^feat' --format='- %s'</code>, рядок <code>### Виправлення</code> і коміти типу fix.",
      "Закомітьте файл (<code>docs: журнал змін 1.1.0</code>), поставте анотований тег <code>v1.1.0</code>, виведіть <code>cat CHANGELOG.md</code> і <code>git describe --tags</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
git init -q -b main
git config user.name "Олена"
git config user.email "olena@example.com"
echo 1 > f.txt && git add f.txt && git commit -q -m "feat: початкова версія"
git tag -a v1.0.0 -m "Реліз 1.0.0"
for m in "feat: додай пошук" "fix: виправ округлення" "docs: опиши запуск" "feat: додай експорт"; do
  echo "$m" >> f.txt; git commit -q -am "$m"
done

# TODO 1: prev=$(git describe --tags --abbrev=0), зібрати CHANGELOG.md із заголовками та комітами feat/fix
# TODO 2: git add CHANGELOG.md, коміт «docs: журнал змін 1.1.0», git tag -a v1.1.0 -m "Реліз 1.1.0", cat CHANGELOG.md, git describe --tags
`,
    checks: [
      { on: "stdout", name: "У журналі лише коміти після v1.0.0", has: "- feat: додай пошук\n- feat: додай експорт", hint: "Початковий feat до v1.0.0 у журнал не потрапляє." },
      { on: "stdout", name: "Тег випуску", has: "- fix: виправ округлення\nv1.1.0", hint: "git describe --tags називає новий тег." },
      { on: "stdout", name: "Увесь вивід точний", equals: "## 1.1.0\n### Нові можливості\n- feat: додай пошук\n- feat: додай експорт\n### Виправлення\n- fix: виправ округлення\nv1.1.0", hint: "Журнал змін і описаний тег." },
      { on: "source", name: "Використано git describe і тег", matches: "git\\s+describe[\\s\\S]*git\\s+tag\\s+-a\\s+v1\\.1\\.0", hint: "Попередній тег знаходить describe, новий ставить tag -a." },
    ],
  },
];
