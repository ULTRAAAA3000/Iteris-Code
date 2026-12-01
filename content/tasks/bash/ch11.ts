// Практичні завдання глави «Аргументи й шаблони скриптів» (уроки 93–102). Запускаються на сервері (runtime: "remote"), результат перевіряється за stdout і кодом.
// Скрипт на сайті запускається без аргументів, тому допоміжні скрипти створюються heredoc-ом у тимчасовій папці й викликаються як bash файл.sh аргументи.
import type { RemoteTask } from "../../../src/tasks/types.ts";
import { base, sh } from "./base.ts";

export const TASKS_11: readonly RemoteTask[] = [
  {
    ...base, id: "bash-args-basic", lesson: "bash/93", xp: 20,
    title: "Аргументи скрипта: кількість і значення",
    context: "Скрипт отримує аргументи командного рядка в позиційних параметрах. Кількість дає $#, а цикл по \"$@\" проходить по кожному, зберігаючи пробіли всередині аргументу.",
    brief: [
      "У тимчасовій папці створіть скрипт <code>args.sh</code> (через <code>cat &gt; args.sh &lt;&lt;'EOF'</code>), який друкує кількість аргументів (<code>$#</code>), а потім кожен аргумент у квадратних дужках (<code>for a in \"$@\"</code>).",
      "Запустіть його як <code>bash args.sh one \"two words\" three</code>: має вийти <code>3</code>, <code>[one]</code>, <code>[two words]</code>, <code>[three]</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"

# TODO 1: cat > args.sh <<'EOF' ... EOF (кількість і кожен аргумент у [ ])
# TODO 2: bash args.sh one "two words" three
`,
    checks: [
      { on: "stdout", name: "Кількість аргументів", has: "3\n[one]", hint: "echo \"$#\" друкує 3 для трьох аргументів, навіть якщо один із пробілом." },
      { on: "stdout", name: "Аргумент із пробілом цілий", equals: "3\n[one]\n[two words]\n[three]", hint: "for a in \"$@\" не розриває «two words» на два слова." },
      { on: "source", name: "Цикл по \"$@\"", matches: "for\\s+\\w+\\s+in\\s+\"\\$@\"", hint: "Усі аргументи окремо: for a in \"$@\"; do echo \"[$a]\"; done." },
    ],
  },
  {
    ...base, id: "bash-at-vs-star", lesson: "bash/94", xp: 20,
    title: "\"$@\" проти \"$*\"",
    context: "Для передачі аргументів далі потрібна форма \"$@\": вона зберігає межі кожного. Форма \"$*\" склеює їх в один рядок, а без лапок аргумент із пробілом розпадається на частини.",
    brief: [
      "Функція <code>count</code> друкує кількість своїх аргументів. Після <code>set -- \"a b\" c</code> виведіть <code>count \"$@\"</code> (2), <code>count \"$*\"</code> (1) і <code>count $@</code> без лапок (3).",
      "Потім виведіть аргументи через кому одним рядком: <code>( IFS=,; echo \"$*\" )</code> → <code>a b,c</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
count() { echo "$#"; }
set -- "a b" c

# TODO 1: count "$@"; count "$*"; count $@
# TODO 2: ( IFS=,; echo "$*" )
`,
    checks: [
      { on: "stdout", name: "Три підрахунки: 2, 1 і 3", has: "2\n1\n3", hint: "\"$@\" зберігає 2 аргументи, \"$*\" склеює в 1, $@ без лапок розриває «a b» на два слова." },
      { on: "stdout", name: "З'єднання через кому", equals: "2\n1\n3\na b,c", hint: "У підоболонці з IFS=, форма \"$*\" з'єднує аргументи комою." },
      { on: "source", name: "Використано \"$@\" і \"$*\"", matches: "\"\\$@\"[\\s\\S]*\"\\$\\*\"", hint: "Потрібні обидві форми у лапках." },
    ],
  },
  {
    ...base, id: "bash-usage", lesson: "bash/95", xp: 25,
    title: "Перевірка аргументів і usage",
    context: "Скрипт, викликаний неправильно, має не падати з дивною помилкою, а друкувати довідку в stderr і завершуватись із кодом 2. Правильний виклик працює як звичайно й повертає 0.",
    brief: [
      "Створіть <code>check.sh</code>, що вимагає рівно один числовий аргумент. Інакше друкує у stderr <code>Використання: check.sh &lt;число&gt;</code> (ім'я беріть як <code>${0##*/}</code>) і завершується з кодом 2. Правильний виклик друкує <code>OK: число</code>.",
      "Запустіть його трьома способами з <code>2&gt;&amp;1</code> і кодом: без аргументів, з <code>abc</code> і з <code>42</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"

# TODO 1: cat > check.sh <<'EOF' з usage(), перевіркою $# і числа ([[ $1 =~ ^[0-9]+$ ]])
# TODO 2: bash check.sh 2>&1; echo "код: $?"  (те саме для abc і 42)
`,
    checks: [
      { on: "stdout", name: "Довідка при помилці виклику", has: "Використання: check.sh <число>\nкод: 2", hint: "usage друкує в stderr (>&2), а запуск ведеться з 2>&1, щоб побачити повідомлення." },
      { on: "stdout", name: "Три запуски з кодами", equals: "Використання: check.sh <число>\nкод: 2\nВикористання: check.sh <число>\nкод: 2\nOK: 42\nкод: 0", hint: "Без аргументів і з abc — код 2 та довідка; з 42 — OK: 42 і код 0." },
      { on: "source", name: "Перевірка кількості й числа", matches: "\\$#[\\s\\S]*=~", hint: "Перевірте (( $# == 1 )) і [[ $1 =~ ^[0-9]+$ ]]." },
    ],
  },
  {
    ...base, id: "bash-getopts", lesson: "bash/96", xp: 25,
    title: "getopts: прапорці й значення",
    context: "Короткі опції розбирає вбудована getopts: двокрапка після літери означає значення в OPTARG. Після циклу shift $((OPTIND - 1)) лишає тільки позиційні аргументи.",
    brief: [
      "Створіть <code>opts.sh</code>, що розбирає опції <code>-v</code> (прапорець), <code>-n ІМ'Я</code> і <code>-c ЧИСЛО</code>. Скрипт друкує <code>verbose=… name=… count=…</code> та <code>files: …</code> із позиційними аргументами.",
      "Запустіть <code>bash opts.sh -v -n Olena -c 3 a b</code>: має вийти <code>verbose=1 name=Olena count=3</code> і <code>files: a b</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"

# TODO 1: cat > opts.sh <<'EOF' ... EOF з while getopts "vn:c:" opt і shift $((OPTIND - 1))
# TODO 2: bash opts.sh -v -n Olena -c 3 a b
`,
    checks: [
      { on: "stdout", name: "Опції розібрано", has: "verbose=1 name=Olena count=3", hint: "case \"$opt\" in v) verbose=1;; n) name=$OPTARG;; c) count=$OPTARG;; esac." },
      { on: "stdout", name: "Позиційні аргументи після опцій", equals: "verbose=1 name=Olena count=3\nfiles: a b", hint: "Після циклу shift $((OPTIND - 1)), і $* містить лише a b." },
      { on: "source", name: "Використано getopts і OPTIND", matches: "getopts\\s+\"vn:c:\"[\\s\\S]*OPTIND", hint: "Рядок опцій \"vn:c:\" і shift $((OPTIND - 1))." },
    ],
  },
  {
    ...base, id: "bash-long-options", lesson: "bash/97", xp: 25,
    title: "Довгі опції: ручний розбір",
    context: "Довгі опції розбирають вручну: while по аргументах, case розпізнає опцію, значення беруть із --name=X або з наступного аргументу, а решта стає позиційними аргументами.",
    brief: [
      "Створіть <code>long.sh</code> з опціями <code>--verbose</code>, <code>--name=ІМ'Я</code> і <code>--count N</code> (значення окремим аргументом). Решта — позиційні аргументи в масиві <code>args</code>.",
      "Скрипт друкує <code>verbose=… name=… count=… args=…</code>. Запустіть <code>bash long.sh --verbose --name=Olena --count 3 file1 file2</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"

# TODO 1: cat > long.sh <<'EOF' ... EOF: while (( $# )); do case "$1" in ... esac; shift; done
# TODO 2: bash long.sh --verbose --name=Olena --count 3 file1 file2
`,
    checks: [
      { on: "stdout", name: "Опції й аргументи розібрано", equals: "verbose=1 name=Olena count=3 args=file1 file2", hint: "--name=* береться як ${1#*=}, --count N як $2 з додатковим shift, решта йде в args." },
      { on: "source", name: "Ручний розбір while/case", matches: "while\\s+\\(\\(\\s*\\$#\\s*\\)\\)[\\s\\S]*case[\\s\\S]*--name=\\*", hint: "Цикл while (( $# )); do case \"$1\" in --name=*) ... esac; shift; done." },
      { on: "source", name: "Значення в другому аргументі й shift", matches: "--count\\)[^\\n]*shift", hint: "--count) count=$2; shift ;; забирає значення й додатково відкидає його." },
    ],
  },
  {
    ...base, id: "bash-exit-codes", lesson: "bash/98", xp: 25,
    title: "Коди виходу й stderr",
    context: "Утиліта друкує результат у stdout, помилки в stderr (з ім'ям скрипта) і повертає задокументований код. Так викликач відокремлює дані від діагностики й реагує на конкретну причину.",
    brief: [
      "Створіть <code>tool.sh</code>: за аргументом-файлом друкує <code>рядків: N</code> (stdout) або, якщо файла немає, <code>tool.sh: немає файла ІМ'Я</code> у stderr (ім'я скрипта <code>${0##*/}</code>) і завершується з кодом 3.",
      "Файл <code>data.txt</code> (два рядки) уже є. Запустіть <code>bash tool.sh data.txt 2&gt;/dev/null</code> і виведіть код, а потім <code>bash tool.sh missing.txt 2&gt;&amp;1</code> і код.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
printf 'a\nb\n' > data.txt

# TODO 1: cat > tool.sh <<'EOF' ... EOF з die() і перевіркою файла
# TODO 2: bash tool.sh data.txt 2>/dev/null; echo "код: $?"
# TODO 3: bash tool.sh missing.txt 2>&1; echo "код: $?"
`,
    checks: [
      { on: "stdout", name: "Успішний запуск: результат і код 0", has: "рядків: 2\nкод: 0", hint: "wc -l < \"$1\" рахує рядки; код 0, бо exit не викликано." },
      { on: "stdout", name: "Помилка: повідомлення й код 3", equals: "рядків: 2\nкод: 0\ntool.sh: немає файла missing.txt\nкод: 3", hint: "die друкує в stderr із ім'ям ${0##*/} і виходить із кодом 3." },
      { on: "source", name: "Повідомлення йде в stderr", matches: ">&2", hint: "Повідомлення про помилку друкуйте через >&2, а код 3 задайте в exit." },
    ],
  },
  {
    ...base, id: "bash-main-template", lesson: "bash/99", xp: 25,
    title: "Шаблон з main і охороною запуску",
    context: "Скрипт зі структурою main та охороною [[ ${BASH_SOURCE[0]} == \"$0\" ]] водночас програма й бібліотека: напряму виконує main, а після source надає лише функції для перевірки.",
    brief: [
      "Створіть <code>lib.sh</code> з функцією <code>add</code> (друкує суму двох аргументів), функцією <code>main</code> (друкує <code>main виконано</code>) і охороною запуску, що викликає <code>main \"$@\"</code> лише при прямому запуску.",
      "Підключіть файл через <code>source ./lib.sh</code> і виведіть <code>add 2 3</code> (5), а потім запустіть його напряму (<code>bash lib.sh</code>) — виведеться <code>main виконано</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"

# TODO 1: cat > lib.sh <<'EOF' ... EOF з add, main й охороною [[ \${BASH_SOURCE[0]} == "$0" ]]
# TODO 2: source ./lib.sh; add 2 3
# TODO 3: bash lib.sh
`,
    checks: [
      { on: "stdout", name: "Функція add із бібліотеки працює", has: "5", hint: "Після source виклик add 2 3 друкує 5, main при цьому не запускається." },
      { on: "stdout", name: "main запускається лише напряму", equals: "5\nmain виконано", hint: "bash lib.sh виконує main, бо BASH_SOURCE[0] збігається з $0." },
      { on: "source", name: "Охорона запуску з BASH_SOURCE", matches: "BASH_SOURCE\\[0\\]\\}?\\s*==\\s*\"\\$0\"", hint: "if [[ ${BASH_SOURCE[0]} == \"$0\" ]]; then main \"$@\"; fi." },
    ],
  },
  {
    ...base, id: "bash-dotenv", lesson: "bash/100", xp: 25,
    title: "Безпечне читання .env",
    context: "Конфігурацію з файла .env читають як дані, рядок за рядком, а не через source: так чужий код у файлі не виконається. Коментарі й порожні рядки пропускають, лапки навколо значення прибирають.",
    brief: [
      "Файл <code>.env</code> створено в заготовці. Прочитайте його циклом <code>while IFS='=' read -r key value</code>: пропускайте порожні рядки й коментарі, прибирайте лапки навколо значення, а пари кладіть в асоціативний масив <code>cfg</code>.",
      "Виведіть <code>ключ=значення</code> у відсортованому за ключем порядку.",
    ],
    starter: sh`#!/usr/bin/env bash
work=$(mktemp -d)
cd "$work"
cat > .env <<'EOF'
# налаштування
HOST=localhost
PORT=8080

NAME="Iteris Code"
EOF
declare -A cfg

# TODO 1: цикл while IFS='=' read -r key value; пропуск порожніх і коментарів; зняти лапки; cfg[$key]=$value
# TODO 2: вивести "ключ=значення" відсортовано
`,
    checks: [
      { on: "stdout", name: "Пари з файла, без лапок", equals: "HOST=localhost\nNAME=Iteris Code\nPORT=8080", hint: "Лапки зніміть розкриттями value=${value#\\\"} і value=${value%\\\"}; ключі виводьте через sort." },
      { on: "source", name: "Читання циклом, а не source", matches: "IFS='='\\s+read\\s+-r\\s+key\\s+value", hint: "while IFS='=' read -r key value; do ... done < .env." },
      { on: "source", name: "Пропуск коментарів", matches: "\\\\#|\\$key\\s*==\\s*['\"]?#", hint: "Пропустіть рядки, що починаються з #: [[ $key == \\#* ]] && continue." },
    ],
  },
  {
    ...base, id: "bash-logging", lesson: "bash/101", xp: 25,
    title: "log з рівнями",
    context: "Функція log друкує повідомлення лише тоді, коли його рівень не нижчий за порогу LOG_LEVEL. Так одним налаштуванням приховують докладні повідомлення або показують усе.",
    brief: [
      "Допишіть <code>log РІВЕНЬ текст…</code>: друкує <code>[РІВЕНЬ] текст</code> тільки якщо числове значення рівня в масиві <code>LEVELS</code> не менше за значення <code>LOG_LEVEL</code>.",
      "Для порога <code>WARN</code> виклики нижче мають вивести лише <code>[WARN] диск майже повний</code> та <code>[ERROR] збій запису</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
declare -A LEVELS=([DEBUG]=0 [INFO]=1 [WARN]=2 [ERROR]=3)
LOG_LEVEL=WARN

log() {
  # TODO: level=$1; shift; порівняти LEVELS[$level] і LEVELS[$LOG_LEVEL]; друкувати "[$level] $*"
  :
}

log DEBUG "деталі"
log INFO "початок"
log WARN "диск майже повний"
log ERROR "збій запису"
`,
    checks: [
      { on: "stdout", name: "Повідомлення на рівні порога виведено", has: "[WARN] диск майже повний", hint: "Рівень WARN дорівнює порогу, тож повідомлення проходить." },
      { on: "stdout", name: "Лише WARN і ERROR", equals: "[WARN] диск майже повний\n[ERROR] збій запису", hint: "(( LEVELS[$level] >= LEVELS[$LOG_LEVEL] )) && echo \"[$level] $*\"; DEBUG і INFO нижчі за поріг." },
      { on: "source", name: "Порівняння рівнів через LEVELS", matches: "LEVELS\\[\\$level\\][\\s\\S]*LEVELS\\[\\$LOG_LEVEL\\]", hint: "Порівнюйте числові значення з асоціативного масиву LEVELS." },
    ],
  },
  {
    ...base, id: "bash-self-test", lesson: "bash/102", xp: 30,
    title: "Самоперевірка скрипта",
    context: "Тест це функція, що викликає вашу логіку з відомими даними й порівнює результат з очікуваним. Усі функції test_* знаходить compgen, а підсумок показує, скільки перевірок пройдено.",
    brief: [
      "Є функції <code>add</code> і <code>is_even</code> та допоміжний <code>assert_eq</code> з лічильниками. Допишіть тести <code>test_add</code> (перевірте <code>add 2 3</code> = 5) і <code>test_even</code> (<code>is_even 4</code> істинне, тобто код 0).",
      "Запускач уже знаходить <code>test_*</code> через <code>compgen -A function test_</code> і друкує <code>ok: назва</code> та підсумок <code>підсумок: 2/2</code>.",
    ],
    starter: sh`#!/usr/bin/env bash
passed=0; total=0
assert_eq() {
  total=$((total + 1))
  if [[ "$1" == "$2" ]]; then passed=$((passed + 1)); echo "ok: $3"
  else echo "FAIL: $3 (очікували '$1', отримали '$2')"; fi
}
add() { echo $(( $1 + $2 )); }
is_even() { (( $1 % 2 == 0 )); }

# TODO: test_add() { assert_eq 5 "$(add 2 3)" test_add; }
# TODO: test_even() { is_even 4 && r=0 || r=1; assert_eq 0 "$r" test_even; }

for t in $(compgen -A function test_); do "$t"; done
echo "підсумок: $passed/$total"
`,
    checks: [
      { on: "stdout", name: "Перший тест пройдено", has: "ok: test_add", hint: "test_add викликає assert_eq 5 \"$(add 2 3)\" test_add." },
      { on: "stdout", name: "Обидва тести пройдено", equals: "ok: test_add\nok: test_even\nпідсумок: 2/2", hint: "Функції test_add та test_even викликають assert_eq і друкують ok." },
      { on: "source", name: "Тестові функції з префіксом test_", matches: "test_add\\s*\\(\\)[\\s\\S]*test_even\\s*\\(\\)", hint: "Назвіть функції test_add() та test_even(), щоб їх знайшов compgen." },
    ],
  },
];
