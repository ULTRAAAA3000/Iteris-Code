// Практичні завдання глави «Проєкти» (уроки 103–110). Запускаються на сервері (runtime: "remote"), результат перевіряється за stdout і кодом.
// Усі дані задаються всередині скрипта (heredoc, тимчасова папка), без мережі й вводу; вивід не залежить від дати чи порядку файлів.
import type { RemoteTask } from "../../../src/tasks/types.ts";
import { base, sh } from "./base.ts";

export const TASKS_12: readonly RemoteTask[] = [
  {
    ...base, id: "bash-word-count", lesson: "bash/103", xp: 30,
    title: "Проєкт: лічильник слів",
    context: "Лічильник слів поєднує tr, sort, uniq і head. Рядок розбивається на слова, регістр вирівнюється, а рівні кількості впорядковуються за абеткою, щоб результат був однозначним.",
    brief: [
      "Допишіть функцію <code>top_words</code>: <code>tr -cs 'A-Za-z' '\\n'</code>, <code>tr 'A-Z' 'a-z'</code>, <code>sed '/^$/d'</code>, <code>sort</code>, <code>uniq -c</code>, <code>sort -k1,1nr -k2,2</code> і <code>head -n \"${1:-10}\"</code>.",
      "Після <code>head</code> поміняйте колонки місцями через <code>awk '{print $2, $1}'</code>, щоб рядок мав вигляд <code>the 4</code>. Функцію викликано для трьох найчастіших слів.",
    ],
    starter: sh`#!/usr/bin/env bash
top_words() {
  # TODO: tr -cs ... | tr ... | sed ... | sort | uniq -c | sort -k1,1nr -k2,2 | head -n "\${1:-10}" | awk '{print $2, $1}'
  cat
}

text="The cat and the dog. The bird and THE cat!"
top_words 3 <<< "$text"
`,
    checks: [
      { on: "stdout", name: "Найчастіше слово", has: "the 4", hint: "Слова The, the, The і THE після tr 'A-Z' 'a-z' рахуються разом: the 4." },
      { on: "stdout", name: "Три найчастіші слова", equals: "the 4\nand 2\ncat 2", hint: "Рівні кількості (and й cat) впорядкуйте за абеткою: sort -k1,1nr -k2,2." },
      { on: "source", name: "Підрахунок через uniq -c", matches: "sort[\\s\\S]*uniq\\s+-c", hint: "Перед uniq -c потрібен sort, бо uniq рахує лише сусідні рядки." },
    ],
  },
  {
    ...base, id: "bash-access-log", lesson: "bash/104", xp: 35,
    title: "Проєкт: аналіз access.log",
    context: "Журнал вебсервера аналізують короткими командами awk: рахують відповіді за кодами й знаходять найактивнішу адресу. Результат має бути впорядкованим, інакше його не можна перевірити.",
    brief: [
      "У заготовці журнал уже записано у файл <code>access.log</code>. Виведіть кількість запитів за кодом відповіді (поле <code>$9</code>) у форматі <code>код кількість</code>, відсортовано за кодом.",
      "Потім виведіть найактивнішу адресу (поле <code>$1</code>) як <code>top: адреса кількість</code>. Скористайтесь <code>sort</code>, <code>uniq -c</code>, <code>head -n 1</code> і <code>awk</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
cat > access.log <<'EOF'
10.0.0.1 - - [01/Dec/2026:10:00:01 +0000] "GET /index.html HTTP/1.1" 200 512
10.0.0.2 - - [01/Dec/2026:10:00:02 +0000] "GET /missing HTTP/1.1" 404 128
10.0.0.1 - - [01/Dec/2026:10:00:03 +0000] "POST /login HTTP/1.1" 302 0
10.0.0.3 - - [01/Dec/2026:10:00:04 +0000] "GET /index.html HTTP/1.1" 200 512
10.0.0.2 - - [01/Dec/2026:10:00:05 +0000] "GET /old HTTP/1.1" 404 128
10.0.0.1 - - [01/Dec/2026:10:00:06 +0000] "GET /api HTTP/1.1" 500 64
EOF

# TODO 1: awk '{c[$9]++} END {...}' access.log | sort
# TODO 2: awk '{print $1}' access.log | sort | uniq -c | sort -k1,1nr -k2,2 | head -n 1 | awk '{print "top: " $2, $1}'

cd /
rm -rf "$work"
`,
    checks: [
      { on: "stdout", name: "Підрахунок за кодами", has: "404 2", hint: "awk '{c[$9]++} END {for (s in c) print s, c[s]}' access.log | sort." },
      { on: "stdout", name: "Звіт повністю", equals: "200 2\n302 1\n404 2\n500 1\ntop: 10.0.0.1 3", hint: "Спершу чотири рядки «код кількість» за зростанням коду, потім top: 10.0.0.1 3." },
      { on: "source", name: "Використано awk", matches: "awk[\\s\\S]*\\$9", hint: "Код відповіді лежить у полі $9 кожного рядка журналу." },
    ],
  },
  {
    ...base, id: "bash-backup-rotation", lesson: "bash/105", xp: 35,
    title: "Проєкт: резервна копія з ротацією",
    context: "Скрипт резервного копіювання створює архів із датою в імені й лишає лише кілька останніх копій. Дата у форматі рік-місяць-день сортується за абеткою так само, як за часом.",
    brief: [
      "Допишіть функцію <code>backup</code>: <code>tar -czf \"backup-$1.tar.gz\" -C src a.txt</code>, а потім ротація <code>ls -1 backup-*.tar.gz | sort | head -n -\"$keep\" | xargs -r rm --</code>. Об'єднайте кроки через <code>&amp;&amp;</code>.",
      "Після чотирьох викликів мають лишитись дві найновіші копії. Далі скрипт друкує список копій і вміст останньої.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
mkdir src
echo one > src/a.txt
keep=2

backup() {
  # TODO: tar -czf "backup-$1.tar.gz" -C src a.txt && ls -1 backup-*.tar.gz | sort | head -n -"$keep" | xargs -r rm --
  :
}

for d in 01 02 03 04; do backup "2026-12-$d"; done
ls -1 backup-*.tar.gz 2>/dev/null
tar -tzf backup-2026-12-04.tar.gz 2>/dev/null | sort
cd /
rm -rf "$work"
`,
    checks: [
      { on: "stdout", name: "Найновіша копія є", has: "backup-2026-12-04.tar.gz", hint: "backup створює архів backup-<дата>.tar.gz для кожного виклику." },
      { on: "stdout", name: "Лишились дві копії й вміст архіву", equals: "backup-2026-12-03.tar.gz\nbackup-2026-12-04.tar.gz\na.txt", hint: "Ротація видаляє все, крім останніх keep=2 копій; у архіві лежить a.txt." },
      { on: "stdout", name: "Найстаріша копія видалена", has: "backup-2026-12-01", not: true, hint: "head -n -\"$keep\" вибирає для видалення всі, крім двох останніх." },
      { on: "source", name: "Ротація через head -n -N", matches: "head\\s+-n\\s+-", hint: "head -n -2 друкує все, крім двох останніх рядків." },
    ],
  },
  {
    ...base, id: "bash-ini-config", lesson: "bash/106", xp: 35,
    title: "Проєкт: розбір конфігурації INI",
    context: "Конфігурація INI складається із секцій і пар ключ=значення. Скрипт читає її рядок за рядком у асоціативний масив, а відсутні ключі замінює запасними значеннями.",
    brief: [
      "Напишіть цикл <code>while IFS= read -r line</code> над змінною <code>$conf</code>: порожні рядки й коментарі (з <code>;</code>) пропускайте, <code>[секція]</code> запам'ятовуйте, а пару кладіть у <code>cfg[\"секція.ключ\"]</code>.",
      "Подальші рядки <code>echo</code> уже в заготовці: вони читають значення з масиву, а для <code>server.timeout</code> задано запасне значення 30.",
    ],
    starter: sh`#!/usr/bin/env bash
conf='[server]
host=localhost
port=8080
; коментар
[db]
name=app
user=admin'
declare -A cfg
section=""

# TODO: while IFS= read -r line; do ... done <<< "$conf"
#   порожній рядок або ; → continue; [секція] → section; ключ=значення → cfg["$section.$key"]

echo "host: \${cfg[server.host]:-}"
echo "port: \${cfg[server.port]:-}"
echo "db: \${cfg[db.name]:-}/\${cfg[db.user]:-}"
echo "timeout: \${cfg[server.timeout]:-30}"
`,
    checks: [
      { on: "stdout", name: "Значення з секції server", has: "host: localhost\nport: 8080", hint: "Ключ складайте з секції й імені: cfg[\"$section.$key\"]=значення." },
      { on: "stdout", name: "Усі рядки звіту", equals: "host: localhost\nport: 8080\ndb: app/admin\ntimeout: 30", hint: "Коментар пропустіть, а для відсутнього server.timeout спрацює запасне значення 30." },
      { on: "source", name: "Читання циклом while read", matches: "while[\\s\\S]*read\\s+-r", hint: "Цикл while IFS= read -r line читає конфігурацію по рядку." },
    ],
  },
  {
    ...base, id: "bash-csv-report", lesson: "bash/107", xp: 40,
    title: "Проєкт: CSV-звіт",
    context: "Звіт із CSV групує рядки за категорією й підсумовує суми. Параметр -F, задає роздільник, NR &gt; 1 пропускає заголовок, а формат %.2f виводить два знаки після коми.",
    brief: [
      "Функція <code>report</code> віддає CSV. Виведіть підсумок за кожною категорією (<code>awk -F,</code>, масив <code>t[$1] += $3</code>) у форматі <code>категорія сума</code> із двома знаками, відсортовано за назвою.",
      "Потім виведіть загальну суму рядком <code>разом 37.95</code>. Заголовок пропускайте умовою <code>NR &gt; 1</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
report() {
  cat <<'EOF'
category,item,amount
food,bread,2.50
food,milk,1.20
tech,cable,7.00
tech,mouse,15.25
home,lamp,12.00
EOF
}

# TODO 1: report | awk -F, 'NR > 1 {t[$1] += $3} END {... printf "%s %.2f\n" ...}' | sort
# TODO 2: report | awk -F, 'NR > 1 {s += $3} END {printf "разом %.2f\n", s}'
`,
    checks: [
      { on: "stdout", name: "Підсумок за категорією", has: "food 3.70", hint: "2.50 + 1.20 = 3.70: printf \"%s %.2f\\n\" виводить два знаки після коми." },
      { on: "stdout", name: "Звіт повністю", equals: "food 3.70\nhome 12.00\ntech 22.25\nразом 37.95", hint: "Спершу три категорії за абеткою, а потім рядок «разом 37.95»." },
      { on: "source", name: "Формат %.2f", matches: "printf[\\s\\S]*%\\.2f", hint: "Два знаки після коми дає printf з форматом %.2f." },
    ],
  },
  {
    ...base, id: "bash-todo-manager", lesson: "bash/108", xp: 40,
    title: "Проєкт: менеджер завдань на файлах",
    context: "Менеджер зберігає завдання в текстовому файлі у форматі id|статус|текст. Список виводить awk, а зміна запису йде через тимчасовий файл і mv, щоб не втратити дані.",
    brief: [
      "Допишіть <code>task_list</code>: <code>awk -F'|'</code> друкує <code>id [x] текст</code> для виконаних і <code>id [ ] текст</code> для відкритих (тернарний оператор <code>($2 == \"x\" ? \"x\" : \" \")</code>).",
      "Допишіть <code>task_finish</code>: <code>awk -F'|' -v OFS='|' -v id=\"$1\"</code> ставить <code>x</code> у другому полі рядка з цим номером. Результат запишіть у <code>tasks.tmp</code> і підмініть оригінал через <code>mv</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
file=tasks.txt
touch "$file"

task_add() { echo "$(( $(wc -l < "$file") + 1 ))|-|$*" >> "$file"; }
task_list() {
  # TODO: awk -F'|' '{printf "%s [%s] %s\n", $1, ($2 == "x" ? "x" : " "), $3}' "$file"
  :
}
task_finish() {
  # TODO: awk -F'|' -v OFS='|' -v id="$1" '$1 == id {$2 = "x"} {print}' "$file" > tasks.tmp && mv tasks.tmp "$file"
  :
}

task_add купити молоко
task_add написати код
task_finish 1
task_list
cd /
rm -rf "$work"
`,
    checks: [
      { on: "stdout", name: "Виконане завдання позначено", has: "1 [x] купити молоко", hint: "task_finish має змінити друге поле рядка з номером 1 на x." },
      { on: "stdout", name: "Список повністю", equals: "1 [x] купити молоко\n2 [ ] написати код", hint: "Відкрите завдання виводиться з порожніми дужками: 2 [ ] написати код." },
      { on: "source", name: "Запис через тимчасовий файл", matches: "tasks\\.tmp[\\s\\S]*mv\\s+tasks\\.tmp", hint: "Спершу awk пише в tasks.tmp, а потім mv tasks.tmp замінює оригінал." },
    ],
  },
  {
    ...base, id: "bash-mini-framework", lesson: "bash/109", xp: 45,
    title: "Проєкт: міні-фреймворк тестів",
    context: "Фреймворк знаходить функції test_*, запускає кожну в підоболонці з set -e, рахує успіхи й повертає ненульовий код при збоях. Так тести не псують стан один одного.",
    brief: [
      "Допишіть <code>run_tests</code>: для кожного <code>test_*</code> (<code>compgen -A function test_</code>) виконайте <code>( set -e; \"$t\" ) &gt;/dev/null 2&gt;&amp;1; rc=$?</code> і надрукуйте <code>ok: назва</code> або <code>FAIL: назва</code>.",
      "Наприкінці виведіть <code>підсумок: пройдено/усього</code> і поверніть код 0 лише тоді, коли пройшли всі: <code>(( passed == total ))</code>. Один із тестів навмисно падає.",
    ],
    starter: sh`#!/usr/bin/env bash
assert_eq() { [[ "$1" == "$2" ]] || { echo "  очікували '$1', отримали '$2'"; return 1; }; }

run_tests() {
  # TODO: for t in $(compgen -A function test_); do ( set -e; "$t" ) >/dev/null 2>&1; rc=$?; ...; done
  #       echo "підсумок: $passed/$total"; (( passed == total ))
  :
}

test_add() { assert_eq 5 $((2 + 3)); }
test_broken() { assert_eq 4 $((2 + 3)); }
test_upper() { local s=abc; assert_eq ABC "\${s^^}"; }

run_tests
echo "код: $?"
`,
    checks: [
      { on: "stdout", name: "Збій одного тесту видно", has: "FAIL: test_broken", hint: "Якщо rc після ( set -e; \"$t\" ) не нуль, друкуйте FAIL: і назву тесту." },
      { on: "stdout", name: "Звіт прогону повністю", equals: "ok: test_add\nFAIL: test_broken\nok: test_upper\nпідсумок: 2/3\nкод: 1", hint: "Тести йдуть за абеткою; після підсумку 2/3 функція повертає код 1." },
      { on: "source", name: "Пошук тестів і ізоляція", matches: "compgen\\s+-A\\s+function[\\s\\S]*set\\s+-e", hint: "Знайдіть тести через compgen -A function test_ і запускайте їх у підоболонці з set -e." },
    ],
  },
  {
    ...base, id: "bash-course-summary", lesson: "bash/110", xp: 45,
    title: "Підсумок: каркас надійного скрипта",
    context: "Каркас надійного скрипта поєднує суворий режим, тимчасову папку з прибиранням у trap, перевірку залежностей і функцію main. Прибирання має відбутися в кінці, навіть якщо щось піде не так.",
    brief: [
      "На початку скрипта увімкніть суворий режим: <code>set -euo pipefail</code>. Створіть тимчасову папку <code>work=$(mktemp -d)</code> і встановіть <code>trap 'echo прибирання; rm -rf \"$work\"' EXIT</code>.",
      "Решта скрипта (функція <code>need</code>, <code>main</code> і її виклик) уже написана. Після запуску останнім рядком має з'явитись <code>прибирання</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
# TODO 1: set -euo pipefail
# TODO 2: work=$(mktemp -d)
# TODO 3: trap 'echo прибирання; rm -rf "$work"' EXIT

need() { command -v "$1" >/dev/null 2>&1 || { echo "потрібна програма $1" >&2; return 1; }; }

main() {
  echo "старт"
  need bash && echo "залежність: bash"
  echo "робота в тимчасовій папці"
}

main "$@"
`,
    checks: [
      { on: "stdout", name: "Прибирання виконалось", has: "прибирання", hint: "trap ... EXIT спрацьовує при завершенні скрипта й друкує «прибирання»." },
      { on: "stdout", name: "Порядок виводу", equals: "старт\nзалежність: bash\nробота в тимчасовій папці\nприбирання", hint: "Спершу вивід main, а наприкінці рядок «прибирання» від trap." },
      { on: "source", name: "Суворий режим", matches: "set\\s+-euo\\s+pipefail", hint: "Увімкніть режим одним рядком: set -euo pipefail." },
      { on: "source", name: "Прибирання через trap EXIT", matches: "trap\\s+.*EXIT", hint: "Прибирання реєструє trap '...' EXIT." },
    ],
  },
];
